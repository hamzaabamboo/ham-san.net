/** Marks a control as pressed and goes on once the mark is on the screen, before work that keeps the picture still. */
export const pressed = (control: HTMLElement | null | undefined, go: () => unknown) => {
  if (!control) return void go();
  control.dataset.pending = '';
  requestAnimationFrame(() =>
    setTimeout(async () => {
      try {
        await go();
      } finally {
        delete control.dataset.pending;
      }
    })
  );
};
