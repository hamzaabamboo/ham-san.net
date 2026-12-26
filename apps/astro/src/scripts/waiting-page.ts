import { navigate } from 'astro:transitions/client';
import { connectBack } from './back-to-list';
import { connect } from './instant-list';

const showList = (notice: HTMLElement, fresh: Document) => {
  const list = fresh.querySelector<HTMLElement>('[data-instant-list]');
  if (!list) return false;
  const focused = notice.contains(document.activeElement);
  const root = document.importNode(list, true);
  notice.replaceWith(root);
  connect(root);
  if (focused) root.querySelector<HTMLInputElement>('[data-instant-search]')?.focus();
  return true;
};

const showTag = (notice: HTMLElement, fresh: Document) => {
  const body = fresh.querySelector<HTMLElement>('.page.tag-detail');
  const next = fresh.querySelector<HTMLElement>('.masthead-inner');
  const current = document.querySelector<HTMLElement>('.masthead-inner');
  if (!body || !current || !next) return false;
  const focused =
    notice.contains(document.activeElement) || current.contains(document.activeElement);
  const heading = document.importNode(next, true);
  current.replaceWith(heading);
  notice.replaceWith(document.importNode(body, true));
  document.title = fresh.title;
  for (const selector of ['meta[property="og:title"]', 'meta[name="twitter:title"]'])
    document.head.querySelector(selector)?.setAttribute('content', fresh.title);
  const back = heading.querySelector<HTMLAnchorElement>('[data-back-to-list]');
  if (back) connectBack(back);
  const section = bodySection();
  section?.scrollIntoView();
  if (focused) (section ?? back)?.focus({ preventScroll: true });
  return true;
};

const bodySection = () =>
  location.hash === '#tag-projects' || location.hash === '#tag-jobs'
    ? document.getElementById(location.hash.slice(1))
    : null;

const resume = async (notice: HTMLElement, tag: boolean, signal: AbortSignal) => {
  const title = notice.querySelector<HTMLElement>('[data-loading]')!;
  const description = notice.querySelector<HTMLElement>('p:not([data-loading])');
  const failure = title.textContent;
  title.textContent = title.dataset.loading!;
  if (description) description.hidden = true;
  const url = new URL(location.pathname, location.origin);
  if (new URL(location.href).searchParams.get('roomEmbed') === '1')
    url.searchParams.set('roomEmbed', '1');
  for (const delay of [3000, 6000]) {
    await new Promise((resolve) => setTimeout(resolve, delay));
    if (signal.aborted || !notice.isConnected) return;
    const response = await fetch(url, {
      headers: { Accept: 'text/html' },
      cache: 'reload',
      signal: 'any' in AbortSignal ? AbortSignal.any([signal, AbortSignal.timeout(5000)]) : signal
    }).catch(() => undefined);
    if (signal.aborted || !notice.isConnected) return;
    if (response?.redirected && tag) {
      const target = new URL(response.url);
      if (target.origin !== location.origin) break;
      target.hash = location.hash;
      target.search = url.search;
      const focused = notice.contains(document.activeElement);
      await navigate(target.href, { history: 'replace' });
      if (focused && location.pathname === target.pathname)
        (bodySection() ?? document.querySelector<HTMLElement>('[data-back-to-list]'))?.focus();
      return;
    }
    if (!response?.ok) continue;
    const html = await response.text().catch(() => undefined);
    if (signal.aborted || !notice.isConnected) return;
    if (!html) continue;
    const fresh = new DOMParser().parseFromString(html, 'text/html');
    if (tag ? showTag(notice, fresh) : showList(notice, fresh)) return;
    break;
  }
  title.textContent = failure;
  if (description) description.hidden = false;
};

const start = () => {
  const notice = document.querySelector<HTMLElement>('[data-waiting-page]');
  if (!notice) return;
  const tag = notice.dataset.waitingPage === 'tag';
  delete notice.dataset.waitingPage;
  const controller = new AbortController();
  document.addEventListener('astro:before-swap', () => controller.abort(), { once: true });
  void resume(notice, tag, controller.signal);
};

document.addEventListener('astro:page-load', start);
start();
