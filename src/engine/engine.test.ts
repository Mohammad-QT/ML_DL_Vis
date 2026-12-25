import { describe, expect, it } from 'vitest';
import { MODEL_NAMES, fitModel, score, confusion, Store, rng, gauss, type Sample } from './index';

// Two well separated groups: any reasonable classifier should get (almost) all of them.
function separable(seed = 1): Sample[] {
  const r = rng(seed), pts: Sample[] = [];
  for (let i = 0; i < 40; i++) {
    pts.push({ x: 0.25 + gauss(r) * 0.06, y: 0.3 + gauss(r) * 0.06, c: 0 });
    pts.push({ x: 0.75 + gauss(r) * 0.06, y: 0.7 + gauss(r) * 0.06, c: 1 });
  }
  return pts;
}

const grid = Array.from({ length: 121 }, (_, i) => [(i % 11) / 10, Math.floor(i / 11) / 10] as const);

describe.each(MODEL_NAMES)('%s', name => {
  it('fits a separable set to at least 95% train accuracy', () => {
    const train = separable();
    expect(score(fitModel(name, {}, train), train)).toBeGreaterThanOrEqual(0.95);
  });

  it('handles single-class data with a constant guess', () => {
    const train = separable().filter(p => p.c === 1);
    const m = fitModel(name, {}, train);
    expect(m.constant).toBe(true);
    expect(m.predict(0.1, 0.1)).toBe(1);
    expect(score(m, train)).toBe(1);
  });

  it('handles an empty training set', () => {
    const m = fitModel(name, {}, []);
    expect(m.predict(0.5, 0.5)).toBe(0.5);
  });

  it('is deterministic', () => {
    const a = fitModel(name, {}, separable(5)), b = fitModel(name, {}, separable(5));
    for (const [x, y] of grid) expect(a.predict(x, y)).toBe(b.predict(x, y));
  });

  it('returns probabilities in [0, 1]', () => {
    const m = fitModel(name, {}, separable(9));
    for (const [x, y] of grid) {
      const p = m.predict(x, y);
      expect(p).toBeGreaterThanOrEqual(0);
      expect(p).toBeLessThanOrEqual(1);
    }
  });
});

describe('knn', () => {
  it('K = 1 memorises the training set', () => {
    const s = new Store();
    s.preset('xor', 3);
    expect(score(fitModel('knn', { k: 1 }, s.train()), s.train())).toBe(1);
  });

  it('reports K neighbours', () => {
    const m = fitModel('knn', { k: 7 }, separable());
    expect(m.neighbours?.(0.5, 0.5)).toHaveLength(7);
  });
});

describe('Store', () => {
  it('same preset and seed give the same points and split', () => {
    const a = new Store(), b = new Store();
    a.preset('moons', 11); b.preset('moons', 11);
    expect(a.points).toEqual(b.points);
    expect(a.test().length).toBeGreaterThan(0);
    expect(a.train().length + a.test().length).toBe(a.points.length);
  });

  it('keeps points inside the board and notifies subscribers', () => {
    const s = new Store();
    let calls = 0;
    s.subscribe(() => calls++);
    s.preset('circles', 2);
    s.add(0.5, 0.5, 1);
    s.clear();
    expect(calls).toBe(3);
    expect(s.points).toEqual([]);
  });

  it.each(['blobs', 'moons', 'circles', 'xor'] as const)('%s points stay in [0, 1]', name => {
    const s = new Store();
    s.preset(name, 4);
    for (const p of s.points) {
      expect(p.x).toBeGreaterThan(0); expect(p.x).toBeLessThan(1);
      expect(p.y).toBeGreaterThan(0); expect(p.y).toBeLessThan(1);
    }
  });

  it('supports reset, move, and removeAt', () => {
    const s = new Store();
    s.preset('blobs', 7);
    const snap = s.points.map(p => ({ ...p }));
    const n = snap.length;
    s.add(0.5, 0.5, 1);
    expect(s.points).toHaveLength(n + 1);
    s.move(0, 1.5, -0.5);
    expect(s.points[0].x).toBeLessThanOrEqual(0.985);
    expect(s.points[0].y).toBeGreaterThanOrEqual(0.015);
    const removed = s.removeAt(n);
    expect(removed?.c).toBe(1);
    expect(s.removeAt(-1)).toBeNull();
    s.reset();
    expect(s.points).toEqual(snap);
  });
});

describe('introspection', () => {
  it('svm exposes margin and supportVectors', () => {
    const m = fitModel('svm', { C: 1 }, separable());
    expect(typeof m.margin?.(0.5, 0.5)).toBe('number');
    expect(m.supportVectors?.().length).toBeGreaterThan(0);
  });

  it('ksvm exposes margin, supportVectors, and gamma', () => {
    const m = fitModel('ksvm', { C: 1, gamma: 0.5 }, separable());
    expect(typeof m.margin?.(0.5, 0.5)).toBe('number');
    expect(m.supportVectors?.().length).toBeGreaterThan(0);
    expect(m.gamma).toBeCloseTo(Math.pow(10, 0.5), 6);
  });

  it('tree exposes treeRoot with node counts', () => {
    const train = separable();
    const m = fitModel('tree', { depth: 3 }, train);
    const root = m.treeRoot?.();
    expect(root).toBeDefined();
    expect(root!.n).toBe(train.length);
  });

  it('nb exposes gaussians for both classes', () => {
    const m = fitModel('nb', {}, separable());
    const gs = m.gaussians?.();
    expect(gs).toHaveLength(2);
    expect(gs!.every(g => g.sx > 0 && g.sy > 0)).toBe(true);
  });
});

describe('score', () => {
  it('is null for no points', () => {
    expect(score({ predict: () => 1 }, [])).toBeNull();
  });

  it('computes confusion matrix counts accurately', () => {
    const pts: Sample[] = [
      { x: 0, y: 0, c: 1 }, // TP
      { x: 1, y: 0, c: 0 }, // FP
      { x: 0, y: 1, c: 1 }, // FN
      { x: 1, y: 1, c: 0 }, // TN
    ];
    const model = { predict: (_x: number, y: number) => (y < 0.5 ? 0.9 : 0.1) };
    expect(confusion(model, pts)).toEqual({ tp: 1, fp: 1, fn: 1, tn: 1 });
  });
});
