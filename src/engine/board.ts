import type { Model, Point } from './types';
import { contour, sampleGrid } from './contour';

export type RGB = [number, number, number];

export interface ReadoutInfo {
  x: number;
  y: number;
  prob: number;
  votes?: { a: number; b: number };
}

export interface BoardOptions {
  /** Draw only: no hover, no clicks. */
  static?: boolean;
  /** Pixel size of a sampling cell. Smaller is smoother and slower. */
  cell?: number;
  dot?: number;
  tint?: number;
  line?: number;
  /** Show model internals (SVM margin & support vectors, K-SVM bump radius). Defaults to `!static`. */
  showInternals?: boolean;
  /** Mark misclassified test points with an ×. */
  showMistakes?: boolean;
  /** Mark misclassified training points with an × (useful for boosting). */
  showTrainMistakes?: boolean;
  /** Draw Naive Bayes Gaussian 1σ / 2σ ellipses. */
  showOvals?: boolean;
  onAdd?(p: { x: number; y: number }, e: MouseEvent): void;
  onMove?(index: number, p: { x: number; y: number }): void;
  onDragStart?(): void;
  onRemove?(index: number): void;
  onHover?(p: { x: number; y: number } | null): void;
  onReadout?(info: ReadoutInfo | null): void;
  onQueryChange?(p: { x: number; y: number } | null): void;
}

