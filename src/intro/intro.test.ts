// @vitest-environment jsdom
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, inject, it } from 'vitest';
import { KEYS, PARTS } from '../course';
import { PART_INTROS, PART_INTRO_IDS } from './data';
import { computeHardVsSoft, computeSplitMetrics, initPartIntros } from './client';

const siteDir = inject('siteDir');
const readPage = (path: string) =>
  new DOMParser().parseFromString(readFileSync(join(siteDir, path, 'index.html'), 'utf8'), 'text/html');

function listTsFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listTsFiles(full));
    else if (entry.name.endsWith('.ts') && !entry.name.endsWith('.test.ts')) out.push(full);
  }
  return out;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('Part Intro data (Parts 1–10) & slider math', () => {
  it('covers every lesson in Parts 1–10 with valid keys, verified YouTube IDs, and zero emojis', () => {
    const keySet = new Set(KEYS);
    const idRe = /^[A-Za-z0-9_-]{11}$/;
    expect([...PART_INTRO_IDS]).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']);

    for (const partId of PART_INTRO_IDS) {
      const intro = PART_INTROS[partId];
      expect(intro, `part ${partId}`).toBeTruthy();

      const partKeys = PARTS.find(p => p.id === partId)!.lessons.map(l => l.key).sort();
      expect(intro.methods.map(m => m.lessonKey).sort(), `part ${partId} lessons`).toEqual(partKeys);
      for (const m of intro.methods) {
        expect(keySet.has(m.lessonKey), `part ${partId} ${m.id} lessonKey`).toBe(true);
      }

      // Valid trunks covering every method cleanly
      expect(intro.trunks.length, `part ${partId} trunks`).toBeGreaterThanOrEqual(2);
      const trunkIds = new Set(intro.trunks.map(t => t.id));
      for (const m of intro.methods) {
        expect(trunkIds.has(m.trunk), `part ${partId} ${m.id} trunk`).toBe(true);
        if (partId !== '4') {
          expect(m.nodeRole, `part ${partId} ${m.id} nodeRole`).toBeTruthy();
          expect(m.nodeRole!.en, `part ${partId} ${m.id} distinct en role`).not.toBe(m.methodName.en);
          expect(m.nodeRole!.ar, `part ${partId} ${m.id} distinct ar role`).not.toBe(m.methodName.ar);
        }
      }
      for (const t of intro.trunks) {
        expect(intro.methods.filter(m => m.trunk === t.id).length, `part ${partId} trunk ${t.id} non-empty`).toBeGreaterThanOrEqual(1);
      }

      // Valid UNIQUE match card options pointing to real nodes
      const nodeIds = new Set(intro.methods.map(m => m.id));
      for (const card of intro.matchCards) {
        expect(card.options.length).toBeGreaterThanOrEqual(2);
        expect(card.options.length).toBeLessThanOrEqual(3);
        expect(new Set(card.options).size, `part ${partId} ${card.id} unique options`).toBe(card.options.length);
        expect(card.correct).toBeGreaterThanOrEqual(0);
        expect(card.correct).toBeLessThan(card.options.length);
        for (const optId of card.options) {
          expect(nodeIds.has(optId), `part ${partId} match option ${optId}`).toBe(true);
        }
      }

      // Valid 11-char YouTube IDs
      expect(idRe.test(intro.videos.en.id), `part ${partId} en video id`).toBe(true);
      if (intro.videos.ar) {
        expect(idRe.test(intro.videos.ar.id), `part ${partId} ar video id`).toBe(true);
      }
    }

    // Part 2 & Part 3 use 4 horizontal family trunks
    expect(PART_INTROS['2'].trunks).toHaveLength(4);
    expect(PART_INTROS['3'].trunks).toHaveLength(4);

    // Part 4 retains 4 Hard/Geometric + 1 Soft/Model-Based structure
    const p4 = PART_INTROS['4'];
    expect(p4.methods).toHaveLength(5);
    expect(p4.methods.filter(m => m.trunk === 'primary')).toHaveLength(4);
    expect(p4.methods.filter(m => m.trunk === 'secondary')).toHaveLength(1);

    // Zero emojis across all src/intro/*.ts files
    for (const file of listTsFiles(join(process.cwd(), 'src/intro'))) {
      const src = readFileSync(file, 'utf8');
      expect(src, `${file} emoji check`).not.toMatch(/[\u{1F300}-\u{1FAFF}]/u);
    }
  });

  it('computes crisp hard snaps vs smooth soft Gaussian probabilities and all split modes', () => {
    const left = computeHardVsSoft(25);
    expect(left.hardA).toBe(100);
    expect(left.hardB).toBe(0);
    expect(left.softA).toBeGreaterThan(80);

    const mid = computeHardVsSoft(50);
    expect(mid.hardA).toBe(100);
    expect(mid.softA).toBe(50);
    expect(mid.softB).toBe(50);

    const right = computeHardVsSoft(55);
    expect(right.hardA).toBe(0);
    expect(right.hardB).toBe(100);
    expect(right.softA).toBeGreaterThan(25);
    expect(right.softA).toBeLessThan(50);

    for (const mode of ['hard-soft', 'scale-gap', 'overfit', 'linear-curve', 'support-lift', 'explore-exploit', 'bow-sentiment', 'shallow-deep', 'pca-angle', 'split-kfold'] as const) {
      const res = computeSplitMetrics(mode, 50);
      for (const n of [res.leftA, res.leftB, res.rightA, res.rightB]) {
        expect(n).toBeGreaterThanOrEqual(0);
        expect(n).toBeLessThanOrEqual(100);
      }
      if (mode !== 'hard-soft') {
        const hi = computeSplitMetrics(mode, mode === 'overfit' ? 8 : 80);
        expect(hi.leftA !== hi.rightA || hi.leftB !== hi.rightB, `${mode} distinct left vs right`).toBe(true);
      }
    }
    const pcaOpt = computeSplitMetrics('pca-angle', 24);
    expect(pcaOpt.rightA).toBeGreaterThanOrEqual(95);
    expect(pcaOpt.leftA).toBeGreaterThanOrEqual(95);
    const pcaBad = computeSplitMetrics('pca-angle', 114);
    expect(pcaBad.leftA).toBeLessThan(15);

    const supMax = computeSplitMetrics('support-lift', 90);
    expect(supMax.rightA).toBe(100);
    expect(supMax.rightB).toBe(0);
  });
});

