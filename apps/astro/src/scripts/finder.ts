import { fold } from '~/utils/fold';

type Hit = { group: string; title: string; detail?: string; href: string; words?: string };

const sources = new Map<string, Promise<Hit[]>>();
const ready = new Map<string, Hit[]>();
const load = (url: string) => {
  const known = sources.get(url);
  if (known) return known;
  const request = fetch(url).then((response) => {
    if (!response.ok) throw new Error(String(response.status));
    return response.json() as Promise<Hit[]>;
  });
  request.then(
    (hits) => ready.set(url, hits),
    () => sources.delete(url)
  );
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

const choose = (results: HTMLElement, input: HTMLInputElement, next: HTMLElement | null) => {
  results.querySelectorAll('[role=option]').forEach((option) => {
    option.setAttribute('aria-selected', String(option === next));
  });
  if (next) {
    input.setAttribute('aria-activedescendant', next.id);
    next.scrollIntoView({ block: 'nearest' });
  } else input.removeAttribute('aria-activedescendant');
};

const show = () => {
  const ui = parts();
  if (!ui) return;
  const { dialog, input, results, note } = ui;
  const url = dialog.dataset.source!;
  const query = input.value;
  const loaded = ready.get(url);
  const hits: Hit[] = loaded ?? JSON.parse(dialog.dataset.pages!);
  let failed = false;
  if (!loaded)
    load(url).then(show, () => {
      failed = true;
      note.textContent = note.dataset.failed!;
    });
  const terms = fold(query).split(/\s+/).filter(Boolean);
  const first = hits[0]?.group;
  const found = terms.length
    ? hits
        .map((hit) => ({ hit, value: score(hit, terms) }))
        .filter(({ value }) => value > 0)
        .sort((a, b) => b.value - a.value)
        .slice(0, 24)
        .map(({ hit }) => hit)
    : hits.filter(({ group }) => group === first);
  const groups = new Map<string, Hit[]>();
  found.forEach((hit) => groups.set(hit.group, [...(groups.get(hit.group) ?? []), hit]));
  let index = 0;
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
  if (!failed)
    note.textContent = loaded
      ? found.length
        ? ''
        : note.dataset.none!.replace('{q}', query.trim())
      : terms.length
        ? note.dataset.loading!
        : '';
  choose(results, input, results.querySelector<HTMLElement>('[role=option]'));
};

const open = () => {
  const ui = parts();
  if (!ui || ui.dialog.open) return;
  document.querySelector<HTMLDialogElement>('dialog[data-site-menu][open]')?.close();
  ui.dialog.showModal();
  ui.input.select();
  show();
};

document.addEventListener('click', (event) => {
  if (event.target instanceof Element && event.target.closest('[data-open-finder]')) open();
});
document.addEventListener('pointerover', (event) => {
  if (!(event.target instanceof Element) || !event.target.closest('[data-open-finder]')) return;
  const source = parts()?.dialog.dataset.source;
  if (source) load(source).catch(() => {});
});
document.addEventListener('input', (event) => {
  if (event.target instanceof Element && event.target.matches('[data-finder-input]')) show();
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
    open();
    return;
  }
  const ui = parts();
  if (!ui?.dialog.open || event.isComposing) return;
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
  const source = parts()?.dialog.dataset.source;
  if (source) load(source).catch(() => {});
};
if ('requestIdleCallback' in window) requestIdleCallback(warm, { timeout: 6000 });
else setTimeout(warm, 3000);
nameKey();
