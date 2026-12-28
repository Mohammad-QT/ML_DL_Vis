// Pure diagnostic scoring and AI Agent study-prompt builder for Part Review pages.
import type { Lang } from '../i18n/ui';

export interface ReviewQuestionRef {
  id: string;
  lessonKey: string;
  correct: number;
}

export interface DiagnosticSummary {
  total: number;
  correctCount: number;
  pct: number;
  strongKeys: string[];
  weakKeys: string[];
  byLesson: Record<string, { right: number; total: number }>;
}

export function evaluateReviewQuiz(
  questions: ReviewQuestionRef[],
  answers: Record<string, number>,
): DiagnosticSummary {
  const byLesson: Record<string, { right: number; total: number }> = {};
  let correctCount = 0;

  for (const q of questions) {
    const bucket = (byLesson[q.lessonKey] ??= { right: 0, total: 0 });
    bucket.total += 1;
    if (answers[q.id] === q.correct) {
      correctCount += 1;
      bucket.right += 1;
    }
  }

  const total = questions.length;
  const pct = total ? Math.round((correctCount / total) * 100) : 0;
  const strongKeys: string[] = [];
  const weakKeys: string[] = [];

  for (const [key, stat] of Object.entries(byLesson)) {
    if (stat.right === stat.total) strongKeys.push(key);
    else weakKeys.push(key);
  }

  return { total, correctCount, pct, strongKeys, weakKeys, byLesson };
}

export interface WeakPromptItem {
  name: string;
  missedQuestion: string;
  chosenAnswer: string;
  rightAnswer: string;
}

export function buildAgentPrompt(opts: {
  lang: Lang;
  partTitle: string;
  score: number;
  total: number;
  weakItems: WeakPromptItem[];
}): string {
  const { lang, partTitle, score, total, weakItems } = opts;
  if (!weakItems.length) {
    return lang === 'ar'
      ? [
          `أنهيت اختبار مراجعة «${partTitle}» بنتيجة ${score}/${total} بدون أخطاء.`,
          'أعطني 3 أسئلة تحدّي عملية (متوسطة لصعبة) بتقارن بين خوارزميات هذا القسم مع الأقسام السابقة، ولا تعطيني الحل قبل ما أجاوب.',
        ].join('\n')
      : [
          `I just scored ${score}/${total} on the "${partTitle}" mastery review with zero weak spots.`,
          'Give me 3 intermediate-to-hard real-world scenario questions comparing algorithms from this part against earlier parts. Wait for my answers before revealing the solutions.',
        ].join('\n');
  }

  if (lang === 'ar') {
    const lines = [
      `أنهيت اختبار مراجعة «${partTitle}» بنتيجة ${score}/${total}، وهاي نقاط الضعف اللي غلطت فيها:`,
      ...weakItems.map(
        (w, i) =>
          `${i + 1}. ${w.name}\n   - السؤال: ${w.missedQuestion}\n   - إجابتي كانت: ${w.chosenAnswer}\n   - الإجابة الصح: ${w.rightAnswer}`,
      ),
      '',
      'اشرحلي كل نقطة غلطت فيها ببساطة شديدة مع تشبيه من الحياة اليومية، وقارنلي بينها وبين الخوارزمية اللي خلطت معها، وبعدين اسألني سؤال سريع أتأكد إني فهمتها.',
    ];
    return lines.join('\n');
  }

  const lines = [
    `I just finished the "${partTitle}" mastery review and scored ${score}/${total}. Here are the exact concepts I missed:`,
    ...weakItems.map(
      (w, i) =>
        `${i + 1}. ${w.name}\n   - Question: ${w.missedQuestion}\n   - My answer: ${w.chosenAnswer}\n   - Correct answer: ${w.rightAnswer}`,
    ),
    '',
    'For each weak spot: explain it simply with an everyday analogy, contrast it with the concept I confused it with, and then quiz me with one short follow-up question to confirm I got it.',
  ];
  return lines.join('\n');
}
