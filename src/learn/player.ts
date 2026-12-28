import { rng } from '../engine/random';
import { fill, learn, type Lang } from '../i18n/ui';
import type { Scene, SceneApi } from './scene';
import { loadScene } from './scenes';
import type { LessonVideos } from './videos';

const frameTime = 4000;
const swipeThreshold = 40;
const modeKey = 'mlv-learn-mode';
const videoLangKey = 'mlv-video-lang';
type Mode = 'simple' | 'detailed' | 'video';

export async function mountLearn(root: HTMLElement) {
  const moduleId = root.dataset.learn;
  if (!moduleId) return;

  const document = root.ownerDocument;
  const window = document.defaultView!;
  const lang: Lang = document.documentElement.lang === 'ar' ? 'ar' : 'en';
  const ui = learn[lang];
  // Shared scene words, plus the lesson's own `quick.words` from its frontmatter.
  let own: Record<string, string> = {};
  try { own = JSON.parse(root.dataset.learnWords ?? '{}'); } catch { /* bad words: fall back to the shared ones */ }
  const words: Record<string, string> = { ...ui, ...own };
  const heading = root.querySelector<HTMLElement>('[data-learn-heading]')!;
  const simple = root.querySelector<HTMLElement>('[data-learn-simple]')!;
  const detailed = root.querySelector<HTMLElement>('[data-learn-detailed]')!;
  const video = root.querySelector<HTMLElement>('[data-learn-video]');
  const previous = root.querySelector<HTMLElement>('[data-learn-previous]');
  const visual = root.querySelector<HTMLElement>('[data-learn-visual]')!;
  const svg = visual.querySelector('svg')!;
  const modes = [...heading.querySelectorAll<HTMLButtonElement>('[data-learn-mode]')];
  const caption = root.querySelector<HTMLElement>('[data-learn-caption]')!;
  const prevBtn = root.querySelector<HTMLButtonElement>('[data-learn-prev]')!;
  const nextBtn = root.querySelector<HTMLButtonElement>('[data-learn-next]')!;
  const steps = [...root.querySelectorAll<HTMLElement>('[data-learn-step]')];
  const dots = [...root.querySelectorAll<HTMLButtonElement>('[data-learn-dot]')];
  const status = root.querySelector<HTMLElement>('[data-learn-status]')!;
  const pause = root.querySelector<HTMLButtonElement>('[data-learn-pause]')!;
  const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const listeners = new window.AbortController();
  const options = { signal: listeners.signal };
  const api: SceneApi = {
    svg,
    el(tag, attrs = {}, parent = svg) {
      const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
      for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, String(value));
      parent.append(el);
      return el;
    },
    random: rng(1247),
    t: key => words[key] ?? '',
    reduced: motion?.matches ?? false,
  };

  let scene: Scene | undefined;
  let loading: Promise<void> | undefined;
  let mode: Mode = 'simple';
  let current = 0;
  let visible = !window.IntersectionObserver;
  let open = root.classList.contains('on');
  let paused = false;
  let held = false;
  let swipe: { id: number; x: number; y: number } | null = null;
  let advance: number | undefined;
  let stopLoop: (() => void) | undefined;
  let disposed = false;

  function stop() {
    window.clearTimeout(advance);
    advance = undefined;
    root.removeAttribute('data-playing');
    stopLoop?.();
    stopLoop = undefined;
  }

  function sync() {
    const autoplayOff = paused || held || api.reduced;
    pause.textContent = autoplayOff ? ui.play : ui.pause;
    pause.setAttribute('aria-pressed', String(autoplayOff));
    pause.disabled = api.reduced;
    if (!scene || mode !== 'simple' || !open || !visible || document.hidden || paused || held || api.reduced) {
      stop();
    } else if (advance === undefined) {
      advance = window.setTimeout(() => select((current + 1) % steps.length), frameTime);
      root.setAttribute('data-playing', '');
      stopLoop = scene.loop?.(current, api);
    }
  }

  function select(index: number) {
    if (index !== current) {
      stop();
      current = index;
      scene?.frame(current, api);
    }
    steps.forEach((step, i) => {
      step.hidden = i !== current;
    });
    dots.forEach((dot, i) => {
      dot.classList.toggle('current', i === current);
      if (i === current) dot.setAttribute('aria-current', 'step');
      else dot.removeAttribute('aria-current');
    });
    status.textContent = `${current + 1} / ${steps.length}`;
    status.setAttribute('aria-label', fill(ui.step, { n: current + 1, total: steps.length }));
    svg.setAttribute('aria-label', steps[current].querySelector('mark')?.textContent?.trim() || ui.animation);
    sync();
  }

  function holdStep(index: number) {
    held = true;
    paused = false;
    select((index + steps.length) % steps.length);
  }

  let videoData: LessonVideos | undefined;
  let activeVLang: 'en' | 'ar' = 'en';
  const vidStage = video?.querySelector<HTMLElement>('[data-video-stage]') ?? null;
  const facadeTemplate = vidStage?.querySelector<HTMLButtonElement>('[data-video-play]') ?? null;
  const vidTitle = video?.querySelector<HTMLElement>('[data-video-title]') ?? null;
  const vidNote = video?.querySelector<HTMLElement>('[data-video-note]') ?? null;
  const vidExt = video?.querySelector<HTMLAnchorElement>('[data-video-ext]') ?? null;
  const vidDub = video?.querySelector<HTMLElement>('[data-video-dub]') ?? null;
  const vlangBtns = video ? [...video.querySelectorAll<HTMLButtonElement>('[data-vlang]')] : [];

  if (video?.dataset.videos) {
    try { videoData = JSON.parse(video.dataset.videos) as LessonVideos; } catch { videoData = undefined; }
    let savedVLang: string | null = null;
    try { savedVLang = window.localStorage.getItem(videoLangKey); } catch { /* optional */ }
    if (lang === 'ar' && videoData?.ar) {
      activeVLang = savedVLang === 'en' ? 'en' : 'ar';
    } else {
      activeVLang = 'en';
    }
  }

  const currentVideoPick = () => (activeVLang === 'ar' && videoData?.ar ? videoData.ar : videoData?.en);

  function mountVideoIframe() {
    const pick = currentVideoPick();
    if (!vidStage || !pick) return;
    const iframe = document.createElement('iframe');
    iframe.className = 'vid-iframe';
    iframe.src = `https://www.youtube-nocookie.com/embed/${pick.id}?autoplay=1&rel=0&controls=1&fs=1&playsinline=1&iv_load_policy=3`;
    iframe.title = pick.title;
    iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture');
    iframe.setAttribute('allowfullscreen', '');
    const scrim = document.createElement('div');
    scrim.className = 'vid-scrim-bottom';
    scrim.setAttribute('aria-hidden', 'true');
    vidStage.replaceChildren(iframe, scrim);
  }

  function renderVideoFacade() {
    const pick = currentVideoPick();
    if (!video || !vidStage || !facadeTemplate || !pick) return;
    const thumb = facadeTemplate.querySelector<HTMLImageElement>('[data-video-thumb]');
    const ch = facadeTemplate.querySelector<HTMLElement>('[data-video-ch]');
    const dur = facadeTemplate.querySelector<HTMLElement>('[data-video-dur]');
    if (thumb) {
      thumb.src = `https://i.ytimg.com/vi/${pick.id}/hqdefault.jpg`;
      thumb.alt = pick.title;
    }
    if (ch) ch.textContent = pick.channel;
    if (dur) dur.textContent = pick.duration;
    facadeTemplate.setAttribute('aria-label', `${video.dataset.playLabel ?? ui.video_play}: ${pick.title}`);
    vidStage.replaceChildren(facadeTemplate);
    if (vidTitle) vidTitle.textContent = pick.title;
    if (vidNote) vidNote.textContent = lang === 'ar' ? pick.noteAr : pick.noteEn;
    if (vidExt) vidExt.href = `https://www.youtube.com/watch?v=${pick.id}`;
    if (vidDub) vidDub.hidden = !(lang === 'ar' && activeVLang === 'en');
    for (const btn of vlangBtns) {
      btn.setAttribute('aria-pressed', String(btn.dataset.vlang === activeVLang));
    }
  }

  if (facadeTemplate && videoData) {
    facadeTemplate.addEventListener('click', mountVideoIframe, options);
    for (const btn of vlangBtns) {
      btn.addEventListener('click', () => {
        const next = btn.dataset.vlang === 'ar' ? 'ar' : 'en';
        activeVLang = next;
        try { window.localStorage.setItem(videoLangKey, next); } catch { /* optional */ }
        renderVideoFacade();
      }, options);
    }
    renderVideoFacade();
  }

  async function setMode(value: Mode) {
    const nextMode: Mode = value === 'video' && !video ? 'simple' : value;
    mode = nextMode;
    root.dataset.mode = nextMode;
    simple.hidden = nextMode !== 'simple';
    detailed.hidden = nextMode !== 'detailed';
    if (video) {
      video.hidden = nextMode !== 'video';
      if (nextMode !== 'video') renderVideoFacade();
    }
    if (previous) previous.hidden = nextMode === 'simple';
    for (const button of modes) {
      const active = button.dataset.learnMode === nextMode;
      button.classList.toggle('on', active);
      button.setAttribute('aria-checked', String(active));
      button.tabIndex = active ? 0 : -1;
    }
    held = false;
    sync();
    if (nextMode !== 'simple' || scene) return;

    loading ??= (async () => {
      try {
        const module = await loadScene(moduleId!);
        if (disposed) return;
        const candidate = module?.default();
        if (!candidate || candidate.frames !== steps.length) throw new Error('Invalid Learn scene');
        candidate.setup(api);
        candidate.frame(current, api);
        scene = candidate;
        select(current);
      } catch {
        // If a scene chunk is unavailable, the original lesson is still readable.
        heading.hidden = true;
        await setMode('detailed');
      }
    })();
    await loading;
  }

  function chooseMode(value: Mode) {
    if (value === 'simple' || value === 'detailed') {
      try { window.localStorage.setItem(modeKey, value); } catch { /* optional preference */ }
    }
    void setMode(value);
  }

  function arrow(event: KeyboardEvent, index: number, count: number, horizontal = false) {
    const forward = horizontal && lang === 'ar' ? -1 : 1;
    switch (event.key) {
      case 'ArrowUp': return (index + count - 1) % count;
      case 'ArrowDown': return (index + 1) % count;
      case 'ArrowLeft': return (index - forward + count) % count;
      case 'ArrowRight': return (index + forward + count) % count;
      case 'Home': return 0;
      case 'End': return count - 1;
    }
  }

  for (const [i, button] of modes.entries()) {
    const modeOf = (target: HTMLButtonElement) => target.dataset.learnMode as Mode;
    button.addEventListener('click', () => chooseMode(modeOf(button)), options);
    button.addEventListener('keydown', event => {
      const next = arrow(event, i, modes.length, true);
      if (next === undefined) return;
      event.preventDefault();
      chooseMode(modeOf(modes[next]));
      modes[next].focus();
    }, options);
  }

  prevBtn.addEventListener('click', () => holdStep(current - 1), options);
  nextBtn.addEventListener('click', () => holdStep(current + 1), options);
  for (const [i, dot] of dots.entries()) {
    dot.addEventListener('click', () => holdStep(i), options);
  }

  caption.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight' && event.key !== 'Home' && event.key !== 'End') return;
    const next = arrow(event, current, steps.length, true);
    if (next === undefined) return;
    event.preventDefault();
    holdStep(next);
  }, options);

  svg.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch') return;
    swipe = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }, options);
  document.addEventListener('pointerup', event => {
    if (!swipe || event.pointerId !== swipe.id) return;
    const dx = event.clientX - swipe.x;
    const dy = event.clientY - swipe.y;
    swipe = null;
    if (Math.abs(dx) < swipeThreshold || Math.abs(dx) <= Math.abs(dy)) return;
    const dir = dx < 0 ? 1 : -1;
    const delta = lang === 'ar' ? -dir : dir;
    holdStep(current + delta);
  }, options);
  document.addEventListener('pointercancel', event => {
    if (swipe && event.pointerId === swipe.id) swipe = null;
  }, options);

  pause.addEventListener('click', () => {
    if (paused || held) {
      paused = false;
      held = false;
    } else {
      paused = true;
    }
    sync();
  }, options);

  motion?.addEventListener('change', () => {
    api.reduced = motion.matches;
    if (api.reduced) {
      held = false;
      stop();
      scene?.frame(0, api);
      select(0);
    }
    sync();
  }, options);
  document.addEventListener('visibilitychange', sync, options);

  const intersection = window.IntersectionObserver && new window.IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  intersection?.observe(svg);
  const panel = new window.MutationObserver(() => {
    const next = root.classList.contains('on');
    if (open === next) return;
    open = next;
    held = false;
    sync();
  });
  panel.observe(root, { attributes: true, attributeFilter: ['class'] });

  root.style.setProperty('--frame-time', `${frameTime}ms`);
  heading.hidden = false;
  if (video && /[#&]view=video(?:&|$)/.test(window.location.hash)) {
    mode = 'video';
  } else {
    try { if (window.localStorage.getItem(modeKey) === 'detailed') mode = 'detailed'; } catch { /* optional preference */ }
  }
  await setMode(mode);

  return () => {
    disposed = true;
    stop();
    listeners.abort();
    intersection?.disconnect();
    panel.disconnect();
  };
}
