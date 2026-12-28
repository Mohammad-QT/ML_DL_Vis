// @vitest-environment jsdom
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, inject, it, vi } from 'vitest';
import { KEYS } from '../course';
import * as pyClient from './client';
import { compareExperimentMetrics, extractMetricScore, initCodeTabs } from '../codeSync';
import { loadLessonNotebook, matchTryTargets } from './notebook';
import { PY_PRESETS } from './presets';

const ALLOWED_PACKAGES = new Set(['numpy', 'pandas', 'scikit-learn', 'matplotlib', 'scipy', 'xgboost', 'mlxtend']);
const siteDir = inject('siteDir');
const readPage = (path: string) => new DOMParser().parseFromString(readFileSync(join(siteDir, path, 'index.html'), 'utf8'), 'text/html');

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('PY_PRESETS and loadLessonNotebook', () => {
  it('covers every single lesson key in course order', () => {
    expect(Object.keys(PY_PRESETS).sort()).toEqual([...KEYS].sort());
  });

  it('loads valid parsed sections & notebooks for all 39 lessons with >= 1 code cell', () => {
    for (const key of KEYS) {
      const nb = loadLessonNotebook(key);
      expect(nb.codeCount, `${key} codeCount`).toBeGreaterThanOrEqual(1);
      expect(nb.cells.length, `${key} cells`).toBeGreaterThanOrEqual(1);
      expect(nb.sections.length, `${key} sections`).toBeGreaterThanOrEqual(1);
      for (const pkg of nb.packages) {
        expect(ALLOWED_PACKAGES.has(pkg), `${key} package ${pkg}`).toBe(true);
      }
      for (const file of nb.datasets) {
        expect(existsSync(join(process.cwd(), 'datasets', file)), `${key} dataset ${file}`).toBe(true);
      }
    }
    expect(loadLessonNotebook('2/svr').sections.some(s => s.kind === 'core')).toBe(true);
    expect(loadLessonNotebook('3/knn').sections.some(s => s.kind === 'core')).toBe(true);
    expect(loadLessonNotebook('8/cnn').unsupported).toBe(true);
    expect(loadLessonNotebook('3/knn').unsupported).toBe(false);
  });
});

