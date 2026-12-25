// Toggle controller for the compact top-right "How to use" button in PlayIntro.
export function initPlayHelp(): void {
  document.querySelectorAll<HTMLElement>('[data-play-intro]').forEach(intro => {
    if (intro.dataset.phInit === '1') return;
    intro.dataset.phInit = '1';
    const btn = intro.querySelector<HTMLButtonElement>('[data-play-help-btn]');
    const box = intro.querySelector<HTMLElement>('[data-play-help-box]');
    if (!btn || !box) return;
    btn.addEventListener('click', () => {
      const open = box.hidden;
      box.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
      btn.classList.toggle('on', open);
    });
  });
}
