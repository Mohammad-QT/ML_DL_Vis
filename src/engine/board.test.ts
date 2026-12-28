// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { Board } from './board';
import type { Point } from './types';

afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

/** A 2-D context stand-in: remembers assigned properties and answers every method call. */
const mockContext = () => new Proxy({} as Record<string | symbol, unknown>, {
  get: (t, key) => (key in t ? t[key] : (t[key] = vi.fn())),
  set: (t, key, value) => { t[key] = value; return true; },
});

it('fades to a new model after a resize, on and off screen, without losing its colours', () => {
  const resize: Array<() => void> = [];
  const seen: Array<(entries: Array<{ isIntersecting: boolean }>) => void> = [];
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => mockContext() as unknown as CanvasRenderingContext2D);
  vi.spyOn(HTMLCanvasElement.prototype, 'clientWidth', 'get').mockReturnValue(200);
  vi.spyOn(HTMLCanvasElement.prototype, 'clientHeight', 'get').mockReturnValue(200);
  vi.stubGlobal('ResizeObserver', class { constructor(cb: () => void) { resize.push(cb); } observe() {} });
  vi.stubGlobal('IntersectionObserver', class { constructor(cb: (e: Array<{ isIntersecting: boolean }>) => void) { seen.push(cb); } observe() {} });
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
  vi.stubGlobal('requestAnimationFrame', () => 0);

  const points: Point[] = [{ x: 0.3, y: 0.3, c: 0, test: false }, { x: 0.7, y: 0.7, c: 1, test: false }];
  const board = new Board(document.createElement('canvas'), { points }, { static: true });
  const model = { predict: (x: number) => x };
  resize.forEach(cb => cb());
  board.setModel(model);

  // The home page's hero: scrolled away, the window resizes, then the slideshow fades to the next model.
  seen.forEach(cb => cb([{ isIntersecting: false }]));
  resize.forEach(cb => cb());
  expect(() => board.setModel({ predict: (x: number) => 1 - x }, true)).not.toThrow();
  // Back on screen it catches up, and the next fade works too.
  seen.forEach(cb => cb([{ isIntersecting: true }]));
  resize.forEach(cb => cb());
  expect(() => board.setModel(model, true)).not.toThrow();
});

it('draws high-contrast mistake marks for both test and training mistakes across both classes', () => {
  const ctx = mockContext();
  const resize: Array<() => void> = [];
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => ctx as unknown as CanvasRenderingContext2D);
  vi.spyOn(HTMLCanvasElement.prototype, 'clientWidth', 'get').mockReturnValue(200);
  vi.spyOn(HTMLCanvasElement.prototype, 'clientHeight', 'get').mockReturnValue(200);
  vi.stubGlobal('ResizeObserver', class { constructor(cb: () => void) { resize.push(cb); } observe() {} });
  vi.stubGlobal('matchMedia', () => ({ matches: false }));

  // Two misclassified points: one blue training point, one red test point.
  const points: Point[] = [
    { x: 0.8, y: 0.5, c: 0, test: false },
    { x: 0.2, y: 0.5, c: 1, test: true },
  ];
  const board = new Board(document.createElement('canvas'), { points }, { static: true });
  resize.forEach(cb => cb());
  board.setModel({ predict: (x: number) => x });

  const strokeMock = ctx.stroke as ReturnType<typeof vi.fn>;
  strokeMock.mockClear();
  board.setShowMistakes(false);
  const baseStrokes = strokeMock.mock.calls.length;

  strokeMock.mockClear();
  board.setShowMistakes(true);
  // Each misclassified point draws a halo stroke + an ink stroke (2 points * 2 = 4 extra strokes).
  expect(strokeMock.mock.calls.length - baseStrokes).toBe(4);
});

it('left-click always adds (even on top of existing points), right-drag moves without context menu, and Alt-click removes', () => {
  const ctx = mockContext();
  const resize: Array<() => void> = [];
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => ctx as unknown as CanvasRenderingContext2D);
  vi.spyOn(HTMLCanvasElement.prototype, 'clientWidth', 'get').mockReturnValue(200);
  vi.spyOn(HTMLCanvasElement.prototype, 'clientHeight', 'get').mockReturnValue(200);
  vi.spyOn(HTMLCanvasElement.prototype, 'getBoundingClientRect').mockReturnValue({
    left: 0, top: 0, width: 200, height: 200, right: 200, bottom: 200, x: 0, y: 0, toJSON: () => ({}),
  } as DOMRect);
  vi.stubGlobal('ResizeObserver', class { constructor(cb: () => void) { resize.push(cb); } observe() {} });
  vi.stubGlobal('matchMedia', () => ({ matches: false }));

  const points: Point[] = [{ x: 0.5, y: 0.5, c: 0, test: false }];
  const onAdd = vi.fn();
  const onMove = vi.fn();
  const onRemove = vi.fn();
  const onDragStart = vi.fn();
  const canvas = document.createElement('canvas');
  const board = new Board(canvas, { points }, { onAdd, onMove, onRemove, onDragStart });
  resize.forEach(cb => cb());
  board.setModel({ predict: (x: number) => x });

  const makeEvt = (type: string, init: Record<string, unknown>) => {
    const ev = new MouseEvent(type, { bubbles: true, cancelable: true, ...init });
    Object.defineProperty(ev, 'pointerType', { value: 'mouse' });
    Object.defineProperty(ev, 'pointerId', { value: 1 });
    return ev;
  };

  // Left-click directly on top of the existing point -> calls onAdd, NOT onMove
  canvas.dispatchEvent(makeEvt('pointerdown', { button: 0, clientX: 100, clientY: 100 }));
  canvas.dispatchEvent(makeEvt('pointerup', { button: 0, clientX: 100, clientY: 100 }));
  expect(onAdd).toHaveBeenCalledTimes(1);
  expect(onMove).not.toHaveBeenCalled();

  // Right-drag on top of the existing point -> calls onDragStart + onMove, suppresses contextmenu, does NOT remove
  canvas.dispatchEvent(makeEvt('pointerdown', { button: 2, clientX: 100, clientY: 100 }));
  canvas.dispatchEvent(makeEvt('pointermove', { button: 2, clientX: 120, clientY: 110 }));
  canvas.dispatchEvent(makeEvt('pointerup', { button: 2, clientX: 120, clientY: 110 }));
  const ctxEv = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 120, clientY: 110 });
  canvas.dispatchEvent(ctxEv);
  expect(onDragStart).toHaveBeenCalledTimes(1);
  expect(onMove).toHaveBeenCalledTimes(1);
  expect(ctxEv.defaultPrevented).toBe(true);
  expect(onRemove).not.toHaveBeenCalled();

  // Alt+left-click on top of the existing point -> calls onRemove
  canvas.dispatchEvent(makeEvt('pointerdown', { button: 0, altKey: true, clientX: 100, clientY: 100 }));
  expect(onRemove).toHaveBeenCalledWith(0);
});
