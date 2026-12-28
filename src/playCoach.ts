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
