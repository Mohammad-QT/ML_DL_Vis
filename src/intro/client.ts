import type { IntroSplitMode } from './types';
import type { LessonVideos } from '../learn/videos';

const INTRO_STORAGE_KEY = 'mlv-intros';

export function markIntroVisited(part: string): void {
  try {
    const raw = localStorage.getItem(INTRO_STORAGE_KEY);
    const set = new Set<string>(raw ? JSON.parse(raw) : []);
    set.add(part);
    localStorage.setItem(INTRO_STORAGE_KEY, JSON.stringify([...set]));
  } catch {
    /* localStorage blocked */
  }
}

export function isIntroVisited(part: string): boolean {
  try {
    const raw = localStorage.getItem(INTRO_STORAGE_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) && arr.includes(part);
  } catch {
    return false;
  }
}

/** Pure math helper for the Hard vs Soft interactive comparator (slider x in [0, 100]). */
export function computeHardVsSoft(sliderX: number): {
  hardA: number;
  hardB: number;
  softA: number;
  softB: number;
} {
  const x = Math.max(0, Math.min(100, sliderX));
  const hardA = x <= 50 ? 100 : 0;
  const hardB = 100 - hardA;
  const muA = 30;
  const muB = 70;
  const sigma = 16;
  const pA = Math.exp(-0.5 * ((x - muA) / sigma) ** 2);
  const pB = Math.exp(-0.5 * ((x - muB) / sigma) ** 2);
  const sum = pA + pB || 1;
  const softA = Math.round((pA / sum) * 100);
  const softB = 100 - softA;
  return { hardA, hardB, softA, softB };
}

export interface SplitReadout {
  leftA: number;
  leftB: number;
  rightA: number;
  rightB: number;
}

const LC_A0: [number, number][] = [[52, 92], [66, 62], [82, 40], [96, 32], [104, 52]];
const LC_A1: [number, number][] = [[48, 84], [70, 42], [104, 24], [138, 32], [152, 46]];
const LC_B0: [number, number][] = [[156, 86], [166, 100], [180, 92], [196, 68], [210, 38]];
const LC_B1: [number, number][] = [[104, 86], [124, 104], [156, 108], [190, 88], [212, 46]];

const SCALE_BASE: [number, number][] = [
  [104, 55],
  [76, 88],
  [148, 23],
  [196, 86],
  [94, 28],
  [176, 102],
];

const PCA_PTS: [number, number][] = [[66, 94], [88, 84], [108, 72], [130, 65], [152, 54], [174, 46], [196, 36]];
const EDGE_SUPS = [
  { sup: 92, strong: true },
  { sup: 74, strong: true },
  { sup: 14, strong: false },
  { sup: 24, strong: false },
  { sup: 34, strong: false },
  { sup: 46, strong: false },
];
const BOW_NEG = ['cold', 'slow', 'late', 'rude', 'bad'];
const BOW_POS = ['warm', 'fast', 'kind', 'fresh', 'great'];
const SF_SCORES = [72, 95, 76, 93, 82];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function overfitY(x: number, deg: number): number {
  const norm = (x - 132) / 108;
  const para = 36 + norm * norm * 64;
  if (deg <= 1) return 68 - norm * 2;
  if (deg <= 3) {
    const k = deg === 2 ? 0.85 : 1.0;
    return para * k + (68 - norm * 2) * (1 - k);
  }
  const amp = Math.min(26, (deg - 3) * 4.6);
  const freq = 0.085 + (deg - 4) * 0.022;
  return Math.max(12, Math.min(118, para + amp * Math.sin((x - 28) * freq) * Math.cos((x - 132) * 0.015)));
}

function pcaVarianceKept(deg: number): number {
  const rad = (deg * Math.PI) / 180;
  const ux = Math.cos(rad);
  const uy = -Math.sin(rad);
  let proj = 0;
  let total = 0;
  for (const [x, y] of PCA_PTS) {
    const dx = x - 130;
    const dy = y - 65;
    const dot = dx * ux + dy * uy;
    proj += dot * dot;
    total += dx * dx + dy * dy;
  }
  return Math.max(1, Math.min(99, Math.round((proj / (total || 1)) * 100)));
}