/** Read a CSS custom property from :root as an RGB triple (handles hex and rgba()). */
export function cssColor(name: string): RGB {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const c = document.createElement('canvas').getContext('2d')!;
  c.fillStyle = v;
  const h = String(c.fillStyle);
  if (h[0] === '#') return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const m = h.match(/[\d.]+/g);
  return m ? [Number(m[0]), Number(m[1]), Number(m[2])] : [0, 0, 0];
}
export const rgb = (c: RGB, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

/**
 * Draws a fitted model over the store's points: a tinted probability field, the 0.5 decision line
 * (marching squares with linear interpolation), training dots and ringed test dots.
 * Redraws on resize and on the window `themechange` event.
 */
export class Board {
  protected ctx: CanvasRenderingContext2D;
  protected field = document.createElement('canvas');
  private prev = document.createElement('canvas');
  protected W = 0;
  protected H = 0;
  protected dpr = 1;
  private fade = 1;
  private visible = true;
  private dirty = false;
  protected ghost: { x: number; y: number } | null = null;
  protected query: { x: number; y: number } | null = null;
  /** True while the cursor is driven by the keyboard (arrow keys), so subclasses can draw a visible marker. */
  protected kbActive = false;
  protected showInternals: boolean;
  protected showMistakes: boolean;
  protected showTrainMistakes: boolean;
  protected showOvals: boolean;
  protected colors!: { a: RGB; b: RGB; sheet: RGB; ink: RGB; grid: RGB; ok: RGB; hl: RGB; bad: RGB };
  model: Model | null = null;

  constructor(private canvas: HTMLCanvasElement, protected store: { points: Point[] }, protected opts: BoardOptions = {}) {
    this.ctx = canvas.getContext('2d')!;
    this.showInternals = opts.showInternals ?? !opts.static;
    this.showMistakes = !!opts.showMistakes;
    this.showTrainMistakes = !!opts.showTrainMistakes;
    this.showOvals = !!opts.showOvals;
    if (!opts.static) this.bindPointer();
    new ResizeObserver(() => this.resize()).observe(canvas);
    // Boards scrolled out of view skip rendering and catch up when they appear.
    if (typeof IntersectionObserver !== 'undefined') {
      new IntersectionObserver(es => {
        this.visible = es[es.length - 1].isIntersecting;
        if (this.visible && this.dirty) this.refresh();
      }, { rootMargin: '200px' }).observe(canvas);
    }
    addEventListener('themechange', () => { if (this.W) { this.colors = undefined as never; this.refresh(); } });
  }

  setShowInternals(on: boolean): void { this.showInternals = on; this.refresh(); }
  setShowMistakes(on: boolean): void { this.showMistakes = on; this.draw(); }
  setShowTrainMistakes(on: boolean): void { this.showTrainMistakes = on; this.draw(); }
  setShowOvals(on: boolean): void { this.showOvals = on; this.draw(); }

  setModel(m: Model | null, animate = false): void {
    // Only fade a board that is on screen. Off screen, `refresh` defers the work until it scrolls back into view.
    if (animate && m && this.W && this.visible && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // A resize or theme change clears the colours; read them again before drawing.
      if (!this.colors) this.readColors();
      this.prev.width = this.field.width;
      this.prev.height = this.field.height;
      this.prev.getContext('2d')!.drawImage(this.field, 0, 0);
      this.model = m;
      this.renderField();
      this.fade = 0;
      const t0 = performance.now();
      const step = (t: number) => { this.fade = Math.min(1, (t - t0) / 650); this.draw(); if (this.fade < 1) requestAnimationFrame(step); };
      step(t0);
    } else {
      this.model = m;
      this.refresh();
    }
  }

  /** Re-render the field and redraw, or remember to do so when the board next comes into view. */
  protected refresh(): void {
    if (!this.W) return;
    if (!this.visible) { this.dirty = true; return; }
    this.dirty = false;
    if (!this.colors) this.readColors();
    this.renderField();
    this.draw();
    if (!this.ghost && this.query) this.notifyReadout(this.query);
  }

  setGhost(g: { x: number; y: number } | null): void { this.ghost = g; this.draw(); }

  setQuery(q: { x: number; y: number } | null): void {
    this.query = q;
    this.draw();
    this.notifyReadout(this.ghost ?? this.query);
    this.opts.onQueryChange?.(q);
  }

  getQuery(): { x: number; y: number } | null { return this.query; }

  protected notifyReadout(g: { x: number; y: number } | null): void {
    if (!this.opts.onReadout) return;
    if (!g || !this.model) { this.opts.onReadout(null); return; }
    const prob = this.model.predict(g.x, g.y);
    let votes: { a: number; b: number } | undefined;
    if (this.model.neighbours) {
      const nb = this.model.neighbours(g.x, g.y);
      const b = nb.reduce((s, p) => s + p.c, 0);
      votes = { a: nb.length - b, b };
    }
    this.opts.onReadout({ x: g.x, y: g.y, prob, votes });
  }

  private hover(g: { x: number; y: number } | null, kb = false) {
    this.kbActive = kb && !!g;
    this.ghost = g;
    this.draw();
    this.opts.onHover?.(g);
    this.notifyReadout(g ?? this.query);
  }

  private hitQuery(p: { x: number; y: number }): boolean {
    return Boolean(this.query && this.W && this.H && Math.hypot((this.query.x - p.x) * this.W, (this.query.y - p.y) * this.H) <= 13);
  }

  private hitPoint(p: { x: number; y: number }): number {
    if (!this.W || !this.H) return -1;
    let best = -1, bestD = 11;
    for (let i = 0; i < this.store.points.length; i++) {
      const q = this.store.points[i];
      const d = Math.hypot((q.x - p.x) * this.W, (q.y - p.y) * this.H);
      if (d <= bestD) { bestD = d; best = i; }
    }
    return best;
  }

  /**
   * Mouse: hover shows the ghost, left-click always adds a point (even on top of existing dots),
   * right-drag moves a point (or the K-NN query point), Alt+left-click removes it.
   * Touch/pen: a tap adds a point; touch-and-hold shows the ghost until the finger lifts.
   * The canvas sets `touch-action: pinch-zoom` so taps and drags don't scroll the page.
   */
  private bindPointer() {
    const c = this.canvas;
    c.style.touchAction = 'pinch-zoom';
    c.style.userSelect = 'none';
    c.style.setProperty('-webkit-touch-callout', 'none');
    const HOLD_MS = 280, SLOP = 10;
    let down: { id: number; x: number; y: number; holding: boolean; timer: number } | null = null;

    let mouseDown = false;
    let suppressCtx = false;
    let dragIdx = -1, dragQuery = false, dragged = false, dragOrigin = { x: 0, y: 0 };
    c.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse') {
        const p = this.pos(e);
        if (e.button === 0) {
          if (e.altKey) {
            if (this.hitQuery(p)) { this.setQuery(null); return; }
            if (this.opts.onRemove) {
              const hit = this.hitPoint(p);
              if (hit >= 0) { this.opts.onRemove(hit); return; }
            }
          }
          mouseDown = true;
          return;
        }
        if (e.button === 2) {
          if (this.hitQuery(p)) {
            suppressCtx = true;
            dragQuery = true; dragged = false; dragOrigin = { x: e.clientX, y: e.clientY };
            c.style.cursor = 'grabbing';
            try { c.setPointerCapture(e.pointerId); } catch { /* ignore */ }
            return;
          }
          const hit = this.opts.onMove ? this.hitPoint(p) : -1;
          if (hit >= 0) {
            suppressCtx = true;
            dragIdx = hit; dragged = false; dragOrigin = { x: e.clientX, y: e.clientY };
            c.style.cursor = 'grabbing';
            try { c.setPointerCapture(e.pointerId); } catch { /* ignore */ }
            return;
          }
        }
        return;
      }
      try { c.setPointerCapture(e.pointerId); } catch { /* pointer already gone: the hold still works without capture */ }
      const id = e.pointerId, p = this.pos(e);
      down = { id, x: e.clientX, y: e.clientY, holding: false, timer: 0 };
      down.timer = window.setTimeout(() => { if (down?.id === id) { down.holding = true; this.hover(p); } }, HOLD_MS);
    });
    c.addEventListener('pointermove', e => {
      if (e.pointerType === 'mouse') {
        const p = this.pos(e);
        if (dragQuery) {
          if (!dragged && Math.hypot(e.clientX - dragOrigin.x, e.clientY - dragOrigin.y) > 2) {
            dragged = true;
            this.opts.onDragStart?.();
          }
          if (dragged) {
            this.query = { x: clamp(p.x), y: clamp(p.y) };
            this.draw();
            this.notifyReadout(this.query);
            this.opts.onQueryChange?.(this.query);
          }
          return;
        }
        if (dragIdx >= 0 && this.opts.onMove) {
          if (!dragged && Math.hypot(e.clientX - dragOrigin.x, e.clientY - dragOrigin.y) > 2) {
            dragged = true;
            this.opts.onDragStart?.();
          }
          if (dragged) this.opts.onMove(dragIdx, p);
          this.hover(p);
          return;
        }
        c.style.cursor = 'crosshair';
        this.hover(p); kb.x = clamp(this.ghost!.x); kb.y = clamp(this.ghost!.y);
        return;
      }
      if (!down || down.id !== e.pointerId) return;
      if (down.holding) this.hover(this.pos(e));
      else if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > SLOP) { down.holding = true; clearTimeout(down.timer); this.hover(this.pos(e)); }
    });
    const end = (e: PointerEvent, add: boolean) => {
      if (!down || down.id !== e.pointerId) return;
      clearTimeout(down.timer);
      const wasHolding = down.holding;
      down = null;
      if (wasHolding) this.hover(null);
      else if (add) this.opts.onAdd?.(this.pos(e), e);
    };
    c.addEventListener('pointerup', e => {
      if (e.pointerType === 'mouse') {
        if (dragQuery) {
          dragQuery = false; dragged = false;
          c.style.cursor = 'crosshair';
          return;
        }
        if (dragIdx >= 0) {
          dragIdx = -1; dragged = false;
          c.style.cursor = 'crosshair';
          return;
        }
        if (mouseDown && e.button === 0) this.opts.onAdd?.(this.pos(e), e);
        mouseDown = false;
        return;
      }
      end(e, true);
    });
    c.addEventListener('pointercancel', e => {
      if (dragQuery) { dragQuery = false; dragged = false; c.style.cursor = 'crosshair'; }
      if (dragIdx >= 0) { dragIdx = -1; dragged = false; c.style.cursor = 'crosshair'; }
      end(e, false);
    });
    c.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && dragIdx < 0 && !dragQuery) this.hover(null); });
    // Keyboard: Tab to the board, arrows move a cursor (Shift = bigger steps), Enter or Space adds a point (Shift = other class).
    c.tabIndex = 0;
    const kb = { x: 0.5, y: 0.5 };
    const clamp = (v: number) => Math.min(0.97, Math.max(0.03, v));
    c.addEventListener('focus', () => { if (c.matches(':focus-visible')) this.hover({ ...kb }, true); });
    c.addEventListener('blur', () => { if (this.kbActive) this.hover(null); });
    c.addEventListener('keydown', e => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (d) {
        e.preventDefault();
        const step = e.shiftKey ? 0.1 : 0.03;
        kb.x = clamp(kb.x + d[0] * step); kb.y = clamp(kb.y + d[1] * step);
        this.hover({ ...kb }, true);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.opts.onAdd?.({ ...kb }, e as unknown as MouseEvent);
      }
    });
    c.addEventListener('contextmenu', e => {
      if (down || dragIdx >= 0 || dragQuery || suppressCtx) {
        e.preventDefault();
        suppressCtx = false;
        return;
      }
      const p = this.pos(e);
      if (this.hitQuery(p) || (this.opts.onMove && this.hitPoint(p) >= 0)) {
        e.preventDefault();
      }
    });
  }

  private pos(e: MouseEvent) {
    const r = this.canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  }

  protected readColors() {
    this.colors = {
      a: cssColor('--a'), b: cssColor('--b'), sheet: cssColor('--sheet'), ink: cssColor('--ink'), grid: cssColor('--muted'),
      ok: cssColor('--ok'), hl: cssColor('--hl'), bad: cssColor('--bad'),
    };
  }

  private resize() {
    this.dpr = window.devicePixelRatio || 1;
    this.W = this.canvas.clientWidth;
    this.H = this.canvas.clientHeight;
    if (!this.W || !this.H) return;
    this.canvas.width = this.W * this.dpr;
    this.canvas.height = this.H * this.dpr;
    this.colors = undefined as never;
    this.refresh();
  }

  protected renderField() {
    const { W, H, dpr, colors, model, opts } = this;
    const cell = opts.cell ?? 5;
    this.field.width = W * dpr;
    this.field.height = H * dpr;
    const f = this.field.getContext('2d')!;
    f.setTransform(dpr, 0, 0, dpr, 0, 0);
    f.fillStyle = rgb(colors.sheet);
    f.fillRect(0, 0, W, H);
    f.strokeStyle = rgb(colors.grid, 0.12);
    f.lineWidth = 1;
    f.beginPath();
    for (let i = 1; i < 10; i++) {
      f.moveTo(i * W / 10 + 0.5, 0); f.lineTo(i * W / 10 + 0.5, H);
      f.moveTo(0, i * H / 10 + 0.5); f.lineTo(W, i * H / 10 + 0.5);
    }
    f.stroke();
    if (!model) return;

    // sample P(class B) on grid corners, shade each cell by the mean, then trace the 0.5 contour
    const g = sampleGrid((x, y) => model.predict(x, y), W, H, cell), { v, cols, rows } = g, C1 = cols + 1;
    const tint = opts.tint ?? 0.2;
    for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
      const p = (v[r * C1 + q] + v[r * C1 + q + 1] + v[(r + 1) * C1 + q] + v[(r + 1) * C1 + q + 1]) / 4;
      f.fillStyle = rgb(p > 0.5 ? colors.b : colors.a, tint * (0.35 + 1.3 * Math.abs(p - 0.5)));
      f.fillRect(q * cell, r * cell, cell, cell);
    }
    if (model.constant) return;

    // Linear SVM margin band (|m| < 1) and dashed ±1 margin edges
    if (this.showInternals && model.margin && !model.gamma) {
      const m = new Float32Array(C1 * (rows + 1));
      for (let r = 0; r <= rows; r++) for (let q = 0; q <= cols; q++) m[r * C1 + q] = model.margin(q * cell / W, r * cell / H);
      f.fillStyle = rgb(colors.ink, 0.06);
      for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
        const mv = (m[r * C1 + q] + m[r * C1 + q + 1] + m[(r + 1) * C1 + q] + m[(r + 1) * C1 + q + 1]) / 4;
        if (Math.abs(mv) < 1) f.fillRect(q * cell, r * cell, cell, cell);
      }
      f.strokeStyle = rgb(colors.ink, 0.52);
      f.lineWidth = 1.3;
      f.setLineDash([5, 4]);
      for (const level of [-1, 1]) {
        f.beginPath();
        const ml = (a: number, b: number) => (level - a) / (b - a);
        for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
          const tl = m[r * C1 + q], tr = m[r * C1 + q + 1], br = m[(r + 1) * C1 + q + 1], bl = m[(r + 1) * C1 + q];
          const x0 = q * cell, y0 = r * cell, pts: Array<[number, number]> = [];
          if ((tl > level) !== (tr > level)) pts.push([x0 + ml(tl, tr) * cell, y0]);
          if ((tr > level) !== (br > level)) pts.push([x0 + cell, y0 + ml(tr, br) * cell]);
          if ((bl > level) !== (br > level)) pts.push([x0 + ml(bl, br) * cell, y0 + cell]);
          if ((tl > level) !== (bl > level)) pts.push([x0, y0 + ml(tl, bl) * cell]);
          for (let i = 0; i + 1 < pts.length; i += 2) { f.moveTo(pts[i][0], pts[i][1]); f.lineTo(pts[i + 1][0], pts[i + 1][1]); }
        }
        f.stroke();
      }
      f.setLineDash([]);
    }

    f.strokeStyle = rgb(colors.ink, 0.78);
    f.lineWidth = opts.line ?? 1.8;
    f.lineCap = 'round';
    f.lineJoin = 'round';
    f.beginPath();
    for (const [x1, y1, x2, y2] of contour(g)) { f.moveTo(x1, y1); f.lineTo(x2, y2); }
    f.stroke();
  }

  protected draw() {
    const { ctx, canvas, W, H, dpr, colors, model, ghost, opts } = this;
    if (!W || !this.colors) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (this.fade < 1 && this.prev.width) { ctx.drawImage(this.prev, 0, 0); ctx.globalAlpha = this.fade; }
    ctx.drawImage(this.field, 0, 0);
    ctx.globalAlpha = 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.drawUnder();
    const R = opts.dot ?? 5;
    const focusPt = ghost ?? this.query;
    if (focusPt && model?.neighbours && !opts.static) {
      ctx.lineWidth = 1.4;
      for (const p of model.neighbours(focusPt.x, focusPt.y)) {
        ctx.strokeStyle = rgb(p.c ? colors.b : colors.a, 0.6);
        ctx.beginPath(); ctx.moveTo(focusPt.x * W, focusPt.y * H); ctx.lineTo(p.x * W, p.y * H); ctx.stroke();
      }
    }
    if (this.showInternals && ghost && model?.gamma && !opts.static) {
      const rad = Math.min(0.35, 0.5 / Math.sqrt(2 * model.gamma)) * Math.min(W, H);
      ctx.beginPath(); ctx.arc(ghost.x * W, ghost.y * H, rad, 0, Math.PI * 2);
      ctx.fillStyle = rgb(colors.ink, 0.05); ctx.fill();
      ctx.setLineDash([4, 4]); ctx.lineWidth = 1.2; ctx.strokeStyle = rgb(colors.ink, 0.45); ctx.stroke(); ctx.setLineDash([]);
    }
    if (this.showInternals && model?.supportVectors) {
      ctx.strokeStyle = rgb(colors.ink, 0.85); ctx.lineWidth = 1.6;
      for (const sv of model.supportVectors()) {
        ctx.beginPath(); ctx.arc(sv.x * W, sv.y * H, R + 3.5, 0, Math.PI * 2); ctx.stroke();
      }
    }
    for (const p of this.store.points) {
      const col = p.c ? colors.b : colors.a;
      ctx.beginPath();
      ctx.arc(p.x * W, p.y * H, p.test ? R - 0.5 : R, 0, 7);
      if (p.test) { ctx.fillStyle = rgb(colors.sheet); ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = rgb(col); ctx.stroke(); }
      else { ctx.fillStyle = rgb(col); ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = rgb(colors.sheet); ctx.stroke(); }
    }
    if (this.query && !opts.static) {
      const qx = this.query.x * W, qy = this.query.y * H;
      const fillCol = model ? rgb(model.predict(this.query.x, this.query.y) > 0.5 ? colors.b : colors.a) : '#94a3b8';
      ctx.beginPath(); ctx.arc(qx, qy, 12, 0, Math.PI * 2);
      ctx.setLineDash([4, 3]); ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(148, 163, 184, 0.95)'; ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(qx, qy, 8.5, 0, Math.PI * 2);
      ctx.fillStyle = fillCol; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = rgb(colors.sheet); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = '700 11px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('?', qx, qy + 0.5);
    }
    if (ghost && model && !opts.static) {
      const c = model.predict(ghost.x, ghost.y) > 0.5;
      ctx.beginPath(); ctx.arc(ghost.x * W, ghost.y * H, 9, 0, 7);
      ctx.setLineDash([3, 3]); ctx.lineWidth = 2; ctx.strokeStyle = rgb(c ? colors.b : colors.a); ctx.stroke(); ctx.setLineDash([]);
    }
    this.drawOver();
  }

  /** Hooks for subclasses: drawn above the field and below the points / above everything. */
  protected drawUnder(): void {
    const { ctx, W, H, colors, model } = this;
    if (this.showOvals && model?.gaussians) {
      for (const g of model.gaussians()) {
        const col = g.c ? colors.b : colors.a;
        const cx = g.mx * W, cy = g.my * H;
        for (const k of [1, 2]) {
          ctx.beginPath();
          ctx.ellipse(cx, cy, Math.max(4, k * g.sx * W), Math.max(4, k * g.sy * H), 0, 0, Math.PI * 2);
          ctx.strokeStyle = rgb(col, k === 1 ? 0.65 : 0.3);
          ctx.lineWidth = k === 1 ? 1.8 : 1.2;
          ctx.setLineDash(k === 1 ? [5, 3] : [3, 4]);
          ctx.stroke();
        }
        ctx.setLineDash([]);
        ctx.strokeStyle = rgb(col, 0.85); ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(cx - 5, cy); ctx.lineTo(cx + 5, cy); ctx.moveTo(cx, cy - 5); ctx.lineTo(cx, cy + 5); ctx.stroke();
      }
    }
  }
  protected drawOver(): void {
    const { ctx, W, H, colors, model } = this;
    if (!model) return;
    if (this.showMistakes || this.showTrainMistakes) {
      ctx.lineCap = 'round';
      for (const p of this.store.points) {
        if (p.test && !this.showMistakes) continue;
        if (!p.test && !this.showMistakes && !this.showTrainMistakes) continue;
        if ((model.predict(p.x, p.y) > 0.5 ? 1 : 0) !== p.c) {
          const x = p.x * W, y = p.y * H;
          const s = p.test ? 6 : 4.2;
          ctx.strokeStyle = rgb(colors.sheet, p.test ? 0.95 : 0.85);
          ctx.lineWidth = p.test ? 4.2 : 3.2;
          ctx.beginPath(); ctx.moveTo(x - s, y - s); ctx.lineTo(x + s, y + s); ctx.moveTo(x + s, y - s); ctx.lineTo(x - s, y + s); ctx.stroke();
          ctx.strokeStyle = rgb(colors.ink, p.test ? 0.95 : 0.65);
          ctx.lineWidth = p.test ? 2.4 : 1.8;
          ctx.beginPath(); ctx.moveTo(x - s, y - s); ctx.lineTo(x + s, y + s); ctx.moveTo(x + s, y - s); ctx.lineTo(x - s, y + s); ctx.stroke();
        }
      }
    }
  }
}
