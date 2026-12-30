import { slowLink } from '~/components/home/room-settings';
import type { FinderHit as Hit } from '~/utils/finder-pages';
import { fold } from '~/utils/fold';

type Index = { hits: Hit[]; state: 'loading' | 'partial' | 'complete'; retry?: number };

const sources = new Map<string, Promise<Index>>();
const load = (url: string) => {
  const known = sources.get(url);
  if (known) return known;
  const request = fetch(url)
    .then(async (response): Promise<Index> => {
      const retry = Number(response.headers.get('Retry-After'));
      if (response.status === 503 && retry > 0 && retry <= 5)
        return { hits: [], state: 'partial', retry };
      if (!response.ok) throw new Error(String(response.status));
      const partial = response.headers.has('X-Finder-Partial');
      const hits = await response.json();
      if (!Array.isArray(hits)) throw new Error('Invalid search index');
      return { hits, state: partial ? 'partial' : 'complete', retry };
    })
    .finally(() => sources.delete(url));
  sources.set(url, request);
  return request;
};

const parts = () => {
  const dialog = document.querySelector<HTMLDialogElement>('dialog[data-finder]');
  if (!dialog) return;
  return {
    dialog,
    input: dialog.querySelector<HTMLInputElement>('[data-finder-input]')!,
    results: dialog.querySelector<HTMLElement>('[data-finder-results]')!,
    note: dialog.querySelector<HTMLElement>('[data-finder-note]')!
  };
};

const score = (hit: Hit, terms: string[]) => {
  const title = fold(hit.title);
  const rest = fold(`${hit.detail ?? ''} ${hit.words ?? ''}`);
  let total = 0;
  for (const term of terms) {
    if (title.startsWith(term)) total += 6;
    else if (title.includes(term)) total += 4;
    else if (rest.includes(term)) total += 1;
    else return 0;
  }
  return total;
};

const reading = (results: HTMLElement) => {
  const area = results.getBoundingClientRect();
  return Array.from(results.querySelectorAll('a')).flatMap((link) => {
    const box = link.getBoundingClientRect();
    const height = Math.min(box.bottom, area.bottom) - Math.max(box.top, area.top);
    return height >= Math.min(8, box.height)
      ? [{ href: link.getAttribute('href')!, offset: box.top - area.top }]
      : [];
  });
};

const reveal = (results: HTMLElement, option: HTMLElement) => {
  const area = results.getBoundingClientRect();
  const row = option.getBoundingClientRect();
  if (row.height > area.height) {
    option.querySelector('span')?.scrollIntoView({ block: 'start' });
    return;
  }
  const group = option.parentElement!.firstElementChild!;
  const height = group.getBoundingClientRect().height;
  const space = area.height - row.height;
  const margin = Math.min(height, space / 2);
  const above = option.previousElementSibling === group && height <= space ? height : margin;
  const below = Math.min(margin, space - above);
  if (row.top < area.top + above) results.scrollTop += row.top - area.top - above;
  else if (row.bottom > area.bottom - below) results.scrollTop += row.bottom - area.bottom + below;
};

const choose = (
  results: HTMLElement,
  input: HTMLInputElement,
  next: HTMLElement | null,
  source?: string
) => {
  results.querySelectorAll('[role=option]').forEach((option) => {
    option.setAttribute('aria-selected', String(option === next));
  });
  if (next) {
    if (source) next.dataset.chosen = source;
    else delete next.dataset.chosen;
    input.setAttribute('aria-activedescendant', next.id);
  } else input.removeAttribute('aria-activedescendant');
};