describe('Built Part Intro pages (1–10 in EN & AR) and interactive UX', () => {
  it('builds all 20 Part Intro pages (1–10 EN & AR) and wires Home, NextLesson, and PartReview links', () => {
    for (const id of PART_INTRO_IDS) {
      expect(existsSync(join(siteDir, 'intro', id, 'index.html')), `en intro/${id}`).toBe(true);
      expect(existsSync(join(siteDir, 'ar', 'intro', id, 'index.html')), `ar intro/${id}`).toBe(true);
    }
    for (const slug of ['grid', 'gmm']) {
      expect(existsSync(join(siteDir, 'learn', '4-clustering', slug, 'index.html')), `en ${slug}`).toBe(true);
      expect(existsSync(join(siteDir, 'ar', 'learn', '4-clustering', slug, 'index.html')), `ar ${slug}`).toBe(true);
    }

    // Home page links all 10 Part Intro banners + all 5 clustering lessons
    for (const prefix of ['', 'ar/']) {
      const home = readPage(prefix);
      for (const id of PART_INTRO_IDS) {
        expect(home.querySelector(`a[data-part-intro-link="${id}"]`)?.getAttribute('href'), `${prefix} home intro/${id}`).toContain(`intro/${id}/`);
      }
      for (const id of ['kmeans', 'hierarchical', 'dbscan', 'grid', 'gmm']) {
        expect(home.querySelector(`a[data-lesson="4/${id}"]`), `${prefix} home 4/${id}`).toBeTruthy();
      }
    }

    // Part transitions route into next part's intro page
    expect(readPage('learn/3-classification/forest/').querySelector('a.introcard')?.getAttribute('href')).toContain('intro/4/');
    expect(readPage('review/3/').querySelector('a.rv-next')?.getAttribute('href')).toContain('intro/4/');
    expect(readPage('learn/1-data/scaling/').querySelector('a.introcard')?.getAttribute('href')).toContain('intro/2/');
    expect(readPage('review/1/').querySelector('a.rv-next')?.getAttribute('href')).toContain('intro/2/');

    // CourseNav puts Part Intro at top of its part with Start here pill
    const introPage = readPage('intro/4/');
    const navIntro = introPage.querySelector('a[data-intro="4"]');
    expect(navIntro?.getAttribute('aria-current')).toBe('page');
    expect(navIntro?.querySelector('.start-pill')).toBeTruthy();
  });

  it.each(['intro/4/', 'ar/intro/4/'])('drives Hook, Hard vs Soft slider, Taxonomy Tree, active mode .on pills, TOC & Video (%s)', path => {
    const page = readPage(path);
    document.body.replaceChildren(...page.body.childNodes);
    initPartIntros();

    // 1. Hook stage switches cleanly
    const hookSvg = document.querySelector<SVGSVGElement>('[data-hook-svg]')!;
    expect(hookSvg.dataset.stage).toBe('labeled');
    document.querySelector<HTMLButtonElement>('[data-hook-btn="stripped"]')!.click();
    expect(hookSvg.dataset.stage).toBe('stripped');
    document.querySelector<HTMLButtonElement>('[data-hook-btn="grouped"]')!.click();
    expect(hookSvg.dataset.stage).toBe('grouped');

    // 2. Hard vs Soft slider updates percentages live
    const slider = document.querySelector<HTMLInputElement>('[data-split-slider]')!;
    slider.value = '55';
    slider.dispatchEvent(new Event('input'));
    expect(document.querySelector('[data-left-a]')!.textContent).toBe('0%');
    expect(document.querySelector('[data-left-b]')!.textContent).toBe('100%');
    expect(document.querySelector('[data-right-a]')!.textContent).not.toBe('0%');

    // 3. Interactive Taxonomy Tree switches live SVG animation and lesson CTA
    const explorer = document.querySelector<HTMLElement>('[data-tree-explorer]')!;
    const cta = document.querySelector<HTMLAnchorElement>('[data-preview-cta]')!;
    expect(cta.getAttribute('href')).toContain('4-clustering/kmeans/');

    document.querySelector<HTMLButtonElement>('[data-method-node="model"] [data-method-btn]')!.click();
    expect(explorer.dataset.activeTrunk).toBe('secondary');
    expect(cta.getAttribute('href')).toContain('4-clustering/gmm/');
    expect(document.querySelector('[data-viz="model"]')?.classList.contains('on')).toBe(true);
    expect(document.querySelector('[data-viz="partitioning"]')?.classList.contains('on')).toBe(false);

    document.querySelector<HTMLButtonElement>('[data-method-node="grid"] [data-method-btn]')!.click();
    expect(cta.getAttribute('href')).toContain('4-clustering/grid/');
    expect(document.querySelector('[data-viz="grid"]')?.classList.contains('on')).toBe(true);

    const leafHrefs = [...document.querySelectorAll<HTMLAnchorElement>('.algo-leaf')].map(a => a.getAttribute('href') ?? '');
    expect(leafHrefs).toHaveLength(5);
    for (const slug of ['kmeans', 'hierarchical', 'dbscan', 'grid', 'gmm']) {
      expect(leafHrefs.some(h => h.includes(`4-clustering/${slug}/`)), `leaf ${slug}`).toBe(true);
    }

    // 4. Visual readiness cards mark ready when all 3 answered right
    const nextCard = document.querySelector<HTMLElement>('[data-intro-next]')!;
    document.querySelectorAll<HTMLElement>('[data-match-card]').forEach(card => {
      const rightIdx = Number(card.dataset.correct);
      card.querySelector<HTMLButtonElement>(`[data-match-opt="${rightIdx}"]`)!.click();
    });
    expect(nextCard.classList.contains('ready')).toBe(true);

    // 5. Simple / Detailed / Video mode filter sets .on class and toggles panels cleanly
    const simpleBtn = document.querySelector<HTMLButtonElement>('[data-intro-mode="simple"]')!;
    const detailedBtn = document.querySelector<HTMLButtonElement>('[data-intro-mode="detailed"]')!;
    const videoBtn = document.querySelector<HTMLButtonElement>('[data-intro-mode="video"]')!;
    const simplePanel = document.querySelector<HTMLElement>('[data-intro-panel="simple"]')!;
    const detailedPanel = document.querySelector<HTMLElement>('[data-intro-panel="detailed"]')!;
    const videoPanel = document.querySelector<HTMLElement>('[data-intro-panel="video"]')!;

    expect(simpleBtn.classList.contains('on')).toBe(true);
    expect(simplePanel.hidden).toBe(false);
    expect(detailedPanel.hidden).toBe(true);
    expect(videoPanel.hidden).toBe(true);

    detailedBtn.click();
    expect(detailedBtn.classList.contains('on')).toBe(true);
    expect(simpleBtn.classList.contains('on')).toBe(false);
    expect(simplePanel.hidden).toBe(true);
    expect(detailedPanel.hidden).toBe(false);

    videoBtn.click();
    expect(videoBtn.classList.contains('on')).toBe(true);
    expect(detailedBtn.classList.contains('on')).toBe(false);
    expect(videoPanel.hidden).toBe(false);

    const videoWrap = document.querySelector<HTMLElement>('[data-intro-video]')!;
    expect(videoWrap.querySelector('iframe')).toBeNull();
    videoWrap.querySelector<HTMLButtonElement>('[data-video-play]')!.click();
    const iframe = videoWrap.querySelector<HTMLIFrameElement>('iframe')!;
    expect(iframe).toBeTruthy();
    expect(iframe.src).toContain('youtube-nocookie.com/embed/');

    // Clicking a left-sidebar section link restores Simple mode and marks that link .on
    const tocLinks = [...document.querySelectorAll<HTMLAnchorElement>('[data-intro-toc] [data-toc-link]')];
    expect(tocLinks).toHaveLength(5);
    tocLinks[3].click();
    expect(simplePanel.hidden).toBe(false);
    expect(simpleBtn.classList.contains('on')).toBe(true);
    expect(tocLinks[3].classList.contains('on')).toBe(true);
  });

  it.each(['intro/1/', 'intro/2/', 'intro/3/', 'ar/intro/3/', 'ar/intro/4/', 'intro/5/', 'intro/7/', 'intro/8/', 'intro/9/', 'intro/10/'])('mutates SVG live on slider move and uses valid CSS grid on %s', path => {
    const page = readPage(path);
    document.body.replaceChildren(...page.body.childNodes);
    initPartIntros();

    // Valid horizontal CSS grid (never calc(... * 1fr))
    const grid = document.querySelector<HTMLElement>('.trunks-grid')!;
    const trunkCols = grid.getAttribute('style') ?? '';
    expect(trunkCols).toContain('fr');
    expect(trunkCols).not.toContain('calc(');

    // Moving slider mutates the dual-board SVG live
    const slider = document.querySelector<HTMLInputElement>('[data-split-slider]')!;
    const splitSvgs = () => [...document.querySelectorAll('.split-svg')].map(el => el.innerHTML).join('|');
    slider.value = slider.min;
    slider.dispatchEvent(new Event('input'));
    const atMin = splitSvgs();
    slider.value = slider.max;
    slider.dispatchEvent(new Event('input'));
    const atMax = splitSvgs();
    expect(atMax, `${path} SVG must change when slider moves`).not.toBe(atMin);

    if (path === 'ar/intro/3/') {
      expect(document.querySelectorAll('.trunk')).toHaveLength(4);
      expect(document.querySelectorAll('.fork-path')).toHaveLength(4);
      slider.value = '90';
      slider.dispatchEvent(new Event('input'));
      expect(document.querySelector('[data-left-a]')!.textContent).not.toBe(document.querySelector('[data-right-a]')!.textContent);
      expect(document.querySelector('[data-lc-curve]')?.getAttribute('d')).toBeTruthy();
    }

    if (path === 'ar/intro/4/') {
      expect(trunkCols).toContain('minmax(0, 4fr) minmax(0, 1.15fr)');
      expect(document.querySelectorAll('.fork-path')).toHaveLength(2);
    }

    if (path === 'intro/5/' || path === 'intro/7/' || path === 'intro/8/') {
      document.querySelectorAll<HTMLElement>('[data-match-card]').forEach(card => {
        const labels = [...card.querySelectorAll<HTMLButtonElement>('[data-match-opt]')].map(b => b.textContent?.trim());
        expect(labels).toHaveLength(2);
        expect(new Set(labels).size).toBe(2);
      });
    }
  });

  it.each(['ar/intro/2/', 'intro/3/', 'intro/8/', 'ar/intro/10/'])('mounts and switches mode & tree cleanly on %s', path => {
    const page = readPage(path);
    document.body.replaceChildren(...page.body.childNodes);
    initPartIntros();

    const simpleBtn = document.querySelector<HTMLButtonElement>('[data-intro-mode="simple"]')!;
    const detailedBtn = document.querySelector<HTMLButtonElement>('[data-intro-mode="detailed"]')!;
    const videoBtn = document.querySelector<HTMLButtonElement>('[data-intro-mode="video"]')!;
    expect(simpleBtn.classList.contains('on')).toBe(true);
    expect(document.querySelectorAll('[data-intro-toc] [data-toc-link]')).toHaveLength(5);
    expect(document.querySelectorAll('.why-card')).toHaveLength(4);

    // Click second node in tree
    const btns = [...document.querySelectorAll<HTMLButtonElement>('[data-method-btn]')];
    expect(btns.length).toBeGreaterThanOrEqual(2);
    btns[1].click();
    expect(btns[1].getAttribute('aria-pressed')).toBe('true');

    // Toggle Detailed & Video
    detailedBtn.click();
    expect(detailedBtn.classList.contains('on')).toBe(true);
    expect(document.querySelector<HTMLElement>('[data-intro-panel="detailed"]')!.hidden).toBe(false);

    videoBtn.click();
    expect(videoBtn.classList.contains('on')).toBe(true);
    expect(document.querySelector<HTMLElement>('[data-intro-panel="video"]')!.hidden).toBe(false);
  });
});
