import { describe, expect, it } from 'vitest';
import { componentEllipse, gmmPoints, initGmm, predictGmmProba, runGmm, stepGmm } from './gmm';

describe('Gaussian Mixture Model (GMM / EM) engine', () => {
  it('converges deterministically and monotonically improves log-likelihood', () => {
    const points = gmmPoints('stretched');
    const init = initGmm(points, 3, 7);
    const done = runGmm(points, init);

    expect(done.converged).toBe(true);
    expect(done.iteration).toBeGreaterThan(0);
    expect(done.logLikelihood).toBeGreaterThan(init.logLikelihood);
    // EM increases (or preserves) log-likelihood at every step.
    for (let i = 1; i < done.history.length; i++) {
      expect(done.history[i]).toBeGreaterThanOrEqual(done.history[i - 1] - 1e-4);
    }
  });

  it('produces valid soft responsibilities summing to 1 and captures soft overlap', () => {
    const points = gmmPoints('overlap');
    const done = runGmm(points, initGmm(points, 3, 11));

    for (const row of done.responsibilities) {
      expect(row).toHaveLength(3);
      const total = row.reduce((a, b) => a + b, 0);
      expect(total).toBeCloseTo(1, 5);
    }

    // In overlapping blobs, at least one point has genuine soft uncertainty (max prob < 0.9)
    const softPoints = done.responsibilities.filter(row => Math.max(...row) < 0.9);
    expect(softPoints.length).toBeGreaterThan(0);

    // Midpoint query returns normalized probabilities
    const mid = predictGmmProba({ x: 0.48, y: 0.49 }, done.components);
    expect(mid.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 5);
  });

  it('fits tilted ellipses for stretched clusters', () => {
    const points = gmmPoints('stretched');
    const done = runGmm(points, initGmm(points, 3, 7));
    const ellipses = done.components.map(componentEllipse);
    // At least one component captures significant elongation (rx > 1.8 * ry)
    expect(ellipses.some(e => e.rx > e.ry * 1.8)).toBe(true);
  });

  it('handles single cluster and empty datasets safely', () => {
    const empty = initGmm([], 2, 1);
    expect(empty.converged).toBe(true);
    expect(stepGmm([], empty)).toBe(empty);

    const pts = gmmPoints('three');
    const one = runGmm(pts, initGmm(pts, 1, 1));
    expect(one.labels.every(l => l === 0)).toBe(true);
  });
});
