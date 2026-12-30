const slop = 8;

export const sideways = (x: number, y: number, fingers: number) =>
  fingers === 1 && Math.abs(x) > Math.abs(y);

/**
 * For places where a swipe belongs to the page. Otherwise Chrome on Android goes on playing a quick
 * swipe for about a second after the finger left, and swallows every tap in that time, wherever it lands.
 */
export const ownSwipes = (
  element: HTMLElement,
  signal?: AbortSignal,
  owns: (x: number, y: number, fingers: number) => boolean = () => true
) => {
  let from: Touch | undefined;
  element.addEventListener('touchstart', ({ touches }) => (from = touches[0]), {
    passive: true,
    signal
  });
  element.addEventListener(
    'touchmove',
    (event) => {
      const { touches } = event;
      if (!event.cancelable || !from) return;
      const x = touches[0].clientX - from.clientX;
      const y = touches[0].clientY - from.clientY;
      if (touches.length === 1 && Math.hypot(x, y) <= slop) return;
      if (owns(x, y, touches.length)) event.preventDefault();
    },
    { passive: false, signal }
  );
};
