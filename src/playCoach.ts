import type { Lang } from './i18n/ui';

export interface MissionQuestion {
  prompt: string;
  options: [string, string];
  correctIndex: 0 | 1;
}

const DISTRACTORS: Record<string, { en: string; ar: string }> = {
  paramLow: {
    en: 'Nothing changed — the boundary stayed completely identical.',
    ar: 'لم يتغير شيء — بقي الحد الفاصل مطابقًا تمامًا.',
  },
  paramHigh: {
    en: 'The model ignored the data and drew a flat zero line.',
    ar: 'تجاهل النموذج البيانات ورسم خطًا مسطحًا عند الصفر.',
  },
  preset: {
    en: 'The dataset stayed identical and only the button color changed.',
    ar: 'بقيت البيانات نفسها وتغيّر لون الزر فقط.',
  },
  mistakes: {
    en: 'Every single point disappeared from the board.',
    ar: 'اختفت جميع النقاط من اللوحة بالكامل.',
  },
  residuals: {
    en: 'It deleted the test points instead of measuring their distance.',
    ar: 'حذف نقاط الاختبار بدل قياس بعدها عن المنحنى.',
  },
  add: {
    en: 'Adding a point never affects predictions or scores.',
    ar: 'إضافة نقطة جديدة لا تؤثر أبدًا على التوقعات أو الدرجة.',
  },
  drag: {
    en: 'Moving a point never changes the fitted line or margin.',
    ar: 'تحريك النقطة لا يغيّر الخط الفاصل أو الهامش أبدًا.',
  },
  fallback: {
    en: 'The model always outputs the exact same answer regardless of settings.',
    ar: 'النموذج يعطي دائمًا نفس النتيجة مهما غيّرنا الإعدادات.',
  },
};

export function buildMissionQuestion(rule: string, doneText: string, lang: Lang): MissionQuestion {
  const key = rule.startsWith('param<=') || rule.startsWith('param<')
    ? 'paramLow'
    : rule.startsWith('param>=') || rule.startsWith('param>')
      ? 'paramHigh'
      : rule.startsWith('preset:')
        ? 'preset'
        : rule === 'mistakes'
          ? 'mistakes'
          : rule === 'residuals'
            ? 'residuals'
            : rule === 'add'
              ? 'add'
              : rule === 'drag'
                ? 'drag'
                : 'fallback';

  const wrong = DISTRACTORS[key][lang];
  const flip = doneText.length % 2 === 1;
  return {
    prompt: lang === 'ar' ? 'سؤال سريع — شو اللي صار هسا؟' : 'Quick check — what just happened?',
    options: flip ? [wrong, doneText] : [doneText, wrong],
    correctIndex: flip ? 1 : 0,
  };
}

export function findCoachTarget(
  root: HTMLElement,
  rule: string,
): { target: HTMLElement | null; box: HTMLElement | null } {
  let target: HTMLElement | null = null;
  if (rule.startsWith('param')) target = root.querySelector<HTMLElement>('.pbox');
  else if (rule.startsWith('preset:')) target = root.querySelector<HTMLElement>(`[data-preset="${rule.slice(7)}"]`);
  else if (rule === 'mistakes') target = root.querySelector<HTMLElement>('[data-role="mistakes"]');
  else if (rule === 'residuals') target = root.querySelector<HTMLElement>('[data-role="resid"]');
  else if (rule === 'add' || rule === 'drag') target = root.querySelector<HTMLElement>('.frame');

  const box = target?.closest<HTMLElement>('.ctrl-bar .box') ?? null;
  return { target, box };
}

export interface DemoMissionInput {
  id: string;
  selector: string;
  event: 'click' | 'input' | 'change' | 'pointerdown' | 'pointerup';
  text: { en: string; ar: string };
  done: { en: string; ar: string };
  wrong: { en: string; ar: string };
}

