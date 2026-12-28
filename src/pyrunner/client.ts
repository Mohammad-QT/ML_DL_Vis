// Main-thread client for the persistent multi-cell Pyodide Web Worker (`public/pyodide-worker.js`).

export type StatusPhase = 'boot' | 'packages' | 'running';

export interface RunRequest {
  code: string;
  prelude?: string;
  epilogue?: string;
  packages: string[];
  datasets: string[];
  baseUrl: string;
  theme: 'light' | 'dark';
  resetSession?: boolean;
}

export interface RunResult {
  stdout: string;
  html: string;
  stderr: string;
  plots: string[];
  error: string | null;
  durationMs: number;
}

interface Pending {
  resolve: (res: RunResult) => void;
  reject: (err: unknown) => void;
  onStatus?: (phase: StatusPhase, detail?: string) => void;
}

let worker: Worker | null = null;
let workerBase = '';
let nextId = 1;
let pending: { id: number; p: Pending } | null = null;
let warmedKey = '';
let warmCallbacks: Array<(state: 'warming' | 'ready') => void> = [];

function ensureWorker(baseUrl: string): Worker {
  if (worker && workerBase === baseUrl) return worker;
  if (worker) worker.terminate();
  workerBase = baseUrl;
  warmedKey = '';
  worker = new Worker(`${baseUrl}pyodide-worker.js`);
  worker.onmessage = ev => {
    const msg = ev.data;
    if (!msg) return;
    if (msg.type === 'warmed') {
      const cbs = warmCallbacks;
      warmCallbacks = [];
      for (const cb of cbs) cb('ready');
      return;
    }
    if (!pending) return;
    if (msg.type === 'status') {
      pending.p.onStatus?.(msg.phase, msg.detail);
    } else if (msg.type === 'result' && msg.id === pending.id) {
      const done = pending.p;
      pending = null;
      done.resolve({
        stdout: msg.stdout ?? '',
        html: msg.html ?? '',
        stderr: msg.stderr ?? '',
        plots: msg.plots ?? [],
        error: msg.error ?? null,
        durationMs: msg.durationMs ?? 0,
      });
    }
  };
  worker.onerror = ev => {
    if (!pending) return;
    const done = pending.p;
    pending = null;
    done.reject(new Error(ev.message || 'Python worker crashed'));
  };
  return worker;
}

export function warmPython(
  req: { packages: string[]; datasets: string[]; baseUrl: string },
  onState?: (state: 'warming' | 'ready') => void,
): void {
  if (typeof Worker === 'undefined') return;
  const key = `${req.baseUrl}|${[...req.packages].sort().join(',')}|${[...req.datasets].sort().join(',')}`;
  if (warmedKey === key && worker && workerBase === req.baseUrl) {
    onState?.('ready');
    return;
  }
  const w = ensureWorker(req.baseUrl);
  warmedKey = key;
  if (onState) {
    onState('warming');
    warmCallbacks.push(onState);
  }
  w.postMessage({ type: 'warmup', packages: req.packages, datasets: req.datasets, baseUrl: req.baseUrl });
}

export function runPython(req: RunRequest, onStatus?: (phase: StatusPhase, detail?: string) => void): Promise<RunResult> {
  if (pending) stopPython();
  const id = nextId++;
  const w = ensureWorker(req.baseUrl);
  return new Promise<RunResult>((resolve, reject) => {
    pending = { id, p: { resolve, reject, onStatus } };
    w.postMessage({ type: 'run', id, ...req });
  });
}

export function resetPythonSession(): void {
  if (worker) worker.postMessage({ type: 'reset' });
}

export function stopPython(): void {
  if (worker) {
    worker.terminate();
    worker = null;
    workerBase = '';
    warmedKey = '';
    warmCallbacks = [];
  }
  if (pending) {
    const done = pending.p;
    pending = null;
    done.reject(new DOMException('Stopped', 'AbortError'));
  }
}
