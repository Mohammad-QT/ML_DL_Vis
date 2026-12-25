import type { Model, Sample } from './types';

/** Accuracy in [0, 1], or null when there are no points to score. */
export function score(model: Model, pts: Sample[]): number | null {
  if (!pts.length) return null;
  let ok = 0;
  for (const p of pts) if ((model.predict(p.x, p.y) > 0.5 ? 1 : 0) === p.c) ok++;
  return ok / pts.length;
}

export interface Confusion { tp: number; fp: number; fn: number; tn: number }

/** Confusion matrix where class 1 is positive and class 0 is negative. */
export function confusion(model: Model, pts: Sample[]): Confusion {
  let tp = 0, fp = 0, fn = 0, tn = 0;
  for (const p of pts) {
    const pred = model.predict(p.x, p.y) > 0.5 ? 1 : 0;
    if (pred === 1 && p.c === 1) tp++;
    else if (pred === 1 && p.c === 0) fp++;
    else if (pred === 0 && p.c === 1) fn++;
    else tn++;
  }
  return { tp, fp, fn, tn };
}

export const pct = (v: number | null): string => (v == null ? '–' : `${Math.round(v * 100)}%`);
