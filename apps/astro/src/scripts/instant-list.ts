import { fold } from '~/utils/fold';

type Entry = { element: HTMLElement; words: string; facets: Map<string, string[]> };

const still = window.matchMedia('(prefers-reduced-motion: reduce)');
const fine = window.matchMedia('(hover: hover) and (pointer: fine)');

export const connect = (root: HTMLElement) => {
  if (root.dataset.instantReady !== undefined) return;
  root.dataset.instantReady = '';
  const search = root.querySelector<HTMLInputElement>('[data-instant-search]');
  const options = Array.from(root.querySelectorAll<HTMLElement>('[data-facet]'));
  const counters = root.querySelectorAll<HTMLElement>('[data-instant-count]');
  const status = root.querySelector<HTMLElement>('[data-instant-status]');
  const empty = root.querySelector<HTMLElement>('[data-instant-empty]');
  const clears = root.querySelectorAll<HTMLElement>('[data-instant-clear]');
  const groups = Array.from(root.querySelectorAll<HTMLElement>('[data-instant-group]'));
  const names = Array.from(new Set(options.map((option) => option.dataset.facet!)));
  const entries: Entry[] = Array.from(root.querySelectorAll<HTMLElement>('[data-item]')).map(
    (element) => ({
      element,
      words: fold(element.dataset.words ?? element.textContent ?? ''),
      facets: new Map(
        names.map((name) => [
          name,
          (element.getAttribute(`data-${name}`) ?? '').split('|').filter(Boolean)
        ])
      )
    })
  );
  const chosen = new Map<string, string>();
  const address = new URL(location.href);
  for (const name of names) {
    const value = address.searchParams.get(name);
    if (value) chosen.set(name, value);
  }
  if (search) search.value = address.searchParams.get('q') ?? search.value;

  const fits = (entry: Entry, terms: string[], skip?: string) =>
    terms.every((term) => entry.words.includes(term)) &&
    names.every(
      (name) =>
        name === skip || !chosen.has(name) || entry.facets.get(name)!.includes(chosen.get(name)!)
    );

  const render = () => {
    const terms = fold(search?.value ?? '')
      .split(/\s+/)
      .filter(Boolean);
    let shown = 0;
    for (const entry of entries) {
      const visible = fits(entry, terms);
      entry.element.hidden = !visible;
      if (visible) shown += 1;
    }
    for (const option of options) {
      const { facet, value = '' } = option.dataset;
      const matches = value
        ? entries.filter(
            (entry) => entry.facets.get(facet!)!.includes(value) && fits(entry, terms, facet)
          ).length
        : entries.filter((entry) => fits(entry, terms, facet)).length;
      const active = (chosen.get(facet!) ?? '') === value;
      option.setAttribute(option.tagName === 'A' ? 'aria-current' : 'aria-pressed', String(active));
      option.toggleAttribute('data-none', matches === 0 && !active);
      const count = option.querySelector('[data-facet-count]');
      if (count) count.textContent = String(matches);
    }
    for (const group of groups) {
      const visible = group.querySelectorAll('[data-item]:not([hidden])').length;
      group.hidden = visible === 0;
      group.querySelectorAll('[data-group-count]').forEach((count) => {
        count.textContent = String(visible);
      });
    }
    counters.forEach((counter) => {
      counter.textContent = String(shown);
    });
    if (status)
      status.textContent =
        shown === 1 && status.dataset.one
          ? status.dataset.one
          : (status.dataset.template ?? '{n}').replace('{n}', String(shown));
    if (empty) empty.hidden = shown > 0;
    const filtered = terms.length > 0 || chosen.size > 0;
    clears.forEach((clear) => {
      clear.hidden = !filtered;
    });
    root.toggleAttribute('data-filtered', filtered);
    root.dispatchEvent(new CustomEvent('instant:change', { detail: { shown, filtered } }));
  };

  const remember = () => {
    const url = new URL(location.href);
    for (const name of names) {
      const value = chosen.get(name);
      if (value) url.searchParams.set(name, value);
      else url.searchParams.delete(name);
    }
    const query = search?.value.trim();
    if (query) url.searchParams.set('q', query);
    else url.searchParams.delete('q');
    history.replaceState(history.state, '', url);
  };

  const move = () => {
    remember();
    if (still.matches || !document.startViewTransition) {
      render();
      return;
    }
    const near = entries.filter(({ element }) => {
      if (element.hidden) return false;
      const { top, bottom } = element.getBoundingClientRect();
      return bottom > -200 && top < window.innerHeight + 200;
    });
    const label = (list: Entry[]) =>
      list.slice(0, 40).forEach(({ element }) => {
        element.style.viewTransitionName = `item-${entries.findIndex((entry) => entry.element === element)}`;
      });
    label(near);
    document.documentElement.dataset.filtering = '';
    const transition = document.startViewTransition(() => {
      render();
      label(entries.filter(({ element }) => !element.hidden && !element.style.viewTransitionName));
    });
    transition.finished.finally(() => {
      delete document.documentElement.dataset.filtering;
      entries.forEach(({ element }) => {
        element.style.viewTransitionName = '';
      });
    });
  };

  options.forEach((option) =>
    option.addEventListener('click', (event) => {
      if (event instanceof MouseEvent && (event.metaKey || event.ctrlKey || event.shiftKey)) return;
      event.preventDefault();
      event.stopPropagation();
      const { facet, value = '' } = option.dataset;
      if (!value || chosen.get(facet!) === value) chosen.delete(facet!);
      else chosen.set(facet!, value);
      move();
    })
  );
  clears.forEach((clear) =>
    clear.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      chosen.clear();
      if (search) search.value = '';
      move();
      if (fine.matches) search?.focus({ preventScroll: true });
    })
  );
  search?.addEventListener('input', () => {
    render();
    remember();
  });
  search?.form?.addEventListener('submit', (event) => event.preventDefault());
  search?.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !search.value) return;
    event.preventDefault();
    search.value = '';
    render();
    remember();
  });
  render();
};

const start = () => document.querySelectorAll<HTMLElement>('[data-instant-list]').forEach(connect);
document.addEventListener('astro:page-load', start);
start();