/** Compute live dual-board meter percentages for any part's interactive slider. */
export function computeSplitMetrics(mode: IntroSplitMode, val: number): SplitReadout {
  if (mode === 'hard-soft') {
    const r = computeHardVsSoft(val);
    return { leftA: r.hardA, leftB: r.hardB, rightA: r.softA, rightB: r.softB };
  }
  if (mode === 'scale-gap') {
    const v = Math.max(10, Math.min(99, val));
    const salaryShare = Math.round(50 + ((v - 10) / 89) * 48);
    const ageShare = 100 - salaryShare;
    return { leftA: ageShare, leftB: salaryShare, rightA: 50, rightB: 50 };
  }
  if (mode === 'overfit') {
    const d = Math.max(1, Math.min(9, Math.round(val)));
    const flexTrain = Math.min(99, Math.round(62 + (d - 1) * 4.6));
    const flexTest = Math.max(46, Math.round(94 - Math.abs(d - 3) * 8));
    return { leftA: 64, leftB: 62, rightA: flexTrain, rightB: flexTest };
  }
  if (mode === 'linear-curve') {
    const t = Math.max(0, Math.min(100, val)) / 100;
    let rightCount = 0;
    for (let i = 0; i < 5; i++) {
      if (lerp(LC_A0[i][0], LC_A1[i][0], t) <= 130) rightCount++;
      if (lerp(LC_B0[i][0], LC_B1[i][0], t) >= 130) rightCount++;
    }
    const linCorrect = Math.round((rightCount / 10) * 100);
    return { leftA: linCorrect, leftB: 100 - linCorrect, rightA: 100, rightB: 0 };
  }
  if (mode === 'support-lift') {
    const kept = EDGE_SUPS.filter(e => e.sup >= val);
    if (kept.length === 0) return { leftA: 33, leftB: 67, rightA: 0, rightB: 0 };
    const strongPct = Math.round((kept.filter(e => e.strong).length / kept.length) * 100);
    return { leftA: 33, leftB: 67, rightA: strongPct, rightB: 100 - strongPct };
  }
  if (mode === 'explore-exploit') {
    const t = Math.max(0, Math.min(100, val)) / 100;
    const dist = Math.abs(t - 0.3);
    const best = t <= 0.3
      ? Math.round(24 + (t / 0.3) * 64)
      : Math.round(88 - ((t - 0.3) / 0.7) * 43);
    const clamped = Math.max(20, Math.min(92, best - (dist < 0.01 ? 0 : 0)));
    return { leftA: 22, leftB: 78, rightA: clamped, rightB: 100 - clamped };
  }
  if (mode === 'bow-sentiment') {
    const pos = Math.max(0, Math.min(100, Math.round(val)));
    return { leftA: 50, leftB: 50, rightA: 100 - pos, rightB: pos };
  }
  if (mode === 'shallow-deep') {
    const t = Math.max(0, Math.min(100, val)) / 100;
    const deep = Math.round(50 + t * 48);
    return { leftA: 50, leftB: 50, rightA: deep, rightB: 100 - deep };
  }
  if (mode === 'pca-angle') {
    const kept = pcaVarianceKept(val);
    const opt = pcaVarianceKept(24);
    return { leftA: kept, leftB: 100 - kept, rightA: opt, rightB: 100 - opt };
  }
  // split-kfold
  const idx = Math.min(4, Math.floor((Math.max(0, Math.min(100, val)) / 101) * 5));
  const score = SF_SCORES[idx];
  const swing = Math.max(24, Math.min(92, Math.abs(score - 86) * 5 + 22));
  return { leftA: score, leftB: swing, rightA: 86, rightB: 8 };
}

interface MethodMeta {
  id: string;
  name: string;
  algoName: string;
  algoHref: string;
  tagline: string;
  shape: string;
  assign: string;
  speed: string;
  chooseWhen: string;
  others: string[];
  trunk: string;
}

type IntroMode = 'simple' | 'detailed' | 'video';

function initIntroModes(root: HTMLElement): (mode: IntroMode) => void {
  const btns = [...root.querySelectorAll<HTMLButtonElement>('[data-intro-mode]')];
  const panels = [...root.querySelectorAll<HTMLElement>('[data-intro-panel]')];
  const toc = document.querySelector<HTMLElement>('[data-intro-toc]');
  if (!btns.length || !panels.length) return () => {};

  const setMode = (mode: IntroMode) => {
    root.dataset.mode = mode;
    btns.forEach(b => {
      const on = b.dataset.introMode === mode;
      b.classList.toggle('on', on);
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
    });
    panels.forEach(p => {
      p.hidden = p.dataset.introPanel !== mode;
    });
    toc?.classList.toggle('toc-dim', mode !== 'simple');
  };

  btns.forEach((b, idx) => {
    b.addEventListener('click', () => {
      const m = (b.dataset.introMode as IntroMode) ?? 'simple';
      setMode(m);
    });
    b.addEventListener('keydown', e => {
      const isRtl = document.documentElement.dir === 'rtl';
      const nextKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
      const prevKey = isRtl ? 'ArrowRight' : 'ArrowLeft';
      if (e.key !== nextKey && e.key !== prevKey) return;
      e.preventDefault();
      const step = e.key === nextKey ? 1 : -1;
      const target = btns[(idx + step + btns.length) % btns.length];
      target.focus();
      setMode((target.dataset.introMode as IntroMode) ?? 'simple');
    });
  });

  const hash = window.location.hash;
  if (hash.includes('view=detailed')) setMode('detailed');
  else if (hash.includes('view=video')) setMode('video');
  else setMode('simple');

  return setMode;
}

