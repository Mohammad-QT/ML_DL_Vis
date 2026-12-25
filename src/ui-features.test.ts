// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { readdirSync } from 'node:fs';
import { parse } from 'yaml';
import { afterEach, describe, expect, inject, it } from 'vitest';
import { swSource } from '../integrations/pwa.mjs';
import { initCheckSteppers } from './checkStepper';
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

describe('Check stepper, shuffled quizzes, length balance, and Goal Reached UX', () => {
  it.each(['en', 'ar'] as const)('steps one check item at a time with progress bar and marks dot done (%s)', lang => {
    const prefix = lang === 'ar' ? 'ar/' : '';
    const page = readPage(`${prefix}learn/3-classification/knn/`);
    document.body.replaceChildren(...page.body.childNodes);
    initCheckSteppers();

    const stepper = document.querySelector<HTMLElement>('[data-check-stepper]')!;
    const slides = [...stepper.querySelectorAll<HTMLElement>('[data-chk-slide]')];
    const dots = [...stepper.querySelectorAll<HTMLButtonElement>('[data-chk-dot]')];
    const fill = stepper.querySelector<HTMLElement>('[data-chk-fill]')!;
    const prev = stepper.querySelector<HTMLButtonElement>('[data-chk-prev]')!;
    const next = stepper.querySelector<HTMLButtonElement>('[data-chk-next]')!;

    expect(slides.length).toBeGreaterThanOrEqual(3);
    expect(dots).toHaveLength(slides.length);
    expect(slides.map(s => !s.hidden)).toEqual(slides.map((_, i) => i === 0));
    expect(prev.disabled).toBe(true);
    expect(fill.style.width).toBe(`${Math.round((1 / slides.length) * 100)}%`);

    // Answer button order preserved by data-ans indices even after shuffle
    const qz = slides[0].querySelector<HTMLElement>('.qz')!;
    const ansBtns = [...qz.querySelectorAll<HTMLButtonElement>('.ans')];
    expect(ansBtns.map(b => Number(b.dataset.ans)).sort()).toEqual(ansBtns.map((_, i) => i));
    ansBtns[0].click();
    expect(dots[0].classList.contains('done')).toBe(true);

    // Step forward and back
    next.click();
    expect(slides.map(s => !s.hidden)).toEqual(slides.map((_, i) => i === 1));
    expect(prev.disabled).toBe(false);
    expect(fill.style.width).toBe(`${Math.round((2 / slides.length) * 100)}%`);

    prev.click();
    expect(slides[0].hidden).toBe(false);
    expect(prev.disabled).toBe(true);
  });

  it('ships clear Goal Reached bar & banner on Beat-the-score boards without add-point hintbar', () => {
    for (const p of ['learn/2-regression/polynomial/', 'learn/3-classification/knn/']) {
      const page = readPage(p);
      const goalBox = page.querySelector('[data-role="goalbox"]')!;
      expect(goalBox, `${p} goalbox`).toBeTruthy();
      expect(goalBox.querySelector('[data-role="goalbar"]'), `${p} goalbar`).toBeTruthy();
      const boardWrap = goalBox.closest('[data-board], [data-regboard]')!;
      expect(boardWrap.querySelector('[data-role="winbanner"]'), `${p} winbanner`).toBeTruthy();
      expect(boardWrap.querySelector('[data-role="hintbar"]'), `${p} no hintbar`).toBeNull();
    }
  });

  it('has zero strongly length-biased English quiz questions', () => {
    const cols = readdirSync('src/content', { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name);
    const biased: string[] = [];
    for (const col of cols) {
      for (const f of readdirSync(join('src/content', col, 'en')).filter(x => x.endsWith('.mdx'))) {
        const raw = readFileSync(join('src/content', col, 'en', f), 'utf8').replace(/^\uFEFF/, '');
        const d = parse(raw.split('---', 3)[1]);
        (d.quiz ?? []).forEach((q: { a: string[]; correct: number }, qi: number) => {
          const lens = q.a.map(s => s.length);
          const clen = lens[q.correct];
          const maxWrong = Math.max(...lens.filter((_, i) => i !== q.correct));
          if (clen > maxWrong * 1.35 && clen - maxWrong >= 15) {
            biased.push(`${col}/${f} Q${qi} (${clen} vs ${maxWrong})`);
          }
        });
      }
    }
    expect(biased).toEqual([]);
  });
});
