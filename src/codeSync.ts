// Client logic for CodeTab: copy snippet, toggle line explanations, and live sync Play-tab hyperparameters.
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

function highlightPython(code: string): string {
  return code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/\b(from|import)\b|\b\d+(?:\.\d+)?\b/g, (m, kw) => `<span class="${kw ? 'k' : 'n'}">${m}</span>`);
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
    const pre = wrap.querySelector<HTMLElement>('[data-code-pre]');
    const origCode = pre?.dataset.rawCode ?? '';
    let curCode = origCode;
    const copiedMsg = wrap.dataset.copied ?? 'Copied';
    const syncBadge = wrap.querySelector<HTMLElement>('[data-sync-badge]');
    const syncReset = wrap.querySelector<HTMLElement>('[data-sync-reset]');

    wrap.querySelector('[data-copy-code]')?.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(curCode); } catch { /* ignore */ }
      showToast(copiedMsg);
    });

    const explainBtn = wrap.querySelector<HTMLElement>('[data-explain-code]');
    const explainBox = wrap.querySelector<HTMLElement>('[data-explain-box]');
    explainBtn?.addEventListener('click', () => {
      if (!explainBox) return;
      const open = explainBox.hidden;
      explainBox.hidden = !open;
      explainBtn.textContent = open ? (explainBtn.dataset.hideLabel ?? 'Hide') : (explainBtn.dataset.showLabel ?? 'Explain');
    });

    document.addEventListener('mlv:paramchange', (ev: Event) => {
      if (!pre || !origCode) return;
      const { model, paramName, display } = (ev as CustomEvent<{ model: string; paramName: string; display: string }>).detail;
      const rules = CODE_RULES[model];
      if (!rules) return;
      let updated = curCode;
      for (const [key, re, rep] of rules) {
        if (key === paramName && re.test(updated)) updated = updated.replace(re, rep(display));
      }
      if (updated !== curCode) {
        curCode = updated;
        pre.innerHTML = highlightPython(curCode);
        if (syncBadge) syncBadge.hidden = false;
        if (syncReset) syncReset.hidden = false;
      }
    });

    syncReset?.addEventListener('click', () => {
      if (!pre) return;
      curCode = origCode;
      pre.innerHTML = highlightPython(curCode);
      if (syncBadge) syncBadge.hidden = true;
      syncReset.hidden = true;
    });
  });
}