function initSectionToc(root: HTMLElement, setMode: (mode: IntroMode) => void): void {
  const toc = document.querySelector<HTMLElement>('[data-intro-toc]');
  if (!toc) return;
  const links = [...toc.querySelectorAll<HTMLAnchorElement>('[data-toc-link]')];
  const sections = [...root.querySelectorAll<HTMLElement>('[data-intro-sec]')];
  if (!links.length || !sections.length) return;

  const setActive = (id: string) => {
    links.forEach(a => {
      const on = a.dataset.tocLink === id;
      a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  };

  links.forEach(a => {
    a.addEventListener('click', () => {
      if (root.dataset.mode !== 'simple') setMode('simple');
      if (a.dataset.tocLink) setActive(a.dataset.tocLink);
      if (document.body.classList.contains('rail-open')) {
        document.querySelector<HTMLButtonElement>('[data-rail-close]')?.click();
      }
    });
  });

  if (typeof IntersectionObserver !== 'undefined') {
    const visible = new Map<string, number>();
    const io = new IntersectionObserver(
      entries => {
        if (root.dataset.mode !== 'simple') return;
        entries.forEach(e => {
          const id = (e.target as HTMLElement).dataset.introSec;
          if (!id) return;
          if (e.isIntersecting) visible.set(id, e.intersectionRatio);
          else visible.delete(id);
        });
        if (visible.size > 0) {
          const first = sections.find(s => visible.has(s.dataset.introSec ?? ''));
          if (first?.dataset.introSec) setActive(first.dataset.introSec);
        }
      },
      { rootMargin: '-12% 0px -55% 0px', threshold: [0, 0.15, 0.4] },
    );
    sections.forEach(s => io.observe(s));
  }
}

function initIntroVideo(root: HTMLElement): void {
  const wrap = root.querySelector<HTMLElement>('[data-intro-video]');
  if (!wrap) return;
  const videos: LessonVideos = JSON.parse(wrap.dataset.videos ?? '{}');
  const lang = wrap.dataset.lang === 'ar' ? 'ar' : 'en';
  const playLabel = wrap.dataset.playLabel ?? 'Play video';
  const stage = wrap.querySelector<HTMLElement>('[data-video-stage]')!;
  const titleEl = wrap.querySelector<HTMLElement>('[data-video-title]')!;
  const noteEl = wrap.querySelector<HTMLElement>('[data-video-note]')!;
  const extEl = wrap.querySelector<HTMLAnchorElement>('[data-video-ext]')!;
  const dubEl = wrap.querySelector<HTMLElement>('[data-video-dub]');
  const langBtns = [...wrap.querySelectorAll<HTMLButtonElement>('[data-vlang]')];

  let curVLang: 'ar' | 'en' = lang === 'ar' && videos.ar ? 'ar' : 'en';
  const getPick = () => (curVLang === 'ar' && videos.ar ? videos.ar : videos.en);

  const loadIframe = () => {
    const pick = getPick();
    const iframe = document.createElement('iframe');
    iframe.className = 'vid-iframe';
    iframe.src = `https://www.youtube-nocookie.com/embed/${pick.id}?autoplay=1&rel=0`;
    iframe.title = pick.title;
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
    iframe.allowFullscreen = true;
    stage.replaceChildren(iframe);
  };

  const renderFacade = () => {
    const pick = getPick();
    stage.innerHTML = `<button type="button" class="vid-facade" data-video-play aria-label="${playLabel}: ${pick.title.replace(/"/g, '&quot;')}">
      <img data-video-thumb src="https://i.ytimg.com/vi/${pick.id}/hqdefault.jpg" alt="${pick.title.replace(/"/g, '&quot;')}" loading="lazy" />
      <span class="vid-shade" aria-hidden="true"></span>
      <span class="vid-play-ico" aria-hidden="true"><svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v14l11-7-11-7z"/></svg></span>
      <span class="vid-badge-ch mono">${pick.channel}</span>
      <span class="vid-badge-dur mono">${pick.duration}</span>
    </button>`;
    stage.querySelector<HTMLButtonElement>('[data-video-play]')?.addEventListener('click', loadIframe);
    titleEl.textContent = pick.title;
    noteEl.textContent = lang === 'ar' ? pick.noteAr : pick.noteEn;
    extEl.href = `https://www.youtube.com/watch?v=${pick.id}`;
    if (dubEl) dubEl.hidden = !(lang === 'ar' && curVLang === 'en');
    langBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.vlang === curVLang)));
  };

  wrap.querySelector<HTMLButtonElement>('[data-video-play]')?.addEventListener('click', loadIframe);
  langBtns.forEach(b => {
    b.addEventListener('click', () => {
      const target = b.dataset.vlang === 'ar' ? 'ar' : 'en';
      if (target === curVLang) return;
      curVLang = target;
      renderFacade();
    });
  });
}