const show = (ui: NonNullable<ReturnType<typeof parts>>, indexData: Index, keep = false) => {
  const { input, results, note } = ui;
  const { state, hits: entries } = indexData;
  const hits = document.querySelector('.room-tour[data-room-unavailable]')
    ? entries.filter(({ href }) => href !== `/${document.documentElement.lang}/room`)
    : entries;
  const previous = keep
    ? (results.querySelector<HTMLAnchorElement>('[data-pending]') ??
      results.querySelector<HTMLAnchorElement>('[aria-selected=true][data-chosen]'))
    : null;
  const visible = keep && (results.scrollTop || previous) ? reading(results) : [];
  const chosen = visible.find(({ href }) => href === previous?.getAttribute('href'))?.href;
  const query = input.value;
  const terms = fold(query).split(/\s+/).filter(Boolean);
  const first = hits[0]?.group;
  const matches = terms.length
    ? hits
        .map((hit) => ({ hit, value: score(hit, terms) }))
        .filter(({ value }) => value > 0)
        .sort((a, b) => b.value - a.value)
        .map(({ hit }) => hit)
    : hits.filter(({ group }) => group === first);
  const retained = new Set(visible.map(({ href }) => href));
  if (chosen) retained.add(chosen);
  const found = matches.slice(0, 24);
  if (retained.size) {
    for (const hit of matches.slice(24)) {
      if (!retained.has(hit.href)) continue;
      const last = found.findLastIndex(({ href }) => !retained.has(href));
      if (last < 0) break;
      found.splice(last, 1);
      found.push(hit);
    }
  }
  const groups = new Map<string, Hit[]>();
  found.forEach((hit) => groups.set(hit.group, [...(groups.get(hit.group) ?? []), hit]));
  let index = 0;
  const options = new Map<string, HTMLAnchorElement>();
  results.replaceChildren(
    ...Array.from(groups, ([name, list]) => {
      const group = document.createElement('div');
      group.setAttribute('role', 'group');
      group.setAttribute('aria-label', name);
      const title = document.createElement('p');
      title.textContent = name;
      title.setAttribute('aria-hidden', 'true');
      group.append(
        title,
        ...list.map((hit) => {
          const option = document.createElement('a');
          option.href = hit.href;
          options.set(hit.href, option);
          option.id = `finder-${index++}`;
          option.setAttribute('role', 'option');
          option.tabIndex = -1;
          const label = document.createElement('span');
          label.textContent = hit.title;
          option.append(label);
          if (hit.detail) {
            const detail = document.createElement('small');
            detail.textContent = hit.detail;
            option.append(detail);
          }
          return option;
        })
      );
      return group;
    })
  );
  note.textContent = '';
  if (state === 'loading' && terms.length) note.textContent = note.dataset.loading!;
  else if (state === 'partial' && terms.length) note.textContent = note.dataset.failed!;
  else if (!found.length) note.textContent = note.dataset.none!.replace('{q}', query.trim());
  const selected = chosen ? options.get(chosen) : undefined;
  if (selected && previous?.hasAttribute('data-pending')) selected.dataset.pending = '';
  const anchor = visible.find(({ href }) => options.has(href));
  if (anchor) {
    const row = options.get(anchor.href)!.getBoundingClientRect();
    results.scrollTop += row.top - results.getBoundingClientRect().top - anchor.offset;
  } else results.scrollTop = 0;
  const active =
    selected ??
    (anchor && options.get(anchor.href)) ??
    results.querySelector<HTMLElement>('[role=option]');
  const source = selected ? previous?.dataset.chosen : undefined;
  choose(results, input, active, source);
  if (active && (!anchor || source === 'keyboard')) reveal(results, active);
};

const open = async () => {
  const ui = parts();
  if (!ui || ui.dialog.dataset.served !== undefined) return;
  ui.dialog.dataset.served = '';
  ui.dialog.addEventListener('close', () => delete ui.dialog.dataset.served, { once: true });
  document.querySelector<HTMLDialogElement>('dialog[data-site-menu][open]')?.close();
  if (!ui.dialog.open) ui.dialog.showModal();
  ui.input.select();
  let index: Index = { hits: JSON.parse(ui.dialog.dataset.pages!), state: 'loading' };
  let press: AbortController | undefined;
  let deferred = false;
  const render = () => {
    deferred = false;
    show(ui, index);
  };
  ui.input.oninput = render;
  render();
  const active = () => ui.dialog.isConnected && ui.dialog.open && ui.input.oninput === render;
  const refresh = () => {
    if (!active()) return;
    deferred = !!press;
    if (!deferred) show(ui, index, true);
  };
  const room = document.querySelector('.room-tour');
  if (room) {
    const observer = new MutationObserver(refresh);
    const stop = () => {
      observer.disconnect();
      document.removeEventListener('astro:before-swap', stop);
    };
    observer.observe(room, { attributeFilter: ['data-room-unavailable'] });
    ui.dialog.addEventListener('close', stop, { once: true });
    document.addEventListener('astro:before-swap', stop, { once: true });
  }
  ui.results.onpointerdown = (event) => {
    if (!event.isPrimary || !(event.target instanceof Element) || !event.target.closest('a'))
      return;
    press?.abort();
    const current = new AbortController();
    press = current;
    const options = { signal: current.signal, capture: true };
    let fallback: number | undefined;
    const release = () => {
      clearTimeout(fallback);
      current.abort();
      setTimeout(() => {
        if (press !== current) return;
        press = undefined;
        if (deferred) refresh();
      }, 0);
    };
    const end = (up: PointerEvent) => {
      if (up.pointerId !== event.pointerId) return;
      if (up.type === 'pointercancel') return release();
      window.addEventListener('click', release, options);
      window.addEventListener('auxclick', release, options);
      fallback = window.setTimeout(release, 500);
    };
    window.addEventListener('pointerup', end, options);
    window.addEventListener('pointercancel', end, options);
    window.addEventListener('blur', release, { signal: current.signal });
    ui.dialog.addEventListener('close', release, options);
    document.addEventListener('astro:before-swap', release, options);
  };
  const update = (next: Index) => {
    if (!active()) return;
    index = next.hits.length ? next : { ...next, hits: index.hits };
    if (ui.input.value.trim()) refresh();
  };
  const url = ui.dialog.dataset.source!;
  try {
    const first = await load(url);
    if (!active()) return;
    const { retry = 0 } = first;
    if (first.state === 'partial' && retry > 0 && retry <= 5) {
      update({ hits: first.hits, state: 'loading' });
      await new Promise((resolve) => setTimeout(resolve, retry * 1000));
      if (active()) update(await load(url));
    } else update(first);
  } catch {
    update({ hits: index.hits, state: 'partial' });
  }
};

