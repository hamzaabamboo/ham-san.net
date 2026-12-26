type Step = { index: number; key: string; url: string | null };
type Trail = {
  currentEntry: Step | null;
  entries: () => Step[];
  traverseTo: (key: string) => unknown;
};

const trail = () => (window as unknown as { navigation?: Trail }).navigation;

const plain = (path: string) => path.replace(/\/$/, '');

const listStep = (list: string) => {
  const history = trail();
  if (!history?.currentEntry) return;
  const steps = history.entries();
  for (let index = history.currentEntry.index - 1; index >= 0; index -= 1) {
    const { url } = steps[index];
    if (!url) return;
    const { origin, pathname } = new URL(url);
    if (origin !== location.origin) return;
    if (plain(pathname) === list) return steps[index];
    if (!pathname.startsWith(`${list}/`)) return;
  }
};

export const connectBack = (link: HTMLAnchorElement) => {
  if (link.dataset.backReady !== undefined) return;
  link.dataset.backReady = '';
  const list = plain(link.pathname);
  const step = listStep(list);
  if (step?.url) {
    link.href = step.url;
    link.addEventListener('click', (event) => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      link.dataset.pending = '';
      trail()?.traverseTo(step.key);
    });
    return;
  }
  if (!document.referrer) return;
  const from = new URL(document.referrer);
  if (from.origin === location.origin && plain(from.pathname) === list) link.href = from.href;
};

const start = () =>
  document.querySelectorAll<HTMLAnchorElement>('a[data-back-to-list]').forEach(connectBack);
document.addEventListener('astro:page-load', start);
