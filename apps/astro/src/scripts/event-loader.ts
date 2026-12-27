const after = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve) => {
    const finish = () => {
      window.clearTimeout(timer);
      signal.removeEventListener('abort', finish);
      resolve();
    };
    const timer = window.setTimeout(finish, ms);
    signal.addEventListener('abort', finish, { once: true });
  });

const read = async (url: URL, signal: AbortSignal, updates: boolean, remaining: number) => {
  const timeout = Math.ceil(Math.min(remaining, updates ? 10_000 : 30_000));
  const response = await fetch(url, {
    cache: 'no-store',
    headers: updates ? { 'X-Event-Report': 'attendance' } : undefined,
    redirect: 'error',
    signal: 'any' in AbortSignal ? AbortSignal.any([signal, AbortSignal.timeout(timeout)]) : signal
  });
  if (!response.ok) throw new Error('Report request failed');
  const content = await response.text();
  const page = new DOMParser().parseFromString(content, 'text/html');
  page.querySelectorAll('noscript').forEach((element) => element.remove());
  return { page, pending: response.status === 202 };
};

const fetchPage = async (
  address: string,
  signal: AbortSignal,
  target?: HTMLElement,
  updates = false
) => {
  const url = new URL(address);
  url.pathname = url.pathname.replace(/\/?$/, '/report');
  url.hash = '';
  const current = () => !signal.aborted && (!target || target.isConnected);
  let failures = 0;
  const deadline = performance.now() + 60_000;
  for (let turn = 0; current() && performance.now() < deadline; turn++) {
    if (turn || target) {
      const ms = [700, 1500, 1650, 1800, 2000, 2500][turn] ?? 4000;
      await after(ms, signal);
    }
    const remaining = deadline - performance.now();
    if (!current() || remaining <= 0) break;
    const result = await read(url, signal, updates, remaining).catch(() => undefined);
    if (!current()) break;
    if (!result) {
      if (++failures >= 2) break;
      continue;
    }
    failures = 0;
    const { page, pending } = result;
    if (
      !updates &&
      target &&
      !target.querySelector('.event-lead') &&
      !page.querySelector('[data-event-report]')
    ) {
      const lead = page.querySelector('.event-lead');
      if (lead) {
        target.prepend(document.importNode(lead, true));
        if (target.contains(document.activeElement))
          document.activeElement?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      }
    }
    if (!pending) return page;
  }
};

export const loadReport = async (address: string, signal: AbortSignal, notice?: HTMLElement) => {
  const page = await fetchPage(address, signal, notice);
  const report = page?.querySelector<HTMLElement>('[data-event-report]');
  if (report) return report;
  throw new Error('No report');
};

export const finishAttendance = async (root: HTMLElement, signal: AbortSignal) => {
  const view = root.querySelector<HTMLElement>('[data-attendance-pending]');
  if (!view) return;
  const page = await fetchPage(location.href, signal, view, true);
  if (signal.aborted || !view.isConnected) return;
  delete view.dataset.attendancePending;
  const stamp = root.querySelector<HTMLElement>('.report-freshness')!;
  const next = page?.querySelector<HTMLElement>('.report-freshness');
  if (
    !page ||
    !next ||
    stamp.dataset.reportDate !== next.dataset.reportDate ||
    stamp.dataset.reportNext !== next.dataset.reportNext ||
    stamp.dataset.reportSourceTime !== next.dataset.reportSourceTime
  ) {
    const message = view.querySelector<HTMLElement>('[data-unavailable]');
    if (message) message.textContent = message.dataset.unavailable!;
    const note = stamp.querySelector<HTMLElement>('[data-attendance-note]')!;
    note.textContent = note.dataset.retry!;
    return;
  }
  const anchor = Array.from(root.querySelectorAll<HTMLElement>('[data-report-section]')).findLast(
    (section) => section.getBoundingClientRect().top <= innerHeight / 2
  );
  const before = anchor?.getBoundingClientRect().top;
  for (const selector of ['.report-records', '.attendance', '.report-freshness']) {
    const part = page.querySelector(selector);
    if (part) root.querySelector(selector)?.replaceWith(document.importNode(part, true));
  }
  const announcement =
    view.querySelector<HTMLElement>('.attendance table')?.dataset.loaded ??
    view.querySelector('.attendance .report-none')?.textContent;
  if (announcement)
    root.querySelector<HTMLElement>('[data-report-status]')!.textContent = announcement;
  if (anchor && before !== undefined)
    window.scrollBy({ top: anchor.getBoundingClientRect().top - before, behavior: 'instant' });
};

