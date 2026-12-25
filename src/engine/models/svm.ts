import { rng } from '../random';
import type { Sample, Trainable } from '../types';
import { sigmoid } from './logistic';

type Vec = [number, number];

/**
 * Support vector machine trained with simplified SMO (Platt). Fine for a few hundred points.
 * Board coordinates are mapped to [-1, 1]. `C` and `gamma` are log10 values (C defaults to 10 for both kernels), as the sliders show them.
 */
export function svm(kernel: 'linear' | 'rbf', p: { C?: number; gamma?: number }): Trainable {
  const C = Math.pow(10, p.C ?? 1);
  const gamma = Math.pow(10, p.gamma ?? 1);
  const K = kernel === 'linear'
    ? (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1]
    : (a: Vec, b: Vec) => Math.exp(-gamma * ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2));
  const map = (x: number, y: number): Vec => [x * 2 - 1, y * 2 - 1];
  let sv: Array<{ x: Vec; w: number }> = [], svSamples: Sample[] = [], b = 0;
  const decision = (x: number, y: number): number => {
    const q = map(x, y);
    let s = b;
    for (const v of sv) s += v.w * K(v.x, q);
    return s;
  };
  return {
    fit(t) {
      const X = t.map(q => map(q.x, q.y)), Y = t.map(q => (q.c ? 1 : -1)), n = X.length, r = rng(7);
      const Kc = new Float64Array(n * n);
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) Kc[i * n + j] = K(X[i], X[j]);
      const a = new Float64Array(n);
      b = 0;
      let passes = 0, iter = 0;
      // F[k] caches the current decision value for training point k, so each error costs O(1) and an update costs O(n)
      const F = new Float64Array(n);
      const f = (i: number) => F[i];
      while (passes < 8 && iter++ < 150) {
        let changed = 0;
        for (let i = 0; i < n; i++) {
          const Ei = f(i) - Y[i];
          if (!((Y[i] * Ei < -1e-3 && a[i] < C) || (Y[i] * Ei > 1e-3 && a[i] > 0))) continue;
          let j = Math.floor(r() * (n - 1));
          if (j >= i) j++;
          const Ej = f(j) - Y[j], ai = a[i], aj = a[j];
          const L = Y[i] !== Y[j] ? Math.max(0, aj - ai) : Math.max(0, ai + aj - C);
          const H = Y[i] !== Y[j] ? Math.min(C, C + aj - ai) : Math.min(C, ai + aj);
          if (L === H) continue;
          const eta = 2 * Kc[i * n + j] - Kc[i * n + i] - Kc[j * n + j];
          if (eta >= 0) continue;
          const nj = Math.min(H, Math.max(L, aj - (Y[j] * (Ei - Ej)) / eta));
          if (Math.abs(nj - aj) < 1e-5) continue;
          const ni = ai + Y[i] * Y[j] * (aj - nj);
          const b1 = b - Ei - Y[i] * (ni - ai) * Kc[i * n + i] - Y[j] * (nj - aj) * Kc[i * n + j];
          const b2 = b - Ej - Y[i] * (ni - ai) * Kc[i * n + j] - Y[j] * (nj - aj) * Kc[j * n + j];
          a[i] = ni; a[j] = nj;
          const nb = ni > 0 && ni < C ? b1 : nj > 0 && nj < C ? b2 : (b1 + b2) / 2;
          const di = Y[i] * (ni - ai), dj = Y[j] * (nj - aj), db = nb - b;
          for (let k = 0; k < n; k++) F[k] += di * Kc[i * n + k] + dj * Kc[j * n + k] + db;
          b = nb;
          changed++;
        }
        passes = changed ? 0 : passes + 1;
      }
      sv = [];
      svSamples = [];
      for (let i = 0; i < n; i++) {
        if (a[i] > 1e-6) sv.push({ x: X[i], w: a[i] * Y[i] });
        if (a[i] > 1e-5) svSamples.push(t[i]);
      }
    },
    predict(x, y) {
      return sigmoid(2.5 * decision(x, y));
    },
    margin: decision,
    supportVectors: () => svSamples,
    ...(kernel === 'rbf' ? { gamma } : {}),
  };
}
