import { slowLink } from '~/components/home/room-settings';
import { fillReport, finishAttendance, loadReport, showSection } from '~/scripts/event-loader';
import { connectCharts, keepChartSwipes } from '~/scripts/event-charts';

const still = window.matchMedia('(prefers-reduced-motion: reduce)');
let leaving = new AbortController();

const newestFirst = (root: HTMLElement) =>
  root.querySelectorAll<HTMLElement>('[data-calendar-scroll]').forEach((shell) => {
    shell.scrollLeft = shell.scrollWidth;
  });

const connectSections = (root: HTMLElement, signal: AbortSignal) => {
  const bar = root.querySelector<HTMLElement>('[data-report-bar]')!;
  const nav = root.querySelector<HTMLElement>('[data-section-nav]')!;
  const links = Array.from(nav.querySelectorAll<HTMLAnchorElement>('a'));
  let shown: HTMLAnchorElement | undefined;
  let waiting = 0;

  const locate = () => {
    waiting = 0;
    const line = bar.getBoundingClientRect().bottom + window.innerHeight * 0.2;
    const sections = Array.from(root.querySelectorAll<HTMLElement>('[data-report-section]'));
    const bottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    const section = bottom
      ? sections.at(-1)
      : sections.findLast((item) => item.getBoundingClientRect().top <= line);
    const current = links.find(
      (link) => link.hash === `#${section?.getAttribute('aria-labelledby')}`
    );
    if (current === shown) return;
    shown?.removeAttribute('aria-current');
    current?.setAttribute('aria-current', 'true');
    shown = current;
    nav.scrollTo({
      left: current ? current.offsetLeft - (nav.clientWidth - current.offsetWidth) / 2 : 0,
      behavior: still.matches ? 'instant' : 'smooth'
    });
  };
  const queue = () => {
    waiting ||= requestAnimationFrame(locate);
  };
  window.addEventListener('scroll', queue, { passive: true, signal });
  window.addEventListener('resize', queue, { passive: true, signal });
  nav.addEventListener('click', (event) => {
    const link = event.target instanceof Element && event.target.closest('a');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const heading = document.getElementById(link.hash.slice(1));
    if (!heading) return;
    event.preventDefault();
    history.replaceState(history.state, '', link.hash);
    showSection(heading);
  });
  locate();
  return locate;
};

