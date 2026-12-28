// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { readdirSync } from 'node:fs';
import { parse } from 'yaml';
import { afterEach, describe, expect, inject, it, vi } from 'vitest';
import { swSource } from '../integrations/pwa.mjs';
import { initCheckSteppers } from './checkStepper';
import { initGlossaryDrawer } from './glossaryDrawer';
import { KEYS } from './course';
import { ANALOGIES } from './learn/analogies';
import { initLessonTabs, readNavHash } from './lessonNav';
import { buildMissionQuestion, findCoachTarget, initDemoCoaches } from './playCoach';
import { DEMO_MISSIONS, START_MISSIONS } from './playMissions';
import { initPlayHelp } from './playHelp';
import { initPwaUpdates } from './pwaUpdate';

const siteDir = inject('siteDir');
const readPage = (path: string) =>
  new DOMParser().parseFromString(readFileSync(join(siteDir, path, 'index.html'), 'utf8'), 'text/html');

afterEach(() => {
  document.body.replaceChildren();
  window.history.replaceState(null, '', '/');
  vi.restoreAllMocks();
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
      '#pwa-check-btn',
      '[data-upd-dot][hidden]',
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
    expect(src).toContain("const PYODIDE_CACHE = 'mlv-pyodide-v0.27.5';");
    expect(src).toContain('cdn.jsdelivr.net');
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
  it.each(['en', 'ar'] as const)('steps one check item at a time with unified 2-button nav and marks dot done (%s)', lang => {
    const prefix = lang === 'ar' ? 'ar/' : '';
    const page = readPage(`${prefix}learn/3-classification/knn/`);
    document.body.replaceChildren(...page.body.childNodes);
    const scrollSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const stopTabs = initLessonTabs();
    initCheckSteppers();

    const cards = [...document.querySelectorAll<HTMLElement>('.card')];
    const checkCard = cards[2];
    const stepper = checkCard.querySelector<HTMLElement>('[data-check-stepper]')!;
    const slides = [...stepper.querySelectorAll<HTMLElement>('[data-chk-slide]')];
    const dots = [...stepper.querySelectorAll<HTMLButtonElement>('[data-chk-dot]')];
    const fill = stepper.querySelector<HTMLElement>('[data-chk-fill]')!;
    const prev = stepper.querySelector<HTMLButtonElement>('[data-chk-prev]')!;
    const next = stepper.querySelector<HTMLButtonElement>('[data-chk-next]')!;
    const prevLabel = prev.querySelector<HTMLElement>('[data-chk-prev-label]')!;
    const nextLabel = next.querySelector<HTMLElement>('[data-chk-next-label]')!;

    // Single unified 2-button bottom nav inside the Check card (no duplicate .navrow outside stepper)
    expect(checkCard.querySelectorAll(':scope > .navrow')).toHaveLength(0);
    expect(stepper.querySelectorAll('.chk-nav button')).toHaveLength(2);

    expect(slides.length).toBeGreaterThanOrEqual(3);
    expect(dots).toHaveLength(slides.length);
    expect(slides.map(s => !s.hidden)).toEqual(slides.map((_, i) => i === 0));
    expect(prev.disabled).toBe(false);
    expect(prev.dataset.chkAction).toBe('play');
    expect(prevLabel.textContent).toBe(lang === 'ar' ? 'جرّب' : 'Play');
    expect(next.dataset.chkAction).toBe('next');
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
    expect(prev.dataset.chkAction).toBe('prev');
    expect(prevLabel.textContent).toBe(lang === 'ar' ? 'السابق' : 'Previous');
    expect(window.location.hash).toBe('#step=2&q=1');
    expect(scrollSpy).toHaveBeenCalledWith(0, 0);
    expect(fill.style.width).toBe(`${Math.round((2 / slides.length) * 100)}%`);

    // Jump to last slide -> right button becomes Code and switches to tab 3
    dots[slides.length - 1].click();
    expect(next.dataset.chkAction).toBe('code');
    expect(nextLabel.textContent).toBe(lang === 'ar' ? 'الكود' : 'Code');
    scrollSpy.mockClear();
    next.click();
    expect(cards[3].classList.contains('on')).toBe(true);
    expect(window.location.hash).toBe('#step=3');
    expect(scrollSpy).toHaveBeenCalledWith(0, 0);

    // Return to Check slide 0 -> left button becomes Play and switches to tab 1
    dots[0].click();
    expect(prev.dataset.chkAction).toBe('play');
    scrollSpy.mockClear();
    prev.click();
    expect(cards[1].classList.contains('on')).toBe(true);
    expect(window.location.hash).toBe('#step=1');
    expect(scrollSpy).toHaveBeenCalledWith(0, 0);

    stopTabs();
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

describe('PWA update check button & green dot', () => {
  it('registers with updateViaCache none, checks manually, shows green dot on update, and reloads when ready', async () => {
    const page = readPage('');
    document.body.replaceChildren(...page.body.childNodes);

    const listeners = new Map<string, Array<() => void>>();
    const regUpdate = vi.fn().mockResolvedValue(undefined);
    const fakeReg = {
      waiting: null,
      installing: null,
      update: regUpdate,
      addEventListener: vi.fn(),
    };
    const register = vi.fn().mockResolvedValue(fakeReg);
    const fakeSwc = {
      controller: {},
      register,
      addEventListener: (ev: string, fn: () => void) => {
        const arr = listeners.get(ev) ?? [];
        arr.push(fn);
        listeners.set(ev, arr);
      },
      removeEventListener: vi.fn(),
    };
    Object.defineProperty(navigator, 'serviceWorker', { value: fakeSwc, configurable: true });
    Object.defineProperty(navigator, 'onLine', { value: true, configurable: true });

    const reload = vi.fn();
    const dispose = initPwaUpdates({ swUrl: '/ML_DL_Vis/sw.js', pollMs: 0, immediate: true, reload });
    await Promise.resolve();
    await Promise.resolve();

    expect(register).toHaveBeenCalledWith('/ML_DL_Vis/sw.js', { updateViaCache: 'none' });

    const btn = document.getElementById('pwa-check-btn') as HTMLButtonElement;
    const dot = btn.querySelector<HTMLElement>('[data-upd-dot]')!;
    const bar = document.getElementById('pwa-update')!;
    const toast = document.getElementById('toast')!;

    expect(dot.hidden).toBe(true);
    expect(bar.hidden).toBe(true);

    // Manual check with no update shows up-to-date toast
    btn.click();
    await new Promise(r => setTimeout(r, 450));
    expect(regUpdate).toHaveBeenCalledTimes(1);
    expect(toast.textContent).toBe('You are on the latest version.');
    expect(dot.hidden).toBe(true);

    // Incoming update activates -> green dot, button highlight, and banner appear
    for (const fn of listeners.get('controllerchange') ?? []) fn();
    expect(dot.hidden).toBe(false);
    expect(bar.hidden).toBe(false);
    expect(btn.classList.contains('has-update')).toBe(true);

    // Clicking the button when update is ready reloads immediately
    btn.click();
    expect(reload).toHaveBeenCalledTimes(1);
    dispose();
  });
});

describe('PlayIntro help button, Spotlight Coach, K-NN query mode, and top-controls layout', () => {
  it('renders Spotlight Coach without redundant help button on mission lessons, puts controls on top, and defaults K-NN to grey query mode', () => {
    for (const p of ['learn/2-regression/tree/', 'ar/learn/3-classification/knn/']) {
      const page = readPage(p);
      document.body.replaceChildren(...page.body.childNodes);

      expect(document.querySelector('[data-play-help-btn]'), `${p} no redundant help btn`).toBeNull();

      const wrap = document.querySelector<HTMLElement>('.boardwrap')!;
      const coach = wrap.querySelector<HTMLElement>('[data-role="missions"]')!;
      const ctrlBar = wrap.querySelector<HTMLElement>('.ctrl-bar')!;
      const frame = wrap.querySelector<HTMLElement>('.frame')!;
      const side = wrap.querySelector<HTMLElement>('.side')!;
      expect(coach.classList.contains('coach-bar'), `${p} coach bar`).toBe(true);
      expect(Boolean(coach.compareDocumentPosition(ctrlBar) & Node.DOCUMENT_POSITION_FOLLOWING), `${p} coach above controls`).toBe(true);
      expect(Boolean(ctrlBar.compareDocumentPosition(frame) & Node.DOCUMENT_POSITION_FOLLOWING), `${p} controls above frame`).toBe(true);
      expect(side.querySelector('.scores'), `${p} scores in side`).toBeTruthy();
      expect(side.querySelector('.pbox'), `${p} slider moved out of side`).toBeNull();
      expect(side.querySelector('.databox'), `${p} data moved out of side`).toBeNull();
      expect(coach.querySelectorAll('.cdot').length, `${p} coach dots`).toBeGreaterThanOrEqual(2);
      expect(coach.querySelector('[data-role="coach-prompt"]')?.textContent?.trim(), `${p} prompt text`).toBeTruthy();
    }

    const knn = readPage('learn/3-classification/knn/');
    const qBtn = knn.querySelector<HTMLButtonElement>('[data-cls="query"]')!;
    expect(qBtn).toBeTruthy();
    expect(qBtn.classList.contains('on')).toBe(true);
    expect(qBtn.getAttribute('aria-pressed')).toBe('true');
    expect(knn.querySelector('[data-cls="0"]')?.classList.contains('on')).toBe(false);
    expect(knn.querySelector('.side [data-role="cm"]')).toBeTruthy();

    // No empty settings box on models without hyperparameters (Logistic & Linear)
    expect(readPage('learn/3-classification/logistic/').querySelector('.ctrl-bar .pbox')).toBeNull();
    expect(readPage('learn/2-regression/linear/').querySelector('.ctrl-bar .pbox')).toBeNull();

    // Data controls split into 3 clean rows (Shapes, Actions, Display) + Skip guide + quiz container
    for (const p of ['learn/3-classification/knn/', 'learn/2-regression/polynomial/']) {
      const page = readPage(p);
      expect(page.querySelectorAll('.databox .ctrl-row'), `${p} 3 ctrl rows`).toHaveLength(3);
      expect(page.querySelector('[data-role="coach-skip"]'), `${p} skip button`).toBeTruthy();
      expect(page.querySelector('[data-role="coach-quiz"]'), `${p} coach quiz`).toBeTruthy();
    }

    // Play coach helpers produce valid bilingual questions and map targets inside .ctrl-bar
    const qEn = buildMissionQuestion('param<=1', 'Overfitting happens.', 'en');
    expect(qEn.options).toHaveLength(2);
    expect(qEn.options[qEn.correctIndex]).toBe('Overfitting happens.');
    const qAr = buildMissionQuestion('preset:moons', 'يلتف حول الهلالين.', 'ar');
    expect(qAr.options[qAr.correctIndex]).toBe('يلتف حول الهلالين.');
    document.body.replaceChildren(...readPage('learn/3-classification/knn/').body.childNodes);
    const { target, box } = findCoachTarget(document.body, 'preset:moons');
    expect(target?.dataset.preset).toBe('moons');
    expect(box?.classList.contains('databox')).toBe(true);
  });

  it('toggles How to use cleanly when present and replaces it with Guided Coach on mission pages', () => {
    const page = readPage('learn/1-data/missing/');
    expect(page.querySelector('[data-demo-coach]')).toBeTruthy();
    expect(page.querySelector('[data-play-help-btn]')).toBeNull();

    document.body.innerHTML = `<div data-play-intro><button type="button" data-play-help-btn aria-expanded="false">How to use</button><div data-play-help-box hidden>Help</div></div>`;
    initPlayHelp();

    const btn = document.querySelector<HTMLButtonElement>('[data-play-help-btn]')!;
    const box = document.querySelector<HTMLElement>('[data-play-help-box]')!;
    expect(box.hidden).toBe(true);
    btn.click();
    expect(box.hidden).toBe(false);
    expect(btn.getAttribute('aria-expanded')).toBe('true');
    btn.click();
    expect(box.hidden).toBe(true);
  });
});

describe('Predict the line cleanup', () => {
  it('removes the redundant data preview box and keeps unclicked options clean', () => {
    for (const p of ['learn/3-classification/knn/', 'learn/2-regression/polynomial/']) {
      const page = readPage(p);
      const predict = page.querySelector<HTMLElement>('.predict')!;
      expect(predict, `${p} predict`).toBeTruthy();
      expect(predict.querySelector('.pdata'), `${p} no pdata`).toBeNull();
      expect(predict.querySelectorAll('.opt')).toHaveLength(3);
    }
  });
});

describe('Lesson tab scroll reset and language-switch state preservation', () => {
  it('scrolls to top and updates hash when switching from Play to Check', () => {
    const page = readPage('learn/3-classification/knn/');
    document.body.replaceChildren(...page.body.childNodes);
    const scrollSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const stopTabs = initLessonTabs();
    initCheckSteppers();

    const tabs = [...document.querySelectorAll<HTMLButtonElement>('.tab')];
    const cards = [...document.querySelectorAll<HTMLElement>('.card')];

    tabs[1].click();
    expect(cards[1].classList.contains('on')).toBe(true);
    expect(window.location.hash).toBe('#step=1');
    expect(scrollSpy).toHaveBeenCalledWith(0, 0);

    scrollSpy.mockClear();
    tabs[2].click();
    expect(cards[2].classList.contains('on')).toBe(true);
    expect(window.location.hash).toBe('#step=2&q=0');
    expect(scrollSpy).toHaveBeenCalledWith(0, 0);

    stopTabs();
  });

  it('restores exact Check slide from #step=2&q=1 without overwriting hash or scrolling', () => {
    window.history.replaceState(null, '', '/ML_DL_Vis/learn/3-classification/knn/#step=2&q=1');
    expect(readNavHash()).toEqual({ step: 2, q: 1 });

    const page = readPage('learn/3-classification/knn/');
    document.body.replaceChildren(...page.body.childNodes);
    const scrollSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const stopTabs = initLessonTabs();
    initCheckSteppers();

    const cards = [...document.querySelectorAll<HTMLElement>('.card')];
    const slides = [...document.querySelectorAll<HTMLElement>('[data-chk-slide]')];
    expect(cards[2].classList.contains('on')).toBe(true);
    expect(slides[1].hidden).toBe(false);
    expect(slides[0].hidden).toBe(true);
    expect(window.location.hash).toBe('#step=2&q=1');
    expect(scrollSpy).not.toHaveBeenCalled();

    stopTabs();
  });

  it('restores Code tab from #step=3', () => {
    window.history.replaceState(null, '', '/ML_DL_Vis/learn/3-classification/knn/#step=3');
    const page = readPage('learn/3-classification/knn/');
    document.body.replaceChildren(...page.body.childNodes);
    const stopTabs = initLessonTabs();

    const cards = [...document.querySelectorAll<HTMLElement>('.card')];
    expect(cards[3].classList.contains('on')).toBe(true);
    expect(window.location.hash).toBe('#step=3');

    stopTabs();
  });

  it('keeps both query string and hash when switching language in Base.astro', () => {
    const baseSrc = readFileSync(join(process.cwd(), 'src', 'layouts', 'Base.astro'), 'utf8');
    expect(baseSrc).toContain('a.href = a.href.split(/[?#]/)[0] + location.search + location.hash;');

    window.history.replaceState(null, '', '/ML_DL_Vis/compare/?a=knn&b=svm#step=2&q=1');
    const page = readPage('learn/3-classification/knn/');
    document.body.replaceChildren(...page.body.childNodes);
    const arLink = document.querySelector<HTMLAnchorElement>('.seg a[lang="ar"]')!;
    arLink.addEventListener('click', e => {
      e.preventDefault();
      arLink.href = arLink.href.split(/[?#]/)[0] + location.search + location.hash;
    });
    arLink.click();
    expect(arLink.href.endsWith('?a=knn&b=svm#step=2&q=1')).toBe(true);
  });
});

describe('Learn plain-words analogies and collapsible maths', () => {
  it('covers all 39 lessons in EN & AR and hides raw maths formulas inside a closed details toggle', () => {
    for (const key of KEYS) {
      expect(ANALOGIES[key]?.en?.trim(), `${key} en analogy`).toBeTruthy();
      expect(ANALOGIES[key]?.ar?.trim(), `${key} ar analogy`).toBeTruthy();
    }
    for (const p of ['learn/3-classification/knn/', 'learn/3-classification/svm/', 'learn/2-regression/svr/', 'ar/learn/8-deep/ann/']) {
      const page = readPage(p);
      expect(page.querySelector('[data-analogy]'), `${p} analogy box`).toBeTruthy();
      const math = page.querySelector<HTMLDetailsElement>('details.math-toggle');
      expect(math, `${p} math toggle`).toBeTruthy();
      expect(math!.open, `${p} math closed by default`).toBe(false);
    }
  });
});

describe('Compare page Back to lesson and Next lesson navigation', () => {
  it('passes ?from= from lesson Compare CTAs and ships lesson-nav-map on Compare pages', () => {
    const knn = readPage('learn/3-classification/knn/');
    expect(knn.querySelector('a[href*="compare/?"]')?.getAttribute('href')).toContain('from=3/knn');

    const svr = readPage('learn/2-regression/svr/');
    expect(svr.querySelector('a[href*="compare/?"]')?.getAttribute('href')).toContain('from=2/svr');

    for (const p of ['compare/', 'ar/compare/']) {
      const cmp = readPage(p);
      expect(cmp.querySelector('#cmp-lesson-nav'), `${p} nav`).toBeTruthy();
      expect(cmp.querySelector('#cmp-back'), `${p} back`).toBeTruthy();
      expect(cmp.querySelector('#cmp-next'), `${p} next`).toBeTruthy();
      const map = JSON.parse(cmp.querySelector('#lesson-nav-map')!.textContent!) as Record<string, { backHref: string; nextHref?: string }>;
      expect(map['3/knn'].backHref).toContain('#step=3');
      expect(map['3/knn'].nextHref).toContain('3-classification/svm/');
    }
  });
});

describe('UX polish: compact expandable DT, Predict privacy, and zero emojis', () => {
  it('places the Decision Tree inside the sidebar with an inline-SVG expand button (EN & AR)', () => {
    for (const p of ['learn/3-classification/tree/', 'ar/learn/3-classification/tree/']) {
      const page = readPage(p);
      const treeViz = page.querySelector('.side [data-role="treeviz"]');
      expect(treeViz, `${p} treeviz in .side`).toBeTruthy();
      const btn = treeViz!.querySelector('[data-role="tree-expand"]');
      expect(btn, `${p} tree-expand button`).toBeTruthy();
      expect(btn!.getAttribute('aria-expanded')).toBe('false');
      expect(btn!.querySelector('svg.tv-ico')).toBeTruthy();
    }
  });

  it('keeps Predict model names hidden on wrong clicks in Lesson and RegLesson styles', () => {
    for (const file of ['src/components/Lesson.astro', 'src/components/RegLesson.astro']) {
      const src = readFileSync(join(process.cwd(), file), 'utf8');
      expect(src, `${file} no wrong-click name leak`).not.toContain('.opt.wrong .nm');
      expect(src, `${file} no right-click name leak`).not.toContain('.opt.right .nm');
      expect(src, `${file} reveals only when done`).toContain('.predict.done .opt .nm b { visibility: visible; }');
    }
  });

  it('contains zero graduation-cap or lightning emojis in CodeTab.astro and codeSync.ts', () => {
    for (const file of ['src/components/CodeTab.astro', 'src/codeSync.ts']) {
      const src = readFileSync(join(process.cwd(), file), 'utf8');
      expect(src, `${file} no 🎓`).not.toContain('🎓');
      expect(src, `${file} no ⚡`).not.toContain('⚡');
    }
  });

  it('ships universal Guided Play Coach across Clustering, Prep, Deep, Selection, and Part 0 (with zero emojis)', () => {
    const src = readFileSync(join(process.cwd(), 'src/playMissions.ts'), 'utf8');
    expect(src).not.toMatch(/[\u{1F300}-\u{1FAFF}]/u);
    expect(Object.keys(DEMO_MISSIONS)).toHaveLength(26);
    expect(START_MISSIONS.en.length).toBeGreaterThanOrEqual(3);
    expect(START_MISSIONS.ar.length).toBeGreaterThanOrEqual(3);

    for (const p of [
      'learn/4-clustering/kmeans/',
      'ar/learn/4-clustering/dbscan/',
      'learn/1-data/missing/',
      'learn/8-deep/ann/',
      'learn/10-selection/cv/',
    ]) {
      const page = readPage(p);
      expect(page.querySelector('[data-demo-coach]'), `${p} demo coach`).toBeTruthy();
      expect(page.querySelector('.coach-bar'), `${p} coach bar`).toBeTruthy();
      expect(page.querySelector('[data-role="coach-skip"]'), `${p} skip btn`).toBeTruthy();
    }

    const startPage = readPage('learn/0-start/');
    expect(startPage.querySelector('[data-role="missions"]')).toBeTruthy();

    // Mount and exercise guided flow on Clustering (K-Means)
    const km = readPage('learn/4-clustering/kmeans/');
    document.body.replaceChildren(...km.body.childNodes);
    initDemoCoaches();

    const scope = document.querySelector<HTMLElement>('[data-demo-coach-scope]')!;
    const stepBtn = scope.querySelector<HTMLButtonElement>('[data-step-once]')!;
    const quizBox = document.querySelector<HTMLElement>('[data-role="coach-quiz"]')!;
    const skipBtn = document.querySelector<HTMLButtonElement>('[data-role="coach-skip"]')!;

    expect(scope.classList.contains('coach-locked')).toBe(true);
    expect(stepBtn.classList.contains('coach-glow')).toBe(true);
    expect(stepBtn.classList.contains('coach-allow')).toBe(true);

    // Clicking the glowing step button opens the 2-choice micro-quiz
    stepBtn.click();
    expect(quizBox.hidden).toBe(false);
    expect(quizBox.querySelectorAll('.coach-opt')).toHaveLength(2);

    // Skip unlocks all controls cleanly
    skipBtn.click();
    expect(scope.classList.contains('coach-locked')).toBe(false);
  });
});
