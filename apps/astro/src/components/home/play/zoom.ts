type Listen = {
  zoom: (factor: number, clientX: number, clientY: number) => void;
  slide: (x: number, y: number) => void;
  pinching: (on: boolean) => void;
};

export const watchZoom = ({ zoom, slide, pinching }: Listen) => {
  const life = new AbortController();
  const { signal } = life;
  const fingers = new Map<number, { x: number; y: number }>();
  const measure = () => {
    const [a, b] = fingers.values();
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, apart: Math.hypot(a.x - b.x, a.y - b.y) };
  };
  const onCanvas = ({ target }: Event) => target instanceof HTMLCanvasElement;
  window.addEventListener(
    'wheel',
    (event) => {
      if (onCanvas(event)) zoom(Math.exp(event.deltaY * 0.0012), event.clientX, event.clientY);
    },
    { passive: true, signal }
  );
  window.addEventListener(
    'pointerdown',
    (event) => {
      if (event.pointerType !== 'touch' || !onCanvas(event)) return;
      fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (fingers.size === 2) pinching(true);
    },
    { signal }
  );
  window.addEventListener(
    'pointermove',
    (event) => {
      const finger = fingers.get(event.pointerId);
      if (!finger) return;
      const before = fingers.size === 2 ? measure() : undefined;
      finger.x = event.clientX;
      finger.y = event.clientY;
      if (!before) return;
      const now = measure();
      zoom(before.apart / Math.max(1, now.apart), now.x, now.y);
      slide(now.x - before.x, now.y - before.y);
    },
    { signal }
  );
  const lift = (event: PointerEvent) => {
    if (fingers.delete(event.pointerId) && fingers.size === 1) pinching(false);
  };
  window.addEventListener('pointerup', lift, { signal });
  window.addEventListener('pointercancel', lift, { signal });
  return () => life.abort();
};
