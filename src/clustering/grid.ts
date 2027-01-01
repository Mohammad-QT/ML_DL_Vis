import { gridCluster, gridPoints, GRID_PRESETS, type GridPreset } from '../engine/grid-clustering';

export { GRID_PRESETS, gridPoints, type GridPreset };
export const GRID_INITIAL = { preset: 'noisy', gridSize: 8, minPts: 3 } as const;
export const GRID_SIZE = 300;

const CLUSTER_COLORS = ['--a', '--b', '--ok', '--hl', '--ink'];
export const gridInk = (cluster: number) =>
  cluster < 0 ? 'var(--muted)' : `var(${CLUSTER_COLORS[cluster % CLUSTER_COLORS.length]})`;

export function mountGridCluster(root: HTMLElement) {
  const get = <T extends Element = HTMLElement>(key: string) => root.querySelector<T>(`[data-grid-${key}]`)!;
  const board = get<SVGSVGElement>('board');
  const cellsLayer = get<SVGGElement>('cells');
  const linesLayer = get<SVGGElement>('lines');
  const marksLayer = get<SVGGElement>('marks');
  const focusRect = get<SVGRectElement>('focus');
  const presetEl = get<HTMLSelectElement>('preset');
  const sizeEl = get<HTMLInputElement>('size');
  const minPtsEl = get<HTMLInputElement>('minpts');
  const locale = root.dataset.gridLang;
  const integer = new Intl.NumberFormat(locale);
  const decimal = new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const tplDense = root.dataset.gridDense ?? 'Dense (Cluster {c})';
  const tplSparse = root.dataset.gridSparse ?? 'Sparse (noise)';
  const tplEmpty = root.dataset.gridEmpty ?? 'Hover a cell to inspect its stats.';
  const tplCell = root.dataset.gridCell ?? 'Cell ({r}, {c}) · {n} pts';

  let points = gridPoints(presetEl.value as GridPreset);
  let inspected = -1;
  let lastResult = gridCluster(points, sizeEl.valueAsNumber, minPtsEl.valueAsNumber);

  const paintInspector = () => {
    const g = lastResult.gridSize;
    const step = GRID_SIZE / g;
    const cell = lastResult.cells[inspected];
    const info = get('cell-info');
    if (!cell) {
      focusRect.toggleAttribute('data-grid-hidden', true);
      info.textContent = tplEmpty;
      return;
    }
    focusRect.toggleAttribute('data-grid-hidden', false);
    focusRect.setAttribute('x', String(cell.col * step + 1));
    focusRect.setAttribute('y', String(cell.row * step + 1));
    focusRect.setAttribute('width', String(step - 2));
    focusRect.setAttribute('height', String(step - 2));

    const header = tplCell
      .replace('{r}', integer.format(cell.row + 1))
      .replace('{c}', integer.format(cell.col + 1))
      .replace('{n}', integer.format(cell.count));
    const status = cell.dense
      ? tplDense.replace('{c}', integer.format(cell.cluster + 1))
      : tplSparse;
    const meanTxt = cell.count > 0
      ? ` · μ(${decimal.format(cell.meanX)}, ${decimal.format(cell.meanY)})`
      : '';
    info.textContent = `${header} — ${status}${meanTxt}`;
  };

  const redraw = () => {
    const g = sizeEl.valueAsNumber;
    const minPts = minPtsEl.valueAsNumber;
    const result = gridCluster(points, g, minPts);
    lastResult = result;
    const step = GRID_SIZE / g;
    const ns = board.namespaceURI!;

    // Grid lines
    const lineNodes: Element[] = [];
    for (let i = 1; i < g; i++) {
      const offset = i * step;
      const v = document.createElementNS(ns, 'line');
      v.setAttribute('x1', String(offset));
      v.setAttribute('y1', '0');
      v.setAttribute('x2', String(offset));
      v.setAttribute('y2', String(GRID_SIZE));
      lineNodes.push(v);
      const h = document.createElementNS(ns, 'line');
      h.setAttribute('x1', '0');
      h.setAttribute('y1', String(offset));
      h.setAttribute('x2', String(GRID_SIZE));
      h.setAttribute('y2', String(offset));
      lineNodes.push(h);
    }
    linesLayer.replaceChildren(...lineNodes);

    // Dense cell shading + count badges
    const cellNodes: Element[] = [];
    for (const cell of result.cells) {
      if (!cell.dense) continue;
      const rect = document.createElementNS(ns, 'rect');
      rect.setAttribute('x', String(cell.col * step + 0.75));
      rect.setAttribute('y', String(cell.row * step + 0.75));
      rect.setAttribute('width', String(step - 1.5));
      rect.setAttribute('height', String(step - 1.5));
      rect.setAttribute('rx', '3');
      rect.setAttribute('fill', gridInk(cell.cluster));
      rect.setAttribute('fill-opacity', '0.20');
      rect.setAttribute('stroke', gridInk(cell.cluster));
      rect.setAttribute('stroke-width', '1.4');
      cellNodes.push(rect);

      if (g <= 10) {
        const txt = document.createElementNS(ns, 'text');
        txt.setAttribute('x', String(cell.col * step + step - 4));
        txt.setAttribute('y', String(cell.row * step + 11));
        txt.setAttribute('text-anchor', 'end');
        txt.setAttribute('class', 'cell-cnt');
        txt.textContent = String(cell.count);
        cellNodes.push(txt);
      }
    }
    cellsLayer.replaceChildren(...cellNodes);

    // Points
    marksLayer.replaceChildren(...points.map((pt, idx) => {
      const label = result.labels[idx];
      const color = gridInk(label);
      const px = pt.x * GRID_SIZE;
      const py = pt.y * GRID_SIZE;
      if (label < 0) {
        const cross = document.createElementNS(ns, 'path');
        cross.setAttribute('d', 'M-2.5-2.5l5 5M2.5-2.5l-5 5');
        cross.setAttribute('transform', `translate(${px} ${py})`);
        cross.setAttribute('stroke', color);
        cross.setAttribute('stroke-width', '1.5');
        cross.setAttribute('fill', 'none');
        return cross;
      }
      const dot = document.createElementNS(ns, 'circle');
      dot.setAttribute('cx', String(px));
      dot.setAttribute('cy', String(py));
      dot.setAttribute('r', '3.5');
      dot.setAttribute('fill', color);
      dot.setAttribute('stroke', 'var(--sheet)');
      dot.setAttribute('stroke-width', '1.2');
      return dot;
    }));

    get('size-value').textContent = `${integer.format(g)}×${integer.format(g)}`;
    get('minpts-value').textContent = integer.format(minPts);
    get('clusters').textContent = integer.format(result.count);
    get('dense-count').textContent = integer.format(result.denseCells);
    get('noise').textContent = integer.format(result.noise);

    if (inspected >= result.cells.length) inspected = -1;
    paintInspector();
  };

  const inspectAt = (event: PointerEvent) => {
    const box = board.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const g = lastResult.gridSize;
    const col = Math.min(g - 1, Math.max(0, Math.floor(((event.clientX - box.left) / box.width) * g)));
    const row = Math.min(g - 1, Math.max(0, Math.floor(((event.clientY - box.top) / box.height) * g)));
    inspected = row * g + col;
    paintInspector();
  };

  board.addEventListener('pointermove', event => {
    if (event.pointerType === 'mouse' || event.buttons > 0) inspectAt(event);
  });
  board.addEventListener('pointerdown', inspectAt);
  board.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse') {
      inspected = -1;
      paintInspector();
    }
  });
  board.addEventListener('keydown', event => {
    const g = lastResult.gridSize;
    if (!['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    if (inspected < 0) {
      inspected = 0;
    } else {
      let row = Math.floor(inspected / g);
      let col = inspected % g;
      if (event.key === 'ArrowRight') col = (col + 1) % g;
      if (event.key === 'ArrowLeft') col = (col - 1 + g) % g;
      if (event.key === 'ArrowDown') row = (row + 1) % g;
      if (event.key === 'ArrowUp') row = (row - 1 + g) % g;
      inspected = row * g + col;
    }
    paintInspector();
  });

  const reset = () => {
    points = gridPoints(presetEl.value as GridPreset);
    sizeEl.value = String(GRID_INITIAL.gridSize);
    minPtsEl.value = String(GRID_INITIAL.minPts);
    inspected = -1;
    redraw();
  };

  presetEl.addEventListener('change', reset);
  sizeEl.addEventListener('input', redraw);
  minPtsEl.addEventListener('input', redraw);
  get('reset').addEventListener('click', reset);
  redraw();
}
