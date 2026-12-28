// Client controller for the interactive Part Review diagnostic quiz, weak-spot report, and AI Agent prompt copy.
import { buildAgentPrompt, evaluateReviewQuiz } from './diagnostic';
import type { Lang } from '../i18n/ui';

export interface ClientReviewQuestion {
  id: string;
  lessonKey: string;
  lessonName: string;
  lessonHref: string;
  q: string;
  options: string[];
  correct: number;
  why: string;
}

function shuffledIndices(len: number): number[] {
  const arr = Array.from({ length: len }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function initPartReviews(): void {
  document.querySelectorAll<HTMLElement>('[data-review-quiz]').forEach(root => {
    if (root.dataset.rqInit === '1') return;
    root.dataset.rqInit = '1';

    const lang: Lang = root.dataset.lang === 'ar' ? 'ar' : 'en';
    const partTitle = root.dataset.partTitle ?? '';
    const questions: ClientReviewQuestion[] = JSON.parse(root.dataset.questions ?? '[]');
    if (!questions.length) return;

    const labels = {
      qProgress: root.dataset.qProgress ?? 'Question {n} of {total}',
      qNext: root.dataset.qNext ?? 'Next question',
      qFinish: root.dataset.qFinish ?? 'See my weak-spot report',
      repScore: root.dataset.repScore ?? 'Score: {right} / {total} ({pct}%)',
      repPerfect: root.dataset.repPerfect ?? 'Zero weak spots!',
      repStrongH: root.dataset.repStrongH ?? 'Solid grasp',
      repWeakH: root.dataset.repWeakH ?? 'Needs a quick review',
      btnLesson: root.dataset.btnLesson ?? 'Review lesson',
      btnVideo: root.dataset.btnVideo ?? 'Watch video',
      btnPlay: root.dataset.btnPlay ?? 'Practice in Play',
      agentCopy: root.dataset.agentCopy ?? 'Copy prompt',
      agentCopied: root.dataset.agentCopied ?? 'Prompt copied!',
    };

    const stage = root.querySelector<HTMLElement>('[data-rq-stage]')!;
    const progText = root.querySelector<HTMLElement>('[data-rq-progress]')!;
    const fillBar = root.querySelector<HTMLElement>('[data-rq-fill]')!;
    const algoBadge = root.querySelector<HTMLElement>('[data-rq-algo]')!;
    const qText = root.querySelector<HTMLElement>('[data-rq-q]')!;
    const optsBox = root.querySelector<HTMLElement>('[data-rq-opts]')!;
    const fbBox = root.querySelector<HTMLElement>('[data-rq-fb]')!;
    const nextBtn = root.querySelector<HTMLButtonElement>('[data-rq-next]')!;

    const report = root.querySelector<HTMLElement>('[data-review-report]')!;
    const repScoreEl = report.querySelector<HTMLElement>('[data-rep-score]')!;
    const repBarEl = report.querySelector<HTMLElement>('[data-rep-bar]')!;
    const repPerfectEl = report.querySelector<HTMLElement>('[data-rep-perfect]')!;
    const repStrongWrap = report.querySelector<HTMLElement>('[data-rep-strong-wrap]')!;
    const repStrongList = report.querySelector<HTMLElement>('[data-rep-strong]')!;
    const repWeakWrap = report.querySelector<HTMLElement>('[data-rep-weak-wrap]')!;
    const repWeakList = report.querySelector<HTMLElement>('[data-rep-weak]')!;
    const promptTa = report.querySelector<HTMLTextAreaElement>('[data-agent-prompt]')!;
    const copyBtn = report.querySelector<HTMLButtonElement>('[data-copy-prompt]')!;
    const retakeBtn = report.querySelector<HTMLButtonElement>('[data-retake-review]')!;

    let idx = 0;
    let answers: Record<string, number> = {};
    const lessonMeta = new Map<string, { name: string; href: string }>();
    for (const q of questions) {
      if (!lessonMeta.has(q.lessonKey)) {
        lessonMeta.set(q.lessonKey, { name: q.lessonName, href: q.lessonHref });
      }
    }

    const renderQuestion = () => {
      const q = questions[idx];
      stage.hidden = false;
      report.hidden = true;
      progText.textContent = labels.qProgress
        .replace('{n}', String(idx + 1))
        .replace('{total}', String(questions.length));
      fillBar.style.width = `${Math.round(((idx + 1) / questions.length) * 100)}%`;
      algoBadge.textContent = q.lessonName;
      qText.textContent = q.q;
      fbBox.textContent = '';
      fbBox.hidden = true;
      nextBtn.hidden = true;
      nextBtn.textContent = idx === questions.length - 1 ? labels.qFinish : labels.qNext;

      const order = shuffledIndices(q.options.length);
      optsBox.replaceChildren(
        ...order.map(origIdx => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'rq-opt';
          b.dataset.optIdx = String(origIdx);
          b.textContent = q.options[origIdx];
          b.addEventListener('click', () => {
            if (q.id in answers) return;
            answers[q.id] = origIdx;
            const ok = origIdx === q.correct;
            optsBox.querySelectorAll<HTMLButtonElement>('button').forEach(btn => {
              btn.disabled = true;
              if (Number(btn.dataset.optIdx) === q.correct) btn.classList.add('right');
            });
            if (!ok) b.classList.add('wrong');
            fbBox.textContent = q.why;
            fbBox.className = `rq-fb ${ok ? 'ok' : 'bad'}`;
            fbBox.hidden = false;
            nextBtn.hidden = false;
          });
          return b;
        }),
      );
    };

    const renderReport = () => {
      const summary = evaluateReviewQuiz(questions, answers);
      stage.hidden = true;
      report.hidden = false;
      fillBar.style.width = '100%';
      repScoreEl.textContent = labels.repScore
        .replace('{right}', String(summary.correctCount))
        .replace('{total}', String(summary.total))
        .replace('{pct}', String(summary.pct));
      repBarEl.style.width = `${summary.pct}%`;
      repBarEl.dataset.tone = summary.pct >= 80 ? 'good' : summary.pct >= 50 ? 'mid' : 'low';

      repPerfectEl.hidden = summary.weakKeys.length > 0;
      repStrongWrap.hidden = summary.strongKeys.length === 0;
      repStrongList.replaceChildren(
        ...summary.strongKeys.map(k => {
          const pill = document.createElement('span');
          pill.className = 'rep-pill strong';
          pill.textContent = lessonMeta.get(k)?.name ?? k;
          return pill;
        }),
      );

      repWeakWrap.hidden = summary.weakKeys.length === 0;
      repWeakList.replaceChildren(
        ...summary.weakKeys.map(k => {
          const meta = lessonMeta.get(k) ?? { name: k, href: '#' };
          const card = document.createElement('article');
          card.className = 'weak-card';
          card.dataset.weakKey = k;

          const head = document.createElement('div');
          head.className = 'weak-head';
          const title = document.createElement('b');
          title.textContent = meta.name;
          const stat = document.createElement('span');
          stat.className = 'mono weak-stat';
          const bucket = summary.byLesson[k];
          stat.textContent = `${bucket.right}/${bucket.total}`;
          head.append(title, stat);

          const actions = document.createElement('div');
          actions.className = 'weak-actions';
          const mkLink = (text: string, href: string, cls: string) => {
            const a = document.createElement('a');
            a.className = cls;
            a.href = href;
            a.textContent = text;
            return a;
          };
          actions.append(
            mkLink(labels.btnLesson, meta.href, 'chip weak-lnk'),
            mkLink(labels.btnVideo, `${meta.href}#view=video`, 'chip weak-lnk video'),
            mkLink(labels.btnPlay, `${meta.href}#step=1`, 'chip weak-lnk'),
          );
          card.append(head, actions);
          return card;
        }),
      );

      const weakItems = questions
        .filter(q => answers[q.id] !== q.correct)
        .map(q => ({
          name: q.lessonName,
          missedQuestion: q.q,
          chosenAnswer: q.options[answers[q.id]] ?? '—',
          rightAnswer: q.options[q.correct],
        }));

      promptTa.value = buildAgentPrompt({
        lang,
        partTitle,
        score: summary.correctCount,
        total: summary.total,
        weakItems,
      });
    };

    nextBtn.addEventListener('click', () => {
      if (idx < questions.length - 1) {
        idx += 1;
        renderQuestion();
      } else {
        renderReport();
      }
    });

    retakeBtn.addEventListener('click', () => {
      idx = 0;
      answers = {};
      renderQuestion();
    });

    copyBtn.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(promptTa.value); } catch { /* ignore */ }
      copyBtn.textContent = labels.agentCopied;
      const toast = document.getElementById('toast');
      if (toast) {
        toast.textContent = labels.agentCopied;
        toast.classList.add('show');
        window.setTimeout(() => toast.classList.remove('show'), 1800);
      }
      window.setTimeout(() => { copyBtn.textContent = labels.agentCopy; }, 1800);
    });

    renderQuestion();
  });
}
