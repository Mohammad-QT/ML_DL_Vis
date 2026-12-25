// Single-item Check tab stepper with progress bar, clickable step dots, shuffled quiz options,
// canvas resize refresh for Predict/Beat slides, and automatic completion indicators.

function shuffleButtons(qz: HTMLElement): void {
  const btns = [...qz.querySelectorAll<HTMLButtonElement>(':scope > .ans')];
  if (btns.length < 2) return;
  const anchor = qz.querySelector(':scope > .fb');
  for (let i = btns.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [btns[i], btns[j]] = [btns[j], btns[i]];
  }
  for (const b of btns) {
    if (anchor) qz.insertBefore(b, anchor);
    else qz.appendChild(b);
  }
}

export function initCheckSteppers(): void {
  document.querySelectorAll<HTMLElement>('[data-check-stepper]').forEach(stepper => {
    if (stepper.dataset.chkInit === '1') return;
    stepper.dataset.chkInit = '1';

    const slides = [...stepper.querySelectorAll<HTMLElement>('[data-chk-slide]')];
    if (!slides.length) return;

    const dotsHost = stepper.querySelector<HTMLElement>('[data-chk-dots]');
    const fillEl = stepper.querySelector<HTMLElement>('[data-chk-fill]');
    const countEl = stepper.querySelector<HTMLElement>('[data-chk-count]');
    const prevBtn = stepper.querySelector<HTMLButtonElement>('[data-chk-prev]');
    const nextBtn = stepper.querySelector<HTMLButtonElement>('[data-chk-next]');
    const goTemplate = stepper.dataset.goLabel ?? 'Go to {n}';

    // Randomize answer order inside every quiz block (data-ans keeps the original index).
    stepper.querySelectorAll<HTMLElement>('.qz').forEach(shuffleButtons);

    const dots: HTMLButtonElement[] = slides.map((_, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chk-dot';
      btn.dataset.chkDot = String(idx);
      btn.setAttribute('aria-label', goTemplate.replace('{n}', String(idx + 1)));
      btn.textContent = String(idx + 1);
      dotsHost?.appendChild(btn);
      return btn;
    });

    let cur = 0;

    const show = (index: number) => {
      cur = Math.max(0, Math.min(slides.length - 1, index));
      slides.forEach((s, i) => { s.hidden = i !== cur; });
      dots.forEach((d, i) => {
        d.classList.toggle('on', i === cur);
        if (i === cur) d.setAttribute('aria-current', 'step');
        else d.removeAttribute('aria-current');
      });
      if (countEl) countEl.textContent = `${cur + 1} / ${slides.length}`;
      if (fillEl) fillEl.style.width = `${Math.round(((cur + 1) / slides.length) * 100)}%`;
      if (prevBtn) prevBtn.disabled = cur === 0;
      if (nextBtn) nextBtn.disabled = cur === slides.length - 1;

      if (slides[cur].querySelector('canvas')) {
        requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
      }
    };

    const markDone = (idx: number, ok: boolean) => {
      const d = dots[idx];
      if (!d) return;
      d.classList.add('done');
      if (ok) d.classList.add('ok');
      else d.classList.remove('ok');
    };

    dots.forEach((d, i) => d.addEventListener('click', () => show(i)));
    prevBtn?.addEventListener('click', () => show(cur - 1));
    nextBtn?.addEventListener('click', () => show(cur + 1));

    // Track completion per slide
    slides.forEach((slide, idx) => {
      const qz = slide.querySelector<HTMLElement>('.qz');
      if (qz) {
        qz.querySelectorAll<HTMLElement>('.ans').forEach(btn => {
          btn.addEventListener('click', () => {
            markDone(idx, Number(btn.dataset.ans) === Number(qz.dataset.correct));
          });
        });
      }

      const pred = slide.querySelector<HTMLElement>('.predict');
      if (pred) {
        pred.querySelectorAll<HTMLElement>('.opt').forEach(btn => {
          btn.addEventListener('click', () => {
            markDone(idx, Number(btn.dataset.opt) === Number(pred.dataset.correct));
          });
        });
      }

      const winEl = slide.querySelector<HTMLElement>('[data-role="win"]');
      if (winEl && typeof MutationObserver !== 'undefined') {
        const obs = new MutationObserver(() => {
          if (!winEl.hidden) markDone(idx, true);
        });
        obs.observe(winEl, { attributes: true, attributeFilter: ['hidden'] });
      }
    });

    show(0);
  });
}