/** Universal guided coach for all non-Board/RegBoard Play demos (Prep, Clustering, Rules, RL, NLP, Deep, DimRed, Selection). */
export function initDemoCoaches(): void {
  document.querySelectorAll<HTMLElement>('[data-demo-coach]').forEach(wrap => {
    if (wrap.dataset.coachInit === '1') return;
    wrap.dataset.coachInit = '1';

    const lang: Lang = wrap.dataset.lang === 'ar' ? 'ar' : 'en';
    const steps: DemoMissionInput[] = JSON.parse(wrap.dataset.steps ?? '[]');
    if (!steps.length) return;

    const bar = wrap.querySelector<HTMLElement>('[data-role="missions"]');
    const scope = wrap.querySelector<HTMLElement>('[data-demo-coach-scope]');
    const dots = [...wrap.querySelectorAll<HTMLElement>('[data-mission]')];
    const mProg = wrap.querySelector<HTMLElement>('[data-role="mprog"]');
    const promptEl = wrap.querySelector<HTMLElement>('[data-role="coach-prompt"]');
    const insightEl = wrap.querySelector<HTMLElement>('[data-role="coach-insight"]');
    const skipBtn = wrap.querySelector<HTMLButtonElement>('[data-role="coach-skip"]');
    const quizBox = wrap.querySelector<HTMLElement>('[data-role="coach-quiz"]');
    const quizQ = wrap.querySelector<HTMLElement>('[data-coach-q]');
    const quizOpts = wrap.querySelector<HTMLElement>('[data-coach-opts]');
    const quizFb = wrap.querySelector<HTMLElement>('[data-coach-fb]');

    if (!scope) return;

    const tpl = bar?.dataset.stepTpl ?? 'Step {n}/{total}';
    const allDoneLabel = bar?.dataset.allDone ?? 'Done';
    const unlockedLabel = wrap.dataset.unlocked ?? allDoneLabel;
    const retryLabel = wrap.dataset.retry ?? '';

    const doneSet = new Set<number>();
    let guided = true;
    let awaitingQuiz = false;

    const clearMarks = () => {
      scope.querySelectorAll('.coach-glow, .coach-allow, .coach-allow-parent').forEach(el => {
        el.classList.remove('coach-glow', 'coach-allow', 'coach-allow-parent');
      });
    };

    const celebrateUnlock = () => {
      scope.classList.remove('coach-unlocked');
      void scope.offsetWidth;
      scope.classList.add('coach-unlocked');
      window.setTimeout(() => scope.classList.remove('coach-unlocked'), 950);
    };

    const sync = (lastDoneText?: string, celebrate = false) => {
      clearMarks();
      const nextIdx = steps.findIndex((_, i) => !doneSet.has(i));
      const allDone = nextIdx === -1;

      dots.forEach((dot, i) => {
        dot.classList.toggle('done', doneSet.has(i));
        dot.classList.toggle('active', guided && !doneSet.has(i) && i === nextIdx);
      });
      bar?.classList.toggle('all-done', !guided || allDone);

      if (lastDoneText && insightEl) {
        insightEl.textContent = `✓ ${lastDoneText}`;
        insightEl.hidden = false;
      }

      if (!guided || allDone) {
        scope.classList.remove('coach-locked');
        if (skipBtn) skipBtn.hidden = true;
        if (quizBox) quizBox.hidden = true;
        if (mProg) mProg.textContent = `✓ ${allDoneLabel}`;
        if (promptEl) promptEl.textContent = unlockedLabel;
        if (celebrate) celebrateUnlock();
        return;
      }

      scope.classList.add('coach-locked');
      if (skipBtn) skipBtn.hidden = false;
      const active = steps[nextIdx];
      if (mProg) mProg.textContent = tpl.replace('{n}', String(nextIdx + 1)).replace('{total}', String(steps.length));
      if (promptEl) promptEl.textContent = active.text[lang];

      const targets = [...scope.querySelectorAll<HTMLElement>(active.selector)];
      for (const target of targets) {
        target.classList.add('coach-glow', 'coach-allow');
        const labelParent = target.closest('label');
        if (labelParent) labelParent.classList.add('coach-allow-parent');
      }
    };

    const openQuiz = (stepIdx: number) => {
      const step = steps[stepIdx];
      if (!quizBox || !quizQ || !quizOpts) {
        doneSet.add(stepIdx);
        sync(step.done[lang], doneSet.size === steps.length);
        return;
      }
      awaitingQuiz = true;
      const flip = step.done[lang].length % 2 === 1;
      const options = flip ? [step.wrong[lang], step.done[lang]] : [step.done[lang], step.wrong[lang]];
      const correctIdx = flip ? 1 : 0;

      quizQ.textContent = lang === 'ar' ? 'سؤال سريع — شو اللي صار هسا؟' : 'Quick check — what just happened?';
      if (quizFb) quizFb.textContent = '';

      quizOpts.replaceChildren(...options.map((txt, oi) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'coach-opt';
        b.dataset.coachOpt = String(oi);
        b.textContent = txt;
        b.addEventListener('click', () => {
          if (oi === correctIdx) {
            quizOpts.querySelectorAll<HTMLButtonElement>('button').forEach(btn => { btn.disabled = true; });
            b.classList.add('right');
            if (quizFb) quizFb.textContent = '';
            const coachTextEl = bar?.querySelector<HTMLElement>('.coach-text');
            window.setTimeout(() => {
              doneSet.add(stepIdx);
              const dot = dots[stepIdx];
              if (dot) {
                dot.classList.add('done-pop');
                window.setTimeout(() => dot.classList.remove('done-pop'), 450);
              }
              awaitingQuiz = false;
              quizBox.hidden = true;
              if (bar) {
                bar.classList.remove('step-flash');
                void bar.offsetWidth;
                bar.classList.add('step-flash');
                window.setTimeout(() => bar.classList.remove('step-flash'), 680);
              }
              if (coachTextEl) {
                coachTextEl.classList.remove('slide-in');
                void coachTextEl.offsetWidth;
                coachTextEl.classList.add('slide-in');
                window.setTimeout(() => coachTextEl.classList.remove('slide-in'), 360);
              }
              sync(step.done[lang], doneSet.size === steps.length);
            }, 420);
          } else {
            b.classList.remove('wrong');
            void b.offsetWidth;
            b.classList.add('wrong');
            if (quizFb) quizFb.textContent = retryLabel;
          }
        });
        return b;
      }));
      quizBox.hidden = false;
    };

    const handleEvent = (ev: Event) => {
      if (!guided || awaitingQuiz) return;
      const nextIdx = steps.findIndex((_, i) => !doneSet.has(i));
      if (nextIdx === -1) return;
      const active = steps[nextIdx];
      const matchesKind = ev.type === active.event || (ev.type === 'keydown' && active.selector === '[data-cut]');
      if (!matchesKind) return;
      const target = ev.target;
      if (!(target instanceof Element)) return;
      if (target.closest(active.selector)) {
        openQuiz(nextIdx);
      }
    };

    for (const kind of ['click', 'input', 'change', 'pointerdown', 'pointerup', 'keydown'] as const) {
      scope.addEventListener(kind, handleEvent);
    }

    skipBtn?.addEventListener('click', () => {
      guided = false;
      awaitingQuiz = false;
      sync(undefined, true);
    });

    sync();
    // Re-sync after dynamic demo scripts populate DOM nodes (PrepDemo, SelDemo, BanditDemo).
    if (typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(() => sync());
    }
  });
}
