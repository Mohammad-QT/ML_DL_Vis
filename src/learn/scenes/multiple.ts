import { defineScene, type SceneApi } from '../scene';
import { label, line } from './svg';

const delay = (el: SVGElement, ms: number) => el.style.setProperty('--delay', `${ms}ms`);

export default function multipleScene() {
  let heading: SVGTextElement;
  let encodeGroup: SVGGElement;
  let caStrike: SVGLineElement;
  let weightsGroup: SVGGElement;
  let weightLinks: SVGPathElement[] = [];
  let sumGroup: SVGGElement;
  let segBars: SVGRectElement[] = [];
  let totalPill: SVGGElement;
  let fitGroup: SVGGElement;
  let resBars: SVGRectElement[] = [];
  let fitBadge: SVGTextElement;

  function applyFrame(i: number, api: SceneApi, rewinding = false) {
    const { t } = api;
    heading.textContent =
      i === 0 ? t('encode')
      : i === 1 ? t('weights')
      : i === 2 ? t('sum')
      : t('fit');

    encodeGroup.setAttribute('opacity', i <= 1 && !rewinding ? '1' : '0');
    delay(caStrike, i === 0 ? 450 : 0);
    caStrike.setAttribute('stroke-dashoffset', i === 0 && !rewinding ? '0' : '1');

    const showW = i === 1 && !rewinding;
    weightsGroup.setAttribute('opacity', showW ? '1' : '0');
    weightLinks.forEach((p, idx) => {
      delay(p, showW ? 150 + idx * 90 : 0);
      p.setAttribute('stroke-dashoffset', showW ? '0' : '1');
    });

    const showSum = i === 2 && !rewinding;
    sumGroup.setAttribute('opacity', showSum ? '1' : '0');
    segBars.forEach((bar, idx) => {
      delay(bar, showSum ? 120 + idx * 140 : 0);
      bar.style.transform = showSum ? 'scaleX(1)' : 'scaleX(0)';
    });
    delay(totalPill, showSum ? 720 : 0);
    totalPill.setAttribute('opacity', showSum ? '1' : '0');

    const showFit = i === 3 && !rewinding;
    fitGroup.setAttribute('opacity', showFit ? '1' : '0');
    const finalHeights = [18, 12, 22, 10, 16];
    const startHeights = [62, 48, 74, 40, 54];
    resBars.forEach((bar, idx) => {
      const h = showFit ? finalHeights[idx] : startHeights[idx];
      delay(bar, showFit ? 220 + idx * 70 : 0);
      bar.setAttribute('y', String(226 - h));
      bar.setAttribute('height', String(h));
      bar.setAttribute('fill', showFit ? 'var(--ok)' : 'var(--bad)');
    });
    delay(fitBadge, showFit ? 650 : 0);
    fitBadge.setAttribute('opacity', showFit ? '1' : '0');
  }

  return defineScene({
    frames: 4,
    setup(api) {
      const { el, svg, t } = api;

      heading = label(api, svg, 200, 32, '', {
        'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700,
      });

      // Frame 0 & 1: Input columns + dummy encoding (CA dropped as baseline)
      encodeGroup = el('g', { class: 'scene-tween' });
      const cols = [
        { x: 26, w: 68, title: 'R&D', val: '50', stroke: 'var(--a)' },
        { x: 102, w: 68, title: 'Mkt', val: '30', stroke: 'var(--a)' },
        { x: 178, w: 62, title: 'NY', val: '1', stroke: 'var(--b)' },
        { x: 248, w: 62, title: 'FL', val: '0', stroke: 'var(--rule)' },
        { x: 318, w: 58, title: 'CA', val: t('baseline'), stroke: 'var(--muted)' },
      ];
      cols.forEach((col, idx) => {
        el('rect', {
          x: col.x, y: 66, width: col.w, height: 64, rx: 10,
          fill: 'var(--sheet)', stroke: col.stroke, 'stroke-width': 1.75,
          opacity: idx === 4 ? '0.55' : '1',
        }, encodeGroup);
        label(api, encodeGroup, col.x + col.w / 2, 91, col.title, {
          'text-anchor': 'middle', 'font-size': 13, fill: 'var(--muted)', 'font-weight': 700,
        });
        label(api, encodeGroup, col.x + col.w / 2, 114, col.val, {
          'text-anchor': 'middle', 'font-size': idx === 4 ? 10.5 : 15, 'font-weight': 700, class: idx === 4 ? '' : 'scene-value',
        });
      });
      caStrike = line(api, encodeGroup, 326, 98, 368, 98, {
        stroke: 'var(--bad)', 'stroke-width': 2.2, pathLength: 1, 'stroke-dasharray': '1 1', 'stroke-dashoffset': 1, class: 'scene-tween',
      });

      // Frame 1: Weight pills + connectors
      weightsGroup = el('g', { opacity: 0, class: 'scene-tween' });
      const wPills = [
        { x: 26, w: 68, lbl: '× 0.75', cx: 60 },
        { x: 102, w: 68, lbl: '× 0.06', cx: 136 },
        { x: 178, w: 62, lbl: '× −4', cx: 209 },
        { x: 248, w: 62, lbl: '× +3', cx: 279 },
      ];
      weightLinks = wPills.map(wp => el('path', {
        d: `M ${wp.cx} 134 L ${wp.cx} 174`,
        fill: 'none', stroke: 'var(--ink)', 'stroke-width': 2, pathLength: 1,
        'stroke-dasharray': '1 1', 'stroke-dashoffset': 1, class: 'scene-tween',
      }, weightsGroup));
      wPills.forEach(wp => {
        el('rect', {
          x: wp.x, y: 176, width: wp.w, height: 34, rx: 9,
          fill: 'var(--sheet)', stroke: 'var(--hl)', 'stroke-width': 2,
        }, weightsGroup);
        label(api, weightsGroup, wp.cx, 198, wp.lbl, {
          'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, class: 'scene-value',
        });
      });
      el('rect', {
        x: 118, y: 230, width: 164, height: 32, rx: 10,
        fill: 'var(--paper)', stroke: 'var(--rule)', 'stroke-width': 1.5,
      }, weightsGroup);
      label(api, weightsGroup, 200, 251, `+ ${t('intercept')} (20)`, {
        'text-anchor': 'middle', 'font-size': 13, 'font-weight': 600,
      });

      // Frame 2: Horizontal stacked contribution bars
      sumGroup = el('g', { opacity: 0, class: 'scene-tween' });
      const rows = [
        { y: 74, w: 72, color: 'var(--muted)', lbl: t('intercept'), val: '+20' },
        { y: 116, w: 148, color: 'var(--a)', lbl: 'R&D', val: '+37.5' },
        { y: 158, w: 26, color: 'var(--a)', lbl: 'Mkt', val: '+1.8' },
        { y: 200, w: 34, color: 'var(--b)', lbl: 'NY', val: '−4.0' },
      ];
      segBars = rows.map(r => {
        label(api, sumGroup, 102, r.y + 18, r.lbl, {
          'text-anchor': 'end', 'font-size': 13.5, fill: 'var(--muted)',
        });
        const bar = el('rect', {
          x: 114, y: r.y, width: r.w, height: 26, rx: 6,
          fill: r.color, opacity: '0.9', class: 'scene-tween scene-slow',
        }, sumGroup);
        bar.style.transformOrigin = '114px 0px';
        bar.style.transform = 'scaleX(0)';
        label(api, sumGroup, 122 + r.w, r.y + 18, r.val, {
          'font-size': 13.5, 'font-weight': 700, class: 'scene-value',
        });
        return bar;
      });
      totalPill = el('g', { opacity: 0, class: 'scene-tween' }, sumGroup);
      el('rect', {
        x: 114, y: 244, width: 172, height: 34, rx: 10,
        fill: 'var(--sheet)', stroke: 'var(--ok)', 'stroke-width': 2.2,
      }, totalPill);
      label(api, totalPill, 200, 266, 'ŷ = 55.3', {
        'text-anchor': 'middle', 'font-size': 15.5, 'font-weight': 700, fill: 'var(--ok)', class: 'scene-value',
      });

      // Frame 3: Residual bars shrinking together as weights fit jointly
      fitGroup = el('g', { opacity: 0, class: 'scene-tween' });
      line(api, fitGroup, 58, 226, 342, 226, { stroke: 'var(--ink)', 'stroke-width': 2 });
      resBars = [82, 134, 186, 238, 290].map(x => el('rect', {
        x, y: 164, width: 28, height: 62, rx: 6, fill: 'var(--bad)', opacity: '0.85', class: 'scene-tween scene-slow',
      }, fitGroup));
      fitBadge = label(api, fitGroup, 200, 262, 'min Σ(yᵢ − ŷᵢ)²', {
        'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: 'var(--ok)', opacity: 0, class: 'scene-value scene-tween',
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
