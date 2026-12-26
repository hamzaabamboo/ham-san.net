const request = async (url: string, signal: AbortSignal) => {
  const response = await fetch(url, {
    cache: 'no-store',
    redirect: 'error',
    signal: 'any' in AbortSignal ? AbortSignal.any([signal, AbortSignal.timeout(20_000)]) : signal
  });
  if (response.status === 202) return null;
  if (response.status !== 200) throw new Error('About records unavailable');
  const content = await response.text();
  const page = new DOMParser().parseFromString(content, 'text/html');
  const jobs = page.querySelector('[aria-labelledby="about-experience"]');
  const schools = page.querySelector('[aria-labelledby="about-education"]');
  const skills = page.querySelector('.about-skills');
  if (!jobs || !schools || !skills) throw new Error('Incomplete About records');
  return { jobs, schools, skills };
};

const load = async (notice: HTMLElement, signal: AbortSignal) => {
  const url = notice.dataset.aboutPending!;
  const attempts = [
    [450, 1150, 2050, 2750],
    [3100, 1000, 1500, 2000, 2650]
  ];
  for (const delays of attempts) {
    for (const delay of delays) {
      await new Promise((resolve) => setTimeout(resolve, delay));
      if (signal.aborted || !notice.isConnected) return;
      try {
        const records = await request(url, signal);
        if (records) return records;
      } catch {
        if (signal.aborted) return;
        break;
      }
    }
  }
};

const positions = new Map<string, number>();
const positionKey = 'about:position';
let entry = '';

const previousPosition = () => {
  const top = positions.get(entry);
  positions.delete(entry);
  if (top !== undefined) return top;
  try {
    const saved = JSON.parse(sessionStorage.getItem(positionKey) ?? 'null');
    sessionStorage.removeItem(positionKey);
    if (entry && saved?.entry === entry) return Number(saved.top);
  } catch {}
  return 0;
};

const savePosition = (event: Event) => {
  if (!entry || !document.getElementById('about-experience')) return;
  if (event.type === 'pagehide') {
    try {
      sessionStorage.setItem(positionKey, JSON.stringify({ entry, top: scrollY }));
    } catch {}
  } else {
    positions.set(entry, scrollY);
    if (positions.size > 16) positions.delete(positions.keys().next().value!);
  }
};

document.addEventListener('astro:before-swap', savePosition);
window.addEventListener('pagehide', savePosition);

const fill = async (notice: HTMLElement, signal: AbortSignal) => {
  let pressed: Element | null = null;
  const watch = { capture: true, signal };
  let saved = previousPosition();
  const cancel = () => (saved = 0);
  for (const event of ['wheel', 'pointerdown', 'keydown', 'hashchange']) {
    window.addEventListener(event, cancel, { ...watch, passive: true, once: true });
  }
  window.addEventListener(
    'pointerdown',
    (event) => {
      pressed = event.target instanceof Element ? event.target.closest('a, button, summary') : null;
    },
    watch
  );
  const released = () => (pressed = null);
  window.addEventListener('pointercancel', released, watch);
  window.addEventListener('pointerup', released, watch);

  const records = await load(notice, signal);
  if (signal.aborted || !notice.isConnected) return;
  const cutoff = document.getElementById('main-nav')?.getBoundingClientRect().bottom ?? 0;
  const visible = (element: Element | null) => {
    const rect = element?.getBoundingClientRect();
    return rect && rect.bottom > cutoff && rect.top < innerHeight ? element : null;
  };
  const control = (element: Element | null) =>
    element?.closest('.about-part, .shell-footer') ? visible(element) : null;
  const target = () => document.getElementById(location.hash.slice(1));
  const active = control(pressed) ?? control(document.activeElement);
  const linked = visible(target())?.closest('.about-part');
  const reading = Array.from(
    document.querySelectorAll('.about-part, .about-tools, .about-all-tags, .shell-footer')
  ).findLast((part) => {
    const rect = part.getBoundingClientRect();
    return rect.bottom > cutoff && rect.top < innerHeight / 2;
  });
  const waiting =
    visible(notice.querySelector('h2')) &&
    (!reading || reading.matches('[aria-labelledby="about-skills"]'));
  const anchor =
    active ?? linked ?? (scrollY > 0 ? (waiting ? notice.parentElement : reading) : null);
  const top = anchor?.getBoundingClientRect().top;
  const restore =
    saved > 0 &&
    Math.abs(Math.min(saved, document.documentElement.scrollHeight - innerHeight) - scrollY) < 2;
  const skills = document.querySelector('.about-skills');
  delete notice.dataset.aboutPending;
  if (records && skills) {
    const empty = records.skills.previousElementSibling;
    if (empty?.matches('.about-pending')) skills.before(document.importNode(empty, true));
    const groups = Array.from(records.skills.children).filter(
      (row) => !row.querySelector('.about-tools')
    );
    skills.prepend(...groups.map((row) => document.importNode(row, true)));
    notice.replaceWith(
      document.importNode(records.jobs, true),
      document.importNode(records.schools, true)
    );
    const status = document.querySelector<HTMLElement>('[data-about-ready]')!;
    status.textContent = status.dataset.aboutReady!;
  } else {
    const heading = notice.querySelector<HTMLElement>('[data-failure]')!;
    heading.textContent = heading.dataset.failure!;
    notice.querySelectorAll<HTMLElement>('[hidden]').forEach((element) => (element.hidden = false));
  }
  if (restore && records && !active) {
    window.scrollTo({ top: saved, behavior: 'instant' });
  } else if (anchor?.isConnected && top !== undefined) {
    window.scrollBy({ top: anchor.getBoundingClientRect().top - top, behavior: 'instant' });
  } else if (records && location.hash && !scrollY) {
    const section = target();
    if (section?.matches('.about .section-title')) section.scrollIntoView({ behavior: 'instant' });
  }
};

const start = () => {
  const state = history.state;
  entry =
    window.navigation?.currentEntry?.key ??
    (state?.sequence ? `${state.sequence}:${state.index}` : '');
  const notice = document.querySelector<HTMLElement>('[data-about-pending]');
  if (!notice || notice.hasAttribute('data-about-started')) return;
  notice.dataset.aboutStarted = '';
  const controller = new AbortController();
  const stop = () => controller.abort();
  document.addEventListener('astro:before-swap', stop, { once: true, signal: controller.signal });
  void fill(notice, controller.signal).finally(stop);
};

document.addEventListener('astro:page-load', start);
start();
