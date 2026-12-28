// @vitest-environment jsdom
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, inject, it } from 'vitest';
import { KEYS, PARTS } from '../course';
import { VIDEOS } from '../learn/videos';
import { PART_REVIEWS, PART_REVIEW_IDS } from './data';
import { buildAgentPrompt, evaluateReviewQuiz } from './diagnostic';
import { initPartReviews } from './client';

const siteDir = inject('siteDir');
const readPage = (path: string) =>
  new DOMParser().parseFromString(readFileSync(join(siteDir, path, 'index.html'), 'utf8'), 'text/html');

afterEach(() => {
  document.body.replaceChildren();
});

describe('Curated YouTube videos coverage & hygiene', () => {
  it('covers all 39 lessons with valid 11-char YouTube IDs and zero emojis', () => {
    expect(Object.keys(VIDEOS).sort()).toEqual([...KEYS].sort());
    const idRe = /^[A-Za-z0-9_-]{11}$/;
    for (const key of KEYS) {
      const entry = VIDEOS[key];
      expect(idRe.test(entry.en.id), `${key} en id ${entry.en.id}`).toBe(true);
      if (entry.ar) {
        expect(idRe.test(entry.ar.id), `${key} ar id ${entry.ar.id}`).toBe(true);
      }
    }
    const videosSrc = readFileSync(join(process.cwd(), 'src/learn/videos.ts'), 'utf8');
    expect(videosSrc).not.toMatch(/[\u{1F300}-\u{1FAFF}]/u);
  });
});

describe('Cumulative Part Review data & diagnostic engine', () => {
  it('covers Parts 1-10 with valid lessonKeys, balanced quizzes, and zero emojis', () => {
    const keySet = new Set(KEYS);
    for (const partId of PART_REVIEW_IDS) {
      const data = PART_REVIEWS[partId];
      expect(data, `part ${partId}`).toBeTruthy();
      const partLessons = PARTS.find(p => p.id === partId)!.lessons.map(l => l.key);
      expect(data.algorithms.map(a => a.lessonKey).sort(), `part ${partId} algos`).toEqual([...partLessons].sort());
      expect(data.vsPrevious.length, `part ${partId} vsPrevious`).toBeGreaterThanOrEqual(1);
      expect(data.lookalikes.length, `part ${partId} lookalikes`).toBeGreaterThanOrEqual(1);
      expect(data.quiz.length, `part ${partId} quiz count`).toBeGreaterThanOrEqual(4);
      for (const q of data.quiz) {
        expect(keySet.has(q.lessonKey), `${q.id} valid key`).toBe(true);
        expect(q.lessonKey.startsWith(`${partId}/`), `${q.id} belongs to part ${partId}`).toBe(true);
        expect(q.options.en).toHaveLength(3);
        expect(q.options.ar).toHaveLength(3);
        expect([0, 1, 2]).toContain(q.correct);
      }
    }
    const dataSrc = readFileSync(join(process.cwd(), 'src/review/data.ts'), 'utf8');
    expect(dataSrc).not.toMatch(/[\u{1F300}-\u{1FAFF}]/u);
  });

  it('evaluates strong/weak algorithms and generates tailored EN & AR AI Agent prompts', () => {
    const qs = [
      { id: 'a', lessonKey: '3/knn', correct: 0 },
      { id: 'b', lessonKey: '3/svm', correct: 1 },
      { id: 'c', lessonKey: '3/nb', correct: 2 },
    ];
    const perfect = evaluateReviewQuiz(qs, { a: 0, b: 1, c: 2 });
    expect(perfect.pct).toBe(100);
    expect(perfect.weakKeys).toEqual([]);
    expect(perfect.strongKeys).toEqual(['3/knn', '3/svm', '3/nb']);

    const mixed = evaluateReviewQuiz(qs, { a: 0, b: 0, c: 2 });
    expect(mixed.correctCount).toBe(2);
    expect(mixed.weakKeys).toEqual(['3/svm']);
    expect(mixed.strongKeys).toEqual(['3/knn', '3/nb']);

    const enPrompt = buildAgentPrompt({
      lang: 'en',
      partTitle: 'Classification',
      score: 2,
      total: 3,
      weakItems: [{ name: 'SVM', missedQuestion: 'What do support vectors control?', chosenAnswer: 'Seed', rightAnswer: 'Margin' }],
    });
    expect(enPrompt).toContain('SVM');
    expect(enPrompt).toContain('Margin');

    const arPrompt = buildAgentPrompt({
      lang: 'ar',
      partTitle: 'التصنيف',
      score: 2,
      total: 3,
      weakItems: [{ name: 'SVM', missedQuestion: 'شو بتثبّت؟', chosenAnswer: 'البذرة', rightAnswer: 'الهامش' }],
    });
    expect(arPrompt).toContain('SVM');
    expect(arPrompt).toContain('الهامش');
  });
});

describe('Built Part Review pages (EN & AR) and interactive diagnostic flow', () => {
  it('builds all 20 Part Review pages (1-10 in EN & AR) and links them in CourseNav & NextLesson', () => {
    for (const partId of PART_REVIEW_IDS) {
      expect(existsSync(join(siteDir, 'review', partId, 'index.html')), `en review/${partId}`).toBe(true);
      expect(existsSync(join(siteDir, 'ar', 'review', partId, 'index.html')), `ar review/${partId}`).toBe(true);
    }
    const forestPage = readPage('learn/3-classification/forest/');
    expect(forestPage.querySelector('a[data-review="3"]')?.getAttribute('href')).toContain('review/3/');
    expect(forestPage.querySelector('a.revcard')?.getAttribute('href')).toContain('review/3/');
  });

  it('runs the diagnostic quiz, detects exact weak spot, renders video/play links, and generates AI prompt', () => {
    const page = readPage('ar/review/3/');
    document.body.replaceChildren(...page.body.childNodes);
    initPartReviews();

    const root = document.querySelector<HTMLElement>('[data-review-quiz]')!;
    const questions = JSON.parse(root.dataset.questions!) as Array<{ id: string; lessonKey: string; correct: number }>;
    const nextBtn = root.querySelector<HTMLButtonElement>('[data-rq-next]')!;
    const missedKey = questions[1].lessonKey;

    questions.forEach((q, qi) => {
      const opts = [...root.querySelectorAll<HTMLButtonElement>('.rq-opt')];
      const pick = qi === 1
        ? opts.find(b => Number(b.dataset.optIdx) !== q.correct)!
        : opts.find(b => Number(b.dataset.optIdx) === q.correct)!;
      pick.click();
      expect(nextBtn.hidden).toBe(false);
      nextBtn.click();
    });

    const report = root.querySelector<HTMLElement>('[data-review-report]')!;
    expect(report.hidden).toBe(false);
    const weakCard = report.querySelector<HTMLElement>(`[data-weak-key="${missedKey}"]`)!;
    expect(weakCard).toBeTruthy();
    expect(weakCard.querySelector('a[href*="#view=video"]')).toBeTruthy();
    expect(weakCard.querySelector('a[href*="#step=1"]')).toBeTruthy();
    const promptVal = report.querySelector<HTMLTextAreaElement>('[data-agent-prompt]')!.value;
    expect(promptVal.length).toBeGreaterThan(40);
    expect(promptVal).toContain(`${questions.length - 1}/${questions.length}`);
  });
});
