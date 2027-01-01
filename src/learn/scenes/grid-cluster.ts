import { defineScene, type SceneApi } from '../scene';
import { label, line } from './svg';

interface CellSpec {
  col: number;
  row: number;
  count: number;
  cluster: number; // -1 sparse, 0 or 1 dense
  dots: Array<[number, number]>;
}

const COLS = 6;
const ROWS = 4;
const X0 = 40;
const Y0 = 54;
const CELL_W = 54;
const CELL_H = 46;
const colors = ['var(--a)', 'var(--b)'];

const cells: CellSpec[] = [
  // Cluster 0 (left dense L-shape of 3 cells)
  { col: 0, row: 1, count: 4, cluster: 0, dots: [[0.28, 0.3], [0.65, 0.28], [0.42, 0.65], [0.76, 0.72]] },
  { col: 1, row: 1, count: 5, cluster: 0, dots: [[0.22, 0.25], [0.55, 0.34], [0.78, 0.45], [0.35, 0.72], [0.68, 0.76]] },
  { col: 1, row: 2, count: 3, cluster: 0, dots: [[0.3, 0.32], [0.66, 0.42], [0.48, 0.74]] },
  // Cluster 1 (right dense pair of 3 cells)
  { col: 4, row: 1, count: 4, cluster: 1, dots: [[0.26, 0.3], [0.64, 0.26], [0.45, 0.64], [0.76, 0.72]] },
  { col: 4, row: 2, count: 4, cluster: 1, dots: [[0.28, 0.28], [0.7, 0.34], [0.42, 0.66], [0.74, 0.74]] },
  { col: 5, row: 2, count: 3, cluster: 1, dots: [[0.3, 0.34], [0.62, 0.48], [0.42, 0.76]] },
  // Sparse noise cells (count < 3)
  { col: 2, row: 0, count: 1, cluster: -1, dots: [[0.52, 0.48]] },
  { col: 3, row: 3, count: 1, cluster: -1, dots: [[0.46, 0.56]] },
  { col: 0, row: 3, count: 1, cluster: -1, dots: [[0.56, 0.46]] },
];

