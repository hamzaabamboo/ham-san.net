const pauses = [3000, 9000];

export const retryPictures = (root: ParentNode, signal: AbortSignal) => {
  root.querySelectorAll<HTMLImageElement>('img[src*="/api/outline-asset"]').forEach((image) => {
    let tries = 0;
    const again = () => {
      const pause = pauses[tries++];
      if (!pause) return;
      window.setTimeout(() => {
        if (!signal.aborted) image.src = image.getAttribute('src')!;
      }, pause);
    };
    image.addEventListener('error', again, { signal });
    if (image.complete && image.currentSrc && !image.naturalWidth) again();
  });
};
