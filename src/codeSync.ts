// Client logic for the full-width Colab-style multi-cell notebook inside CodeTab:
// collapsible step boxes (auto-opening when run), Expand/Collapse all, Run step, Run all,
// animated loading states, execution duration under [n], Hide/Show output toggle,
// persistent Pyodide session, live Play-tab sync, Copy all, and Download .py.
import { resetPythonSession, runPython, stopPython, warmPython, type StatusPhase } from './pyrunner/client';

const CODE_RULES: Record<string, Array<[string, RegExp, (display: string) => string]>> = {
  knn: [['k', /n_neighbors=\d+/, d => `n_neighbors=${d}`]],
  svm: [['C', /\bC=[\d.]+/, d => `C=${d}`]],
  ksvm: [['gamma', /\bgamma=(?:'scale'|[\d.]+)/, d => `gamma=${d}`]],
  tree: [['depth', /max_depth=\d+/, d => `max_depth=${d}`]],
  forest: [['trees', /n_estimators=\d+/, d => `n_estimators=${d}`]],
  polynomial: [['degree', /degree=\d+/, d => `degree=${d}`]],
  svr: [
    ['epsilon', /epsilon=[\d.]+/, d => `epsilon=${d}`],
    ['C', /\bC=[\d.]+/, d => `C=${d}`],
    ['gamma', /\bgamma=(?:'scale'|[\d.]+)/, d => `gamma=${d}`],
  ],
};

const PY_TOKEN_RE = /(#[^\n]*|"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\b(?:from|import|as|def|return|for|in|if|elif|else|while|break|continue|class|try|except|with|and|or|not|True|False|None|lambda|pass)\b|\b\d+(?:\.\d+)?\b)/g;

const escHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function highlightPython(code: string, underlineToken?: string | null): string {
  const tokenStart = underlineToken ? code.indexOf(underlineToken) : -1;
  const tokenEnd = tokenStart >= 0 && underlineToken ? tokenStart + underlineToken.length : -1;

  const paintChunk = (chunk: string): string => {
    let out = '';
    let last = 0;
    for (const m of chunk.matchAll(PY_TOKEN_RE)) {
      const idx = m.index ?? 0;
      if (idx > last) out += escHtml(chunk.slice(last, idx));
      const tok = m[0];
      if (tok.startsWith('#')) out += `<span class="c">${escHtml(tok)}</span>`;
      else if (tok.startsWith('"') || tok.startsWith("'")) out += `<span class="s">${escHtml(tok)}</span>`;
      else if (/^\d/.test(tok)) out += `<span class="n">${tok}</span>`;
      else out += `<span class="k">${tok}</span>`;
      last = idx + tok.length;
    }
    if (last < chunk.length) out += escHtml(chunk.slice(last));
    return out;
  };

  if (tokenStart >= 0 && tokenEnd > tokenStart) {
    return (
      paintChunk(code.slice(0, tokenStart))
      + `<span class="try-target">${paintChunk(code.slice(tokenStart, tokenEnd))}</span>`
      + paintChunk(code.slice(tokenEnd))
    );
  }
  return paintChunk(code);
}

export interface MetricReading {
  label: string;
  value: number;
  unit: '%' | '';
  lowerIsBetter: boolean;
}

export interface MetricComparison {
  label: string;
  before: number;
  after: number;
  delta: number;
  unit: '%' | '';
  verdict: 'better' | 'worse' | 'same';
  lowerIsBetter: boolean;
}

const HIGHER_METRIC_RE = /\b(accuracy|acc|r2|r²|f1(?:-score)?|auc|roc|score|precision|recall)\b[^\d-]{0,18}(-?\d+(?:\.\d+)?)\s*(%)?/i;
const LOWER_METRIC_RE = /\b(mae|rmse|mse|loss|error)\b[^\d-]{0,18}(-?\d+(?:\.\d+)?)\s*(%)?/i;

export function extractMetricScore(stdout: string): MetricReading | null {
  const lines = stdout.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  if (!lines.length) return null;
  const rank = (line: string) => (/\b(test|val|cv|validation)\b/i.test(line) ? 2 : /\btrain\b/i.test(line) ? 0 : 1);
  const candidates: Array<{ score: number; reading: MetricReading }> = [];
  for (const line of lines) {
    const hm = line.match(HIGHER_METRIC_RE);
    if (hm) {
      candidates.push({
        score: rank(line),
        reading: { label: hm[1], value: Number(hm[2]), unit: hm[3] === '%' ? '%' : '', lowerIsBetter: false },
      });
      continue;
    }
    const lm = line.match(LOWER_METRIC_RE);
    if (lm) {
      candidates.push({
        score: rank(line),
        reading: { label: lm[1], value: Number(lm[2]), unit: lm[3] === '%' ? '%' : '', lowerIsBetter: true },
      });
    }
  }
  if (!candidates.length) return null;
  candidates.sort((a, b) => b.score - a.score);
  return candidates[0].reading;
}

export function compareExperimentMetrics(beforeStdout: string, afterStdout: string): MetricComparison | null {
  const before = extractMetricScore(beforeStdout);
  const after = extractMetricScore(afterStdout);
  if (!before || !after || before.unit !== after.unit) return null;
  const delta = Number((after.value - before.value).toFixed(4));
  const eps = after.unit === '%' ? 0.5 : 0.005;
  const verdict: MetricComparison['verdict'] = Math.abs(delta) < eps
    ? 'same'
    : after.lowerIsBetter
      ? (delta < 0 ? 'better' : 'worse')
      : (delta > 0 ? 'better' : 'worse');
  return { label: after.label, before: before.value, after: after.value, delta, unit: after.unit, verdict, lowerIsBetter: after.lowerIsBetter };
}

function showToast(msg: string) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 1800);
}

interface CellSnapshot {
  stdout: string;
  html: string;
  plots: string[];
}

type BaMode = 'before' | 'after' | 'overlay';

interface CellHandle {
  index: number;
  el: HTMLElement;
  secEl: HTMLElement | null;
  ta: HTMLTextAreaElement | null;
  pre: HTMLElement | null;
  orig: string;
  cur: string;
  tryToken: string;
  countEl: HTMLElement | null;
  durEl: HTMLElement | null;
  playBtn: HTMLButtonElement | null;
  outBox: HTMLElement | null;
  outBody: HTMLElement | null;
  outLabel: HTMLElement | null;
  baBar: HTMLElement | null;
  toggleOutBtn: HTMLButtonElement | null;
  stdoutEl: HTMLElement | null;
  htmlEl: HTMLElement | null;
  plotsEl: HTMLElement | null;
  stderrEl: HTMLElement | null;
  prevSnap: CellSnapshot | null;
  curSnap: CellSnapshot | null;
  baMode: BaMode;
  resize: () => void;
  render: (code: string) => void;
  setOutCollapsed: (collapsed: boolean) => void;
  renderOutput: () => void;
  recordSnapshot: (snap: CellSnapshot) => void;
  clearOutput: () => void;
}