document.addEventListener('astro:before-preparation', ({ sourceElement }) => {
  if (!(sourceElement instanceof HTMLAnchorElement)) return;
  const ui = parts();
  if (!ui?.results.contains(sourceElement)) return;
  ui.results.querySelector('[data-pending]')?.removeAttribute('data-pending');
  sourceElement.dataset.pending = '';
  if (sourceElement.getAttribute('aria-selected') !== 'true')
    choose(ui.results, ui.input, sourceElement, 'pointer');
});
document.addEventListener('click', (event) => {
  if (event.target instanceof Element && event.target.closest('[data-open-finder]')) void open();
});
document.addEventListener('pointerover', (event) => {
  if (!(event.target instanceof Element) || !event.target.closest('[data-open-finder]')) return;
  if (event.relatedTarget instanceof Element && event.relatedTarget.closest('[data-open-finder]'))
    return;
  warm();
});
document.addEventListener('pointermove', (event) => {
  if (event.pointerType === 'touch' || !(event.target instanceof Element)) return;
  const option = event.target.closest<HTMLElement>('.finder-results [role=option]');
  const ui = option && parts();
  if (ui && option.getAttribute('aria-selected') !== 'true')
    choose(ui.results, ui.input, option, 'pointer');
});
document.addEventListener('keydown', (event) => {
  const typing =
    event.target instanceof HTMLElement &&
    (event.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName));
  if (
    (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)) ||
    (event.key === '/' && !typing)
  ) {
    if (!parts() || document.querySelector('[data-room-entered]')) return;
    event.preventDefault();
    void open();
    return;
  }
  const ui = parts();
  if (!ui?.dialog.open || event.target !== ui.input || event.isComposing) return;
  const options = Array.from(ui.results.querySelectorAll<HTMLElement>('[role=option]'));
  const at = options.findIndex((option) => option.getAttribute('aria-selected') === 'true');
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    const step = event.key === 'ArrowDown' ? 1 : -1;
    const next = options[(at + step + options.length) % options.length];
    choose(ui.results, ui.input, next ?? null, 'keyboard');
    if (next) reveal(ui.results, next);
  } else if (event.key === 'Enter' && options[at]) {
    event.preventDefault();
    options[at].click();
  }
});

const nameKey = () =>
  document.querySelectorAll('[data-finder-key]').forEach((key) => {
    if (!/Mac|iPhone|iPad/.test(navigator.platform)) key.textContent = 'Ctrl K';
  });
document.addEventListener('astro:page-load', nameKey);
const warm = () => {
  if (slowLink() || parts()?.dialog.open) return;
  const source = parts()?.dialog.dataset.source;
  if (source) load(source).catch(() => {});
};
if ('requestIdleCallback' in window) requestIdleCallback(warm, { timeout: 6000 });
else setTimeout(warm, 3000);
nameKey();
if (parts()?.dialog.open) void open();
