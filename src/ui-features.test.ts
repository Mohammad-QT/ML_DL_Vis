// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { afterEach, describe, expect, inject, it } from 'vitest';
import { swSource } from '../integrations/pwa.mjs';
import { initGlossaryDrawer } from './glossaryDrawer';

const siteDir = inject('siteDir');
const readPage = (path: string) =>
  new DOMParser().parseFromString(readFileSync(join(siteDir, path, 'index.html'), 'utf8'), 'text/html');

afterEach(() => {
  document.body.replaceChildren();
});

describe('GlossaryDrawer interactions', () => {
  it.each(['en', 'ar'] as const)('opens, filters terms, closes on Escape and backdrop (%s)', lang => {
    const page = readPage(lang === 'ar' ? 'ar/' : '');
    document.body.replaceChildren(...page.body.childNodes);
    initGlossaryDrawer();

    const trigger = document.querySelector<HTMLButtonElement>('[data-open-glossary]')!;
    const drawer = document.getElementById('gl-drawer')!;
    const bg = document.getElementById('gl-bg')!;
    const search = document.getElementById('gl-search') as HTMLInputElement;
    const items = [...drawer.querySelectorAll<HTMLElement>('.gl-item')];

    expect(drawer.hidden).toBe(true);
    expect(items).toHaveLength(24);

    trigger.click();
    expect(drawer.hidden).toBe(false);
    expect(bg.hidden).toBe(false);

    search.value = 'svm';
    search.dispatchEvent(new Event('input'));
    const visible = items.filter(el => !el.hidden);
    expect(visible.length).toBeGreaterThan(0);
    expect(visible.length).toBeLessThan(items.length);
    expect(visible.some(el => (el.dataset.search ?? '').includes('svm'))).toBe(true);

    search.value = '';
    search.dispatchEvent(new Event('input'));
    expect(items.filter(el => !el.hidden)).toHaveLength(24);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(drawer.hidden).toBe(true);
    expect(bg.hidden).toBe(true);

    trigger.click();
    expect(drawer.hidden).toBe(false);
    bg.click();
    expect(drawer.hidden).toBe(true);
    expect(bg.hidden).toBe(true);
  });
});

describe('Built UI features (EN & AR)', () => {
  it.each(['', 'ar/'])('ships Board/RegBoard upgrades, PartRecap, Compare controls, Picker links, and PWA banner (%s)', prefix => {
    const tree = readPage(`${prefix}learn/3-classification/tree/`);
    for (const sel of [
      '[data-role="treeviz"]',
      '[data-role="treesvg"]',
      '[data-role="diag"]',
      '[data-role="cm"]',
      '[data-role="mistakes"]',
      '[data-role="reset"]',
      '[data-role="missions"]',
      '#pwa-update',
      '#pwa-reload',
    ]) {
      expect(tree.querySelector(sel), `${prefix}tree ${sel}`).toBeTruthy();
    }

    const nb = readPage(`${prefix}learn/3-classification/nb/`);
    expect(nb.querySelector('[data-role="ovals"]')).toBeTruthy();

    for (const p of ['learn/3-classification/forest/', 'learn/2-regression/forest/']) {
      const page = readPage(`${prefix}${p}`);
      const rows = page.querySelectorAll('.recap table tbody tr');
      expect(rows.length, `${prefix}${p} recap rows`).toBeGreaterThanOrEqual(6);
      expect(page.querySelector('.recap a[href*="compare/?"]')).toBeTruthy();
    }

    const cmp = readPage(`${prefix}compare/`);
    expect(cmp.querySelector('#reset')).toBeTruthy();
    expect(cmp.querySelector('#copylink')).toBeTruthy();

    const home = readPage(prefix);
    expect(home.querySelector('#pick .picker')).toBeTruthy();
    expect(home.querySelectorAll('#pick .qblock')).toHaveLength(3);
    expect(home.querySelector('#pick #result')).toBeTruthy();
    const lessonLinks = [...home.querySelectorAll<HTMLAnchorElement>('a[data-lesson]')];
    expect(lessonLinks.length).toBeGreaterThanOrEqual(39);
    for (const a of lessonLinks) {
      expect(a.getAttribute('href')).toContain('learn/');
    }
  });
});

describe('PWA service worker generator & Pyodide worker syntax', () => {
  it('generates a valid versioned service worker with network-first navigation', () => {
    const src = swSource('/ML_DL_Vis/', 'abc123def456', ['/ML_DL_Vis/', '/ML_DL_Vis/pyodide-worker.js']);
    expect(src).toContain("const CACHE = 'mlv-abc123def456';");
    expect(src).toContain('const BASE = "/ML_DL_Vis/";');
    expect(src).toContain('skipWaiting()');
    expect(src).toContain('clients.claim()');
    expect(src).toContain("req.mode === 'navigate'");
    expect(() => new vm.Script(src, { filename: 'sw.js' })).not.toThrow();
  });

  it('parses public/pyodide-worker.js cleanly as classic JS', () => {
    const src = readFileSync(join(process.cwd(), 'public', 'pyodide-worker.js'), 'utf8');
    expect(() => new vm.Script(src, { filename: 'pyodide-worker.js' })).not.toThrow();
  });
});
