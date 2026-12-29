export const roomEntry = () =>
  document.querySelector<HTMLButtonElement>('button[data-room-enter]:not([hidden])');

export const focusVisible = (...choices: (HTMLElement | null | undefined)[]) => {
  for (const element of choices) {
    if (!element?.isConnected || element.closest('[hidden], [inert], dialog:not([open])')) continue;
    if (!element.getClientRects().length || getComputedStyle(element).visibility !== 'visible')
      continue;
    element.focus({ preventScroll: true });
    if (document.activeElement === element) return;
  }
};

export const plainRoom = (root: HTMLElement, content: HTMLElement, signal: AbortSignal) => {
  const pages = root.querySelector<HTMLElement>('.room-pages')!.cloneNode(true) as HTMLElement;
  const section = content.querySelector('.home-practice .home-panel') ?? content;
  section.append(pages);
  signal.addEventListener('abort', () => pages.remove(), { once: true });
};

export const roomFailure = (root: HTMLElement, signal: AbortSignal) => {
  const template = root.querySelector<HTMLTemplateElement>('[data-room-failure]')!;
  const notice = template.content.firstElementChild!.cloneNode(true) as HTMLElement;
  const links = root.querySelector('.room-pages nav')!;
  notice.append(links.cloneNode(true));
  const message = notice.querySelector('p')!;
  let retry: () => void;
  let returnTo: HTMLElement | null;
  const clear = () => notice.remove();
  signal.addEventListener('abort', clear, { once: true });
  notice.querySelector('[data-room-dismiss]')!.addEventListener('click', () => {
    clear();
    focusVisible(returnTo, roomEntry(), document.querySelector<HTMLElement>('main'));
  });
  const retryButton = notice.querySelector<HTMLButtonElement>('[data-room-retry]')!;
  retryButton.addEventListener('click', () => {
    clear();
    focusVisible(returnTo);
    retry();
  });
  return {
    clear,
    show(text: string, anchor: HTMLElement | null, focus: HTMLElement | null, again: () => void) {
      retry = again;
      returnTo = focus;
      message.textContent = '';
      if (anchor?.isConnected) anchor.after(notice);
      else root.append(notice);
      message.textContent = text;
      return retryButton;
    }
  };
};