describe('built Colab-style Code tab and runner assets', () => {
  it('renders open step boxes by default, Core highlights, Try-this jump targets, duration slot, and output toggle', () => {
    for (const path of [
      'learn/0-start/',
      'learn/3-classification/knn/',
      'ar/learn/2-regression/svr/',
      'learn/4-clustering/kmeans/',
    ]) {
      const page = readPage(path);
      expect(page.querySelector('[data-run-all]'), `${path} run all`).toBeTruthy();
      expect(page.querySelector('[data-run-py]'), `${path} run cell 0`).toBeTruthy();
      expect(page.querySelectorAll('.nb-sec[data-open="1"]').length, `${path} open sections`).toBeGreaterThanOrEqual(1);
      expect(page.querySelectorAll('.nb-sec[data-open="0"]').length, `${path} no closed sections by default`).toBe(0);
      expect(page.querySelectorAll('[data-run-sec]').length, `${path} run step buttons`).toBeGreaterThanOrEqual(1);
      expect(page.querySelectorAll('[data-cell-dur]').length, `${path} duration slots`).toBeGreaterThanOrEqual(1);
      expect(page.querySelectorAll('[data-cell-toggle-out]').length, `${path} hide output buttons`).toBeGreaterThanOrEqual(1);
      expect(page.querySelectorAll('.nb-cell').length, `${path} cells`).toBeGreaterThanOrEqual(2);
      expect(page.querySelector('[data-py-unsupported]'), `${path} unsupported`).toBeNull();
    }
    const knnPage = readPage('learn/3-classification/knn/');
    expect(knnPage.querySelector('.nb-sec[data-kind="core"]')).toBeTruthy();
    expect(knnPage.querySelectorAll('[data-try-jump]').length).toBeGreaterThanOrEqual(1);
    expect(knnPage.querySelector('.cell-try-hint')).toBeTruthy();
    expect(readPage('ar/learn/2-regression/svr/').querySelector('.nb-sec[data-kind="core"]')).toBeTruthy();

    const knnNb = loadLessonNotebook('3/knn');
    const targets = matchTryTargets([
      'Remove StandardScaler and re-run — see how body mass overwhelms bill length.',
      'Compare n_neighbors=1 with n_neighbors=25 on train vs test accuracy.',
    ], knnNb);
    expect(targets).toHaveLength(2);
    expect(targets[0].patch).toBeTruthy();
    expect(targets[0].patch!.replace).not.toContain('fit_transform(');
    expect(targets[0].patch!.replace).toContain('X_train_s = X_train');
    expect(targets[0].patch!.replace).toContain('X_test_s = X_test');
    expect(targets[1].token).toContain('n_neighbors');
    expect(targets[1].patch?.label).toBe('n_neighbors=1');
    expect(targets[1].line).toBeGreaterThanOrEqual(1);

    // No duplicate text-only "Try it yourself" / "Try this" notebook sections remain
    for (const key of ['3/knn', '2/svr', '1/scaling', '10/boost']) {
      const nb = loadLessonNotebook(key);
      const dupes = nb.sections.filter(s => s.codeIndices.length === 0 && /^(\d+\.\s*)?try (it yourself|this)\b/i.test(s.title));
      expect(dupes, `${key} duplicate try sections`).toEqual([]);
    }
    expect(knnPage.querySelector('.try-card-title')?.textContent).not.toMatch(/colab/i);
  });

  it('shows TensorFlow note instead of Run buttons on 8/cnn while still showing its notebook cells', () => {
    const page = readPage('learn/8-deep/cnn/');
    expect(page.querySelector('[data-py-unsupported]')).toBeTruthy();
    expect(page.querySelector('[data-run-all]')).toBeNull();
    expect(page.querySelector('[data-run-py]')).toBeNull();
    expect(page.querySelectorAll('.nb-cell').length).toBeGreaterThanOrEqual(1);
    expect(page.querySelector('.more-run')).toBeNull();
  });

  it('ships pyodide-worker.js and datasets/*.csv and precaches them in sw.js', () => {
    expect(existsSync(join(siteDir, 'pyodide-worker.js'))).toBe(true);
    expect(existsSync(join(siteDir, 'datasets', 'customers.csv'))).toBe(true);
    const sw = readFileSync(join(siteDir, 'sw.js'), 'utf8');
    expect(sw).toContain('pyodide-worker.js');
    expect(sw).toContain('datasets/customers.csv');
  });
});