export default function gridClusterScene() {
  let gridLines: SVGLineElement[] = [];
  let cellRects: { el: SVGRectElement; spec: CellSpec }[] = [];
  let cellNums: { el: SVGTextElement; spec: CellSpec }[] = [];
  let dotEls: { dot: SVGCircleElement; cross: SVGGElement; spec: CellSpec }[] = [];
  let statusText: SVGTextElement;

  const setDelay = (el: Element, ms: number) => (el as SVGElement).style.setProperty('--delay', `${ms}ms`);

  function resetDelays() {
    gridLines.forEach(l => setDelay(l, 0));
    cellRects.forEach(c => setDelay(c.el, 0));
    cellNums.forEach(c => setDelay(c.el, 0));
    dotEls.forEach(d => {
      setDelay(d.dot, 0);
      setDelay(d.cross, 0);
    });
  }

  function applyFrame(i: number, api: SceneApi, staged = true) {
    resetDelays();

    // Frame 0: Slice space into uniform grid
    gridLines.forEach((l, idx) => {
      l.setAttribute('opacity', '0.55');
      if (staged && i === 0) setDelay(l, idx * 45);
    });

    if (i === 0) {
      cellRects.forEach(c => c.el.setAttribute('opacity', '0'));
      cellNums.forEach(c => c.el.setAttribute('opacity', '0'));
      dotEls.forEach(d => {
        d.dot.setAttribute('fill', 'var(--muted)');
        d.dot.setAttribute('opacity', '1');
        d.cross.setAttribute('opacity', '0');
      });
      statusText.textContent = api.t('grid');
      return;
    }

    // Frame 1: Count points inside each cell
    if (i === 1) {
      cellRects.forEach(c => {
        c.el.setAttribute('fill', 'var(--muted)');
        c.el.setAttribute('stroke', 'var(--muted)');
        c.el.setAttribute('fill-opacity', '0.08');
        c.el.setAttribute('opacity', '1');
      });
      cellNums.forEach((c, idx) => {
        c.el.setAttribute('fill', 'var(--ink)');
        c.el.setAttribute('opacity', '1');
        if (staged) setDelay(c.el, idx * 70);
      });
      dotEls.forEach(d => {
        d.dot.setAttribute('fill', 'var(--ink)');
        d.dot.setAttribute('opacity', '0.75');
        d.cross.setAttribute('opacity', '0');
      });
      statusText.textContent = api.t('count');
      return;
    }

    // Frame 2: Filter dense cells (count >= 3), drop sparse cells
    if (i === 2) {
      cellRects.forEach((c, idx) => {
        const dense = c.spec.cluster >= 0;
        c.el.setAttribute('fill', dense ? 'var(--hl)' : 'var(--muted)');
        c.el.setAttribute('stroke', dense ? 'var(--ink)' : 'var(--rule)');
        c.el.setAttribute('fill-opacity', dense ? '0.26' : '0.04');
        c.el.setAttribute('opacity', dense ? '1' : '0.3');
        if (staged && dense) setDelay(c.el, idx * 75);
      });
      cellNums.forEach(c => {
        const dense = c.spec.cluster >= 0;
        c.el.setAttribute('fill', dense ? 'var(--ink)' : 'var(--muted)');
        c.el.setAttribute('opacity', dense ? '1' : '0.35');
      });
      dotEls.forEach(d => {
        const dense = d.spec.cluster >= 0;
        d.dot.setAttribute('fill', dense ? 'var(--ink)' : 'var(--muted)');
        d.dot.setAttribute('opacity', dense ? '1' : '0');
        d.cross.setAttribute('opacity', dense ? '0' : '1');
      });
      statusText.textContent = api.t('dense');
      return;
    }

    // Frame 3: Merge adjacent dense cells into clusters
    cellRects.forEach((c, idx) => {
      const dense = c.spec.cluster >= 0;
      const col = dense ? colors[c.spec.cluster] : 'var(--muted)';
      c.el.setAttribute('fill', col);
      c.el.setAttribute('stroke', col);
      c.el.setAttribute('fill-opacity', dense ? '0.22' : '0');
      c.el.setAttribute('opacity', dense ? '1' : '0');
      if (staged && dense) setDelay(c.el, idx * 90);
    });
    cellNums.forEach(c => {
      c.el.setAttribute('opacity', c.spec.cluster >= 0 ? '0.85' : '0');
      c.el.setAttribute('fill', c.spec.cluster >= 0 ? colors[c.spec.cluster] : 'var(--muted)');
    });
    dotEls.forEach(d => {
      const dense = d.spec.cluster >= 0;
      d.dot.setAttribute('fill', dense ? colors[d.spec.cluster] : 'var(--muted)');
      d.dot.setAttribute('opacity', dense ? '1' : '0');
      d.cross.setAttribute('opacity', dense ? '0' : '0.85');
    });
    statusText.textContent = api.t('merged');
  }

  return defineScene({
    frames: 4,
    setup(api) {
      const { el, svg, t } = api;
      label(api, svg, 40, 34, t('rule'), { class: 'scene-value', 'font-size': 15, 'font-weight': 700 });
      statusText = label(api, svg, 364, 34, '', { 'text-anchor': 'end', 'font-size': 14.5, 'font-weight': 700, fill: 'var(--a)' });

      const cellsLayer = el('g');
      const linesLayer = el('g');
      const dotsLayer = el('g');
      const numsLayer = el('g');

      gridLines = [];
      for (let c = 0; c <= COLS; c++) {
        const x = X0 + c * CELL_W;
        gridLines.push(line(api, linesLayer, x, Y0, x, Y0 + ROWS * CELL_H, {
          stroke: 'var(--rule)', 'stroke-width': 1.4, opacity: 0, class: 'scene-tween',
        }));
      }
      for (let r = 0; r <= ROWS; r++) {
        const y = Y0 + r * CELL_H;
        gridLines.push(line(api, linesLayer, X0, y, X0 + COLS * CELL_W, y, {
          stroke: 'var(--rule)', 'stroke-width': 1.4, opacity: 0, class: 'scene-tween',
        }));
      }

      cellRects = cells.map(spec => ({
        spec,
        el: el('rect', {
          x: X0 + spec.col * CELL_W + 2,
          y: Y0 + spec.row * CELL_H + 2,
          width: CELL_W - 4,
          height: CELL_H - 4,
          rx: 5,
          fill: 'var(--muted)',
          'fill-opacity': 0.1,
          stroke: 'var(--muted)',
          'stroke-width': 1.8,
          opacity: 0,
          class: 'scene-tween',
        }, cellsLayer),
      }));

      cellNums = cells.map(spec => ({
        spec,
        el: label(api, numsLayer, X0 + (spec.col + 1) * CELL_W - 7, Y0 + spec.row * CELL_H + 15, String(spec.count), {
          'text-anchor': 'end', 'font-size': 12, 'font-weight': 700, opacity: 0, class: 'scene-tween scene-value',
        }),
      }));

      dotEls = [];
      for (const spec of cells) {
        for (const [rx, ry] of spec.dots) {
          const px = X0 + (spec.col + rx) * CELL_W;
          const py = Y0 + (spec.row + ry) * CELL_H;
          const dot = el('circle', {
            cx: px, cy: py, r: 4.8, fill: 'var(--muted)', stroke: 'var(--paper)', 'stroke-width': 1.4, class: 'scene-tween',
          }, dotsLayer);
          const cross = el('g', { transform: `translate(${px}, ${py})`, opacity: 0, class: 'scene-tween' }, dotsLayer);
          line(api, cross, -4, -4, 4, 4, { stroke: 'var(--muted)', 'stroke-width': 2 });
          line(api, cross, -4, 4, 4, -4, { stroke: 'var(--muted)', 'stroke-width': 2 });
          dotEls.push({ dot, cross, spec });
        }
      }

      // Legend footer
      el('rect', { x: 40, y: 261, width: 14, height: 14, rx: 3, fill: 'var(--a)', 'fill-opacity': 0.25, stroke: 'var(--a)', 'stroke-width': 1.6 }, svg);
      label(api, svg, 61, 273, t('dense'), { fill: 'var(--muted)', 'font-size': 13.5 });
      line(api, svg, 185, 264, 193, 272, { stroke: 'var(--muted)', 'stroke-width': 2 });
      line(api, svg, 185, 272, 193, 264, { stroke: 'var(--muted)', 'stroke-width': 2 });
      label(api, svg, 202, 273, t('noise'), { fill: 'var(--muted)', 'font-size': 13.5 });

      applyFrame(0, api);
    },
    frame(i, api) {
      applyFrame(i, api, true);
    },
    before(i, api) {
      if (i === 0) gridLines.forEach(l => l.setAttribute('opacity', '0'));
      else applyFrame(i - 1, api, false);
    },
  });
}
