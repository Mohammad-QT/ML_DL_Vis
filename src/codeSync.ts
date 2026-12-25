// Client logic for CodeTab: editable highlighted Python editor, Play-tab live sync,
// copy/explain/setup/download-.py controls, and one-click Pyodide execution.
import { runPython, stopPython, type StatusPhase } from './pyrunner/client';
import { getPyPreset } from './pyrunner/presets';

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

export function highlightPython(code: string): string {
  let out = '';
  let last = 0;
  for (const m of code.matchAll(PY_TOKEN_RE)) {
    const idx = m.index ?? 0;
    if (idx > last) out += escHtml(code.slice(last, idx));
    const tok = m[0];
    if (tok.startsWith('#')) out += `<span class="c">${escHtml(tok)}</span>`;
    else if (tok.startsWith('"') || tok.startsWith("'")) out += `<span class="s">${escHtml(tok)}</span>`;
    else if (/^\d/.test(tok)) out += `<span class="n">${tok}</span>`;
    else out += `<span class="k">${tok}</span>`;
    last = idx + tok.length;
  }
  if (last < code.length) out += escHtml(code.slice(last));
  return out;
}

function showToast(msg: string) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 1800);
}

export function initCodeTabs() {
  document.querySelectorAll<HTMLElement>('[data-code-wrap]').forEach(wrap => {
    if (wrap.dataset.pyInit === '1') return;
    wrap.dataset.pyInit = '1';

    const pre = wrap.querySelector<HTMLElement>('[data-code-pre]');
    const ta = wrap.querySelector<HTMLTextAreaElement>('[data-code-ta]');
    const origCode = pre?.dataset.rawCode ?? ta?.value ?? '';
    let curCode = origCode;
    const lessonKey = wrap.dataset.lessonKey ?? '';
    const baseUrl = (wrap.dataset.base ?? '/').replace(/\/?$/, '/');
    const copiedMsg = wrap.dataset.copied ?? 'Copied';
    const syncBadge = wrap.querySelector<HTMLElement>('[data-sync-badge]');
    const syncReset = wrap.querySelector<HTMLElement>('[data-sync-reset]');

    const renderCode = (code: string, fromSync = false) => {
      curCode = code;
      if (ta && ta.value !== code) ta.value = code;
      if (pre) {
        // Trailing newline keeps <pre> height in sync with <textarea> when the last line is empty.
        pre.innerHTML = highlightPython(code) + (code.endsWith('\n') ? ' ' : '\n');
      }
      if (ta) {
        ta.style.height = 'auto';
        const h = Math.max(96, ta.scrollHeight || (code.split('\n').length * 22.4 + 34));
        ta.style.height = `${h}px`;
        if (pre) pre.style.height = `${h}px`;
      }
      if (syncReset) syncReset.hidden = code === origCode;
      if (!fromSync && code === origCode && syncBadge) syncBadge.hidden = true;
    };

    renderCode(origCode);

    ta?.addEventListener('input', () => {
      renderCode(ta.value);
    });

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
        renderCode(next);
      } else if ((ev.ctrlKey || ev.metaKey) && ev.key === 'Enter') {
        ev.preventDefault();
        runBtn?.click();
      }
    });

    wrap.querySelector('[data-copy-code]')?.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(curCode); } catch { /* ignore */ }
      showToast(copiedMsg);
    });

    wrap.querySelector('[data-download-py]')?.addEventListener('click', () => {
      const preset = getPyPreset(lessonKey);
      const id = lessonKey.split('/').pop() || 'lesson';
      const content = preset.prelude.trim() ? `${preset.prelude.trim()}\n\n${curCode.trim()}\n` : `${curCode.trim()}\n`;
      const blob = new Blob([content], { type: 'text/x-python;charset=utf-8' });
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

    const setupBtn = wrap.querySelector<HTMLElement>('[data-toggle-setup]');
    const setupBox = wrap.querySelector<HTMLElement>('[data-setup-box]');
    setupBtn?.addEventListener('click', () => {
      if (!setupBox) return;
      const open = setupBox.hidden;
      setupBox.hidden = !open;
      setupBtn.textContent = open ? (setupBtn.dataset.hideLabel ?? 'Hide setup') : (setupBtn.dataset.showLabel ?? 'Show setup');
    });

    document.addEventListener('mlv:paramchange', (ev: Event) => {
      if (!origCode) return;
      const { model, paramName, display } = (ev as CustomEvent<{ model: string; paramName: string; display: string }>).detail;
      const rules = CODE_RULES[model];
      if (!rules) return;
      let updated = curCode;
      for (const [key, re, rep] of rules) {
        if (key === paramName && re.test(updated)) updated = updated.replace(re, rep(display));
      }
      if (updated !== curCode) {
        renderCode(updated, true);
        if (syncBadge) syncBadge.hidden = false;
        if (syncReset) syncReset.hidden = false;
      }
    });

    syncReset?.addEventListener('click', () => {
      renderCode(origCode);
      if (syncBadge) syncBadge.hidden = true;
      syncReset.hidden = true;
    });

    // In-browser Python execution
    const runBtn = wrap.querySelector<HTMLButtonElement>('[data-run-py]');
    const stopBtn = wrap.querySelector<HTMLButtonElement>('[data-stop-py]');
    const statusEl = wrap.querySelector<HTMLElement>('[data-py-status]');
    const outBox = wrap.querySelector<HTMLElement>('[data-py-out]');
    const outTime = wrap.querySelector<HTMLElement>('[data-py-time]');
    const stdoutEl = wrap.querySelector<HTMLElement>('[data-py-stdout]');
    const stderrEl = wrap.querySelector<HTMLElement>('[data-py-stderr]');
    const plotsEl = wrap.querySelector<HTMLElement>('[data-py-plots]');
    const clearBtn = wrap.querySelector<HTMLElement>('[data-py-clear]');

    const labels = {
      boot: wrap.dataset.pyBoot ?? 'Starting Python…',
      pkgs: wrap.dataset.pyPkgs ?? 'Loading {p}…',
      running: wrap.dataset.pyRunning ?? 'Running…',
      done: wrap.dataset.pyDone ?? 'Done in {s}s',
      stopped: wrap.dataset.pyStopped ?? 'Stopped.',
      empty: wrap.dataset.pyEmpty ?? 'Finished with no printed output.',
      hint: wrap.dataset.pyHint ?? '',
    };

    const setBusy = (busy: boolean) => {
      if (runBtn) runBtn.disabled = busy;
      if (stopBtn) stopBtn.hidden = !busy;
    };

    const setStatus = (text: string) => {
      if (statusEl) statusEl.textContent = text;
    };

    clearBtn?.addEventListener('click', () => {
      if (outBox) outBox.hidden = true;
      if (stdoutEl) { stdoutEl.textContent = ''; stdoutEl.hidden = true; }
      if (stderrEl) { stderrEl.textContent = ''; stderrEl.hidden = true; }
      if (plotsEl) { plotsEl.replaceChildren(); plotsEl.hidden = true; }
      if (outTime) outTime.textContent = '';
      setStatus(labels.hint);
    });

    stopBtn?.addEventListener('click', () => {
      stopPython();
      setBusy(false);
      setStatus(labels.stopped);
    });

    runBtn?.addEventListener('click', async () => {
      const preset = getPyPreset(lessonKey);
      if (preset.unsupported) return;
      setBusy(true);
      setStatus(labels.boot);
      if (outBox) outBox.hidden = false;
      if (stdoutEl) { stdoutEl.textContent = ''; stdoutEl.hidden = true; }
      if (stderrEl) { stderrEl.textContent = ''; stderrEl.hidden = true; }
      if (plotsEl) { plotsEl.replaceChildren(); plotsEl.hidden = true; }
      if (outTime) outTime.textContent = '';

      const onStatus = (phase: StatusPhase, detail?: string) => {
        if (phase === 'boot') setStatus(labels.boot);
        else if (phase === 'packages') setStatus(labels.pkgs.replace('{p}', detail ?? ''));
        else setStatus(labels.running);
      };

      const theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
      try {
        const res = await runPython({
          code: curCode,
          prelude: preset.prelude,
          epilogue: preset.epilogue,
          packages: preset.packages,
          datasets: preset.datasets,
          baseUrl,
          theme,
        }, onStatus);

        const secs = (res.durationMs / 1000).toFixed(res.durationMs < 10000 ? 2 : 1);
        const doneMsg = labels.done.replace('{s}', secs);
        setStatus(doneMsg);
        if (outTime) outTime.textContent = doneMsg;

        const hasOut = Boolean(res.stdout.trim());
        const hasPlots = res.plots.length > 0;
        const errText = [res.stderr.trim(), res.error?.trim()].filter(Boolean).join('\n');

        if (stdoutEl) {
          stdoutEl.textContent = hasOut ? res.stdout : (!hasPlots && !errText ? labels.empty : '');
          stdoutEl.hidden = !stdoutEl.textContent;
        }
        if (plotsEl) {
          plotsEl.replaceChildren(...res.plots.map((b64, i) => {
            const img = document.createElement('img');
            img.src = `data:image/png;base64,${b64}`;
            img.alt = `Output plot ${i + 1}`;
            return img;
          }));
          plotsEl.hidden = !hasPlots;
        }
        if (stderrEl) {
          stderrEl.textContent = errText;
          stderrEl.hidden = !errText;
        }
      } catch (err) {
        if ((err as { name?: string })?.name === 'AbortError') {
          setStatus(labels.stopped);
        } else {
          setStatus('');
          if (stderrEl) {
            stderrEl.textContent = err instanceof Error ? err.message : String(err);
            stderrEl.hidden = false;
          }
        }
      } finally {
        setBusy(false);
      }
    });
  });
}