describe('initCodeTabs collapsible step boxes and multi-cell interactions', () => {
  it('starts open, toggles sections, jumps & underlines Try-this targets, auto-opens on Play paramchange, and resets open', () => {
    const page = readPage('learn/3-classification/knn/');
    document.body.replaceChildren(...page.body.childNodes);
    initCodeTabs();

    const wrap = document.querySelector<HTMLElement>('[data-code-wrap]')!;
    const sections = [...wrap.querySelectorAll<HTMLElement>('[data-nb-sec]')];
    const cells = [...wrap.querySelectorAll<HTMLElement>('[data-nb-cell]')];
    expect(sections.length).toBeGreaterThanOrEqual(3);
    expect(cells.length).toBeGreaterThanOrEqual(4);

    // Every section starts open
    expect(sections.every(s => s.dataset.open === '1')).toBe(true);

    // Clicking a section toggle closes then re-opens it
    const firstToggle = sections[0].querySelector<HTMLButtonElement>('[data-sec-toggle]')!;
    firstToggle.click();
    expect(sections[0].dataset.open).toBe('0');
    expect(sections[0].querySelector<HTMLElement>('[data-sec-body]')!.hidden).toBe(true);
    firstToggle.click();
    expect(sections[0].dataset.open).toBe('1');

    // Collapse all / Expand all
    const toggleAll = wrap.querySelector<HTMLButtonElement>('[data-nb-toggle-all]')!;
    toggleAll.click();
    expect(sections.every(s => s.dataset.open === '0')).toBe(true);
    toggleAll.click();
    expect(sections.every(s => s.dataset.open === '1')).toBe(true);

    // Direct editing updates highlight pre
    const ta0 = cells[0].querySelector<HTMLTextAreaElement>('[data-code-ta]')!;
    const pre0 = cells[0].querySelector<HTMLElement>('[data-code-pre]')!;
    const orig0 = ta0.value;
    ta0.value = orig0 + '\nprint("hi")';
    ta0.dispatchEvent(new Event('input'));
    expect(pre0.textContent).toContain('print("hi")');

    // Hide/Show output toggle
    const outBody = cells[0].querySelector<HTMLElement>('[data-cell-out-body]')!;
    const toggleOut = cells[0].querySelector<HTMLButtonElement>('[data-cell-toggle-out]')!;
    expect(outBody.hidden).toBe(false);
    toggleOut.click();
    expect(outBody.hidden).toBe(true);
    toggleOut.click();
    expect(outBody.hidden).toBe(false);

    // Clicking a Try-this jump button opens its section, underlines target token, and selects it in textarea
    const jumpBtn = [...wrap.querySelectorAll<HTMLButtonElement>('[data-try-jump]')].find(b => Boolean(b.dataset.targetToken))!;
    const targetCellIdx = Number(jumpBtn.dataset.targetCell);
    const targetToken = jumpBtn.dataset.targetToken!;
    const targetCell = cells[targetCellIdx];
    const targetSec = targetCell.closest<HTMLElement>('[data-nb-sec]')!;
    targetSec.querySelector<HTMLButtonElement>('[data-sec-toggle]')!.click();
    expect(targetSec.dataset.open).toBe('0');
    jumpBtn.click();
    expect(targetSec.dataset.open).toBe('1');
    expect(targetCell.querySelector('.code-hl .try-target')?.textContent).toBe(targetToken);
    const targetTa = targetCell.querySelector<HTMLTextAreaElement>('[data-code-ta]')!;
    expect(targetTa.value.slice(targetTa.selectionStart, targetTa.selectionEnd)).toBe(targetToken);

    // Play-tab paramchange updates matching cell AND keeps/auto-opens its section
    const knnCell = cells.find(c => /n_neighbors=\d+/.test(c.querySelector<HTMLTextAreaElement>('[data-code-ta]')?.value ?? ''))!;
    const knnSec = knnCell.closest<HTMLElement>('[data-nb-sec]')!;
    const knnTa = knnCell.querySelector<HTMLTextAreaElement>('[data-code-ta]')!;
    const knnOrig = knnTa.value;
    const badge = wrap.querySelector<HTMLElement>('[data-sync-badge]')!;

    knnSec.querySelector<HTMLButtonElement>('[data-sec-toggle]')!.click();
    expect(knnSec.dataset.open).toBe('0');
    document.dispatchEvent(new CustomEvent('mlv:paramchange', {
      detail: { model: 'knn', paramName: 'k', display: '9' },
    }));
    expect(knnTa.value).toContain('n_neighbors=9');
    expect(knnSec.dataset.open).toBe('1');
    expect(badge.hidden).toBe(false);

    // Reset restores every cell, hides sync badge, and keeps sections open
    wrap.querySelector<HTMLButtonElement>('[data-nb-reset]')!.click();
    expect(ta0.value).toBe(orig0);
    expect(knnTa.value).toBe(knnOrig);
    expect(badge.hidden).toBe(true);
    expect(sections.every(s => s.dataset.open === '1')).toBe(true);
  });

  it('opens plot lightbox on click, populates PNG download link, and closes on Escape / backdrop / close button', () => {
    const page = readPage('learn/3-classification/knn/');
    document.body.replaceChildren(...page.body.childNodes);
    initCodeTabs();

    const wrap = document.querySelector<HTMLElement>('[data-code-wrap]')!;
    const lb = wrap.querySelector<HTMLElement>('[data-plot-lb]')!;
    const lbImg = lb.querySelector<HTMLImageElement>('[data-plot-lb-img]')!;
    const lbDl = lb.querySelector<HTMLAnchorElement>('[data-plot-lb-dl]')!;
    const lbClose = lb.querySelector<HTMLButtonElement>('[data-plot-lb-close]')!;
    const plotsEl = wrap.querySelector<HTMLElement>('[data-cell-plots]')!;

    expect(lb.hidden).toBe(true);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'plot-thumb';
    btn.dataset.plotOpen = '';
    const img = document.createElement('img');
    img.src = 'data:image/png;base64,AAAA';
    img.alt = 'Cell 1 plot 1';
    btn.append(img);
    plotsEl.append(btn);
    plotsEl.hidden = false;

    btn.click();
    expect(lb.hidden).toBe(false);
    expect(lbImg.src).toBe('data:image/png;base64,AAAA');
    expect(lbDl.getAttribute('href')).toBe('data:image/png;base64,AAAA');
    expect(lbDl.download.endsWith('.png')).toBe(true);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(lb.hidden).toBe(true);

    img.click();
    expect(lb.hidden).toBe(false);
    lb.click();
    expect(lb.hidden).toBe(true);

    btn.click();
    expect(lb.hidden).toBe(false);
    lbClose.click();
    expect(lb.hidden).toBe(true);
  });

  it('captures Before/After snapshots, renders stacked plot overlay, and switches Before/After/Overlay/Flip', async () => {
    const page = readPage('learn/3-classification/knn/');
    document.body.replaceChildren(...page.body.childNodes);

    const runSpy = vi.spyOn(pyClient, 'runPython')
      .mockResolvedValueOnce({ stdout: 'acc: 0.98', html: '', stderr: '', plots: ['AAAA'], error: null, durationMs: 120 })
      .mockResolvedValueOnce({ stdout: 'acc: 0.72', html: '', stderr: '', plots: ['BBBB'], error: null, durationMs: 110 });

    initCodeTabs();
    const wrap = document.querySelector<HTMLElement>('[data-code-wrap]')!;
    const cell0 = wrap.querySelector<HTMLElement>('[data-nb-cell="0"]')!;
    const play0 = cell0.querySelector<HTMLButtonElement>('[data-run-cell="0"]')!;
    const baBar = cell0.querySelector<HTMLElement>('[data-cell-ba]')!;
    const stdout = cell0.querySelector<HTMLElement>('[data-cell-stdout]')!;

    // First run -> baseline only (Before/After bar still hidden)
    play0.click();
    await new Promise(r => setTimeout(r, 20));
    expect(runSpy).toHaveBeenCalledTimes(1);
    expect(baBar.hidden).toBe(true);
    expect(stdout.textContent).toBe('acc: 0.98');

    // Second run -> Before/After bar appears with stacked plot overlay
    play0.click();
    await new Promise(r => setTimeout(r, 20));
    expect(runSpy).toHaveBeenCalledTimes(2);
    expect(baBar.hidden).toBe(false);
    expect(stdout.textContent).toBe('acc: 0.72');
    const stage = cell0.querySelector<HTMLElement>('.ba-plot-stage')!;
    expect(stage).toBeTruthy();
    expect(stage.dataset.mode).toBe('after');
    expect(stage.querySelector('.ba-layer.before')).toBeTruthy();
    expect(stage.querySelector('.ba-layer.after')).toBeTruthy();

    // Switch to Before
    baBar.querySelector<HTMLButtonElement>('[data-ba-mode="before"]')!.click();
    expect(cell0.querySelector<HTMLElement>('.ba-plot-stage')!.dataset.mode).toBe('before');
    expect(stdout.textContent).toBe('acc: 0.98');

    // Switch to Overlay
    baBar.querySelector<HTMLButtonElement>('[data-ba-mode="overlay"]')!.click();
    expect(cell0.querySelector<HTMLElement>('.ba-plot-stage')!.dataset.mode).toBe('overlay');

    // Flip button switches between Before and After
    baBar.querySelector<HTMLButtonElement>('[data-ba-flip]')!.click();
    expect(cell0.querySelector<HTMLElement>('.ba-plot-stage')!.dataset.mode).toBe('before');
    cell0.querySelector<HTMLButtonElement>('[data-ba-flip-overlay]')!.click();
    expect(cell0.querySelector<HTMLElement>('.ba-plot-stage')!.dataset.mode).toBe('after');
    expect(stdout.textContent).toBe('acc: 0.72');
  });

  it('mounts floating guided code tutor with SVG icon, collapses other steps, pauses for output reading, and restores all in Free mode', async () => {
    const page = readPage('learn/3-classification/knn/');
    document.body.replaceChildren(...page.body.childNodes);
    vi.spyOn(pyClient, 'runPython').mockResolvedValue({ stdout: 'loaded 333 rows', html: '', stderr: '', plots: [], error: null, durationMs: 80 });
    initCodeTabs();

    const wrap = document.querySelector<HTMLElement>('[data-code-wrap]')!;
    const tutor = document.querySelector<HTMLElement>('[data-code-tutor]')!;
    const sections = [...document.querySelectorAll<HTMLElement>('[data-nb-sec]')];
    expect(tutor).toBeTruthy();
    expect(tutor.querySelector('svg.ct-ico')).toBeTruthy();
    expect(tutor.textContent).not.toContain('🎓');

    // Before activating Code tab, every section starts open
    expect(sections.every(s => s.dataset.open === '1')).toBe(true);

    // Activate via tabchange to Code tab (step 3)
    window.dispatchEvent(new CustomEvent('mlv:tabchange', { detail: { step: 3 } }));
    expect(tutor.hidden).toBe(false);

    const pills = [...tutor.querySelectorAll<HTMLButtonElement>('.ct-pill')];
    expect(pills.length).toBeGreaterThanOrEqual(4);
    expect(pills[0].classList.contains('cur')).toBe(true);

    // Guided mode focuses active section by collapsing all OTHER sections (no scroll lock!)
    expect(wrap.classList.contains('tutor-focus-mode')).toBe(true);
    expect(sections[0].dataset.open).toBe('1');
    expect(sections[0].classList.contains('tutor-focus')).toBe(true);
    expect(sections.slice(1).every(s => s.dataset.open === '0')).toBe(true);
    expect(sections.slice(1).every(s => s.classList.contains('tutor-dim'))).toBe(true);

    // Running step 0 pauses RIGHT on step 0 so the user can inspect the output, then turns action into Continue
    const actionBtn = tutor.querySelector<HTMLButtonElement>('[data-ct-action]')!;
    actionBtn.click();
    await new Promise(r => setTimeout(r, 25));
    expect(sections[0].dataset.open).toBe('1');
    expect(sections[1].dataset.open).toBe('0');
    expect(tutor.querySelectorAll('.ct-pill')[0].classList.contains('cur')).toBe(true);
    expect(tutor.querySelectorAll('.ct-pill')[0].classList.contains('done')).toBe(true);
    expect(actionBtn.textContent).toMatch(/Continue/i);

    // Clicking Continue advances cleanly to step 1 and collapses step 0
    actionBtn.click();
    expect(tutor.querySelectorAll('.ct-pill')[1].classList.contains('cur')).toBe(true);
    expect(sections[0].dataset.open).toBe('0');
    expect(sections[1].dataset.open).toBe('1');

    // Toggle to Free mode re-opens ALL sections cleanly
    const modeBtn = tutor.querySelector<HTMLButtonElement>('[data-ct-mode]')!;
    modeBtn.click();
    expect(wrap.classList.contains('tutor-focus-mode')).toBe(false);
    expect(sections.every(s => s.dataset.open === '1')).toBe(true);
    expect(sections.some(s => s.classList.contains('tutor-dim'))).toBe(false);

    // Minimize / Expand
    const minBtn = tutor.querySelector<HTMLButtonElement>('[data-ct-min]')!;
    const body = tutor.querySelector<HTMLElement>('[data-ct-body]')!;
    minBtn.click();
    expect(body.hidden).toBe(true);
    minBtn.click();
    expect(body.hidden).toBe(false);
  });

  it('extracts and compares experiment metrics accurately (higher/lower-is-better, test priority, same threshold)', () => {
    const before = 'Train accuracy: 99.0%\nTest accuracy: 96.5%';
    const worse = 'Train accuracy: 98.0%\nTest accuracy: 78.0%';
    expect(extractMetricScore(before)).toEqual({ label: 'accuracy', value: 96.5, unit: '%', lowerIsBetter: false });

    const cmpWorse = compareExperimentMetrics(before, worse)!;
    expect(cmpWorse.verdict).toBe('worse');
    expect(cmpWorse.delta).toBe(-18.5);

    const cmpBetter = compareExperimentMetrics('Test R2: 0.720', 'Test R2: 0.890')!;
    expect(cmpBetter.verdict).toBe('better');
    expect(cmpBetter.delta).toBe(0.17);

    const cmpMae = compareExperimentMetrics('Test MAE: 12.4', 'Test MAE: 8.1')!;
    expect(cmpMae.lowerIsBetter).toBe(true);
    expect(cmpMae.verdict).toBe('better');
    expect(cmpMae.delta).toBe(-4.3);

    const cmpSame = compareExperimentMetrics('Test accuracy: 92.1%', 'Test accuracy: 92.3%')!;
    expect(cmpSame.verdict).toBe('same');
  });
});
