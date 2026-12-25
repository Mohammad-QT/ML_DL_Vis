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

  it('loads a valid parsed notebook for all 39 lessons with >= 1 code cell', () => {
    for (const key of KEYS) {
      const nb = loadLessonNotebook(key);
      expect(nb.codeCount, `${key} codeCount`).toBeGreaterThanOrEqual(1);
      expect(nb.cells.length, `${key} cells`).toBeGreaterThanOrEqual(1);
      for (const pkg of nb.packages) {
        expect(ALLOWED_PACKAGES.has(pkg), `${key} package ${pkg}`).toBe(true);
      }
      for (const file of nb.datasets) {
        expect(existsSync(join(process.cwd(), 'datasets', file)), `${key} dataset ${file}`).toBe(true);
      }
    }
    expect(loadLessonNotebook('8/cnn').unsupported).toBe(true);
    expect(loadLessonNotebook('3/knn').unsupported).toBe(false);
  });
});

describe('built Colab-style Code tab and runner assets', () => {
  it('renders Run all, multi-cell nb-cells, and editable editors on runnable lessons (EN & AR)', () => {
    for (const path of [
      'learn/0-start/',
      'learn/3-classification/knn/',
      'ar/learn/2-regression/svr/',
      'learn/4-clustering/kmeans/',
    ]) {
      const page = readPage(path);
      expect(page.querySelector('[data-run-all]'), `${path} run all`).toBeTruthy();
      expect(page.querySelector('[data-run-py]'), `${path} run cell 0`).toBeTruthy();
      expect(page.querySelectorAll('.nb-cell').length, `${path} cells`).toBeGreaterThanOrEqual(2);
      expect(page.querySelectorAll('[data-run-cell]').length, `${path} play buttons`).toBeGreaterThanOrEqual(2);
      expect(page.querySelector('[data-code-ta]'), `${path} textarea`).toBeTruthy();
      expect(page.querySelector('[data-code-pre]'), `${path} highlight pre`).toBeTruthy();
      expect(page.querySelector('[data-py-unsupported]'), `${path} unsupported`).toBeNull();
    }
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

describe('initCodeTabs multi-cell interactions', () => {
  it('syncs cell edits, Play paramchange across cells, Reset notebook, and Explain toggle', () => {
    const page = readPage('learn/3-classification/knn/');
    document.body.replaceChildren(...page.body.childNodes);
    initCodeTabs();

    const wrap = document.querySelector<HTMLElement>('[data-code-wrap]')!;
    const cells = [...wrap.querySelectorAll<HTMLElement>('[data-nb-cell]')];
    expect(cells.length).toBeGreaterThanOrEqual(4);

    const ta0 = cells[0].querySelector<HTMLTextAreaElement>('[data-code-ta]')!;
    const pre0 = cells[0].querySelector<HTMLElement>('[data-code-pre]')!;
    const orig0 = ta0.value;

    // Direct editing updates highlight pre
    ta0.value = orig0 + '\nprint("hi")';
    ta0.dispatchEvent(new Event('input'));
    expect(pre0.textContent).toContain('print("hi")');

    // Play-tab paramchange updates whichever cell holds n_neighbors=
    const knnCell = cells.find(c => /n_neighbors=\d+/.test(c.querySelector<HTMLTextAreaElement>('[data-code-ta]')?.value ?? ''))!;
    expect(knnCell).toBeTruthy();
    const knnTa = knnCell.querySelector<HTMLTextAreaElement>('[data-code-ta]')!;
    const knnOrig = knnTa.value;
    const badge = wrap.querySelector<HTMLElement>('[data-sync-badge]')!;

    document.dispatchEvent(new CustomEvent('mlv:paramchange', {
      detail: { model: 'knn', paramName: 'k', display: '9' },
    }));
    expect(knnTa.value).toContain('n_neighbors=9');
    expect(badge.hidden).toBe(false);

    // Reset restores every cell and hides sync badge
    wrap.querySelector<HTMLButtonElement>('[data-nb-reset]')!.click();
    expect(ta0.value).toBe(orig0);
    expect(knnTa.value).toBe(knnOrig);
    expect(badge.hidden).toBe(true);

    // Explain toggle
    const explainBtn = wrap.querySelector<HTMLElement>('[data-explain-code]')!;
    const explainBox = wrap.querySelector<HTMLElement>('[data-explain-box]')!;
    expect(explainBox.hidden).toBe(true);
    explainBtn.click();
    expect(explainBox.hidden).toBe(false);
    explainBtn.click();
    expect(explainBox.hidden).toBe(true);
  });
});
