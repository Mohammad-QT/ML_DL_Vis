import { setLessonHeroStep } from './learn/hero';

export interface NavHashState {
  step: number | null;
  q: number | null;
}

export function readNavHash(hash = window.location.hash): NavHashState {
  const stepMatch = hash.match(/[#&]step=([0-3])(?:&|$)/);
  const qMatch = hash.match(/[#&]q=(\d+)(?:&|$)/);
  return {
    step: stepMatch ? Number(stepMatch[1]) : null,
    q: qMatch ? Number(qMatch[1]) : null,
  };
}

export function writeNavHash(step: number, q?: number | null): void {
  const nextHash = step === 2 && typeof q === 'number' && q >= 0
    ? `#step=2&q=${q}`
    : `#step=${step}`;
  if (window.location.hash === nextHash) return;
  try {
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${nextHash}`);
  } catch {
    /* ignore restricted history environments */
  }
}

export function scrollToTop(): void {
  try {
    window.scrollTo(0, 0);
  } catch {
    /* ignore non-scrolling environments */
  }
}

let stopStepListener: (() => void) | null = null;

export function initLessonTabs(): () => void {
  const tabList = document.querySelector<HTMLElement>('.tabs');
  const tabs = [...document.querySelectorAll<HTMLElement>('.tab')];
  const cards = [...document.querySelectorAll<HTMLElement>('.card')];
  if (!tabList || !tabs.length || !cards.length) return () => {};
  if (tabList.dataset.navInit === '1') return stopStepListener ?? (() => {});
  tabList.dataset.navInit = '1';

  stopStepListener?.();

  const lit = (el: HTMLElement | undefined) => {
    if (!el) return;
    el.classList.remove('lit');
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('lit')));
  };

  const go = (i: number, userTriggered: boolean) => {
    const step = Math.max(0, Math.min(cards.length - 1, i));
    setLessonHeroStep(step);
    tabs.forEach((t, j) => {
      t.classList.toggle('on', j === step);
      t.setAttribute('aria-selected', String(j === step));
      if (j < step) t.classList.add('done');
    });
    cards.forEach((c, j) => c.classList.toggle('on', j === step));
    lit(cards[step]);
    window.dispatchEvent(new CustomEvent('mlv:tabchange', { detail: { step } }));

    if (cards[step]?.querySelector('canvas')) {
      requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
    }

    if (userTriggered) {
      let q: number | null = null;
      if (step === 2) {
        const raw = document.querySelector<HTMLElement>('[data-check-stepper]')?.dataset.chkCur;
        const parsed = raw !== undefined ? Number(raw) : 0;
        q = Number.isInteger(parsed) && parsed >= 0 ? parsed : 0;
      }
      writeNavHash(step, q);
      scrollToTop();
    }
  };

  tabs.forEach(t => t.addEventListener('click', () => go(Number(t.dataset.step), true)));
  document.querySelectorAll<HTMLElement>('[data-goto]').forEach(b => {
    b.addEventListener('click', () => go(Number(b.dataset.goto), true));
  });

  const onGotoStep = (ev: Event) => {
    const detail = (ev as CustomEvent<{ step?: number }>).detail;
    if (typeof detail?.step === 'number') go(detail.step, true);
  };
  window.addEventListener('mlv:gotostep', onGotoStep);

  const cleanup = () => {
    window.removeEventListener('mlv:gotostep', onGotoStep);
    if (stopStepListener === cleanup) stopStepListener = null;
  };
  stopStepListener = cleanup;

  const initial = readNavHash().step ?? 0;
  go(initial, false);

  return cleanup;
}
