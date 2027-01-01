import { nearest } from '../engine/clustering';
import {
  componentEllipse,
  GMM_PRESETS,
  gmmPoints,
  initGmm,
  runGmm,
  stepGmm,
  type GmmPreset,
  type GmmState,
} from '../engine/gmm';

export { GMM_PRESETS, gmmPoints, type GmmPreset };
export const GMM_INITIAL = { preset: 'stretched', k: 3, seed: 7 } as const;
export const GMM_SIZE = 300;

const CLUSTER_COLORS = ['--a', '--b', '--ok', '--hl', '--ink'];
export const gmmInk = (index: number) => `var(${CLUSTER_COLORS[index % CLUSTER_COLORS.length]})`;

/** Pick the most uncertain point (lowest max responsibility) so soft probabilities shine immediately. */
export function mostUncertainIndex(state: GmmState): number {
  let bestIdx = 0;
  let lowestMax = Infinity;
  state.responsibilities.forEach((row, i) => {
    const m = Math.max(...row);
    if (m < lowestMax) {
      lowestMax = m;
      bestIdx = i;
    }
  });
  return bestIdx;
}

export function mountGmm(root: HTMLElement) {
  const get = <T extends Element = HTMLElement>(key: string) => root.querySelector<T>(`[data-gmm-${key}]`)!;
  const board = get<SVGSVGElement>('board');
  const ellipsesLayer = get<SVGGElement>('ellipses');
  const marksLayer = get<SVGGElement>('marks');
  const focusRing = get<SVGCircleElement>('focus');
  const llSvg = get<SVGSVGElement>('ll');
  const probsWrap = get<HTMLElement>('probs');
  const stateEl = get<HTMLElement>('state');
  const presetEl = get<HTMLSelectElement>('preset');
  const kEl = get<HTMLInputElement>('k');
  const locale = root.dataset.gmmLang;
  const integer = new Intl.NumberFormat(locale);
  const pctFmt = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  const decFmt = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });

  const tplStatus = root.dataset.gmmStatus ?? 'EM steps: {n} · Log-likelihood: {ll}';
  const tplDone = root.dataset.gmmDone ?? 'Converged';
  const tplCluster = root.dataset.gmmCluster ?? 'Gaussian {n}';
  const tplSoft = root.dataset.gmmSoft ?? 'Soft split point';
  const tplCertain = root.dataset.gmmCertain ?? 'High-confidence point';

  let seed = GMM_INITIAL.seed;
  let points = gmmPoints(presetEl.value as GmmPreset);
  let state = initGmm(points, kEl.valueAsNumber, seed);
  let inspected = mostUncertainIndex(state);
  let timer: number | undefined;

  const stopTimer = () => {
    if (timer !== undefined) {
      window.clearInterval(timer);
      timer = undefined;
    }
  };

  const paintProbs = () => {
    const pt = points[inspected];
    const row = state.responsibilities[inspected];
    if (!pt || !row) {
      focusRing.toggleAttribute('data-gmm-hidden', true);
      probsWrap.replaceChildren();
      return;
    }
    focusRing.toggleAttribute('data-gmm-hidden', false);
    focusRing.setAttribute('cx', String(pt.x * GMM_SIZE));
    focusRing.setAttribute('cy', String(pt.y * GMM_SIZE));

    const maxP = Math.max(...row);
    const badgeText = maxP < 0.85 ? tplSoft : tplCertain;

    const head = document.createElement('div');
    head.className = 'prob-tag';
    head.textContent = badgeText;

    const list = document.createElement('div');
    list.className = 'prob-bars';
    row.forEach((prob, idx) => {
      const pct = Math.round(prob * 100);
      const item = document.createElement('div');
      item.className = 'prob-row';
      item.innerHTML = `<span class="prob-nm"><i style="background:${gmmInk(idx)}"></i>${tplCluster.replace('{n}', integer.format(idx + 1))}</span>`
        + `<span class="prob-track"><i style="width:${pct}%;background:${gmmInk(idx)}"></i></span>`
        + `<b class="prob-pct">${pctFmt.format(pct)}%</b>`;
      list.append(item);
    });
    probsWrap.replaceChildren(head, list);
  };

  const paintLlChart = () => {
    const hist = state.history;
    const ns = llSvg.namespaceURI!;
    const W = 280, H = 96, padX = 16, padY = 12;
    const nodes: Element[] = [];

    const axis = document.createElementNS(ns, 'path');
    axis.setAttribute('d', `M${padX} ${padY}V${H - padY}H${W - padX}`);
    axis.setAttribute('fill', 'none');
    axis.setAttribute('stroke', 'var(--rule)');
    axis.setAttribute('stroke-width', '1.4');
    nodes.push(axis);

    if (hist.length > 0) {
      const lo = Math.min(...hist);
      const hi = Math.max(...hist);
      const span = Math.max(1e-3, hi - lo);
      const xs = hist.map((_, i) =>
        hist.length === 1 ? W / 2 : padX + (i / (hist.length - 1)) * (W - 2 * padX),
      );
      const ys = hist.map(v => H - padY - ((v - lo) / span) * (H - 2 * padY));

      if (hist.length > 1) {
        const path = document.createElementNS(ns, 'path');
        path.setAttribute('d', xs.map((x, i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${ys[i].toFixed(1)}`).join(' '));
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', 'var(--a)');
        path.setAttribute('stroke-width', '2.2');
        path.setAttribute('stroke-linecap', 'round');
        nodes.push(path);
      }

      const lastDot = document.createElementNS(ns, 'circle');
      lastDot.setAttribute('cx', String(xs[xs.length - 1]));
      lastDot.setAttribute('cy', String(ys[ys.length - 1]));
      lastDot.setAttribute('r', '3.5');
      lastDot.setAttribute('fill', state.converged ? 'var(--ok)' : 'var(--hl)');
      lastDot.setAttribute('stroke', 'var(--ink)');
      lastDot.setAttribute('stroke-width', '1.2');
      nodes.push(lastDot);
    }

    llSvg.replaceChildren(...nodes);
  };

  const redraw = () => {
    const ns = board.namespaceURI!;

    // 1-sigma and 2-sigma Gaussian ellipses
    const eNodes: Element[] = [];
    state.components.forEach((comp, idx) => {
      const geom = componentEllipse(comp);
      const color = gmmInk(idx);
      const cx = geom.cx * GMM_SIZE;
      const cy = geom.cy * GMM_SIZE;
      const rot = `rotate(${geom.angleDeg.toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})`;

      const outer = document.createElementNS(ns, 'ellipse');
      outer.setAttribute('cx', String(cx));
      outer.setAttribute('cy', String(cy));
      outer.setAttribute('rx', String(Math.max(4, geom.rx * 2 * GMM_SIZE)));
      outer.setAttribute('ry', String(Math.max(4, geom.ry * 2 * GMM_SIZE)));
      outer.setAttribute('transform', rot);
      outer.setAttribute('fill', color);
      outer.setAttribute('fill-opacity', '0.10');
      outer.setAttribute('stroke', color);
      outer.setAttribute('stroke-width', '1.3');
      outer.setAttribute('stroke-dasharray', '4 3');
      eNodes.push(outer);

      const inner = document.createElementNS(ns, 'ellipse');
      inner.setAttribute('cx', String(cx));
      inner.setAttribute('cy', String(cy));
      inner.setAttribute('rx', String(Math.max(3, geom.rx * GMM_SIZE)));
      inner.setAttribute('ry', String(Math.max(3, geom.ry * GMM_SIZE)));
      inner.setAttribute('transform', rot);
      inner.setAttribute('fill', color);
      inner.setAttribute('fill-opacity', '0.18');
      inner.setAttribute('stroke', color);
      inner.setAttribute('stroke-width', '2');
      eNodes.push(inner);

      const cross = document.createElementNS(ns, 'path');
      cross.setAttribute('d', `M${cx - 5} ${cy}h10M${cx} ${cy - 5}v10`);
      cross.setAttribute('stroke', color);
      cross.setAttribute('stroke-width', '2.2');
      cross.setAttribute('stroke-linecap', 'round');
      eNodes.push(cross);
    });
    ellipsesLayer.replaceChildren(...eNodes);

    // Points with soft uncertainty halo when max responsibility < 0.85
    marksLayer.replaceChildren(...points.map((pt, idx) => {
      const row = state.responsibilities[idx] ?? [];
      const best = state.labels[idx] ?? 0;
      const maxP = row.length ? Math.max(...row) : 1;
      const color = gmmInk(best);
      const g = document.createElementNS(ns, 'g');
      const px = pt.x * GMM_SIZE;
      const py = pt.y * GMM_SIZE;

      if (maxP < 0.85) {
        const halo = document.createElementNS(ns, 'circle');
        halo.setAttribute('cx', String(px));
        halo.setAttribute('cy', String(py));
        halo.setAttribute('r', '6');
        halo.setAttribute('fill', 'none');
        halo.setAttribute('stroke', 'var(--hl)');
        halo.setAttribute('stroke-width', '1.8');
        g.append(halo);
      }
      const dot = document.createElementNS(ns, 'circle');
      dot.setAttribute('cx', String(px));
      dot.setAttribute('cy', String(py));
      dot.setAttribute('r', '3.6');
      dot.setAttribute('fill', color);
      dot.setAttribute('fill-opacity', String(Math.max(0.45, maxP)));
      dot.setAttribute('stroke', 'var(--sheet)');
      dot.setAttribute('stroke-width', '1.2');
      g.append(dot);
      return g;
    }));

    get('k-value').textContent = integer.format(kEl.valueAsNumber);
    const statusText = tplStatus
      .replace('{n}', integer.format(state.iteration))
      .replace('{ll}', decFmt.format(state.logLikelihood));
    stateEl.textContent = state.converged ? `${statusText} · ${tplDone}` : statusText;
    paintProbs();
    paintLlChart();
  };

  const inspectAt = (event: PointerEvent) => {
    const box = board.getBoundingClientRect();
    if (!box.width || !box.height || !points.length) return;
    inspected = nearest(
      { x: (event.clientX - box.left) / box.width, y: (event.clientY - box.top) / box.height },
      points,
    );
    paintProbs();
  };

  board.addEventListener('pointermove', event => {
    if (event.pointerType === 'mouse' || event.buttons > 0) inspectAt(event);
  });
  board.addEventListener('pointerdown', inspectAt);
  board.addEventListener('keydown', event => {
    const delta = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1
      : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0;
    if (!delta || !points.length) return;
    event.preventDefault();
    inspected = (inspected + delta + points.length) % points.length;
    paintProbs();
  });

  const initFresh = () => {
    stopTimer();
    state = initGmm(points, kEl.valueAsNumber, seed);
    inspected = mostUncertainIndex(state);
    redraw();
  };

  get('step').addEventListener('click', () => {
    stopTimer();
    state = stepGmm(points, state);
    if (state.iteration === 1) inspected = mostUncertainIndex(state);
    redraw();
  });

  get('run').addEventListener('click', () => {
    stopTimer();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      state = runGmm(points, state);
      inspected = mostUncertainIndex(state);
      redraw();
      return;
    }
    if (state.converged) {
      state = initGmm(points, kEl.valueAsNumber, seed);
    }
    timer = window.setInterval(() => {
      state = stepGmm(points, state);
      redraw();
      if (state.converged) {
        stopTimer();
        inspected = mostUncertainIndex(state);
        paintProbs();
      }
    }, 110);
  });

  get('reseed').addEventListener('click', () => {
    seed += 19;
    initFresh();
  });

  const reset = () => {
    seed = GMM_INITIAL.seed;
    points = gmmPoints(presetEl.value as GmmPreset);
    initFresh();
  };

  presetEl.addEventListener('change', reset);
  kEl.addEventListener('input', initFresh);
  get('reset').addEventListener('click', reset);

  // Start one quick run on initial mount so the user sees ellipses cleanly or step from init
  state = runGmm(points, state);
  inspected = mostUncertainIndex(state);
  redraw();
}
