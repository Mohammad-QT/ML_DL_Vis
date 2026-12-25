import { defineScene, type SceneApi } from '../scene';
import { label, line } from './svg';

const BX = 36;
const BY = 54;
const BW = 328;
const BH = 194;

const TRAIN_PTS: Array<[number, number, 0 | 1]> = [
  [0.14, 0.28, 0], [0.22, 0.52, 0], [0.30, 0.22, 0], [0.34, 0.64, 0], [0.41, 0.36, 0],
  [0.60, 0.68, 1], [0.68, 0.42, 1], [0.74, 0.78, 1], [0.82, 0.54, 1], [0.86, 0.26, 1],
];

const TEST_PTS: Array<[number, number, 0 | 1]> = [
  [0.24, 0.76, 0], [0.38, 0.16, 0],
  [0.64, 0.28, 1], [0.78, 0.80, 1],
];

const px = (x: number) => BX + x * BW;
const py = (y: number) => BY + (1 - y) * BH;
const delay = (el: SVGElement, ms: number) => el.style.setProperty('--delay', `${ms}ms`);

export default function startScene() {
  let badge: SVGTextElement;
  let regionA: SVGPolygonElement;
  let regionB: SVGPolygonElement;
  let boundary: SVGLineElement;
  let trainDots: SVGCircleElement[] = [];
  let testGroups: SVGGElement[] = [];
  let scoreCard: SVGGElement;

  function applyFrame(i: number, api: SceneApi, rewinding = false) {
    const { t } = api;

    const showBoundary = i >= 1 && !rewinding;
    delay(regionA, i === 1 ? 180 : 0);
    delay(regionB, i === 1 ? 180 : 0);
    regionA.setAttribute('opacity', showBoundary ? '0.12' : '0');
    regionB.setAttribute('opacity', showBoundary ? '0.12' : '0');

    delay(boundary, i === 1 ? 80 : 0);
    boundary.setAttribute('stroke-dashoffset', showBoundary ? '0' : '1');
    boundary.setAttribute('opacity', showBoundary ? '1' : '0');

    trainDots.forEach((dot, idx) => {
      delay(dot, i === 2 ? idx * 45 : 0);
      const emph = i === 2;
      dot.setAttribute('r', emph ? '6.5' : '5.5');
      dot.setAttribute('opacity', i === 3 ? '0.45' : '1');
    });

    testGroups.forEach((g, idx) => {
      delay(g, i === 3 ? 160 + idx * 120 : 0);
      g.setAttribute('opacity', i === 3 ? '1' : '0');
    });

    delay(scoreCard, i === 3 ? 520 : 0);
    scoreCard.setAttribute('opacity', i === 3 ? '1' : '0');

    delay(badge, i === 0 ? 150 : 200);
    badge.textContent =
      i === 0 ? `${t('classA')} / ${t('classB')}`
      : i === 1 ? t('line')
      : i === 2 ? t('train')
      : t('test');
    badge.setAttribute('fill', i === 3 ? 'var(--ok)' : i === 2 ? 'var(--a)' : 'var(--ink)');
    badge.setAttribute('opacity', rewinding ? '0' : '1');
  }

  return defineScene({
    frames: 4,
    setup(api) {
      const { el, svg, t } = api;

      // Top legend pills
      const legA = el('g');
      el('circle', { cx: 44, cy: 30, r: 5, fill: 'var(--a)' }, legA);
      label(api, legA, 55, 35, t('classA'), { 'font-size': 13, fill: 'var(--muted)' });

      const legB = el('g');
      el('circle', { cx: 138, cy: 30, r: 5, fill: 'var(--b)' }, legB);
      label(api, legB, 149, 35, t('classB'), { 'font-size': 13, fill: 'var(--muted)' });

      badge = label(api, svg, BX + BW, 35, '', {
        'text-anchor': 'end', 'font-size': 14, 'font-weight': 700, opacity: 0, class: 'scene-tween',
      });

      // Board sheet + light grid
      el('rect', { x: BX, y: BY, width: BW, height: BH, rx: 10, fill: 'var(--sheet)', stroke: 'var(--rule)', 'stroke-width': 1.5 });
      const grid = el('g');
      for (let k = 1; k < 4; k++) {
        line(api, grid, BX + (BW * k) / 4, BY, BX + (BW * k) / 4, BY + BH);
        line(api, grid, BX, BY + (BH * k) / 4, BX + BW, BY + (BH * k) / 4);
      }

      const defs = el('defs');
      const clip = el('clipPath', { id: 'start-board-clip' }, defs);
      el('rect', { x: BX, y: BY, width: BW, height: BH, rx: 10 }, clip);
      const clipped = el('g', { 'clip-path': 'url(#start-board-clip)' });

      // Shaded regions split diagonally around x ≈ 0.5
      const topX = px(0.57);
      const botX = px(0.45);
      regionA = el('polygon', {
        points: `${BX},${BY} ${topX},${BY} ${botX},${BY + BH} ${BX},${BY + BH}`,
        fill: 'var(--a)', opacity: 0, class: 'scene-tween',
      }, clipped);
      regionB = el('polygon', {
        points: `${topX},${BY} ${BX + BW},${BY} ${BX + BW},${BY + BH} ${botX},${BY + BH}`,
        fill: 'var(--b)', opacity: 0, class: 'scene-tween',
      }, clipped);
      boundary = el('line', {
        x1: botX, y1: BY + BH, x2: topX, y2: BY,
        stroke: 'var(--ink)', 'stroke-width': 2.5, 'stroke-linecap': 'round',
        pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1, opacity: 0, class: 'scene-tween scene-slow',
      }, clipped);

      // Filled training dots
      const ptsLayer = el('g');
      trainDots = TRAIN_PTS.map(([x, y, c]) => el('circle', {
        cx: px(x), cy: py(y), r: 5.5,
        fill: c === 0 ? 'var(--a)' : 'var(--b)',
        stroke: 'var(--sheet)', 'stroke-width': 1.5, class: 'scene-tween',
      }, ptsLayer));

      // Ringed test dots
      testGroups = TEST_PTS.map(([x, y, c]) => {
        const g = el('g', { opacity: 0, class: 'scene-tween' }, ptsLayer);
        el('circle', {
          cx: px(x), cy: py(y), r: 9,
          fill: 'var(--sheet)', stroke: 'var(--ink)', 'stroke-width': 2,
        }, g);
        el('circle', {
          cx: px(x), cy: py(y), r: 4.5,
          fill: c === 0 ? 'var(--a)' : 'var(--b)',
        }, g);
        return g;
      });

      // Bottom score pill shown on frame 3
      scoreCard = el('g', { opacity: 0, class: 'scene-tween' });
      el('rect', {
        x: 92, y: 260, width: 216, height: 28, rx: 9,
        fill: 'var(--sheet)', stroke: 'var(--ok)', 'stroke-width': 1.75,
      }, scoreCard);
      label(api, scoreCard, 146, 279, `${t('train')} 96%`, {
        'text-anchor': 'middle', 'font-size': 12.5, fill: 'var(--muted)', class: 'scene-value',
      });
      label(api, scoreCard, 254, 279, `${t('test')} 88%`, {
        'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 700, fill: 'var(--ok)', class: 'scene-value',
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
