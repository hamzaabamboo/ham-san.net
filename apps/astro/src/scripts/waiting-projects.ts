import { connect } from './instant-list';

const resume = async (notice: HTMLElement, signal: AbortSignal) => {
  const title = notice.querySelector('h2')!;
  const description = notice.querySelector('p')!;
  const failure = title.textContent;
  title.textContent = title.dataset.loading!;
  description.hidden = true;
  for (const delay of [3000, 6000]) {
    await new Promise((resolve) => setTimeout(resolve, delay));
    if (signal.aborted || !notice.isConnected) return;
    const html = await fetch(location.pathname, {
      headers: { Accept: 'text/html' },
      cache: 'reload',
      signal: 'any' in AbortSignal ? AbortSignal.any([signal, AbortSignal.timeout(5000)]) : signal
    })
      .then((response) => (response.ok ? response.text() : undefined))
      .catch(() => undefined);
    if (signal.aborted || !notice.isConnected) return;
    if (!html) continue;
    const fresh = new DOMParser().parseFromString(html, 'text/html');
    const list = fresh.querySelector<HTMLElement>('[data-instant-list]');
    if (!list) break;
    const focused = notice.contains(document.activeElement);
    const root = document.importNode(list, true);
    notice.replaceWith(root);
    connect(root);
    if (focused) root.querySelector<HTMLInputElement>('[data-instant-search]')?.focus();
    return;
  }
  description.hidden = false;
  title.textContent = failure;
};

const start = () => {
  const notice = document.querySelector<HTMLElement>('[data-waiting-projects]');
  if (!notice) return;
  delete notice.dataset.waitingProjects;
  const controller = new AbortController();
  document.addEventListener('astro:before-swap', () => controller.abort(), { once: true });
  void resume(notice, controller.signal);
};

document.addEventListener('astro:page-load', start);
start();
