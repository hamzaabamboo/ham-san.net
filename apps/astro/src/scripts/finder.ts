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

const choose = (
  results: HTMLElement,
  input: HTMLInputElement,
  next: HTMLElement | null,
  manual = true
) => {
  results.querySelectorAll('[role=option]').forEach((option) => {
    option.setAttribute('aria-selected', String(option === next));
  });
  if (next) {
    next.toggleAttribute('data-chosen', manual);
    input.setAttribute('aria-activedescendant', next.id);
    next.scrollIntoView({ block: 'nearest' });
  } else input.removeAttribute('aria-activedescendant');
};

const show = (ui: NonNullable<ReturnType<typeof parts>>, { hits, state }: Index, keep = false) => {
  const { input, results, note } = ui;
  const chosen = keep
    ? results.querySelector('[aria-selected=true][data-chosen]')?.getAttribute('href')
    : null;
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
  const found = matches.slice(0, 24);
  const at = chosen ? matches.findIndex((hit) => hit.href === chosen) : -1;
  if (at >= found.length) found[found.length - 1] = matches[at];
  const groups = new Map<string, Hit[]>();
  found.forEach((hit) => groups.set(hit.group, [...(groups.get(hit.group) ?? []), hit]));
  let index = 0;
  let selected: HTMLAnchorElement | undefined;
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
          if (hit.href === chosen) selected = option;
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
  choose(
    results,
    input,
    selected ?? results.querySelector<HTMLElement>('[role=option]'),
    !!selected
  );
};

const open = async () => {
  const ui = parts();
  if (!ui || ui.dialog.open) return;
  document.querySelector<HTMLDialogElement>('dialog[data-site-menu][open]')?.close();
  ui.dialog.showModal();
  ui.input.select();
  let index: Index = { hits: JSON.parse(ui.dialog.dataset.pages!), state: 'loading' };
  const render = () => show(ui, index);
  ui.input.oninput = render;
  render();
  const active = () => ui.dialog.isConnected && ui.dialog.open && ui.input.oninput === render;
  const update = (next: Index) => {
    if (!active()) return;
    index = next.hits.length ? next : { ...next, hits: index.hits };
    if (ui.input.value.trim()) show(ui, index, true);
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
  if (!(event.target instanceof Element)) return;
  const option = event.target.closest<HTMLElement>('.finder-results [role=option]');
  const ui = option && parts();
  if (ui && option.getAttribute('aria-selected') !== 'true') choose(ui.results, ui.input, option);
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
    choose(ui.results, ui.input, options[(at + step + options.length) % options.length] ?? null);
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
