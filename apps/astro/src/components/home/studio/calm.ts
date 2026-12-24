export const calmness = (signal: AbortSignal) => {
  let movedAt = 0;
  const moved = () => {
    movedAt = performance.now();
  };
  window.addEventListener('scroll', moved, { passive: true, signal });
  const after = (quiet: number, go: () => void) => {
    if (signal.aborted) return;
    const left = movedAt + quiet - performance.now();
    if (left <= 0 && !document.hidden) go();
    else window.setTimeout(() => after(quiet, go), Math.max(120, left));
  };
  return { moved, after };
};
