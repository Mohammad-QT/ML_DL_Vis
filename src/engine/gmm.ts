import { clusterPoints, initKMeans, type Sample } from './clustering';
import { gauss, rng } from './random';

export const GMM_PRESETS = ['stretched', 'overlap', 'three', 'uneven'] as const;
export type GmmPreset = (typeof GMM_PRESETS)[number];

export interface GaussianComponent {
  weight: number;
  meanX: number;
  meanY: number;
  covXX: number;
  covXY: number;
  covYY: number;
}

export interface EllipseGeometry {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  angleDeg: number;
}

export interface GmmState {
  components: GaussianComponent[];
  responsibilities: number[][];
  labels: number[];
  logLikelihood: number;
  history: number[];
  iteration: number;
  converged: boolean;
}

const REG = 2e-4;
const MAX_ITERS = 60;
const EPS = 1e-4;

export function gmmPoints(preset: GmmPreset): Sample[] {
  const random = rng(107);
  const bound = (v: number) => Math.max(0.04, Math.min(0.96, v));

  if (preset === 'stretched') {
    const specs = [
      { cx: 0.28, cy: 0.34, sx: 0.13, sy: 0.028, angle: 0.62, n: 26 },
      { cx: 0.62, cy: 0.52, sx: 0.14, sy: 0.03, angle: 0.62, n: 26 },
      { cx: 0.48, cy: 0.80, sx: 0.13, sy: 0.026, angle: -0.32, n: 22 },
    ];
    return specs.flatMap(({ cx, cy, sx, sy, angle, n }) => {
      const ca = Math.cos(angle);
      const sa = Math.sin(angle);
      return Array.from({ length: n }, () => {
        const u = gauss(random) * sx;
        const v = gauss(random) * sy;
        return {
          x: bound(cx + u * ca - v * sa),
          y: bound(cy + u * sa + v * ca),
        };
      });
    });
  }

  if (preset === 'overlap') {
    const specs = [
      { cx: 0.36, cy: 0.46, sx: 0.11, sy: 0.085, n: 32 },
      { cx: 0.61, cy: 0.52, sx: 0.10, sy: 0.095, n: 32 },
      { cx: 0.48, cy: 0.26, sx: 0.085, sy: 0.06, n: 20 },
    ];
    return specs.flatMap(({ cx, cy, sx, sy, n }) =>
      Array.from({ length: n }, () => ({
        x: bound(cx + gauss(random) * sx),
        y: bound(cy + gauss(random) * sy),
      })),
    );
  }

  return clusterPoints(preset);
}

function logGaussian2D(x: number, y: number, c: GaussianComponent): number {
  const det = Math.max(1e-10, c.covXX * c.covYY - c.covXY * c.covXY);
  const dx = x - c.meanX;
  const dy = y - c.meanY;
  const invXX = c.covYY / det;
  const invYY = c.covXX / det;
  const invXY = -c.covXY / det;
  const quad = dx * dx * invXX + 2 * dx * dy * invXY + dy * dy * invYY;
  return -0.5 * (Math.log(2 * Math.PI * 2 * Math.PI * det) + quad);
}

function eStep(points: readonly Sample[], components: readonly GaussianComponent[]) {
  const k = components.length;
  const responsibilities: number[][] = [];
  const labels: number[] = [];
  let logLikelihood = 0;

  for (const p of points) {
    const logProbs = components.map(c => Math.log(Math.max(1e-12, c.weight)) + logGaussian2D(p.x, p.y, c));
    const maxLog = Math.max(...logProbs);
    const exps = logProbs.map(lp => Math.exp(lp - maxLog));
    const sum = exps.reduce((a, b) => a + b, 0);
    const row = sum > 0 ? exps.map(v => v / sum) : Array.from({ length: k }, () => 1 / k);
    responsibilities.push(row);
    logLikelihood += maxLog + Math.log(Math.max(1e-12, sum));

    let best = 0;
    for (let j = 1; j < k; j++) {
      if (row[j] > row[best]) best = j;
    }
    labels.push(best);
  }

  return { responsibilities, labels, logLikelihood };
}

