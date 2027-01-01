import { clusterPoints, type ClusterPreset, type Sample } from './clustering';

export const GRID_PRESETS = ['three', 'noisy', 'five', 'moons', 'uneven'] as const;
export type GridPreset = (typeof GRID_PRESETS)[number];

export interface GridCell {
  row: number;
  col: number;
  count: number;
  meanX: number;
  meanY: number;
  dense: boolean;
  cluster: number;
}

export interface GridClusterResult {
  gridSize: number;
  minPts: number;
  cells: GridCell[];
  labels: number[];
  count: number;
  denseCells: number;
  noise: number;
}

export function gridPoints(preset: GridPreset): Sample[] {
  if (preset !== 'noisy') return clusterPoints(preset as ClusterPreset);
  return [
    ...clusterPoints('three'),
    ...[
      [0.07, 0.08], [0.51, 0.12], [0.93, 0.07],
      [0.08, 0.79], [0.92, 0.78], [0.83, 0.56],
      [0.29, 0.55], [0.12, 0.55],
    ].map(([x, y]) => ({ x, y })),
  ];
}

const clampCell = (coord: number, gridSize: number) =>
  Math.min(gridSize - 1, Math.max(0, Math.floor(coord * gridSize)));

/**
 * Grid-Based Clustering (STING / CLIQUE style):
 * Partitions [0, 1]^2 into gridSize x gridSize cells, computes per-cell summary stats
 * (count, mean), keeps cells with count >= minPts, and merges 4-connected dense cells.
 */
export function gridCluster(
  points: readonly Sample[],
  gridSize: number,
  minPts: number,
): GridClusterResult {
  if (!Number.isInteger(gridSize) || gridSize < 2 || gridSize > 32) {
    throw new RangeError('Grid clustering needs an integer gridSize between 2 and 32.');
  }
  if (!Number.isInteger(minPts) || minPts < 1) {
    throw new RangeError('Grid clustering needs a positive integer minPts.');
  }

  const total = gridSize * gridSize;
  const cells: GridCell[] = Array.from({ length: total }, (_, idx) => ({
    row: Math.floor(idx / gridSize),
    col: idx % gridSize,
    count: 0,
    meanX: 0,
    meanY: 0,
    dense: false,
    cluster: -1,
  }));

  const pointCells = new Int32Array(points.length);
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const col = clampCell(p.x, gridSize);
    const row = clampCell(p.y, gridSize);
    const idx = row * gridSize + col;
    pointCells[i] = idx;
    const cell = cells[idx];
    cell.count++;
    cell.meanX += p.x;
    cell.meanY += p.y;
  }

  let denseCells = 0;
  for (const cell of cells) {
    if (cell.count > 0) {
      cell.meanX /= cell.count;
      cell.meanY /= cell.count;
    } else {
      cell.meanX = (cell.col + 0.5) / gridSize;
      cell.meanY = (cell.row + 0.5) / gridSize;
    }
    if (cell.count >= minPts) {
      cell.dense = true;
      denseCells++;
    }
  }

  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ] as const;

  let count = 0;
  for (let idx = 0; idx < total; idx++) {
    if (!cells[idx].dense || cells[idx].cluster !== -1) continue;
    const queue = [idx];
    cells[idx].cluster = count;
    for (let head = 0; head < queue.length; head++) {
      const cur = cells[queue[head]];
      for (const [dr, dc] of dirs) {
        const nr = cur.row + dr;
        const nc = cur.col + dc;
        if (nr < 0 || nr >= gridSize || nc < 0 || nc >= gridSize) continue;
        const nIdx = nr * gridSize + nc;
        if (cells[nIdx].dense && cells[nIdx].cluster === -1) {
          cells[nIdx].cluster = count;
          queue.push(nIdx);
        }
      }
    }
    count++;
  }

  const labels = points.map((_, i) => cells[pointCells[i]].cluster);
  const noise = labels.filter(label => label === -1).length;
  return { gridSize, minPts, cells, labels, count, denseCells, noise };
}
