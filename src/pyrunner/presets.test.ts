// @vitest-environment jsdom
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, inject, it } from 'vitest';
import { KEYS } from '../course';
import { initCodeTabs } from '../codeSync';
import { PY_PRESETS } from './presets';

const ALLOWED_PACKAGES = new Set(['numpy', 'pandas', 'scikit-learn', 'matplotlib', 'xgboost', 'mlxtend']);
const siteDir = inject('siteDir');
const readPage = (path: string) => new DOMParser().parseFromString(readFileSync(join(siteDir, path, 'index.html'), 'utf8'), 'text/html');

afterEach(() => document.body.replaceChildren());

describe('PY_PRESETS', () => {
  it('covers every single lesson key in course order', () => {
    expect(Object.keys(PY_PRESETS).sort()).toEqual([...KEYS].sort());
  });

  it('marks only 8/cnn unsupported and uses only valid packages & existing CSVs', () => {
    const unsupported = Object.entries(PY_PRESETS).filter(([, p]) => p.unsupported).map(([k]) => k);
    expect(unsupported).toEqual(['8/cnn']);
    for (const [key, preset] of Object.entries(PY_PRESETS)) {
      for (const pkg of preset.packages) {
        expect(ALLOWED_PACKAGES.has(pkg), `${key} package ${pkg}`).toBe(true);
      }
      for (const file of preset.datasets) {
        expect(existsSync(join(process.cwd(), 'datasets', file)), `${key} dataset ${file}`).toBe(true);
      }
    }
  });
});

describe('built Code tab and runner assets', () => {
  it('renders Run button & editable editor on runnable lessons (EN & AR)', () => {
    for (const path of [
      'learn/0-start/',
      'learn/3-classification/knn/',
      'ar/learn/2-regression/svr/',
      'learn/4-clustering/kmeans/',
    ]) {
      const page = readPage(path);
      expect(page.querySelector('[data-run-py]'), `${path} run btn`).toBeTruthy();
      expect(page.querySelector('[data-code-ta]'), `${path} textarea`).toBeTruthy();
      expect(page.querySelector('[data-code-pre]'), `${path} highlight pre`).toBeTruthy();
      expect(page.querySelector('[data-py-unsupported]'), `${path} unsupported`).toBeNull();
    }
  });

  it('shows TensorFlow fallback note instead of Run button on 8/cnn', () => {
    const page = readPage('learn/8-deep/cnn/');
    expect(page.querySelector('[data-py-unsupported]')).toBeTruthy();
    expect(page.querySelector('[data-run-py]')).toBeNull();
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

describe('initCodeTabs editor interactions', () => {
  it('syncs textarea edits, Play paramchange, Reset, Show setup, and Explain toggles', () => {
    const page = readPage('learn/3-classification/knn/');
    document.body.replaceChildren(...page.body.childNodes);
    initCodeTabs();

    const wrap = document.querySelector<HTMLElement>('[data-code-wrap]')!;
    const ta = wrap.querySelector<HTMLTextAreaElement>('[data-code-ta]')!;
    const pre = wrap.querySelector<HTMLElement>('[data-code-pre]')!;
    const badge = wrap.querySelector<HTMLElement>('[data-sync-badge]')!;
    const reset = wrap.querySelector<HTMLElement>('[data-sync-reset]')!;
    const setupBtn = wrap.querySelector<HTMLElement>('[data-toggle-setup]')!;
    const setupBox = wrap.querySelector<HTMLElement>('[data-setup-box]')!;
    const explainBtn = wrap.querySelector<HTMLElement>('[data-explain-code]')!;
    const explainBox = wrap.querySelector<HTMLElement>('[data-explain-box]')!;
    const orig = ta.value;

    // Direct editing updates highlight pre and reveals Reset
    ta.value = orig + '\nprint("hi")';
    ta.dispatchEvent(new Event('input'));
    expect(pre.textContent).toContain('print("hi")');
    expect(reset.hidden).toBe(false);

    // Play-tab paramchange updates textarea and shows sync badge
    document.dispatchEvent(new CustomEvent('mlv:paramchange', {
      detail: { model: 'knn', paramName: 'k', display: '9' },
    }));
    expect(ta.value).toContain('n_neighbors=9');
    expect(badge.hidden).toBe(false);

    // Reset restores original code and hides badge/reset
    reset.click();
    expect(ta.value).toBe(orig);
    expect(badge.hidden).toBe(true);
    expect(reset.hidden).toBe(true);

    // Show setup toggle
    expect(setupBox.hidden).toBe(true);
    setupBtn.click();
    expect(setupBox.hidden).toBe(false);
    setupBtn.click();
    expect(setupBox.hidden).toBe(true);

    // Explain toggle
    expect(explainBox.hidden).toBe(true);
    explainBtn.click();
    expect(explainBox.hidden).toBe(false);
    explainBtn.click();
    expect(explainBox.hidden).toBe(true);
  });
});
