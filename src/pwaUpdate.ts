// PWA update controller: registers sw.js with `updateViaCache: 'none'`, polls gently while visible,
// shows a green dot on #pwa-check-btn when an update is ready, and lets the user check manually.

export interface PwaUpdateOptions {
  swUrl: string;
  pollMs?: number;
  reload?: () => void;
  immediate?: boolean;
}

function showToast(msg: string) {
  const toast = document.getElementById('toast');
  if (!toast || !msg) return;
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2200);
}

export function initPwaUpdates(opts: PwaUpdateOptions): () => void {
  const btn = document.getElementById('pwa-check-btn') as HTMLButtonElement | null;
  const dot = btn?.querySelector<HTMLElement>('[data-upd-dot]') ?? null;
  const bar = document.getElementById('pwa-update');
  const reloadBtn = document.getElementById('pwa-reload');
  const doReload = opts.reload ?? (() => location.reload());
  const pollMs = opts.pollMs ?? 180_000;

  let updateReady = false;
  let regRef: ServiceWorkerRegistration | null = null;
  let timer: ReturnType<typeof setInterval> | null = null;
  let checking = false;

  const markReady = () => {
    updateReady = true;
    if (dot) dot.hidden = false;
    if (btn) {
      btn.classList.add('has-update');
      const readyTip = btn.dataset.readyTip;
      if (readyTip) {
        btn.title = readyTip;
        btn.setAttribute('aria-label', readyTip);
      }
    }
    if (bar) bar.hidden = false;
  };

  const watchInstalling = (reg: ServiceWorkerRegistration) => {
    const sw = reg.installing;
    if (!sw) return;
    sw.addEventListener('statechange', () => {
      if (sw.state === 'installed' && navigator.serviceWorker?.controller) markReady();
    });
  };

  const onReloadClick = () => doReload();
  reloadBtn?.addEventListener('click', onReloadClick);

  const onCheckClick = async () => {
    if (updateReady) {
      doReload();
      return;
    }
    if (!navigator.onLine) {
      showToast(btn?.dataset.offline ?? 'Offline');
      return;
    }
    if (!regRef || checking) {
      if (!regRef) showToast(btn?.dataset.uptodate ?? 'Up to date');
      return;
    }
    checking = true;
    btn?.classList.add('spinning');
    try {
      await regRef.update();
      await new Promise(r => setTimeout(r, 400));
      if (updateReady || regRef.installing || regRef.waiting) {
        markReady();
      } else {
        showToast(btn?.dataset.uptodate ?? 'Up to date');
      }
    } catch {
      showToast(btn?.dataset.offline ?? 'Offline');
    } finally {
      checking = false;
      btn?.classList.remove('spinning');
    }
  };
  btn?.addEventListener('click', onCheckClick);

  const bgCheck = () => {
    if (document.visibilityState === 'visible' && navigator.onLine && regRef && !updateReady) {
      regRef.update().catch(() => { /* offline: skip */ });
    }
  };

  const onOnline = () => { if (regRef && !updateReady) regRef.update().catch(() => {}); };
  document.addEventListener('visibilitychange', bgCheck);
  window.addEventListener('online', onOnline);

  let cleanupController: (() => void) | null = null;
  if ('serviceWorker' in navigator && navigator.serviceWorker) {
    const swc = navigator.serviceWorker;
    const hadController = !!swc.controller;
    const onControllerChange = () => {
      if (hadController) markReady();
    };
    swc.addEventListener('controllerchange', onControllerChange);
    cleanupController = () => swc.removeEventListener('controllerchange', onControllerChange);

    const register = () => {
      swc.register(opts.swUrl, { updateViaCache: 'none' }).then(reg => {
        regRef = reg;
        if (reg.waiting) markReady();
        reg.addEventListener('updatefound', () => watchInstalling(reg));
        if (pollMs > 0) timer = setInterval(bgCheck, pollMs);
      }).catch(() => { /* offline mode is optional */ });
    };

    if (opts.immediate || document.readyState === 'complete') register();
    else window.addEventListener('load', register, { once: true });
  }

  return () => {
    reloadBtn?.removeEventListener('click', onReloadClick);
    btn?.removeEventListener('click', onCheckClick);
    document.removeEventListener('visibilitychange', bgCheck);
    window.removeEventListener('online', onOnline);
    cleanupController?.();
    if (timer) clearInterval(timer);
  };
}
