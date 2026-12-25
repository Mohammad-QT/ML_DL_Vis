import { fitReg } from '../../engine/regression';
import type { Label, Sample } from '../../engine/types';
import { defineScene, type SceneApi } from '../scene';
import { label, line } from './svg';

const BX = 36;
const BY = 52;
const BW = 328;
const BH = 196;

const SAMPLES: Sample[] = [
  { x: 0.12, y: 0.24, c: 0 as Label },
  { x: 0.24, y: 0.41, c: 0 as Label },
  { x: 0.36, y: 0.33, c: 0 as Label },
  { x: 0.50, y: 0.56, c: 0 as Label },
  { x: 0.64, y: 0.61, c: 0 as Label },
  { x: 0.78, y: 0.72, c: 0 as Label },
  { x: 0.89, y: 0.84, c: 0 as Label },
];

const px = (x: number) => BX + x * BW;
const py = (y: number) => BY + (1 - y) * BH;
const delay = (el: SVGElement, ms: number) => el.style.setProperty('--delay', `${ms}ms`);

export default function linearScene() {
  const ols = fitReg('linear', {}, SAMPLES);
  const guess = (x: number) => 0.58 - 0.12 * (x - 0.5) + 0.06 * Math.sign(0); // tilted flat guess
  const badLine = (x: number) => 0.52 + 0.14 * (x - 0.5);
  const queryX = 0.72;
  const queryY = ols.predict(queryX);

  const errOf = (fn: (x: number) => number) =>
    SAMPLES.reduce((s, p) => s + (p.y - fn(p.x)) ** 2, 0);

  let badge: SVGTextElement;
  let lineEl: SVGLineElement;
  let residBars: SVGLineElement[] = [];
  let badSquares: SVGRectElement[] = [];
  let goodSquares: SVGRectElement[] = [];
  let errBadge: SVGGElement;
  let errText: SVGTextElement;
  let queryGroup: SVGGElement;
  let queryDot: SVGCircleElement;
  let qVert: SVGLineElement;
  let qHorz: SVGLineElement;

  function applyFrame(i: number, api: SceneApi, rewinding = false) {
    const { t } = api;
    const isGood = i >= 2;
    const fn = isGood ? ols.predict : badLine;

    delay(lineEl, i === 2 ? 120 : 0);
    lineEl.setAttribute('x1', String(px(0.04)));
    lineEl.setAttribute('y1', String(py(fn(0.04))));
    lineEl.setAttribute('x2', String(px(0.96)));
    lineEl.setAttribute('y2', String(py(fn(0.96))));
    lineEl.setAttribute('stroke', isGood ? 'var(--ok)' : 'var(--ink)');
    lineEl.setAttribute('opacity', rewinding ? '0.2' : '1');

    residBars.forEach((bar, idx) => {
      const s = SAMPLES[idx];
      delay(bar, i === 0 ? 180 + idx * 45 : 0);
      bar.setAttribute('y2', String(py(fn(s.x))));
      bar.setAttribute('stroke', isGood ? 'var(--ok)' : 'var(--bad)');
      bar.setAttribute('opacity', i === 3 || rewinding ? '0' : '0.85');
    });

    badSquares.forEach((sq, idx) => {
      delay(sq, i === 1 ? 120 + idx * 55 : 0);
      sq.setAttribute('opacity', i === 1 ? '0.28' : '0');
    });

    goodSquares.forEach((sq, idx) => {
      delay(sq, i === 2 ? 420 + idx * 45 : 0);
      sq.setAttribute('opacity', i === 2 ? '0.24' : '0');
    });

    const showErr = i === 1 || i === 2;
    delay(errBadge, showErr ? 450 : 0);
    errBadge.setAttribute('opacity', showErr ? '1' : '0');
    const sse = Math.round(errOf(isGood ? ols.predict : badLine) * 100);
    errText.textContent = `Σe² = ${sse}`;
    errText.setAttribute('fill', isGood ? 'var(--ok)' : 'var(--bad)');

    const isPred = i === 3;
    delay(queryGroup, 0);
    queryGroup.setAttribute('opacity', isPred ? '1' : '0');
    delay(qVert, isPred ? 150 : 0);
    qVert.setAttribute('stroke-dashoffset', isPred ? '0' : '1');
    delay(queryDot, isPred ? 550 : 0);
    queryDot.setAttribute('opacity', isPred ? '1' : '0');
    delay(qHorz, isPred ? 760 : 0);
    qHorz.setAttribute('stroke-dashoffset', isPred ? '0' : '1');

    delay(badge, 120);
    badge.textContent =
      i === 0 ? t('miss')
      : i === 1 ? t('squared')
      : i === 2 ? t('best')
      : t('predict');
    badge.setAttribute('fill', i === 2 ? 'var(--ok)' : i === 1 ? 'var(--bad)' : 'var(--ink)');
    badge.setAttribute('opacity', rewinding ? '0' : '1');
    void guess;
  }

  return defineScene({
    frames: 4,
    setup(api) {
      const { el, svg } = api;

      badge = label(api, svg, BX + BW, 34, '', {
        'text-anchor': 'end', 'font-size': 15, 'font-weight': 700, opacity: 0, class: 'scene-tween',
      });

      el('rect', { x: BX, y: BY, width: BW, height: BH, rx: 10, fill: 'var(--sheet)', stroke: 'var(--rule)', 'stroke-width': 1.5 });
      const grid = el('g');
      for (let k = 1; k < 4; k++) {
        line(api, grid, BX + (BW * k) / 4, BY, BX + (BW * k) / 4, BY + BH);
        line(api, grid, BX, BY + (BH * k) / 4, BX + BW, BY + (BH * k) / 4);
      }

      const defs = el('defs');
      const clip = el('clipPath', { id: 'lin-board-clip' }, defs);
      el('rect', { x: BX, y: BY, width: BW, height: BH, rx: 10 }, clip);
      const clipped = el('g', { 'clip-path': 'url(#lin-board-clip)' });

      const sqLayer = el('g', {}, clipped);
      const makeSquare = (s: Sample, fn: (x: number) => number, color: string) => {
        const y0 = py(s.y);
        const y1 = py(fn(s.x));
        const size = Math.max(4, Math.abs(y1 - y0));
        const top = Math.min(y0, y1);
        return el('rect', {
          x: px(s.x), y: top, width: size, height: size,
          fill: color, stroke: color, 'stroke-width': 1.2, opacity: 0, class: 'scene-tween',
        }, sqLayer);
      };
      badSquares = SAMPLES.map(s => makeSquare(s, badLine, 'var(--bad)'));
      goodSquares = SAMPLES.map(s => makeSquare(s, ols.predict, 'var(--ok)'));

      residBars = SAMPLES.map(s => line(api, clipped, px(s.x), py(s.y), px(s.x), py(badLine(s.x)), {
        stroke: 'var(--bad)', 'stroke-width': 2, opacity: 0, class: 'scene-tween scene-slow',
      }));

      lineEl = el('line', {
        x1: px(0.04), y1: py(badLine(0.04)), x2: px(0.96), y2: py(badLine(0.96)),
        stroke: 'var(--ink)', 'stroke-width': 2.6, 'stroke-linecap': 'round', class: 'scene-tween scene-slow',
      }, clipped);

      // Query guides for frame 3
      queryGroup = el('g', { opacity: 0, class: 'scene-tween' }, clipped);
      qVert = line(api, queryGroup, px(queryX), BY + BH, px(queryX), py(queryY), {
        stroke: 'var(--hl)', 'stroke-width': 2.2, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1, class: 'scene-tween',
      });
      qHorz = line(api, queryGroup, px(queryX), py(queryY), BX, py(queryY), {
        stroke: 'var(--hl)', 'stroke-width': 2.2, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1, class: 'scene-tween',
      });
      queryDot = el('circle', {
        cx: px(queryX), cy: py(queryY), r: 7, fill: 'var(--hl)', stroke: 'var(--ink)', 'stroke-width': 2, opacity: 0, class: 'scene-tween',
      }, queryGroup);

      // Data points
      const pts = el('g');
      SAMPLES.forEach(s => {
        el('circle', {
          cx: px(s.x), cy: py(s.y), r: 5, fill: 'var(--a)', stroke: 'var(--sheet)', 'stroke-width': 1.5,
        }, pts);
      });

      // Bottom SSE badge
      errBadge = el('g', { opacity: 0, class: 'scene-tween' });
      el('rect', {
        x: 138, y: 260, width: 124, height: 28, rx: 9,
        fill: 'var(--sheet)', stroke: 'var(--rule)', 'stroke-width': 1.5,
      }, errBadge);
      errText = label(api, errBadge, 200, 279, '', {
        'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 700, class: 'scene-value scene-tween',
      });

      applyFrame(0, api);
    },
    frame(i, api) {
      applyFrame(i, api);
    },
    before(i, api) {
      if (i === 0) applyFrame(0, api, true);
      else applyFrame(i - 1, api);
    },
  });
}