export function predictGmmProba(point: Sample, components: readonly GaussianComponent[]): number[] {
  if (!components.length) return [];
  const logProbs = components.map(c => Math.log(Math.max(1e-12, c.weight)) + logGaussian2D(point.x, point.y, c));
  const maxLog = Math.max(...logProbs);
  const exps = logProbs.map(lp => Math.exp(lp - maxLog));
  const sum = exps.reduce((a, b) => a + b, 0);
  return sum > 0 ? exps.map(v => v / sum) : components.map(() => 1 / components.length);
}

export function initGmm(points: readonly Sample[], k: number, seed: number): GmmState {
  const count = Math.min(points.length, Math.max(1, Math.floor(k)));
  if (!points.length) {
    return { components: [], responsibilities: [], labels: [], logLikelihood: 0, history: [], iteration: 0, converged: true };
  }
  const km = initKMeans(points, count, seed);
  const components: GaussianComponent[] = km.centers.map(center => ({
    weight: 1 / count,
    meanX: center.x,
    meanY: center.y,
    covXX: 0.014,
    covXY: 0,
    covYY: 0.014,
  }));
  const { responsibilities, labels, logLikelihood } = eStep(points, components);
  return {
    components,
    responsibilities,
    labels,
    logLikelihood,
    history: [logLikelihood],
    iteration: 0,
    converged: false,
  };
}

export function stepGmm(points: readonly Sample[], state: GmmState): GmmState {
  if (state.converged || !points.length || !state.components.length) return state;
  const n = points.length;

  // M-step: update weights, means, and full 2x2 covariances from responsibilities.
  const nextComponents: GaussianComponent[] = state.components.map((prev, j) => {
    let nk = 0;
    let sx = 0;
    let sy = 0;
    for (let i = 0; i < n; i++) {
      const r = state.responsibilities[i][j];
      nk += r;
      sx += r * points[i].x;
      sy += r * points[i].y;
    }
    if (nk < 1e-6) return prev;

    const meanX = sx / nk;
    const meanY = sy / nk;
    let cxx = 0;
    let cxy = 0;
    let cyy = 0;
    for (let i = 0; i < n; i++) {
      const r = state.responsibilities[i][j];
      const dx = points[i].x - meanX;
      const dy = points[i].y - meanY;
      cxx += r * dx * dx;
      cxy += r * dx * dy;
      cyy += r * dy * dy;
    }
    return {
      weight: nk / n,
      meanX,
      meanY,
      covXX: cxx / nk + REG,
      covXY: cxy / nk,
      covYY: cyy / nk + REG,
    };
  });

  const { responsibilities, labels, logLikelihood } = eStep(points, nextComponents);
  const iteration = state.iteration + 1;
  const converged = iteration >= MAX_ITERS || Math.abs(logLikelihood - state.logLikelihood) < EPS;
  return {
    components: nextComponents,
    responsibilities,
    labels,
    logLikelihood,
    history: [...state.history, logLikelihood],
    iteration,
    converged,
  };
}

export function runGmm(points: readonly Sample[], state: GmmState): GmmState {
  let current = state;
  while (!current.converged) current = stepGmm(points, current);
  return current;
}

/** Closed-form 1-sigma ellipse geometry from a 2x2 symmetric covariance matrix. */
export function componentEllipse(c: GaussianComponent): EllipseGeometry {
  const trace = c.covXX + c.covYY;
  const diff = c.covXX - c.covYY;
  const disc = Math.sqrt(Math.max(0, diff * diff + 4 * c.covXY * c.covXY));
  const l1 = Math.max(REG, 0.5 * (trace + disc));
  const l2 = Math.max(REG, 0.5 * (trace - disc));
  const angleRad = 0.5 * Math.atan2(2 * c.covXY, diff);
  return {
    cx: c.meanX,
    cy: c.meanY,
    rx: Math.sqrt(l1),
    ry: Math.sqrt(l2),
    angleDeg: (angleRad * 180) / Math.PI,
  };
}
