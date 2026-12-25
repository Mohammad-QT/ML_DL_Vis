// @vitest-environment jsdom
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, inject, it } from 'vitest';
import { KEYS } from '../course';
import { initCodeTabs } from '../codeSync';
import { loadLessonNotebook } from './notebook';
import { PY_PRESETS } from './presets';

const ALLOWED_PACKAGES = new Set(['numpy', 'pandas', 'scikit-learn', 'matplotlib', 'scipy', 'xgboost', 'mlxtend']);
const siteDir = inject('siteDir');
const readPage = (path: string) => new DOMParser().parseFromString(readFileSync(join(siteDir, path, 'index.html'), 'utf8'), 'text/html');

afterEach(() => document.body.replaceChildren());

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
  it('renders collapsible step boxes (closed by default), Core highlights, Run step, duration slot, and output toggle', () => {
    for (const path of [
      'learn/0-start/',
      'learn/3-classification/knn/',
      'ar/learn/2-regression/svr/',
      'learn/4-clustering/kmeans/',
    ]) {
      const page = readPage(path);
      expect(page.querySelector('[data-run-all]'), `${path} run all`).toBeTruthy();
      expect(page.querySelector('[data-run-py]'), `${path} run cell 0`).toBeTruthy();
      expect(page.querySelectorAll('.nb-sec[data-open="0"]').length, `${path} closed sections`).toBeGreaterThanOrEqual(1);
      expect(page.querySelectorAll('[data-run-sec]').length, `${path} run step buttons`).toBeGreaterThanOrEqual(1);
      expect(page.querySelectorAll('[data-cell-dur]').length, `${path} duration slots`).toBeGreaterThanOrEqual(1);
      expect(page.querySelectorAll('[data-cell-toggle-out]').length, `${path} hide output buttons`).toBeGreaterThanOrEqual(1);
      expect(page.querySelectorAll('.nb-cell').length, `${path} cells`).toBeGreaterThanOrEqual(2);
      expect(page.querySelector('[data-py-unsupported]'), `${path} unsupported`).toBeNull();
    }
    expect(readPage('learn/3-classification/knn/').querySelector('.nb-sec[data-kind="core"]')).toBeTruthy();
    expect(readPage('ar/learn/2-regression/svr/').querySelector('.nb-sec[data-kind="core"]')).toBeTruthy();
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
  it('starts closed, expands/collapses, toggles output, auto-opens on Play paramchange, and resets cleanly', () => {
    const page = readPage('learn/3-classification/knn/');
    document.body.replaceChildren(...page.body.childNodes);
    initCodeTabs();

    const wrap = document.querySelector<HTMLElement>('[data-code-wrap]')!;
    const sections = [...wrap.querySelectorAll<HTMLElement>('[data-nb-sec]')];
    const cells = [...wrap.querySelectorAll<HTMLElement>('[data-nb-cell]')];
    expect(sections.length).toBeGreaterThanOrEqual(3);
    expect(cells.length).toBeGreaterThanOrEqual(4);

    // Every section starts closed
    expect(sections.every(s => s.dataset.open === '0')).toBe(true);

    // Clicking a section toggle opens then closes it
    const firstToggle = sections[0].querySelector<HTMLButtonElement>('[data-sec-toggle]')!;
    firstToggle.click();
    expect(sections[0].dataset.open).toBe('1');
    expect(sections[0].querySelector<HTMLElement>('[data-sec-body]')!.hidden).toBe(false);
    firstToggle.click();
    expect(sections[0].dataset.open).toBe('0');

    // Expand all / Collapse all
    const toggleAll = wrap.querySelector<HTMLButtonElement>('[data-nb-toggle-all]')!;
    toggleAll.click();
    expect(sections.every(s => s.dataset.open === '1')).toBe(true);
    toggleAll.click();
    expect(sections.every(s => s.dataset.open === '0')).toBe(true);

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

    // Play-tab paramchange updates matching cell AND auto-opens its section
    const knnCell = cells.find(c => /n_neighbors=\d+/.test(c.querySelector<HTMLTextAreaElement>('[data-code-ta]')?.value ?? ''))!;
    const knnSec = knnCell.closest<HTMLElement>('[data-nb-sec]')!;
    const knnTa = knnCell.querySelector<HTMLTextAreaElement>('[data-code-ta]')!;
    const knnOrig = knnTa.value;
    const badge = wrap.querySelector<HTMLElement>('[data-sync-badge]')!;

    expect(knnSec.dataset.open).toBe('0');
    document.dispatchEvent(new CustomEvent('mlv:paramchange', {
      detail: { model: 'knn', paramName: 'k', display: '9' },
    }));
    expect(knnTa.value).toContain('n_neighbors=9');
    expect(knnSec.dataset.open).toBe('1');
    expect(badge.hidden).toBe(false);

    // Reset restores every cell, hides sync badge, and closes all sections
    wrap.querySelector<HTMLButtonElement>('[data-nb-reset]')!.click();
    expect(ta0.value).toBe(orig0);
    expect(knnTa.value).toBe(knnOrig);
    expect(badge.hidden).toBe(true);
    expect(sections.every(s => s.dataset.open === '0')).toBe(true);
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
});