const connectYears = (root: HTMLElement, locate: () => void, signal: AbortSignal) => {
  const pages = new Map<string, Promise<HTMLElement>>();
  const select = root.querySelector<HTMLSelectElement>('[data-year-select]')!;
  const form = root.querySelector<HTMLFormElement>('[data-year-form]')!;
  const status = root.querySelector<HTMLElement>('[data-report-status]')!;
  const error = root.querySelector<HTMLElement>('[data-year-error]')!;
  const bar = root.querySelector<HTMLElement>('[data-report-bar]')!;
  const view = () => root.querySelector<HTMLElement>('[data-report-view]')!;
  let latest = 0;
  let shown = select.value;

  const addressOf = (year: string) => {
    const address = new URL(location.href);
    address.hash = '';
    if (year === 'all') address.searchParams.delete('year');
    else address.searchParams.set('year', year);
    return address.href;
  };

  const load = (year: string) => {
    const known = pages.get(year);
    if (known) return known;
    const page = loadReport(addressOf(year), signal).then((report) => {
      if (report.querySelector('[data-attendance-pending]')) pages.delete(year);
      return report;
    });
    pages.set(year, page);
    page.catch(() => pages.delete(year));
    return page;
  };

  const place = () => {
    const line = bar.getBoundingClientRect().bottom;
    const section = Array.from(
      root.querySelectorAll<HTMLElement>('[data-report-section]')
    ).findLast((item) => item.getBoundingClientRect().top <= line);
    return (
      section && {
        id: section.getAttribute('aria-labelledby')!,
        top: section.getBoundingClientRect().top
      }
    );
  };

  const mark = (year: string) => {
    root.querySelectorAll<HTMLElement>('[data-year]').forEach((link) => {
      link.setAttribute('aria-current', String(link.dataset.year === year));
    });
    if (!Array.from(select.options).some((option) => option.value === year))
      select.add(new Option(year, year));
    select.value = year;
  };

  const go = async (year: string, control: HTMLElement) => {
    const turn = ++latest;
    error.textContent = '';
    root.querySelectorAll('[data-pending]').forEach((item) => item.removeAttribute('data-pending'));
    if (year === shown) {
      view().removeAttribute('aria-busy');
      mark(year);
      return;
    }
    control.dataset.pending = '';
    view().setAttribute('aria-busy', 'true');
    let report: HTMLElement;
    try {
      report = await load(year);
    } catch {
      if (turn !== latest || signal.aborted || !root.isConnected) return;
      delete control.dataset.pending;
      view().removeAttribute('aria-busy');
      select.value = shown;
      error.textContent = error.dataset.copy ?? '';
      return;
    }
    if (turn !== latest || signal.aborted || !root.isConnected) return;
    const next = document.importNode(
      report.querySelector<HTMLElement>('[data-report-view]')!,
      true
    );
    const before = place();
    const inside = view().contains(document.activeElement);
    history.replaceState(history.state, '', addressOf(year));
    view().replaceWith(next);
    root
      .querySelector('.report-freshness')!
      .replaceWith(document.importNode(report.querySelector('.report-freshness')!, true));
    void finishAttendance(root, signal);
    shown = year;
    mark(year);
    delete control.dataset.pending;
    root.querySelector<HTMLElement>('[data-section-nav]')!.hidden =
      !!next.querySelector('[data-report-empty]');
    newestFirst(next);
    keepChartSwipes(next);
    const after = before && document.getElementById(before.id)?.closest('[data-report-section]');
    if (before && after)
      window.scrollBy({ top: after.getBoundingClientRect().top - before.top, behavior: 'instant' });
    if (inside) select.focus({ preventScroll: true });
    status.textContent = next.dataset.announce ?? '';
    locate();
  };

  const yearLink = (event: Event) =>
    event.target instanceof Element
      ? event.target.closest<HTMLAnchorElement>('a[data-year]')
      : null;
  root.addEventListener('click', (event) => {
    const link = yearLink(event);
    if (
      !link ||
      event.defaultPrevented ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    event.preventDefault();
    void go(link.dataset.year!, link);
  });
  let hint = 0;
  const cancel = () => window.clearTimeout(hint);
  const prepare = (event: Event) => {
    cancel();
    if (slowLink() || (event instanceof PointerEvent && event.pointerType === 'touch')) return;
    const year = yearLink(event)?.dataset.year;
    if (!year || year === shown || view().matches('[data-attendance-pending], [aria-busy]')) return;
    hint = window.setTimeout(() => void load(year).catch(() => {}), 80);
  };
  root.addEventListener('pointerover', prepare);
  root.addEventListener('pointerout', cancel);
  root.addEventListener('focusin', prepare);
  root.addEventListener('focusout', cancel);
  select.addEventListener('change', () => void go(select.value, form));
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    void go(select.value, form);
  });
  signal.addEventListener('abort', cancel, { once: true });
};

const connect = (root: HTMLElement) => {
  root.dataset.ready = '';
  const locate = connectSections(root, leaving.signal);
  connectYears(root, locate, leaving.signal);
  connectCharts(root);
  newestFirst(root);
  void finishAttendance(root, leaving.signal);
};

const mount = () => {
  const root = document.querySelector<HTMLElement>('[data-event-report], [data-report-wait]');
  if (!root || root.dataset.ready !== undefined) return;
  leaving.abort();
  leaving = new AbortController();
  if (root.hasAttribute('data-report-wait')) {
    root.dataset.ready = '';
    void fillReport(root, leaving.signal, connect);
  } else connect(root);
};

document.addEventListener('astro:before-swap', () => leaving.abort());
document.addEventListener('astro:page-load', mount);
mount();
