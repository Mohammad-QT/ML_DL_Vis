import { defineScene, type SceneApi } from '../scene';
import { label, line } from './svg';

const delay = (el: SVGElement, ms: number) => el.style.setProperty('--delay', `${ms}ms`);

export default function sentimentScene() {
  let heading: SVGTextElement;
  let splitGroup: SVGGElement;
  let vocabRow: SVGGElement;
  let tallyGroup: SVGGElement;
  let smoothCell: SVGTextElement;
  let smoothPill: SVGGElement;
  let predGroup: SVGGElement;
  let probBar: SVGRectElement;
  let probText: SVGTextElement;
  let evalGroup: SVGGElement;
  let accBadge: SVGGElement;

  function applyFrame(i: number, api: SceneApi, rewinding = false) {
    const { t } = api;
    heading.textContent =
      i === 0 ? t('split')
      : i === 1 ? t('tally')
      : i === 2 ? t('predict')
      : t('eval');

    const showSplit = i === 0 && !rewinding;
    splitGroup.setAttribute('opacity', showSplit ? '1' : '0');
    delay(vocabRow, showSplit ? 420 : 0);
    vocabRow.setAttribute('opacity', showSplit ? '1' : '0');

    const showTally = i === 1 && !rewinding;
    tallyGroup.setAttribute('opacity', showTally ? '1' : '0');
    delay(smoothPill, showTally ? 420 : 0);
    smoothPill.setAttribute('opacity', showTally ? '1' : '0');
    delay(smoothCell, showTally ? 650 : 0);
    smoothCell.textContent = showTally ? '1' : '0';
    smoothCell.setAttribute('fill', showTally ? 'var(--ok)' : 'var(--bad)');

    const showPred = i === 2 && !rewinding;
    predGroup.setAttribute('opacity', showPred ? '1' : '0');
    delay(probBar, showPred ? 320 : 0);
    probBar.style.transform = showPred ? 'scaleX(1)' : 'scaleX(0.2)';
    delay(probText, showPred ? 680 : 0);
    probText.setAttribute('opacity', showPred ? '1' : '0');

    const showEval = i === 3 && !rewinding;
    evalGroup.setAttribute('opacity', showEval ? '1' : '0');
    delay(accBadge, showEval ? 480 : 0);
    accBadge.setAttribute('opacity', showEval ? '1' : '0');
  }

  return defineScene({
    frames: 4,
    setup(api) {
      const { el, svg, t } = api;

      heading = label(api, svg, 200, 32, '', {
        'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700,
      });

      // Frame 0: Split reviews into train / test & build vocab from train only
      splitGroup = el('g', { class: 'scene-tween' });
      el('rect', { x: 34, y: 64, width: 196, height: 112, rx: 12, fill: 'var(--sheet)', stroke: 'var(--a)', 'stroke-width': 2 }, splitGroup);
      label(api, splitGroup, 132, 92, 'Train (75%)', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: 'var(--a)' });
      label(api, splitGroup, 132, 122, '“Smooth warm tea”', { 'text-anchor': 'middle', 'font-size': 12.5, fill: 'var(--muted)' });
      label(api, splitGroup, 132, 146, '“Burnt bitter cup”', { 'text-anchor': 'middle', 'font-size': 12.5, fill: 'var(--muted)' });

      el('rect', { x: 248, y: 64, width: 118, height: 112, rx: 12, fill: 'var(--sheet)', stroke: 'var(--ink)', 'stroke-width': 1.75, 'stroke-dasharray': '5 4' }, splitGroup);
      label(api, splitGroup, 307, 92, 'Test (25%)', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700 });
      label(api, splitGroup, 307, 134, '?', { 'text-anchor': 'middle', 'font-size': 28, fill: 'var(--muted)' });

      vocabRow = el('g', { opacity: 0, class: 'scene-tween' }, splitGroup);
      label(api, vocabRow, 200, 212, t('vocab'), { 'text-anchor': 'middle', 'font-size': 13, fill: 'var(--muted)' });
      ['smooth', 'warm', 'burnt'].forEach((w, idx) => {
        const x = 66 + idx * 92;
        el('rect', { x, y: 224, width: 80, height: 32, rx: 9, fill: 'var(--sheet)', stroke: 'var(--a)', 'stroke-width': 1.5 }, vocabRow);
        label(api, vocabRow, x + 40, 245, w, { 'text-anchor': 'middle', 'font-size': 13, class: 'scene-value' });
      });

      // Frame 1: Per-class tally table + Laplace +1 smoothing
      tallyGroup = el('g', { opacity: 0, class: 'scene-tween' });
      el('rect', { x: 46, y: 66, width: 308, height: 152, rx: 12, fill: 'var(--sheet)', stroke: 'var(--rule)', 'stroke-width': 1.5 }, tallyGroup);
      line(api, tallyGroup, 46, 106, 354, 106);
      line(api, tallyGroup, 46, 144, 354, 144);
      line(api, tallyGroup, 46, 182, 354, 182);
      line(api, tallyGroup, 152, 66, 152, 218);
      line(api, tallyGroup, 253, 66, 253, 218);

      label(api, tallyGroup, 202, 92, t('liked'), { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: 'var(--ok)' });
      label(api, tallyGroup, 304, 92, t('disliked'), { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: 'var(--bad)' });

      label(api, tallyGroup, 99, 130, 'smooth', { 'text-anchor': 'middle', 'font-size': 13.5, class: 'scene-value' });
      label(api, tallyGroup, 202, 130, '4', { 'text-anchor': 'middle', 'font-size': 15, class: 'scene-value' });
      smoothCell = label(api, tallyGroup, 304, 130, '0', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: 'var(--bad)', class: 'scene-value scene-tween' });

      label(api, tallyGroup, 99, 168, 'warm', { 'text-anchor': 'middle', 'font-size': 13.5, class: 'scene-value' });
      label(api, tallyGroup, 202, 168, '3', { 'text-anchor': 'middle', 'font-size': 15, class: 'scene-value' });
      label(api, tallyGroup, 304, 168, '1', { 'text-anchor': 'middle', 'font-size': 15, class: 'scene-value' });

      label(api, tallyGroup, 99, 206, 'burnt', { 'text-anchor': 'middle', 'font-size': 13.5, class: 'scene-value' });
      label(api, tallyGroup, 202, 206, '1', { 'text-anchor': 'middle', 'font-size': 15, class: 'scene-value' });
      label(api, tallyGroup, 304, 206, '5', { 'text-anchor': 'middle', 'font-size': 15, class: 'scene-value' });

      smoothPill = el('g', { opacity: 0, class: 'scene-tween' }, tallyGroup);
      el('rect', { x: 112, y: 236, width: 176, height: 32, rx: 10, fill: 'var(--sheet)', stroke: 'var(--hl)', 'stroke-width': 2 }, smoothPill);
      label(api, smoothPill, 200, 257, '+1 Laplace smoothing', { 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 700, class: 'scene-value' });

      // Frame 2: New review word chips pushing probability bar
      predGroup = el('g', { opacity: 0, class: 'scene-tween' });
      const chips = [
        { x: 54, w: 100, text: 'smooth  +1.4', color: 'var(--ok)' },
        { x: 168, w: 92, text: 'warm  +0.8', color: 'var(--ok)' },
        { x: 274, w: 72, text: 'tea   0.0', color: 'var(--muted)' },
      ];
      chips.forEach(c => {
        el('rect', { x: c.x, y: 78, width: c.w, height: 38, rx: 10, fill: 'var(--sheet)', stroke: c.color, 'stroke-width': 1.75 }, predGroup);
        label(api, predGroup, c.x + c.w / 2, 102, c.text, { 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 700, fill: c.color, class: 'scene-value' });
      });

      el('rect', { x: 54, y: 158, width: 292, height: 28, rx: 14, fill: 'var(--paper)', stroke: 'var(--rule)', 'stroke-width': 1.5 }, predGroup);
      probBar = el('rect', { x: 56, y: 160, width: 254, height: 24, rx: 12, fill: 'var(--ok)', class: 'scene-tween scene-slow' }, predGroup);
      probBar.style.transformOrigin = '56px 0px';
      probBar.style.transform = 'scaleX(0.2)';

      probText = label(api, predGroup, 200, 224, `${t('liked')} · 88%`, {
        'text-anchor': 'middle', 'font-size': 17, 'font-weight': 700, fill: 'var(--ok)', opacity: 0, class: 'scene-tween',
      });

      // Frame 3: 2x2 confusion matrix + accuracy badge
      evalGroup = el('g', { opacity: 0, class: 'scene-tween' });
      const cells = [
        { x: 104, y: 68, fill: 'rgba(15,122,78,0.18)', stroke: 'var(--ok)', k: 'TP', v: '11' },
        { x: 204, y: 68, fill: 'rgba(200,51,78,0.12)', stroke: 'var(--bad)', k: 'FN', v: '2' },
        { x: 104, y: 142, fill: 'rgba(200,51,78,0.12)', stroke: 'var(--bad)', k: 'FP', v: '1' },
        { x: 204, y: 142, fill: 'rgba(15,122,78,0.18)', stroke: 'var(--ok)', k: 'TN', v: '10' },
      ];
      cells.forEach(c => {
        el('rect', { x: c.x, y: c.y, width: 92, height: 66, rx: 10, fill: c.fill, stroke: c.stroke, 'stroke-width': 1.75 }, evalGroup);
        label(api, evalGroup, c.x + 46, c.y + 26, c.k, { 'text-anchor': 'middle', 'font-size': 12.5, fill: 'var(--muted)', class: 'scene-value' });
        label(api, evalGroup, c.x + 46, c.y + 52, c.v, { 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, class: 'scene-value' });
      });

      accBadge = el('g', { opacity: 0, class: 'scene-tween' }, evalGroup);
      el('rect', { x: 124, y: 230, width: 152, height: 34, rx: 10, fill: 'var(--sheet)', stroke: 'var(--ok)', 'stroke-width': 2 }, accBadge);
      label(api, accBadge, 200, 252, 'Test: 87.5%', { 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 700, fill: 'var(--ok)', class: 'scene-value' });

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