export function initCodeTabs() {
  document.querySelectorAll<HTMLElement>('[data-code-wrap]').forEach(wrap => {
    if (wrap.dataset.pyInit === '1') return;
    wrap.dataset.pyInit = '1';

    const lessonKey = wrap.dataset.lessonKey ?? '';
    const baseUrl = (wrap.dataset.base ?? '/').replace(/\/?$/, '/');
    const copiedMsg = wrap.dataset.copied ?? 'Copied';
    const packages: string[] = JSON.parse(wrap.dataset.packages ?? '[]');
    const datasets: string[] = JSON.parse(wrap.dataset.datasets ?? '[]');
    const unsupported = wrap.dataset.unsupported === '1';

    const syncBadge = wrap.querySelector<HTMLElement>('[data-sync-badge]');
    const runAllBtn = wrap.querySelector<HTMLButtonElement>('[data-run-all]');
    const stopBtn = wrap.querySelector<HTMLButtonElement>('[data-stop-py]');
    const resetBtn = wrap.querySelector<HTMLButtonElement>('[data-nb-reset]');
    const toggleAllBtn = wrap.querySelector<HTMLButtonElement>('[data-nb-toggle-all]');
    const statusEl = wrap.querySelector<HTMLElement>('[data-py-status]');

    const labels = {
      boot: wrap.dataset.pyBoot ?? 'Starting Python…',
      warming: wrap.dataset.pyWarming ?? 'Warming Python…',
      ready: wrap.dataset.pyReady ?? 'Python ready',
      pkgs: wrap.dataset.pyPkgs ?? 'Loading {p}…',
      running: wrap.dataset.pyRunning ?? 'Running…',
      runningCell: wrap.dataset.nbRunningCell ?? 'Running cell {n}/{total}…',
      done: wrap.dataset.pyDone ?? 'Done in {s}s',
      stopped: wrap.dataset.pyStopped ?? 'Stopped.',
      empty: wrap.dataset.pyEmpty ?? 'Finished with no printed output.',
      hint: wrap.dataset.pyHint ?? '',
      outLabel: wrap.dataset.outLabel ?? 'Output',
      outHidden: wrap.dataset.outHidden ?? 'Output hidden',
      hideOut: wrap.dataset.hideOut ?? 'Hide output',
      showOut: wrap.dataset.showOut ?? 'Show output',
      plotZoom: wrap.dataset.plotZoom ?? 'Click to enlarge',
      baBefore: wrap.dataset.baBefore ?? 'Before',
      baAfter: wrap.dataset.baAfter ?? 'After',
      baOverlay: wrap.dataset.baOverlay ?? 'Overlay',
      baFlip: wrap.dataset.baFlip ?? 'Flip',
      tryApply: wrap.dataset.tryApply ?? 'Apply & compare',
      tryRestore: wrap.dataset.tryRestore ?? 'Restore',
      lang: wrap.dataset.lang === 'ar' ? 'ar' : 'en',
      tutorFree: wrap.dataset.tutorFree ?? 'Free mode',
      tutorGuided: wrap.dataset.tutorGuided ?? 'Guided mode',
      tutorRun: wrap.dataset.tutorRun ?? 'Run this step',
      tutorNext: wrap.dataset.tutorNext ?? 'Next step',
      tutorContinue: wrap.dataset.tutorContinue ?? 'Continue to next step',
      tutorInspect: wrap.dataset.tutorInspect ?? 'Output ready above — take a moment to inspect it, then continue.',
      tutorRunning: wrap.dataset.tutorRunning ?? 'Running…',
      tutorDone: wrap.dataset.tutorDone ?? 'All steps & experiments complete!',
      tutorMin: wrap.dataset.tutorMin ?? 'Minimize',
      tutorOpen: wrap.dataset.tutorOpen ?? 'Guide',
      tutorTried: wrap.dataset.tutorTried ?? 'Tried',
      coachRetry: wrap.dataset.coachRetry ?? 'Try the other choice.',
      diffQ: wrap.dataset.diffQ ?? 'Compared to Before, how did the score change?',
      diffBetter: wrap.dataset.diffBetter ?? 'Got better',
      diffWorse: wrap.dataset.diffWorse ?? 'Got worse',
      diffSame: wrap.dataset.diffSame ?? 'Stayed about the same',
    };

    const sections = [...wrap.querySelectorAll<HTMLElement>('[data-nb-sec]')];
    const cellsBySec = new Map<HTMLElement, CellHandle[]>();

    const updateToggleAllLabel = () => {
      if (!toggleAllBtn || !sections.length) return;
      const anyClosed = sections.some(s => s.dataset.open !== '1');
      toggleAllBtn.textContent = anyClosed ? (toggleAllBtn.dataset.expand ?? 'Expand all') : (toggleAllBtn.dataset.collapse ?? 'Collapse all');
    };

    const setSectionOpen = (sec: HTMLElement | null, open: boolean) => {
      if (!sec) return;
      sec.dataset.open = open ? '1' : '0';
      const btn = sec.querySelector<HTMLButtonElement>('[data-sec-toggle]');
      const body = sec.querySelector<HTMLElement>('[data-sec-body]');
      if (btn) btn.setAttribute('aria-expanded', String(open));
      if (body) body.hidden = !open;
      if (open) {
        (cellsBySec.get(sec) ?? []).forEach(c => c.resize());
      }
      updateToggleAllLabel();
    };

    const cells: CellHandle[] = [...wrap.querySelectorAll<HTMLElement>('[data-nb-cell]')].map((el, index) => {
      const secEl = el.closest<HTMLElement>('[data-nb-sec]');
      const pre = el.querySelector<HTMLElement>('[data-code-pre]');
      const ta = el.querySelector<HTMLTextAreaElement>('[data-code-ta]');
      const orig = pre?.dataset.rawCode ?? ta?.value ?? '';
      const tryToken = el.dataset.tryToken ?? '';
      const countEl = el.querySelector<HTMLElement>('[data-cell-count]');
      const durEl = el.querySelector<HTMLElement>('[data-cell-dur]');
      const playBtn = el.querySelector<HTMLButtonElement>('[data-run-cell]');
      const outBox = el.querySelector<HTMLElement>('[data-cell-out]');
      const outBody = el.querySelector<HTMLElement>('[data-cell-out-body]');
      const outLabel = el.querySelector<HTMLElement>('[data-cell-out-label]');
      const baBar = el.querySelector<HTMLElement>('[data-cell-ba]');
      const toggleOutBtn = el.querySelector<HTMLButtonElement>('[data-cell-toggle-out]');
      const stdoutEl = el.querySelector<HTMLElement>('[data-cell-stdout]');
      const htmlEl = el.querySelector<HTMLElement>('[data-cell-html]');
      const plotsEl = el.querySelector<HTMLElement>('[data-cell-plots]');
      const stderrEl = el.querySelector<HTMLElement>('[data-cell-stderr]');

      const makeThumb = (b64: string, alt: string, extraClass = '') => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = extraClass ? `plot-thumb ${extraClass}` : 'plot-thumb';
        btn.dataset.plotOpen = '';
        btn.setAttribute('aria-label', `${labels.plotZoom}: ${alt}`);
        btn.title = labels.plotZoom;
        const img = document.createElement('img');
        img.src = `data:image/png;base64,${b64}`;
        img.alt = alt;
        const pill = document.createElement('span');
        pill.className = 'plot-zoom-pill';
        pill.setAttribute('aria-hidden', 'true');
        pill.textContent = `⤢ ${labels.plotZoom}`;
        btn.append(img, pill);
        return btn;
      };

      const handle: CellHandle = {
        index, el, secEl, ta, pre, orig, cur: orig, tryToken,
        countEl, durEl, playBtn, outBox, outBody, outLabel, baBar, toggleOutBtn,
        stdoutEl, htmlEl, plotsEl, stderrEl,
        prevSnap: null,
        curSnap: null,
        baMode: 'after',
        resize() {
          if (!ta) return;
          ta.style.height = 'auto';
          const lines = handle.cur.split('\n').length;
          const h = Math.max(54, ta.scrollHeight || (lines * 21.6 + 26));
          ta.style.height = `${h}px`;
          if (pre) pre.style.height = `${h}px`;
        },
        render(code: string) {
          handle.cur = code;
          if (ta && ta.value !== code) ta.value = code;
          if (pre) pre.innerHTML = highlightPython(code, handle.tryToken || null) + (code.endsWith('\n') ? ' ' : '\n');
          handle.resize();
        },
        setOutCollapsed(collapsed: boolean) {
          if (outBody) outBody.hidden = collapsed;
          if (outLabel) outLabel.textContent = collapsed ? labels.outHidden : labels.outLabel;
          if (toggleOutBtn) toggleOutBtn.textContent = collapsed ? labels.showOut : labels.hideOut;
        },
        renderOutput() {
          const hasBa = Boolean(handle.prevSnap && handle.curSnap);
          const hasDualPlots = Boolean(handle.prevSnap?.plots.length && handle.curSnap?.plots.length);
          const activeSnap = (hasBa && handle.baMode === 'before' ? handle.prevSnap : handle.curSnap) ?? null;

          if (baBar) {
            baBar.hidden = !hasBa;
            const ovBtn = baBar.querySelector<HTMLButtonElement>('[data-ba-mode="overlay"]');
            if (ovBtn) ovBtn.hidden = !hasDualPlots;
            baBar.querySelectorAll<HTMLButtonElement>('[data-ba-mode]').forEach(b => {
              const on = b.dataset.baMode === handle.baMode;
              b.classList.toggle('on', on);
              b.setAttribute('aria-pressed', String(on));
            });
          }

          if (stdoutEl) {
            const text = activeSnap?.stdout ?? '';
            stdoutEl.textContent = text;
            stdoutEl.hidden = !text;
            stdoutEl.classList.toggle('is-before', hasBa && handle.baMode === 'before');
            stdoutEl.classList.toggle('is-after', hasBa && handle.baMode !== 'before');
          }

          if (htmlEl) {
            const html = activeSnap?.html ?? '';
            htmlEl.innerHTML = html;
            htmlEl.hidden = !html;
          }

          if (plotsEl) {
            if (hasDualPlots && handle.prevSnap && handle.curSnap) {
              const stageNodes = handle.curSnap.plots.map((afterB64, i) => {
                const beforeB64 = handle.prevSnap!.plots[i] ?? handle.prevSnap!.plots[0];
                const stage = document.createElement('div');
                stage.className = 'ba-plot-stage';
                stage.dataset.mode = handle.baMode;
                const tag = document.createElement('span');
                tag.className = 'ba-tag';
                tag.textContent = handle.baMode === 'before' ? labels.baBefore : handle.baMode === 'overlay' ? labels.baOverlay : labels.baAfter;
                const flipBtn = document.createElement('button');
                flipBtn.type = 'button';
                flipBtn.className = 'ba-flip-overlay';
                flipBtn.dataset.baFlipOverlay = '';
                flipBtn.textContent = `⇄ ${labels.baFlip} (${handle.baMode === 'before' ? labels.baAfter : labels.baBefore})`;
                stage.append(
                  makeThumb(beforeB64, `Cell ${index + 1} plot ${i + 1} (${labels.baBefore})`, 'ba-layer before'),
                  makeThumb(afterB64, `Cell ${index + 1} plot ${i + 1} (${labels.baAfter})`, 'ba-layer after'),
                  tag,
                  flipBtn,
                );
                return stage;
              });
              plotsEl.replaceChildren(...stageNodes);
              plotsEl.hidden = false;
            } else if (activeSnap?.plots.length) {
              plotsEl.replaceChildren(...activeSnap.plots.map((b64, i) => makeThumb(b64, `Cell ${index + 1} plot ${i + 1}`)));
              plotsEl.hidden = false;
            } else {
              plotsEl.replaceChildren();
              plotsEl.hidden = true;
            }
          }
        },
        recordSnapshot(snap: CellSnapshot) {
          if (handle.curSnap) handle.prevSnap = handle.curSnap;
          handle.curSnap = snap;
          handle.baMode = 'after';
          handle.renderOutput();
        },
        clearOutput() {
          if (outBox) outBox.hidden = true;
          handle.setOutCollapsed(false);
          handle.prevSnap = null;
          handle.curSnap = null;
          handle.baMode = 'after';
          if (baBar) baBar.hidden = true;
          if (stdoutEl) { stdoutEl.textContent = ''; stdoutEl.hidden = true; stdoutEl.classList.remove('is-before', 'is-after'); }
          if (htmlEl) { htmlEl.replaceChildren(); htmlEl.hidden = true; }
          if (plotsEl) { plotsEl.replaceChildren(); plotsEl.hidden = true; }
          if (stderrEl) { stderrEl.textContent = ''; stderrEl.hidden = true; }
          if (countEl) countEl.textContent = '[ ]';
          if (durEl) { durEl.textContent = ''; durEl.hidden = true; }
          el.classList.remove('running', 'err');
        },
      };

      if (secEl) {
        const list = cellsBySec.get(secEl) ?? [];
        list.push(handle);
        cellsBySec.set(secEl, list);
      }

      handle.render(orig);

      ta?.addEventListener('input', () => handle.render(ta.value));
      ta?.addEventListener('scroll', () => {
        if (pre) {
          pre.scrollLeft = ta.scrollLeft;
          pre.scrollTop = ta.scrollTop;
        }
      });
      ta?.addEventListener('keydown', ev => {
        if (ev.key === 'Tab') {
          ev.preventDefault();
          const start = ta.selectionStart;
          const end = ta.selectionEnd;
          const next = ta.value.slice(0, start) + '    ' + ta.value.slice(end);
          ta.value = next;
          ta.selectionStart = ta.selectionEnd = start + 4;
          handle.render(next);
        } else if (ev.shiftKey && ev.key === 'Enter' && !unsupported) {
          ev.preventDefault();
          void runUpTo(index).then(() => {
            const next = cells[index + 1];
            if (next) {
              setSectionOpen(next.secEl, true);
              next.ta?.focus();
            }
          });
        } else if ((ev.ctrlKey || ev.metaKey) && ev.key === 'Enter' && !unsupported) {
          ev.preventDefault();
          void runUpTo(index);
        }
      });

      toggleOutBtn?.addEventListener('click', () => {
        handle.setOutCollapsed(!outBody?.hidden);
      });
      baBar?.querySelectorAll<HTMLButtonElement>('[data-ba-mode]').forEach(btn => {
        btn.addEventListener('click', () => {
          const mode = btn.dataset.baMode as BaMode;
          if (mode === 'overlay' && !(handle.prevSnap?.plots.length && handle.curSnap?.plots.length)) return;
          handle.baMode = mode;
          handle.renderOutput();
        });
      });
      const flipBa = () => {
        if (!handle.prevSnap || !handle.curSnap) return;
        handle.baMode = handle.baMode === 'before' ? 'after' : 'before';
        handle.renderOutput();
      };
      baBar?.querySelector<HTMLButtonElement>('[data-ba-flip]')?.addEventListener('click', flipBa);
      plotsEl?.addEventListener('click', ev => {
        const target = ev.target;
        if (target instanceof Element && target.closest('[data-ba-flip-overlay]')) {
          ev.stopPropagation();
          flipBa();
        }
      });
      el.querySelector('[data-cell-clear]')?.addEventListener('click', () => handle.clearOutput());
      playBtn?.addEventListener('click', () => void runUpTo(index));

      return handle;
    });

    const ranSet = new Set<number>();
    let execCounter = 0;
    let busy = false;
    let aborted = false;
    let onTutorSectionDone: ((sec: HTMLElement | null) => void) | null = null;

    const refreshSectionStatus = (sec: HTMLElement | null) => {
      if (!sec) return;
      const secCells = cellsBySec.get(sec) ?? [];
      const st = sec.querySelector<HTMLElement>('[data-sec-status]');
      if (!secCells.length || !st) return;
      const anyErr = secCells.some(c => c.el.classList.contains('err'));
      const allRan = secCells.every(c => ranSet.has(c.index));
      sec.classList.toggle('err', anyErr);
      sec.classList.toggle('done', !anyErr && allRan);
      st.textContent = anyErr ? '!' : allRan ? '✓' : '';
    };

    const setStatus = (text: string) => { if (statusEl) statusEl.textContent = text; };
    const setBusy = (on: boolean) => {
      busy = on;
      if (runAllBtn) runAllBtn.disabled = on;
      if (stopBtn) stopBtn.hidden = !on;
      for (const c of cells) if (c.playBtn) c.playBtn.disabled = on;
      wrap.querySelectorAll<HTMLButtonElement>('[data-run-sec]').forEach(b => (b.disabled = on));
    };

    // Section toggle buttons
    sections.forEach(sec => {
      sec.querySelector('[data-sec-toggle]')?.addEventListener('click', () => {
        setSectionOpen(sec, sec.dataset.open !== '1');
      });
    });

    toggleAllBtn?.addEventListener('click', () => {
      const anyClosed = sections.some(s => s.dataset.open !== '1');
      sections.forEach(s => setSectionOpen(s, anyClosed));
    });

    updateToggleAllLabel();

    const runSingle = async (cell: CellHandle, resetSession: boolean): Promise<boolean> => {
      setSectionOpen(cell.secEl, true);
      cell.el.classList.add('running');
      cell.el.classList.remove('err');
      cell.secEl?.classList.add('running');
      if (cell.countEl) cell.countEl.textContent = '[*]';
      if (cell.durEl) { cell.durEl.textContent = ''; cell.durEl.hidden = true; }
      if (cell.outBox) cell.outBox.hidden = false;
      cell.setOutCollapsed(false);
      if (cell.stdoutEl) { cell.stdoutEl.textContent = ''; cell.stdoutEl.hidden = true; }
      if (cell.htmlEl) { cell.htmlEl.replaceChildren(); cell.htmlEl.hidden = true; }
      if (cell.plotsEl) { cell.plotsEl.replaceChildren(); cell.plotsEl.hidden = true; }
      if (cell.stderrEl) { cell.stderrEl.textContent = ''; cell.stderrEl.hidden = true; }

      try { localStorage.setItem('mlv-py-used', '1'); } catch { /* ignore */ }
      setStatus(labels.runningCell.replace('{n}', String(cell.index + 1)).replace('{total}', String(cells.length)));

      const onStatus = (phase: StatusPhase, detail?: string) => {
        if (phase === 'boot') setStatus(labels.boot);
        else if (phase === 'packages') setStatus(labels.pkgs.replace('{p}', detail ?? ''));
        else setStatus(labels.runningCell.replace('{n}', String(cell.index + 1)).replace('{total}', String(cells.length)));
      };

      const theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
      try {
        const res = await runPython({
          code: cell.cur,
          packages,
          datasets,
          baseUrl,
          theme,
          resetSession,
        }, onStatus);

        execCounter++;
        ranSet.add(cell.index);
        if (cell.countEl) cell.countEl.textContent = `[${execCounter}]`;
        cell.el.classList.remove('running');
        cell.secEl?.classList.remove('running');

        const secs = (res.durationMs / 1000).toFixed(res.durationMs < 10000 ? 2 : 1);
        if (cell.durEl) {
          cell.durEl.textContent = `${secs}s`;
          cell.durEl.hidden = false;
        }
        setStatus(labels.done.replace('{s}', secs));

        const hasOut = Boolean(res.stdout.trim());
        const hasHtml = Boolean(res.html.trim());
        const hasPlots = res.plots.length > 0;
        const errText = [res.stderr.trim(), res.error?.trim()].filter(Boolean).join('\n');

        const snapStdout = hasOut ? res.stdout : (!hasHtml && !hasPlots && !errText ? labels.empty : '');
        if (!res.error) {
          cell.recordSnapshot({
            stdout: snapStdout,
            html: hasHtml ? res.html : '',
            plots: hasPlots ? res.plots : [],
          });
        } else {
          if (cell.stdoutEl) {
            cell.stdoutEl.textContent = snapStdout;
            cell.stdoutEl.hidden = !snapStdout;
          }
          if (cell.htmlEl && hasHtml) {
            cell.htmlEl.innerHTML = res.html;
            cell.htmlEl.hidden = false;
          }
        }
        if (cell.stderrEl && errText) {
          cell.stderrEl.textContent = errText;
          cell.stderrEl.hidden = false;
        }
        if (res.error) cell.el.classList.add('err');
        refreshSectionStatus(cell.secEl);
        if (!res.error) onTutorSectionDone?.(cell.secEl);
        return !res.error;
      } catch (err) {
        cell.el.classList.remove('running');
        cell.secEl?.classList.remove('running');
        if (cell.countEl) cell.countEl.textContent = '[ ]';
        if ((err as { name?: string })?.name === 'AbortError') {
          setStatus(labels.stopped);
        } else if (cell.stderrEl) {
          cell.stderrEl.textContent = err instanceof Error ? err.message : String(err);
          cell.stderrEl.hidden = false;
          cell.el.classList.add('err');
          refreshSectionStatus(cell.secEl);
        }
        return false;
      }
    };

    const runUpTo = async (targetIdx: number) => {
      if (unsupported || busy || !cells.length) return;
      aborted = false;
      setBusy(true);
      try {
        for (let i = 0; i < targetIdx; i++) {
          if (aborted) return;
          if (!ranSet.has(i)) {
            const ok = await runSingle(cells[i], false);
            if (!ok) return;
          }
        }
        if (!aborted) await runSingle(cells[targetIdx], false);
      } finally {
        setBusy(false);
      }
    };

    const runSection = async (sec: HTMLElement) => {
      const indices: number[] = JSON.parse(sec.dataset.codeIndices ?? '[]');
      if (!indices.length || unsupported || busy) return;
      setSectionOpen(sec, true);
      await runUpTo(indices[indices.length - 1]);
    };

    wrap.querySelectorAll<HTMLButtonElement>('[data-run-sec]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sec = btn.closest<HTMLElement>('[data-nb-sec]');
        if (sec) void runSection(sec);
      });
    });

    const runAll = async (resetOutputs = true) => {
      if (unsupported || busy || !cells.length) return;
      aborted = false;
      if (resetOutputs) {
        ranSet.clear();
        execCounter = 0;
        for (const c of cells) c.clearOutput();
      }
      for (const s of sections) { s.classList.remove('done', 'err', 'running'); const st = s.querySelector('[data-sec-status]'); if (st) st.textContent = ''; }
      setBusy(true);
      try {
        for (let i = 0; i < cells.length; i++) {
          if (aborted) return;
          const ok = await runSingle(cells[i], i === 0);
          if (!ok) return;
        }
      } finally {
        setBusy(false);
      }
    };

    const runFrom = async (startIdx: number) => {
      if (unsupported || busy || !cells.length) return;
      aborted = false;
      setBusy(true);
      try {
        for (let i = 0; i < startIdx; i++) {
          if (aborted) return;
          if (!ranSet.has(i)) {
            const ok = await runSingle(cells[i], i === 0);
            if (!ok) return;
          }
        }
        for (let i = startIdx; i < cells.length; i++) {
          if (aborted) return;
          const ok = await runSingle(cells[i], false);
          if (!ok) return;
        }
      } finally {
        setBusy(false);
      }
    };

    runAllBtn?.addEventListener('click', () => void runAll(true));
    stopBtn?.addEventListener('click', () => {
      aborted = true;
      stopPython();
      setBusy(false);
      setStatus(labels.stopped);
      for (const c of cells) c.el.classList.remove('running');
      for (const s of sections) s.classList.remove('running');
    });

    resetBtn?.addEventListener('click', () => {
      aborted = true;
      ranSet.clear();
      execCounter = 0;
      for (const c of cells) {
        c.render(c.orig);
        c.clearOutput();
      }
      for (const s of sections) {
        s.classList.remove('done', 'err', 'running');
        const st = s.querySelector('[data-sec-status]');
        if (st) st.textContent = '';
        setSectionOpen(s, true);
      }
      if (syncBadge) syncBadge.hidden = true;
      wrap.querySelectorAll<HTMLButtonElement>('[data-try-apply]').forEach(b => {
        b.dataset.applied = '';
        if (b.dataset.applyLabel) b.textContent = b.dataset.applyLabel;
      });
      resetPythonSession();
      setStatus(labels.hint);
    });

    // One-click safe experiment patch buttons: capture Before baseline if needed, patch, re-run, and flip Before/After
    const applyExperiment = async (btn: HTMLButtonElement): Promise<void> => {
      if (unsupported || busy) return;
      const idx = Number(btn.dataset.targetCell);
      const find = btn.dataset.patchFind ?? '';
      const replace = btn.dataset.patchReplace ?? '';
      const target = cells.find(c => c.index === idx);
      if (!target || !find) return;

      setSectionOpen(target.secEl, true);
      target.el.scrollIntoView?.({ behavior: 'smooth', block: 'center' });

      if (btn.dataset.applied === '1') {
        target.render(target.orig);
        btn.dataset.applied = '';
        btn.textContent = btn.dataset.applyLabel ?? `▶ ${labels.tryApply}`;
        if (ranSet.has(target.index)) await runFrom(target.index);
        return;
      }

      if (!ranSet.has(cells.length - 1)) {
        await runAll(false);
      }
      if (target.cur.includes(find)) {
        target.tryToken = replace.split('\n')[0];
        target.render(target.cur.replace(find, replace));
        btn.dataset.applied = '1';
        btn.textContent = `↺ ${labels.tryRestore}`;
        await runFrom(target.index);
      }
    };
    wrap.querySelectorAll<HTMLButtonElement>('[data-try-apply]').forEach(btn => {
      btn.addEventListener('click', () => { void applyExperiment(btn); });
    });

    // Interactive "Try this" jump buttons: open section, underline target token, scroll, focus & select
    wrap.querySelectorAll<HTMLButtonElement>('[data-try-jump]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.targetCell);
        const token = btn.dataset.targetToken ?? '';
        const target = cells.find(c => c.index === idx);
        if (!target) return;
        setSectionOpen(target.secEl, true);
        if (token) {
          target.tryToken = token;
          target.render(target.cur);
        }
        cells.forEach(c => c.el.classList.remove('try-focus'));
        target.el.classList.add('try-focus');
        setTimeout(() => target.el.classList.remove('try-focus'), 2200);
        target.el.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
        if (target.ta) {
          target.ta.focus();
          const pos = token ? target.cur.indexOf(token) : -1;
          if (pos >= 0 && token) {
            target.ta.setSelectionRange(pos, pos + token.length);
          }
        }
      });
    });

    // Gentle background Pyodide warmup when opening Code tab or for repeat Python users
    if (!unsupported) {
      let warmStarted = false;
      const triggerWarm = (markUsed: boolean) => {
        if (markUsed) {
          try { localStorage.setItem('mlv-py-used', '1'); } catch { /* ignore */ }
        }
        if (warmStarted) return;
        warmStarted = true;
        warmPython({ packages, datasets, baseUrl }, state => {
          if (busy) return;
          if (state === 'warming') setStatus(labels.warming);
          else setStatus(`✓ ${labels.ready} · ${labels.hint}`);
        });
      };

      const onTabChange = (ev: Event) => {
        if (!wrap.isConnected) {
          window.removeEventListener('mlv:tabchange', onTabChange);
          return;
        }
        const step = (ev as CustomEvent<{ step?: number }>).detail?.step;
        if (step === 3) triggerWarm(true);
      };
      window.addEventListener('mlv:tabchange', onTabChange);

      if (/[#&]step=3(?:&|$)/.test(window.location.hash)) {
        triggerWarm(true);
      } else {
        try {
          if (localStorage.getItem('mlv-py-used') === '1') {
            setTimeout(() => { if (wrap.isConnected) triggerWarm(false); }, 1200);
          }
        } catch { /* ignore */ }
      }
    }

    const combinedCode = () =>
      cells.map((c, i) => `# %% Cell ${i + 1}\n${c.cur}`).join('\n\n') + '\n';

    wrap.querySelector('[data-copy-code]')?.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(combinedCode()); } catch { /* ignore */ }
      showToast(copiedMsg);
    });

    wrap.querySelector('[data-download-py]')?.addEventListener('click', () => {
      const id = lessonKey.split('/').pop() || 'lesson';
      const blob = new Blob([combinedCode()], { type: 'text/x-python;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${id}.py`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });

    const explainBtn = wrap.querySelector<HTMLElement>('[data-explain-code]');
    const explainBox = wrap.querySelector<HTMLElement>('[data-explain-box]');
    explainBtn?.addEventListener('click', () => {
      if (!explainBox) return;
      const open = explainBox.hidden;
      explainBox.hidden = !open;
      explainBtn.textContent = open ? (explainBtn.dataset.hideLabel ?? 'Hide') : (explainBtn.dataset.showLabel ?? 'Explain');
    });

    const lb = wrap.querySelector<HTMLElement>('[data-plot-lb]');
    const lbImg = lb?.querySelector<HTMLImageElement>('[data-plot-lb-img]') ?? null;
    const lbTitle = lb?.querySelector<HTMLElement>('[data-plot-lb-title]') ?? null;
    const lbDl = lb?.querySelector<HTMLAnchorElement>('[data-plot-lb-dl]') ?? null;
    const lbClose = lb?.querySelector<HTMLButtonElement>('[data-plot-lb-close]') ?? null;
    let lastFocus: HTMLElement | null = null;

    const openLightbox = (img: HTMLImageElement) => {
      if (!lb || !lbImg) return;
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      if (lbTitle) lbTitle.textContent = img.alt || labels.outLabel;
      if (lbDl) {
        lbDl.href = img.src;
        const slug = `${lessonKey || 'plot'}-${img.alt || 'figure'}`
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');
        lbDl.setAttribute('download', `${slug || 'plot'}.png`);
      }
      lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      lb.hidden = false;
      lbClose?.focus();
    };

    const closeLightbox = () => {
      if (!lb || lb.hidden) return;
      lb.hidden = true;
      lbImg?.removeAttribute('src');
      lbDl?.removeAttribute('href');
      lbDl?.removeAttribute('download');
      if (lastFocus?.isConnected) lastFocus.focus();
    };

    if (lb) {
      wrap.addEventListener('click', ev => {
        const target = ev.target;
        if (!(target instanceof Element)) return;
        const thumb = target.closest<HTMLElement>('[data-plot-open]');
        const img = thumb?.querySelector<HTMLImageElement>('img')
          ?? (target instanceof HTMLImageElement && target.closest('.py-plots') ? target : null);
        if (img?.src) openLightbox(img);
      });
      lbClose?.addEventListener('click', closeLightbox);
      lb.addEventListener('click', ev => {
        if (ev.target === lb) closeLightbox();
      });
      const onKey = (ev: KeyboardEvent) => {
        if (!lb.isConnected) {
          document.removeEventListener('keydown', onKey);
          return;
        }
        if (!lb.hidden && ev.key === 'Escape') closeLightbox();
      };
      document.addEventListener('keydown', onKey);
    }

    document.addEventListener('mlv:paramchange', (ev: Event) => {
      const { model, paramName, display } = (ev as CustomEvent<{ model: string; paramName: string; display: string }>).detail;
      const rules = CODE_RULES[model];
      if (!rules) return;
      let changedAny = false;
      for (const c of cells) {
        let updated = c.cur;
        for (const [key, re, rep] of rules) {
          if (key === paramName && re.test(updated)) updated = updated.replace(re, rep(display));
        }
        if (updated !== c.cur) {
          setSectionOpen(c.secEl, true);
          c.render(updated);
          changedAny = true;
        }
      }
      if (changedAny && syncBadge) syncBadge.hidden = false;
    });

    // Floating Guided Code Tutor: step-by-step explanations, camera focus lock, checklist pills, and smart score-diff questions
    const tutorEl = wrap.querySelector<HTMLElement>('[data-code-tutor]');
    if (tutorEl && !unsupported) {
      const ctBody = tutorEl.querySelector<HTMLElement>('[data-ct-body]');
      const ctProg = tutorEl.querySelector<HTMLElement>('[data-ct-prog]');
      const ctModeBtn = tutorEl.querySelector<HTMLButtonElement>('[data-ct-mode]');
      const ctMinBtn = tutorEl.querySelector<HTMLButtonElement>('[data-ct-min]');
      const ctName = tutorEl.querySelector<HTMLElement>('[data-ct-step-name]');
      const ctExplain = tutorEl.querySelector<HTMLElement>('[data-ct-explain]');
      const ctQuiz = tutorEl.querySelector<HTMLElement>('[data-ct-quiz]');
      const ctQ = tutorEl.querySelector<HTMLElement>('[data-ct-q]');
      const ctOpts = tutorEl.querySelector<HTMLElement>('[data-ct-opts]');
      const ctFb = tutorEl.querySelector<HTMLElement>('[data-ct-fb]');
      const ctDiff = tutorEl.querySelector<HTMLElement>('[data-ct-diff]');
      const ctAction = tutorEl.querySelector<HTMLButtonElement>('[data-ct-action]');
      const ctSkip = tutorEl.querySelector<HTMLButtonElement>('[data-ct-skip]');
      const ctList = tutorEl.querySelector<HTMLElement>('[data-ct-list]');
      const tryCard = wrap.querySelector<HTMLElement>('.colab-try');

      interface TutorQuiz {
        q: string;
        options: string[];
        correct: number;
        diff?: MetricComparison;
      }

      interface TutorStep {
        id: string;
        short: string;
        title: string;
        explain: string;
        secEl: HTMLElement | null;
        targetSec?: HTMLElement | null;
        tryRow?: HTMLElement | null;
        run?: () => Promise<boolean>;
        buildQuiz?: () => TutorQuiz;
        ran: boolean;
        awaitingContinue: boolean;
        done: boolean;
      }

      const ar = labels.lang === 'ar';
      const explainSection = (title: string): string => {
        if (/load|data|import/i.test(title)) return ar ? 'هنا نحمّل البيانات ونجهّز المكتبات المطلوبة قبل التدريب.' : 'Loads the dataset and required libraries before training starts.';
        if (/split/i.test(title)) return ar ? 'نقسّم البيانات إلى تدريب واختبار لنقيس الأداء على نقاط جديدة.' : 'Splits data into train and test sets so we can score unseen rows honestly.';
        if (/scale/i.test(title)) return ar ? 'نوحّد مقياس الأعمدة حتى لا يطغى عمود كبير الأرقام على الباقي.' : 'Rescales columns onto one ruler so huge numbers do not drown out small ones.';
        if (/fit|train|build|core/i.test(title)) return ar ? 'هذه الخطوة الأساسية: النموذج يتعلّم النمط من بيانات التدريب فقط.' : 'The core step: the model learns the pattern from training rows only.';
        if (/evaluat|check|score|test|metric/i.test(title)) return ar ? 'نفحص دقة النموذج على بيانات الاختبار التي لم يرها أثناء التدريب.' : 'Checks how well the model generalises on unseen test rows.';
        if (/visual|plot|see|draw/i.test(title)) return ar ? 'نرسم قرار النموذج بصريًا لنرى كيف يفصل أو يتوقّع النقاط.' : 'Draws the model decision visually so you can inspect its shape.';
        return ar ? 'شغّل هذه الخطوة وشاهد الناتج في الأسفل لتتابع تسلسل الفكرة.' : 'Run this step and read the output below to follow how the pipeline builds up.';
      };

      const topicFallbackQuiz = (txt: string): TutorQuiz => {
        if (/standardscaler|scaler|scaling/i.test(txt)) {
          return {
            q: ar ? 'لماذا نحتاج StandardScaler في نماذج المسافة؟' : 'Why do distance-based models need StandardScaler?',
            options: ar
              ? ['حتى لا يطغى عمود أرقامه كبيرة على باقي الأعمدة', 'لتقليل عدد الصفوف في الجدول']
              : ['So huge-range columns do not drown out small ones', 'To delete half the rows from the dataset'],
            correct: 0,
          };
        }
        if (/n_neighbors|\bk\b/i.test(txt)) {
          return {
            q: ar ? 'ماذا يحدث عندما نقلّل n_neighbors إلى قيمة صغيرة مثل 1؟' : 'What happens when n_neighbors is lowered to 1?',
            options: ar
              ? ['يتعقّد الحد الفاصل وقد يزيد فرط التخصيص (Overfitting)', 'يصبح الخط مستقيمًا تمامًا']
              : ['The boundary becomes jagged and may overfit noise', 'The boundary turns into one straight line'],
            correct: 0,
          };
        }
        if (/max_depth|depth/i.test(txt)) {
          return {
            q: ar ? 'ماذا يعني رفع max_depth في شجرة القرار؟' : 'What does raising max_depth do in a decision tree?',
            options: ar
              ? ['أسئلة أكثر وتقسيمات أدقّ قد تحفظ الضجيج', 'منع الشجرة من التعلّم من التدريب']
              : ['More splits that can start memorising training noise', 'It stops the tree from fitting the training data'],
            correct: 0,
          };
        }
        if (/\b(C|gamma|epsilon|degree|alpha)\b/i.test(txt)) {
          return {
            q: ar ? 'لماذا نغيّر هذا الإعداد وحده في التجربة؟' : 'Why change only this one setting at a time?',
            options: ar
              ? ['لنعرف بالضبط أي إعداد سبّب تغيّر النتيجة', 'لأن Python لا يسمح بتعديل سطرين']
              : ['So we know for sure which knob caused the change', 'Because Python forbids editing two lines'],
            correct: 0,
          };
        }
        return {
          q: ar ? 'ما الفائدة من تثبيت باقي الكود وتغيير متغيّر واحد؟' : 'Why keep the rest of the code fixed while tweaking one thing?',
          options: ar
            ? ['عزل السبب الحقيقي لأي تحسّن أو تراجع في الأداء', 'جعل الكود أطول فقط']
            : ['To isolate the real cause behind any score change', 'Just to make the notebook longer'],
          correct: 0,
        };
      };

      const findExperimentDiff = (targetCellIdx: number): MetricComparison | null => {
        const ordered = [...cells].reverse();
        const afterTarget = ordered.filter(c => c.index >= targetCellIdx);
        const beforeTarget = ordered.filter(c => c.index < targetCellIdx);
        for (const c of [...afterTarget, ...beforeTarget]) {
          if (c.prevSnap && c.curSnap) {
            const cmp = compareExperimentMetrics(c.prevSnap.stdout, c.curSnap.stdout);
            if (cmp) return cmp;
          }
        }
        return null;
      };

      const formatVal = (v: number, unit: '%' | '') => (unit === '%' ? `${v.toFixed(1)}%` : v.toFixed(3));

      const tutorSteps: TutorStep[] = [];
      sections.forEach((sec, idx) => {
        const indices: number[] = JSON.parse(sec.dataset.codeIndices ?? '[]');
        if (!indices.length) return;
        const title = sec.querySelector('.nb-sec-title')?.textContent?.trim() ?? `Step ${idx + 1}`;
        const isCore = sec.dataset.kind === 'core' || /fit|train|build/i.test(title);
        tutorSteps.push({
          id: `sec-${idx}`,
          short: String(tutorSteps.length + 1),
          title,
          explain: explainSection(title),
          secEl: sec,
          run: async () => {
            await runSection(sec);
            return !sec.classList.contains('err') && indices.every(ci => ranSet.has(ci));
          },
          buildQuiz: isCore ? () => ({
            q: ar ? 'على أي جزء من البيانات ندرّب النموذج في هذه الخطوة؟' : 'Which part of the dataset do we fit the model on?',
            options: ar
              ? ['بيانات التدريب فقط', 'بيانات الاختبار مع التدريب']
              : ['Training data only', 'Both training and test data'],
            correct: 0,
          }) : undefined,
          ran: false,
          awaitingContinue: false,
          done: false,
        });
      });

      wrap.querySelectorAll<HTMLElement>('.colab-try .try-jump-row').forEach((row, idx) => {
        const txt = row.querySelector('.try-jump-text')?.textContent?.trim() ?? `Try ${idx + 1}`;
        const applyBtn = row.querySelector<HTMLButtonElement>('[data-try-apply]');
        const jumpBtn = row.querySelector<HTMLButtonElement>('[data-try-jump]');
        const rawIdx = applyBtn?.dataset.targetCell ?? jumpBtn?.dataset.targetCell;
        const targetCellIdx = rawIdx !== undefined && rawIdx !== '' ? Number(rawIdx) : 0;
        const targetSec = cells.find(c => c.index === targetCellIdx)?.secEl ?? null;
        tutorSteps.push({
          id: `try-${idx}`,
          short: `★${idx + 1}`,
          title: txt,
          explain: ar ? 'جرّب هذا التعديل وقارن النتيجة قبل وبعد مباشرة!' : 'Apply this tweak and compare Before vs After right in the output!',
          secEl: null,
          targetSec,
          tryRow: row,
          run: async () => {
            if (applyBtn) {
              await applyExperiment(applyBtn);
              return true;
            }
            if (jumpBtn) {
              jumpBtn.click();
              return true;
            }
            return true;
          },
          buildQuiz: () => {
            const cmp = findExperimentDiff(targetCellIdx);
            if (cmp) {
              return {
                q: labels.diffQ,
                options: [labels.diffBetter, labels.diffWorse, labels.diffSame],
                correct: cmp.verdict === 'better' ? 0 : cmp.verdict === 'worse' ? 1 : 2,
                diff: cmp,
              };
            }
            return topicFallbackQuiz(txt);
          },
          ran: false,
          awaitingContinue: false,
          done: false,
        });
      });

      let curIdx = 0;
      let guidedMode = true;
      let minimized = false;
      let waitingQuiz = false;
      let onCodeTab = false;
      let runningTutorStep = false;

      const clearDiff = () => {
        if (!ctDiff) return;
        ctDiff.hidden = true;
        ctDiff.textContent = '';
        ctDiff.className = 'ct-diff';
      };

      const renderTutor = (scroll = false, applyCollapse = true) => {
        const doneCount = tutorSteps.filter(s => s.done).length;
        if (ctProg) ctProg.textContent = `${doneCount} / ${tutorSteps.length}`;
        if (ctModeBtn) ctModeBtn.textContent = guidedMode ? labels.tutorFree : labels.tutorGuided;
        if (ctBody) ctBody.hidden = minimized;
        tutorEl.classList.toggle('minimized', minimized);
        if (ctMinBtn) {
          ctMinBtn.textContent = minimized ? '+' : '—';
          ctMinBtn.setAttribute('aria-label', minimized ? labels.tutorOpen : labels.tutorMin);
          ctMinBtn.title = minimized ? labels.tutorOpen : labels.tutorMin;
        }

        sections.forEach(s => s.classList.remove('tutor-focus', 'tutor-dim'));
        tryCard?.classList.remove('tutor-focus');

        const active = tutorSteps[curIdx];
        const allDone = doneCount === tutorSteps.length && tutorSteps.length > 0;
        const focusCollapse = onCodeTab && guidedMode && !allDone;
        wrap.classList.toggle('tutor-focus-mode', focusCollapse);

        if (!active) return;

        const focusSec = active.secEl ?? active.targetSec ?? null;
        if (applyCollapse) {
          if (focusCollapse) {
            const openSet = new Set<HTMLElement>();
            if (focusSec) openSet.add(focusSec);
            // After running an experiment tweak, also keep sections whose outputs changed open so the user sees the new result/plot.
            if (active.tryRow && active.ran) {
              for (const c of cells) {
                if (c.secEl && c.prevSnap && c.curSnap) openSet.add(c.secEl);
              }
            }
            sections.forEach(s => {
              const keepOpen = openSet.has(s);
              setSectionOpen(s, keepOpen);
              if (keepOpen) s.classList.add('tutor-focus');
              else s.classList.add('tutor-dim');
            });
            if (tryCard && active.tryRow) tryCard.classList.add('tutor-focus');
          } else if (onCodeTab && !guidedMode) {
            sections.forEach(s => setSectionOpen(s, true));
          } else if (allDone && onCodeTab) {
            sections.forEach(s => setSectionOpen(s, true));
          }
        }

        if (scroll) {
          const targetEl = active.secEl ?? active.tryRow ?? focusSec;
          targetEl?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
        }

        if (ctName) ctName.textContent = allDone && !active.awaitingContinue ? `✓ ${labels.tutorDone}` : active.title;
        if (ctExplain) {
          ctExplain.textContent = allDone && !active.awaitingContinue
            ? ''
            : active.awaitingContinue
              ? `✓ ${labels.tutorInspect}`
              : active.explain;
        }
        if (ctAction) {
          ctAction.hidden = (allDone && !active.awaitingContinue) || waitingQuiz;
          ctAction.disabled = runningTutorStep;
          if (runningTutorStep) {
            ctAction.textContent = labels.tutorRunning;
          } else if (active.awaitingContinue) {
            ctAction.textContent = `${labels.tutorContinue} →`;
          } else {
            ctAction.textContent = `▶ ${labels.tutorRun}`;
          }
        }
        if (ctSkip) ctSkip.hidden = allDone || active.awaitingContinue;

        if (ctList) {
          ctList.replaceChildren(...tutorSteps.map((s, i) => {
            const pill = document.createElement('button');
            pill.type = 'button';
            pill.className = `ct-pill${i === curIdx ? ' cur' : ''}${s.done ? ' done' : ''}`;
            pill.textContent = s.done ? `✓ ${s.short}` : s.short;
            pill.title = s.title;
            pill.addEventListener('click', () => {
              curIdx = i;
              waitingQuiz = false;
              if (ctQuiz) ctQuiz.hidden = true;
              clearDiff();
              renderTutor(true, true);
            });
            return pill;
          }));
        }
      };

      const advanceFromStep = (scroll = true) => {
        const cur = tutorSteps[curIdx];
        if (cur) cur.awaitingContinue = false;
        const nextPending = tutorSteps.findIndex((s, i) => i > curIdx && !s.done);
        const anyPending = tutorSteps.findIndex(s => !s.done);
        if (nextPending >= 0) curIdx = nextPending;
        else if (anyPending >= 0) curIdx = anyPending;
        waitingQuiz = false;
        if (ctQuiz) ctQuiz.hidden = true;
        clearDiff();
        renderTutor(scroll, true);
      };

      const pauseForInspection = (step: TutorStep) => {
        step.done = true;
        step.awaitingContinue = true;
        if (step.tryRow) step.tryRow.classList.add('tried');
        waitingQuiz = false;
        renderTutor(false, false);
      };

      const openTutorQuiz = (step: TutorStep) => {
        const quiz = step.buildQuiz?.();
        if (!quiz || !ctQuiz || !ctQ || !ctOpts) {
          pauseForInspection(step);
          return;
        }
        waitingQuiz = true;
        clearDiff();
        ctQ.textContent = quiz.q;
        if (ctFb) ctFb.textContent = '';

        // Shuffle 2-option display order deterministically so correct answer isn't always first.
        const order = quiz.options.length === 2 && (step.title.length % 2 === 1) ? [1, 0] : quiz.options.map((_, i) => i);
        ctOpts.replaceChildren(...order.map(origIdx => {
          const txt = quiz.options[origIdx];
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'ct-opt';
          b.textContent = txt;
          b.addEventListener('click', () => {
            if (origIdx === quiz.correct) {
              ctOpts.querySelectorAll<HTMLButtonElement>('button').forEach(btn => { btn.disabled = true; });
              b.classList.add('right');
              if (ctFb) ctFb.textContent = '';
              if (quiz.diff && ctDiff) {
                const cmp = quiz.diff;
                const sign = cmp.delta > 0 ? '+' : '';
                const deltaStr = `${sign}${cmp.unit === '%' ? `${cmp.delta.toFixed(1)}%` : cmp.delta.toFixed(3)}`;
                ctDiff.textContent = `${cmp.label}: ${formatVal(cmp.before, cmp.unit)} → ${formatVal(cmp.after, cmp.unit)} (${deltaStr})`;
                ctDiff.className = `ct-diff ${cmp.verdict}`;
                ctDiff.hidden = false;
              }
              pauseForInspection(step);
            } else {
              b.classList.remove('wrong');
              void b.offsetWidth;
              b.classList.add('wrong');
              if (ctFb) ctFb.textContent = labels.coachRetry;
            }
          });
          return b;
        }));
        ctQuiz.hidden = false;
        renderTutor(false, false);
      };

      const finishStepRun = (step: TutorStep) => {
        step.ran = true;
        // Re-apply collapse only for try steps so updated output/plot sections open right away.
        if (step.tryRow) renderTutor(false, true);
        if (step.buildQuiz) openTutorQuiz(step);
        else pauseForInspection(step);
      };

      // Sync manual notebook runs so pressing Run on a cell/step directly also updates the tutor.
      onTutorSectionDone = (sec) => {
        if (!onCodeTab || !guidedMode || runningTutorStep || !sec) return;
        const step = tutorSteps[curIdx];
        if (!step || step.secEl !== sec || step.done || waitingQuiz) return;
        const indices: number[] = JSON.parse(sec.dataset.codeIndices ?? '[]');
        if (indices.length && indices.every(ci => ranSet.has(ci))) {
          finishStepRun(step);
        }
      };

      ctModeBtn?.addEventListener('click', () => {
        guidedMode = !guidedMode;
        if (!guidedMode) {
          sections.forEach(s => setSectionOpen(s, true));
        }
        renderTutor(false, true);
      });
      ctMinBtn?.addEventListener('click', () => {
        minimized = !minimized;
        renderTutor(false, false);
      });
      ctSkip?.addEventListener('click', () => {
        if (!tutorSteps.length) return;
        const cur = tutorSteps[curIdx];
        if (cur) cur.awaitingContinue = false;
        waitingQuiz = false;
        if (ctQuiz) ctQuiz.hidden = true;
        clearDiff();
        curIdx = (curIdx + 1) % tutorSteps.length;
        renderTutor(true, true);
      });
      ctAction?.addEventListener('click', async () => {
        const step = tutorSteps[curIdx];
        if (!step || runningTutorStep) return;
        if (step.awaitingContinue) {
          advanceFromStep(true);
          return;
        }
        runningTutorStep = true;
        renderTutor(false, false);
        let ok = true;
        try {
          if (step.run) ok = await step.run();
        } finally {
          runningTutorStep = false;
        }
        if (ok) finishStepRun(step);
        else renderTutor(false, false);
      });

      const syncTutorVis = (stepNum?: number) => {
        const card = wrap.closest<HTMLElement>('.card');
        onCodeTab = stepNum !== undefined ? stepNum === 3 : (card ? card.classList.contains('on') : true);
        tutorEl.hidden = !onCodeTab;
        renderTutor(false, onCodeTab);
      };
      syncTutorVis();
      const onTutorTab = (ev: Event) => {
        if (!tutorEl.isConnected) {
          window.removeEventListener('mlv:tabchange', onTutorTab);
          return;
        }
        const step = (ev as CustomEvent<{ step?: number }>).detail?.step;
        syncTutorVis(step);
      };
      window.addEventListener('mlv:tabchange', onTutorTab);
    }
  });
}
