// Interactive logic for the bilingual Glossary slide-over drawer.
export function initGlossaryDrawer(): void {
  const bg = document.getElementById('gl-bg');
  const drawer = document.getElementById('gl-drawer');
  const search = document.getElementById('gl-search') as HTMLInputElement | null;
  if (!bg || !drawer || drawer.dataset.glInit === '1') return;
  drawer.dataset.glInit = '1';

  const open = () => {
    bg.hidden = false;
    drawer.hidden = false;
    search?.focus();
  };
  const close = () => {
    bg.hidden = true;
    drawer.hidden = true;
  };

  document.querySelectorAll('[data-open-glossary]').forEach(btn => btn.addEventListener('click', open));
  document.getElementById('gl-close')?.addEventListener('click', close);
  bg.addEventListener('click', close);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !drawer.hidden) close();
  });
  search?.addEventListener('input', () => {
    const q = search.value.trim().toLowerCase();
    drawer.querySelectorAll<HTMLElement>('.gl-item').forEach(item => {
      item.hidden = !!q && !(item.dataset.search ?? '').includes(q);
    });
  });
}
