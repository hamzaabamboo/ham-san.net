import { useCallback, useEffect, useRef, type RefObject } from 'react';
import { ownSwipes } from '~/utils/own-swipes';

export type View = { x: number; y: number; k: number };
type Options = {
  width: number;
  height: number;
  /** Columns snap to this grid close up. */
  column: number;
  /** Room kept free below, as a share of the frame. */
  below: number;
  /** Pixels of the frame covered on the right. */
  beside: number;
  /** The whole view has real pixel sizes: it only scrolls. */
  whole: boolean;
  /** A pinch or a zoom past the end changes the view. `at` is the point of the map under the fingers. */
  onChange: (whole: boolean, at: { x: number; y: number }) => void;
};

const DRAG = 7;
const clamp = (value: number, low: number, high: number) =>
  Math.min(Math.max(low, high), Math.max(Math.min(low, high), value));
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Drag, pinch, wheel and inertia for the map. Writes --x, --y and --k, so the pinned names can follow. */
export const usePanZoom = (
  frame: RefObject<HTMLElement | null>,
  root: RefObject<HTMLElement | null>,
  options: Options
) => {
  const view = useRef<View>({ x: 0, y: 0, k: 0 });
  const motion = useRef(0);
  const settings = useRef(options);
  settings.current = options;

  /** Whole columns side by side, at least two. */
  const closeUp = useCallback(() => {
    const { width, column } = settings.current;
    const room = frame.current!.clientWidth;
    const count = Math.min(width / column, Math.max(2, Math.floor(room / (column * 0.8))));
    return Math.min(1.05, room / (count * column));
  }, [frame]);

  const lowest = useCallback(() => (settings.current.whole ? 1 : closeUp() * 0.8), [closeUp]);

  const fit = useCallback(
    (next: View): View => {
      const { width, height, below, beside } = settings.current;
      const { clientHeight } = frame.current!;
      const k = settings.current.whole ? 1 : clamp(next.k, lowest(), 1.7);
      const slackX = frame.current!.clientWidth - beside - width * k;
      return {
        k,
        x: slackX > 0 ? slackX / 2 : clamp(next.x, slackX, 0),
        y: clamp(next.y, Math.min(0, clientHeight * (1 - below) - height * k), 0)
      };
    },
    [frame, lowest]
  );

  const apply = useCallback(
    (next: View) => {
      view.current = fit(next);
      const { x, y, k } = view.current;
      const style = root.current!.style;
      style.setProperty('--x', `${x}px`);
      style.setProperty('--y', `${y}px`);
      style.setProperty('--k', String(k));
    },
    [fit, root]
  );

  const stop = () => cancelAnimationFrame(motion.current);

  const flyTo = useCallback(
    (target: View, instant = false) => {
      stop();
      if (instant || still()) return apply(target);
      const from = { ...view.current };
      const to = fit(target);
      const start = performance.now();
      const step = (now: number) => {
        const t = clamp((now - start) / 380, 0, 1);
        const ease = 1 - (1 - t) ** 4;
        const mix = (a: number, b: number) => a + (b - a) * ease;
        apply({ x: mix(from.x, to.x), y: mix(from.y, to.y), k: mix(from.k, to.k) });
        if (t < 1) motion.current = requestAnimationFrame(step);
      };
      motion.current = requestAnimationFrame(step);
    },
    [apply, fit]
  );

  const snap = useCallback(
    (x: number, k: number) => {
      const step = settings.current.column * k;
      return !settings.current.whole && Math.abs(k - closeUp()) < 0.02
        ? Math.round(x / step) * step
        : x;
    },
    [closeUp]
  );

  /** Bring a point of the map to a height in the frame, given as a share of what stays free. */
  const focus = useCallback(
    (x: number, y: number, at = 0.4, instant = false) => {
      const { clientWidth, clientHeight } = frame.current!;
      const k = Math.max(view.current.k, closeUp());
      flyTo(
        {
          k,
          x: snap((clientWidth - settings.current.beside) / 2 - x * k, k),
          y: clientHeight * at - y * k
        },
        instant
      );
    },
    [closeUp, flyTo, frame, snap]
  );

  /** Open close up, with the level at the top edge and this column in view. */
  const start = useCallback(
    (x: number, top: number) => {
      const k = settings.current.whole ? 1 : closeUp();
      flyTo({ k, x: snap(frame.current!.clientWidth / 2 - x * k, k), y: -top * k }, true);
    },
    [closeUp, flyTo, frame, snap]
  );

  const { beside } = options;
  useEffect(() => {
    if (!beside && view.current.k) flyTo(view.current);
  }, [beside, flyTo]);

  useEffect(() => {
    const element = frame.current!;
    const pointers = new Map<number, { x: number; y: number }>();
    let moved = 0;
    let dragging = false;
    let pinched = false;
    let speed = { x: 0, y: 0 };
    let last = 0;
    let pull = 1;

    const local = (event: { clientX: number; clientY: number }) => {
      const box = element.getBoundingClientRect();
      return { x: event.clientX - box.left, y: event.clientY - box.top };
    };
    const zoomAt = (point: { x: number; y: number }, factor: number, shift = { x: 0, y: 0 }) => {
      const { x, y, k } = view.current;
      const { whole, onChange } = settings.current;
      const at = { x: (point.x - x) / k, y: (point.y - y) / k };
      pull *= factor;
      if (whole) {
        if (pull > 1.25) {
          pull = 1;
          onChange(false, at);
        }
        return;
      }
      if (k <= lowest() * 1.01 && pull < 0.6) {
        pull = 1;
        return onChange(true, at);
      }
      const next = clamp(k * factor, lowest(), 1.7);
      apply({
        k: next,
        x: point.x + shift.x - ((point.x - x) / k) * next,
        y: point.y + shift.y - ((point.y - y) / k) * next
      });
    };
    const settle = () => {
      const { x, y, k } = view.current;
      const to = snap(x, k);
      if (Math.abs(to - x) > 1) flyTo({ x: to, y, k });
    };

    const down = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && event.button) return;
      stop();
      if (!pointers.size) {
        moved = 0;
        dragging = false;
        pinched = false;
        pull = 1;
      }
      pointers.set(event.pointerId, local(event));
      speed = { x: 0, y: 0 };
      last = event.timeStamp;
    };
    const move = (event: PointerEvent) => {
      const before = pointers.get(event.pointerId);
      if (!before) return;
      const now = local(event);
      const dx = now.x - before.x;
      const dy = now.y - before.y;
      if (pointers.size === 1) {
        moved += Math.hypot(dx, dy);
        if (!dragging && moved > DRAG) {
          dragging = true;
          element.setPointerCapture(event.pointerId);
        }
        if (dragging) apply({ ...view.current, x: view.current.x + dx, y: view.current.y + dy });
        const gap = Math.max(event.timeStamp - last, 1);
        speed = { x: speed.x * 0.6 + (dx / gap) * 0.4, y: speed.y * 0.6 + (dy / gap) * 0.4 };
        last = event.timeStamp;
      } else {
        dragging = true;
        pinched = true;
        const other = [...pointers].find(([id]) => id !== event.pointerId)![1];
        const was = Math.hypot(before.x - other.x, before.y - other.y);
        const is = Math.hypot(now.x - other.x, now.y - other.y);
        zoomAt(
          { x: (before.x + other.x) / 2, y: (before.y + other.y) / 2 },
          is / Math.max(was, 1),
          { x: dx / 2, y: dy / 2 }
        );
      }
      pointers.set(event.pointerId, now);
    };
    const up = (event: PointerEvent) => {
      if (!pointers.delete(event.pointerId) || pointers.size || !dragging) return;
      if (pinched || event.timeStamp - last > 60 || still()) return settle();
      let before = performance.now();
      const glide = (now: number) => {
        const gap = now - before;
        before = now;
        apply({
          ...view.current,
          x: view.current.x + speed.x * gap,
          y: view.current.y + speed.y * gap
        });
        const fade = 0.994 ** gap;
        speed = { x: speed.x * fade, y: speed.y * fade };
        if (Math.hypot(speed.x, speed.y) > 0.06) motion.current = requestAnimationFrame(glide);
        else settle();
      };
      motion.current = requestAnimationFrame(glide);
    };
    const click = (event: MouseEvent) => {
      if (!dragging) return;
      event.preventDefault();
      event.stopPropagation();
      dragging = false;
    };
    const wheel = (event: WheelEvent) => {
      event.preventDefault();
      stop();
      if (event.ctrlKey || event.metaKey) zoomAt(local(event), Math.exp(-event.deltaY * 0.01));
      else
        apply({
          ...view.current,
          x: view.current.x - event.deltaX,
          y: view.current.y - event.deltaY
        });
    };
    const drag = (event: Event) => event.preventDefault();
    let known = element.clientWidth;
    const resize = new ResizeObserver(() => {
      if (known !== element.clientWidth && !settings.current.whole) view.current.k = closeUp();
      known = element.clientWidth;
      apply(view.current);
    });

    const life = new AbortController();
    ownSwipes(element, life.signal);
    element.addEventListener('pointerdown', down);
    element.addEventListener('pointermove', move);
    element.addEventListener('pointerup', up);
    element.addEventListener('pointercancel', up);
    element.addEventListener('click', click, true);
    element.addEventListener('wheel', wheel, { passive: false });
    element.addEventListener('dragstart', drag);
    resize.observe(element);
    return () => {
      stop();
      life.abort();
      resize.disconnect();
      element.removeEventListener('pointerdown', down);
      element.removeEventListener('pointermove', move);
      element.removeEventListener('pointerup', up);
      element.removeEventListener('pointercancel', up);
      element.removeEventListener('click', click, true);
      element.removeEventListener('wheel', wheel);
      element.removeEventListener('dragstart', drag);
    };
  }, [apply, closeUp, flyTo, frame, lowest, snap]);

  return { focus, start };
};
