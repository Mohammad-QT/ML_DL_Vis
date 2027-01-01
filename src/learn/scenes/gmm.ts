import { defineScene, type SceneApi } from '../scene';
import { label, line } from './svg';

interface OvalSpec {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  angle: number;
}

const colors = ['var(--a)', 'var(--b)'];

const clusterA: Array<[number, number]> = [
  [84, 178], [102, 162], [118, 146], [134, 132], [150, 118],
  [96, 186], [122, 160], [146, 138], [166, 122], [178, 108],
];
const clusterB: Array<[number, number]> = [
  [216, 182], [234, 170], [254, 158], [272, 146], [292, 134],
  [228, 198], [250, 182], [276, 168], [302, 150], [316, 138],
];
// Two borderline points in the overlap zone
const softPts: Array<[number, number]> = [
  [186, 152],
  [198, 164],
];

const stageOvals: Record<0 | 1 | 2, [OvalSpec, OvalSpec]> = {
  // Initial round guesses
  0: [
    { cx: 140, cy: 152, rx: 44, ry: 44, angle: 0 },
    { cx: 256, cy: 162, rx: 44, ry: 44, angle: 0 },
  ],
  // Mid-EM stretch & tilt
  1: [
    { cx: 132, cy: 148, rx: 58, ry: 28, angle: -34 },
    { cx: 262, cy: 162, rx: 58, ry: 28, angle: -28 },
  ],
  // Converged ellipses hugging the stretched clusters
  2: [
    { cx: 130, cy: 148, rx: 66, ry: 22, angle: -38 },
    { cx: 266, cy: 162, rx: 68, ry: 23, angle: -30 },
  ],
};

export default function gmmScene() {
  let outerOvals: SVGEllipseElement[] = [];
  let innerOvals: SVGEllipseElement[] = [];
  let dotA: SVGCircleElement[] = [];
  let dotB: SVGCircleElement[] = [];
  let dotSoft: SVGCircleElement[] = [];
  let softHalo: SVGCircleElement[] = [];
  let callout: SVGGElement;
  let statusText: SVGTextElement;

  const setOval = (el: SVGEllipseElement, spec: OvalSpec, scale: number) => {
    el.setAttribute('cx', String(spec.cx));
    el.setAttribute('cy', String(spec.cy));
    el.setAttribute('rx', String(spec.rx * scale));
    el.setAttribute('ry', String(spec.ry * scale));
    el.setAttribute('transform', `rotate(${spec.angle} ${spec.cx} ${spec.cy})`);
  };

  function applyFrame(i: number, api: SceneApi) {
    const ovalIdx: 0 | 1 | 2 = i <= 1 ? 0 : i === 2 ? 1 : 2;
    const specs = stageOvals[ovalIdx];
    specs.forEach((s, idx) => {
      setOval(outerOvals[idx], s, 1.45);
      setOval(innerOvals[idx], s, 0.85);
      outerOvals[idx].setAttribute('opacity', '1');
      innerOvals[idx].setAttribute('opacity', '1');
    });

    if (i === 0) {
      dotA.forEach(d => d.setAttribute('fill', 'var(--muted)'));
      dotB.forEach(d => d.setAttribute('fill', 'var(--muted)'));
      dotSoft.forEach(d => d.setAttribute('fill', 'var(--muted)'));
      softHalo.forEach(h => h.setAttribute('opacity', '0'));
      callout.setAttribute('opacity', '0');
      statusText.textContent = api.t('init');
      return;
    }

    dotA.forEach(d => d.setAttribute('fill', colors[0]));
    dotB.forEach(d => d.setAttribute('fill', colors[1]));
    dotSoft.forEach(d => d.setAttribute('fill', 'var(--hl)'));

    if (i === 1) {
      softHalo.forEach(h => h.setAttribute('opacity', '1'));
      callout.setAttribute('opacity', '1');
      statusText.textContent = api.t('estep');
      return;
    }

    if (i === 2) {
      softHalo.forEach(h => h.setAttribute('opacity', '0.85'));
      callout.setAttribute('opacity', '0');
      statusText.textContent = api.t('mstep');
      return;
    }

    softHalo.forEach(h => h.setAttribute('opacity', '1'));
    callout.setAttribute('opacity', '1');
    statusText.textContent = api.t('done');
  }

  return defineScene({
    frames: 4,
    setup(api) {
      const { el, svg, t } = api;
      const grid = el('g');
      for (let x = 35; x <= 365; x += 30) line(api, grid, x, 52, x, 242);
      for (let y = 52; y <= 242; y += 38) line(api, grid, 35, y, 365, y);

      label(api, svg, 35, 33, t('k'), { class: 'scene-value', 'font-size': 15, 'font-weight': 700 });
      statusText = label(api, svg, 365, 33, '', {
        'text-anchor': 'end', 'font-size': 14.5, 'font-weight': 700, fill: 'var(--a)',
      });

      const ovalLayer = el('g');
      const dotsLayer = el('g');
      const calloutLayer = el('g');

      outerOvals = colors.map(col => el('ellipse', {
        fill: col, 'fill-opacity': 0.09, stroke: col, 'stroke-width': 1.5, 'stroke-dasharray': '4 3',
        class: 'scene-tween scene-slow',
      }, ovalLayer));

      innerOvals = colors.map(col => el('ellipse', {
        fill: col, 'fill-opacity': 0.17, stroke: col, 'stroke-width': 2.2,
        class: 'scene-tween scene-slow',
      }, ovalLayer));

      const mkDot = ([x, y]: [number, number]) => el('circle', {
        cx: x, cy: y, r: 5, fill: 'var(--muted)', stroke: 'var(--paper)', 'stroke-width': 1.4, class: 'scene-tween',
      }, dotsLayer);

      dotA = clusterA.map(mkDot);
      dotB = clusterB.map(mkDot);

      softHalo = softPts.map(([x, y]) => el('circle', {
        cx: x, cy: y, r: 9.5, fill: 'none', stroke: 'var(--hl)', 'stroke-width': 2.2, opacity: 0, class: 'scene-tween',
      }, dotsLayer));
      dotSoft = softPts.map(mkDot);

      callout = el('g', { opacity: 0, class: 'scene-tween' }, calloutLayer);
      el('rect', {
        x: 132, y: 204, width: 132, height: 28, rx: 8,
        fill: 'var(--sheet)', stroke: 'var(--hl)', 'stroke-width': 1.8,
      }, callout);
      label(api, callout, 198, 222, t('split'), {
        'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 700, class: 'scene-value',
      });

      // Legend
      el('circle', { cx: 42, cy: 269, r: 5, fill: 'var(--hl)', stroke: 'var(--ink)', 'stroke-width': 1.4 }, svg);
      label(api, svg, 56, 274, t('soft'), { fill: 'var(--muted)', 'font-size': 13.5 });

      applyFrame(0, api);
    },
    frame(i, api) {
      applyFrame(i, api);
    },
    before(i, api) {
      applyFrame(Math.max(0, i - 1), api);
    },
  });
}