export const showSection = (heading: HTMLElement) => {
  heading.focus({ preventScroll: true });
  heading.scrollIntoView({ block: 'start', behavior: 'instant' });
  const top = heading.getBoundingClientRect().top;
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      if (!heading.isConnected || document.activeElement !== heading) return;
      const margin = Number.parseFloat(getComputedStyle(heading).scrollMarginTop);
      if (Math.abs(heading.getBoundingClientRect().top - top) < 1 && Math.abs(margin - top) >= 1)
        heading.scrollIntoView({ block: 'start', behavior: 'instant' });
    })
  );
};

export const fillReport = async (
  notice: HTMLElement,
  signal: AbortSignal,
  connect: (root: HTMLElement) => void
) => {
  const target = location.hash;
  const reload = notice.querySelector<HTMLAnchorElement>('[data-report-reload]')!;
  if (reload !== document.activeElement) reload.hidden = true;
  const report = await loadReport(location.href, signal, notice).catch(() => undefined);
  if (signal.aborted || !notice.isConnected) return;
  if (!report) {
    reload.hidden = false;
    delete notice.dataset.reportWait;
    notice.dataset.reportFailed = '';
    const heading = notice.querySelector<HTMLElement>('[data-failure]')!;
    heading.textContent = heading.dataset.failure!;
    notice.querySelector<HTMLElement>('[role="status"] p')!.hidden = false;
    return;
  }
  const active = document.activeElement;
  const focused = notice.contains(active);
  const root = document.importNode(report, true);
  notice.replaceWith(root);
  connect(root);
  const status = root.querySelector<HTMLElement>('[data-report-status]')!;
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      if (signal.aborted || !root.isConnected || status.textContent) return;
      status.textContent =
        root.querySelector<HTMLElement>('[data-report-view]')?.dataset.announce ?? '';
    })
  );
  if (focused && active?.matches('[data-report-source]')) {
    const link = root.querySelector<HTMLAnchorElement>('[data-report-source]')!;
    const footer = link.parentElement!;
    const actions = document.createElement('div');
    actions.className = 'notice-actions';
    actions.append(link);
    const lead = notice.querySelector('.event-lead') && root.querySelector('.event-lead');
    if (lead) lead.after(actions);
    else root.prepend(actions);
    link.focus({ preventScroll: true });
    link.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    const listeners = new AbortController();
    const watch = { capture: true, signal: listeners.signal };
    let pressed = false;
    const restore = () => {
      if (pressed || document.activeElement === link || !actions.isConnected) return;
      listeners.abort();
      footer.append(link);
      actions.remove();
    };
    const release = () => {
      pressed = false;
      window.setTimeout(restore, 0);
    };
    signal.addEventListener('abort', () => listeners.abort(), { once: true, ...watch });
    window.addEventListener('pointerdown', () => (pressed = true), watch);
    window.addEventListener('pointerup', release, watch);
    window.addEventListener('pointercancel', release, watch);
    link.addEventListener('blur', restore, watch);
  } else if (focused) {
    const selector = active?.matches('.event-lead a') ? '.event-lead a' : '[data-year-select]';
    root.querySelector<HTMLElement>(selector)?.focus();
  } else if (target && location.hash === target && active === document.body) {
    const heading = document.getElementById(target.slice(1));
    if (heading?.matches('.report-view .section-title') && root.contains(heading))
      showSection(heading);
  }
};