export function initPartIntros(): void {
  document.querySelectorAll<HTMLElement>('[data-part-intro]').forEach(root => {
    const part = root.dataset.partIntro ?? '4';
    markIntroVisited(part);
    const setMode = initIntroModes(root);
    initSectionToc(root, setMode);
    initIntroVideo(root);

    // ---- Hook Story Stage ----
    const hookRoot = root.querySelector<HTMLElement>('[data-hook-stage]');
    if (hookRoot) {
      const btns = [...hookRoot.querySelectorAll<HTMLButtonElement>('[data-hook-btn]')];
      const svg = hookRoot.querySelector<SVGSVGElement>('[data-hook-svg]')!;
      const capEl = hookRoot.querySelector<HTMLElement>('[data-hook-caption]')!;
      const playBtn = hookRoot.querySelector<HTMLButtonElement>('[data-hook-play]');
      const stages = ['labeled', 'stripped', 'grouped'] as const;
      let curIdx = 0;
      let playTimer: number | undefined;

      const setStage = (idx: number) => {
        curIdx = ((idx % stages.length) + stages.length) % stages.length;
        svg.dataset.stage = stages[curIdx];
        btns.forEach((b, i) => {
          const active = i === curIdx;
          b.classList.toggle('on', active);
          b.setAttribute('aria-pressed', String(active));
          if (active) capEl.textContent = b.dataset.caption ?? '';
        });
      };

      const stopPlay = () => {
        if (playTimer !== undefined) {
          window.clearInterval(playTimer);
          playTimer = undefined;
          playBtn?.classList.remove('playing');
        }
      };

      btns.forEach((b, i) => b.addEventListener('click', () => { stopPlay(); setStage(i); }));
      playBtn?.addEventListener('click', () => {
        if (playTimer !== undefined) { stopPlay(); return; }
        playBtn.classList.add('playing');
        setStage(0);
        playTimer = window.setInterval(() => {
          if (curIdx >= stages.length - 1) { stopPlay(); return; }
          setStage(curIdx + 1);
        }, 1650);
      });

      setStage(0);
    }

    // ---- Dual-Board Interactive Slider Comparator ----
    const splitRoot = root.querySelector<HTMLElement>('[data-split-demo]');
    if (splitRoot) {
      const mode = (splitRoot.dataset.splitMode ?? 'hard-soft') as IntroSplitMode;
      const slider = splitRoot.querySelector<HTMLInputElement>('[data-split-slider]')!;
      const leftAEl = splitRoot.querySelector<HTMLElement>('[data-left-a]')!;
      const leftBEl = splitRoot.querySelector<HTMLElement>('[data-left-b]')!;
      const rightAEl = splitRoot.querySelector<HTMLElement>('[data-right-a]')!;
      const rightBEl = splitRoot.querySelector<HTMLElement>('[data-right-b]')!;
      const leftBarA = splitRoot.querySelector<HTMLElement>('[data-left-bar-a]')!;
      const leftBarB = splitRoot.querySelector<HTMLElement>('[data-left-bar-b]')!;
      const rightBarA = splitRoot.querySelector<HTMLElement>('[data-right-bar-a]')!;
      const rightBarB = splitRoot.querySelector<HTMLElement>('[data-right-bar-b]')!;

      const syncSplit = () => {
        const val = slider.valueAsNumber;
        const m = computeSplitMetrics(mode, val);

        leftAEl.textContent = `${m.leftA}%`;
        leftBEl.textContent = `${m.leftB}%`;
        rightAEl.textContent = `${m.rightA}%`;
        rightBEl.textContent = `${m.rightB}%`;
        leftBarA.style.width = `${m.leftA}%`;
        leftBarB.style.width = `${m.leftB}%`;
        rightBarA.style.width = `${m.rightA}%`;
        rightBarB.style.width = `${m.rightB}%`;

        // Drive SVG visuals smoothly per mode
        if (mode === 'hard-soft') {
          const cx = 36 + (val / 100) * 188;
          const ld = splitRoot.querySelector<SVGCircleElement>('[data-split-dot="left"]');
          const rd = splitRoot.querySelector<SVGCircleElement>('[data-split-dot="right"]');
          if (ld) {
            ld.setAttribute('cx', String(cx));
            ld.setAttribute('fill', m.leftA >= 50 ? 'var(--a)' : 'var(--b)');
          }
          if (rd) {
            rd.setAttribute('cx', String(cx));
            rd.setAttribute('fill', m.rightA > 70 ? 'var(--a)' : m.rightB > 70 ? 'var(--b)' : 'var(--hl)');
          }
        } else if (mode === 'scale-gap') {
          const squash = 1 - ((Math.max(10, Math.min(99, val)) - 10) / 89) * 0.88;
          let bestIdx = 0;
          let bestDist = Infinity;
          let bestX = SCALE_BASE[0][0];
          let bestY = SCALE_BASE[0][1];
          SCALE_BASE.forEach(([bx, by], i) => {
            const cy = 65 + (by - 65) * squash;
            const pt = splitRoot.querySelector<SVGCircleElement>(`[data-scale-pt="${i}"]`);
            if (pt) {
              pt.setAttribute('cx', bx.toFixed(1));
              pt.setAttribute('cy', cy.toFixed(1));
            }
            if (i === 0 || i === 2) {
              const dist = Math.hypot(bx - 130, cy - 65);
              if (dist < bestDist) {
                bestDist = dist;
                bestIdx = i;
                bestX = bx;
                bestY = cy;
              }
            }
          });
          const nnColor = bestIdx === 0 ? 'var(--ok)' : 'var(--bad)';
          const nnLine = splitRoot.querySelector<SVGLineElement>('[data-nn-line="left"]');
          const nnRing = splitRoot.querySelector<SVGCircleElement>('[data-nn-ring="left"]');
          if (nnLine) {
            nnLine.setAttribute('x2', bestX.toFixed(1));
            nnLine.setAttribute('y2', bestY.toFixed(1));
            nnLine.setAttribute('stroke', nnColor);
          }
          if (nnRing) {
            nnRing.setAttribute('cx', bestX.toFixed(1));
            nnRing.setAttribute('cy', bestY.toFixed(1));
            nnRing.setAttribute('stroke', nnColor);
          }
        } else if (mode === 'overfit') {
          const deg = Math.max(1, Math.min(9, Math.round(val)));
          const curve = splitRoot.querySelector<SVGPathElement>('[data-overfit-curve]');
          if (curve) {
            const pts: string[] = [];
            for (let x = 22; x <= 240; x += 6) {
              pts.push(`${x === 22 ? 'M' : 'L'}${x} ${overfitY(x, deg).toFixed(1)}`);
            }
            curve.setAttribute('d', pts.join(' '));
            curve.setAttribute('stroke', deg <= 1 ? 'var(--muted)' : deg <= 4 ? 'var(--ok)' : 'var(--bad)');
          }
          const testPts: [number, number][] = [[72, 64], [134, 35], [192, 72]];
          testPts.forEach(([tx, ty], i) => {
            const res = splitRoot.querySelector<SVGLineElement>(`[data-test-res="${i}"]`);
            if (res) {
              res.setAttribute('x1', String(tx));
              res.setAttribute('y1', String(ty));
              res.setAttribute('x2', String(tx));
              res.setAttribute('y2', overfitY(tx, deg).toFixed(1));
            }
          });
        } else if (mode === 'linear-curve') {
          const t = Math.max(0, Math.min(100, val)) / 100;
          for (let i = 0; i < 5; i++) {
            const ax = lerp(LC_A0[i][0], LC_A1[i][0], t);
            const ay = lerp(LC_A0[i][1], LC_A1[i][1], t);
            const bx = lerp(LC_B0[i][0], LC_B1[i][0], t);
            const by = lerp(LC_B0[i][1], LC_B1[i][1], t);
            splitRoot.querySelectorAll<SVGCircleElement>(`[data-lc-dot="l-a-${i}"], [data-lc-dot="r-a-${i}"]`).forEach(el => {
              el.setAttribute('cx', ax.toFixed(1));
              el.setAttribute('cy', ay.toFixed(1));
            });
            splitRoot.querySelectorAll<SVGCircleElement>(`[data-lc-dot="l-b-${i}"], [data-lc-dot="r-b-${i}"]`).forEach(el => {
              el.setAttribute('cx', bx.toFixed(1));
              el.setAttribute('cy', by.toFixed(1));
            });
            const errA = splitRoot.querySelector<SVGCircleElement>(`[data-lc-err="l-a-${i}"]`);
            if (errA) {
              errA.setAttribute('cx', ax.toFixed(1));
              errA.setAttribute('cy', ay.toFixed(1));
              errA.setAttribute('opacity', ax > 130 ? '1' : '0');
            }
            const errB = splitRoot.querySelector<SVGCircleElement>(`[data-lc-err="l-b-${i}"]`);
            if (errB) {
              errB.setAttribute('cx', bx.toFixed(1));
              errB.setAttribute('cy', by.toFixed(1));
              errB.setAttribute('opacity', bx < 130 ? '1' : '0');
            }
          }
          const topX = (130 + 66 * t).toFixed(1);
          const c1x = (130 + 56 * t).toFixed(1);
          const c1y = (42 + 16 * t).toFixed(1);
          const c2x = (130 + 28 * t).toFixed(1);
          const c2y = (58 + 12 * t).toFixed(1);
          const c3x = (130 - 28 * t).toFixed(1);
          const c3y = (74 - 12 * t).toFixed(1);
          const c4x = (130 - 56 * t).toFixed(1);
          const c4y = (90 - 16 * t).toFixed(1);
          const botX = (130 - 66 * t).toFixed(1);
          const seg = `C${c1x} ${c1y}, ${c2x} ${c2y}, 130 66 C${c3x} ${c3y}, ${c4x} ${c4y}, ${botX} 122`;
          splitRoot.querySelector<SVGPathElement>('[data-lc-curve]')?.setAttribute('d', `M${topX} 8 ${seg}`);
          splitRoot.querySelector<SVGPathElement>('[data-lc-fill-a]')?.setAttribute('d', `M8 8 H${topX} ${seg} H8 Z`);
          splitRoot.querySelector<SVGPathElement>('[data-lc-fill-b]')?.setAttribute('d', `M252 8 H${topX} ${seg} H252 Z`);
        } else if (mode === 'support-lift') {
          splitRoot.querySelectorAll<SVGLineElement>('[data-edge]').forEach(line => {
            const sup = Number(line.dataset.sup ?? '0');
            const strong = line.dataset.strong === '1';
            const kept = sup >= val;
            line.setAttribute('opacity', kept ? (strong ? '0.96' : '0.68') : '0.06');
          });
        } else if (mode === 'explore-exploit') {
          const t = Math.max(0, Math.min(100, val)) / 100;
          const weights = t <= 0.3
            ? [
                lerp(10, 8, t / 0.3),
                lerp(72, 12, t / 0.3),
                lerp(12, 74, t / 0.3),
                lerp(6, 6, t / 0.3),
              ]
            : [
                lerp(8, 25, (t - 0.3) / 0.7),
                lerp(12, 25, (t - 0.3) / 0.7),
                lerp(74, 25, (t - 0.3) / 0.7),
                lerp(6, 25, (t - 0.3) / 0.7),
              ];
          weights.forEach((w, i) => {
            const bar = splitRoot.querySelector<SVGRectElement>(`[data-arm-bar="${i}"]`);
            if (bar) {
              const h = Math.max(8, Math.round(8 + (w / 78) * 76));
              bar.setAttribute('y', String(108 - h));
              bar.setAttribute('height', String(h));
            }
          });
        } else if (mode === 'bow-sentiment') {
          const posCount = Math.round((Math.max(0, Math.min(100, val)) / 100) * 5);
          for (let i = 0; i < 5; i++) {
            const isPos = i < posCount;
            const pill = splitRoot.querySelector<SVGRectElement>(`[data-bow-pill="${i}"]`);
            const txt = splitRoot.querySelector<SVGTextElement>(`[data-bow-txt="${i}"]`);
            const col = isPos ? 'var(--ok)' : 'var(--bad)';
            if (pill) {
              pill.setAttribute('fill', col);
              pill.setAttribute('stroke', col);
            }
            if (txt) {
              txt.textContent = isPos ? BOW_POS[i] : BOW_NEG[i];
              txt.setAttribute('fill', col);
            }
          }
          const xPos = 28 + (Math.max(0, Math.min(100, val)) / 100) * 204;
          const fill = splitRoot.querySelector<SVGRectElement>('[data-sent-fill]');
          const dot = splitRoot.querySelector<SVGCircleElement>('[data-sent-dot]');
          if (fill) {
            fill.setAttribute('x', String(Math.min(130, xPos).toFixed(1)));
            fill.setAttribute('width', String(Math.abs(xPos - 130).toFixed(1)));
            fill.setAttribute('fill', xPos >= 130 ? 'var(--ok)' : 'var(--bad)');
          }
          if (dot) dot.setAttribute('cx', xPos.toFixed(1));
        } else if (mode === 'shallow-deep') {
          const t = Math.max(0, Math.min(100, val)) / 100;
          const cut = splitRoot.querySelector<SVGLineElement>('[data-nn-cut]');
          if (cut) {
            const tilt = (t - 0.5) * 44;
            cut.setAttribute('x1', (130 - tilt).toFixed(1));
            cut.setAttribute('x2', (130 + tilt).toFixed(1));
          }
          const region = splitRoot.querySelector<SVGPathElement>('[data-deep-region]');
          const curve = splitRoot.querySelector<SVGPathElement>('[data-deep-curve]');
          if (t < 0.35) {
            const bend = 130 - (t / 0.35) * 42;
            const d = `M120 8 Q${bend.toFixed(1)} 65 120 122`;
            region?.setAttribute('d', `${d} H252 V8 Z`);
            region?.setAttribute('fill-opacity', '0.12');
            curve?.setAttribute('d', d);
            curve?.setAttribute('stroke', 'var(--b)');
          } else if (t < 0.68) {
            const k = (t - 0.35) / 0.33;
            const rx = lerp(56, 36, k).toFixed(1);
            const ry = lerp(50, 32, k).toFixed(1);
            const d = `M130 ${(65 - Number(ry)).toFixed(1)} A${rx} ${ry} 0 1 1 129.9 ${(65 - Number(ry)).toFixed(1)} Z`;
            region?.setAttribute('d', d);
            region?.setAttribute('fill-opacity', '0.16');
            curve?.setAttribute('d', d);
            curve?.setAttribute('stroke', 'var(--hl)');
          } else {
            const k = (t - 0.68) / 0.32;
            const rx = lerp(36, 28, k).toFixed(1);
            const ry = lerp(32, 24, k).toFixed(1);
            const d = `M130 ${(65 - Number(ry)).toFixed(1)} A${rx} ${ry} 0 1 1 129.9 ${(65 - Number(ry)).toFixed(1)} Z`;
            region?.setAttribute('d', d);
            region?.setAttribute('fill-opacity', '0.22');
            curve?.setAttribute('d', d);
            curve?.setAttribute('stroke', 'var(--ok)');
          }
          splitRoot.querySelectorAll<SVGCircleElement>('[data-deep-err]').forEach((el, i) => {
            el.setAttribute('opacity', t < 0.35 ? (i < 2 ? '0.95' : '0') : t < 0.68 ? (i === 0 ? '0.5' : '0') : '0');
          });
        } else if (mode === 'pca-angle') {
          const rad = (val * Math.PI) / 180;
          const ux = Math.cos(rad);
          const uy = -Math.sin(rad);
          const axis = splitRoot.querySelector<SVGLineElement>('[data-pca-axis]');
          if (axis) {
            axis.setAttribute('x1', (130 - ux * 102).toFixed(1));
            axis.setAttribute('y1', (65 - uy * 102).toFixed(1));
            axis.setAttribute('x2', (130 + ux * 102).toFixed(1));
            axis.setAttribute('y2', (65 + uy * 102).toFixed(1));
          }
          PCA_PTS.forEach(([x, y], i) => {
            const proj = (x - 130) * ux + (y - 65) * uy;
            const px = 130 + proj * ux;
            const py = 65 + proj * uy;
            const drop = splitRoot.querySelector<SVGLineElement>(`[data-pca-drop="${i}"]`);
            const dot = splitRoot.querySelector<SVGCircleElement>(`[data-pca-proj="${i}"]`);
            if (drop) {
              drop.setAttribute('x2', px.toFixed(1));
              drop.setAttribute('y2', py.toFixed(1));
            }
            if (dot) {
              dot.setAttribute('cx', px.toFixed(1));
              dot.setAttribute('cy', py.toFixed(1));
            }
          });
        } else {
          // split-kfold
          const idx = Math.min(4, Math.floor((Math.max(0, Math.min(100, val)) / 101) * 5));
          const score = SF_SCORES[idx];
          splitRoot.querySelectorAll<SVGRectElement>('[data-sf-block]').forEach((b, i) => {
            const on = i === idx;
            b.setAttribute('fill', on ? 'var(--hl)' : 'var(--a)');
            b.setAttribute('fill-opacity', on ? '1' : '.32');
            b.setAttribute('stroke', on ? 'var(--ink)' : 'var(--a)');
            b.setAttribute('stroke-width', on ? '1.8' : '1.2');
          });
          const sfBar = splitRoot.querySelector<SVGRectElement>('[data-sf-bar]');
          if (sfBar) {
            const h = Math.max(18, Math.min(64, Math.round(((score - 55) / 45) * 58)));
            sfBar.setAttribute('y', String(112 - h));
            sfBar.setAttribute('height', String(h));
            sfBar.setAttribute('fill', score >= 90 ? 'var(--ok)' : score <= 78 ? 'var(--bad)' : 'var(--hl)');
            sfBar.setAttribute('stroke', score >= 90 ? 'var(--ok)' : score <= 78 ? 'var(--bad)' : 'var(--ink)');
          }
          splitRoot.querySelectorAll<SVGGElement>('[data-kf-row]').forEach((row, i) => {
            row.setAttribute('opacity', i === idx ? '1' : '0.45');
          });
        }
      };

      slider.addEventListener('input', syncSplit);
      syncSplit();
    }

    // ---- Interactive Taxonomy Tree + Animated Method Preview Stage ----
    const treeRoot = root.querySelector<HTMLElement>('[data-tree-explorer]');
    if (treeRoot) {
      const methods: MethodMeta[] = JSON.parse(treeRoot.dataset.methods ?? '[]');
      const byId = new Map(methods.map(m => [m.id, m]));
      const nodes = [...treeRoot.querySelectorAll<HTMLElement>('[data-method-node]')];
      const previewSvg = treeRoot.querySelector<SVGSVGElement>('[data-preview-svg]')!;
      const previewTitle = treeRoot.querySelector<HTMLElement>('[data-preview-title]')!;
      const previewTag = treeRoot.querySelector<HTMLElement>('[data-preview-tagline]')!;
      const previewShape = treeRoot.querySelector<HTMLElement>('[data-preview-shape]')!;
      const previewAssign = treeRoot.querySelector<HTMLElement>('[data-preview-assign]')!;
      const previewSpeed = treeRoot.querySelector<HTMLElement>('[data-preview-speed]')!;
      const previewWhen = treeRoot.querySelector<HTMLElement>('[data-preview-when]')!;
      const previewOthers = treeRoot.querySelector<HTMLElement>('[data-preview-others]');
      const previewOthersWrap = treeRoot.querySelector<HTMLElement>('[data-preview-others-wrap]');
      const previewCta = treeRoot.querySelector<HTMLAnchorElement>('[data-preview-cta]')!;
      const previewCtaLabel = treeRoot.querySelector<HTMLElement>('[data-preview-cta-label]')!;
      const ctaTpl = treeRoot.dataset.ctaTpl ?? 'Open {algo} lesson';

      const selectMethod = (id: string) => {
        const meta = byId.get(id);
        if (!meta) return;

        treeRoot.dataset.activeTrunk = meta.trunk;
        treeRoot.querySelectorAll<SVGPathElement>('[data-fork-trunk]').forEach(p => {
          p.classList.toggle('on', p.dataset.forkTrunk === meta.trunk);
        });
        nodes.forEach(node => {
          const active = node.dataset.methodNode === id;
          node.classList.toggle('selected', active);
          node.querySelector<HTMLButtonElement>('[data-method-btn]')?.setAttribute('aria-pressed', String(active));
        });

        previewSvg.querySelectorAll<SVGGElement>('[data-viz]').forEach(layer => {
          layer.classList.toggle('on', layer.dataset.viz === id);
        });

        previewTitle.textContent = meta.name;
        previewTag.textContent = meta.tagline;
        previewShape.textContent = meta.shape;
        previewAssign.textContent = meta.assign;
        previewSpeed.textContent = meta.speed;
        previewWhen.textContent = meta.chooseWhen;
        if (previewOthers && previewOthersWrap) {
          previewOthersWrap.hidden = meta.others.length === 0;
          previewOthers.textContent = meta.others.join(' · ');
        }
        previewCta.href = meta.algoHref;
        previewCtaLabel.textContent = ctaTpl.replace('{algo}', meta.algoName);
      };

      nodes.forEach(node => {
        const id = node.dataset.methodNode ?? '';
        node.querySelector<HTMLButtonElement>('[data-method-btn]')?.addEventListener('click', () => selectMethod(id));
      });

      if (methods[0]) selectMethod(methods[0].id);
    }

    // ---- Quick Visual Hook Challenge ----
    const matchRoot = root.querySelector<HTMLElement>('[data-match-grid]');
    if (matchRoot) {
      const cards = [...matchRoot.querySelectorAll<HTMLElement>('[data-match-card]')];
      const nextCta = root.querySelector<HTMLElement>('[data-intro-next]');

      cards.forEach(card => {
        const correct = Number(card.dataset.correct);
        const why = card.dataset.why ?? '';
        const fb = card.querySelector<HTMLElement>('[data-match-fb]')!;
        const opts = [...card.querySelectorAll<HTMLButtonElement>('[data-match-opt]')];

        opts.forEach((btn, idx) => {
          btn.addEventListener('click', () => {
            const ok = idx === correct;
            opts.forEach(o => o.classList.remove('right', 'wrong'));
            btn.classList.add(ok ? 'right' : 'wrong');
            card.dataset.solved = ok ? '1' : '0';
            fb.hidden = false;
            fb.className = `mc-fb ${ok ? 'ok' : 'bad'}`;
            fb.textContent = why;

            if (cards.every(c => c.dataset.solved === '1')) {
              nextCta?.classList.add('ready');
            }
          });
        });
      });
    }
  });
}
