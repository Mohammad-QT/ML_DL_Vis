import { describe, expect, it } from 'vitest';
import { gridCluster, gridPoints } from './grid-clustering';

describe('Grid-Based clustering engine', () => {
  it('finds three separated clusters cleanly and computes per-cell summary stats', () => {
    const points = gridPoints('three');
    const result = gridCluster(points, 8, 2);

    expect(result.count).toBe(3);
    expect(result.denseCells).toBeGreaterThanOrEqual(3);
    expect(result.labels).toHaveLength(points.length);
    for (const cell of result.cells) {
      if (cell.count > 0) {
        expect(cell.meanX).toBeGreaterThanOrEqual(0);
        expect(cell.meanX).toBeLessThanOrEqual(1);
        expect(cell.meanY).toBeGreaterThanOrEqual(0);
        expect(cell.meanY).toBeLessThanOrEqual(1);
      }
    }
  });

  it('marks scattered outliers in sparse cells as noise (-1)', () => {
    const points = gridPoints('noisy');
    const result = gridCluster(points, 8, 3);

    expect(result.count).toBe(3);
    expect(result.noise).toBeGreaterThanOrEqual(6);
  });

  it('handles empty datasets and high thresholds deterministically', () => {
    const empty = gridCluster([], 6, 2);
    expect(empty.count).toBe(0);
    expect(empty.denseCells).toBe(0);
    expect(empty.labels).toEqual([]);

    const points = gridPoints('three');
    const strict = gridCluster(points, 8, 100);
    expect(strict.count).toBe(0);
    expect(strict.noise).toBe(points.length);
  });

  it('rejects invalid gridSize or minPts', () => {
    expect(() => gridCluster([], 1, 2)).toThrow(RangeError);
    expect(() => gridCluster([], 6, 0)).toThrow(RangeError);
  });
});
