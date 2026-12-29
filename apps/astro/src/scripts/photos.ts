import '~/scripts/instant-list';
import { photoCount, type PhotoCountCopy } from '~/utils/photo-count';
import { connectViewer } from '~/scripts/photo-viewer';
import { photoAddress, type PhotoFacet } from '~/utils/photo-gallery';

const connectLinks = (root: HTMLElement) => {
  const links = root.querySelectorAll<HTMLAnchorElement>('a[data-facet]');
  const languages = document.querySelectorAll<HTMLAnchorElement>('a[hreflang]');
  const search = root.querySelector('.photos-search label');
  let previous = location.search;

  return () => {
    if (!root.isConnected || previous === location.search) return;
    previous = location.search;
    const params = new URLSearchParams(previous);
    const address = photoAddress(location.pathname.replace(/\/$/, ''), params);
    links.forEach((link) => {
      link.href = address(link.dataset.facet as PhotoFacet, link.dataset.value ?? '');
    });
    languages.forEach((link) => {
      if (link.origin === location.origin && !link.hash) link.search = previous;
    });
    if (!search) return;
    root.querySelectorAll('.photos-search input[type="hidden"]').forEach((input) => input.remove());
    const fields = document.createDocumentFragment();
    for (const [name, value] of params) {
      if (name === 'q' || !value) continue;
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = name;
      input.value = value;
      fields.append(input);
    }
    search.before(fields);
  };
};

const connectStatus = (root: HTMLElement, tiles: HTMLElement[]) => {
  const status = root.querySelector<HTMLElement>('[data-photos-status]');
  const copy: PhotoCountCopy = JSON.parse(status?.dataset.copy ?? 'null');
  const menus = root.querySelectorAll<HTMLElement>('[data-photo-menu]');
  const updateLinks = connectLinks(root);

  return () => {
    const shown = tiles.filter((tile) => !tile.hidden && tile.dataset.failed !== 'gone');
    const posts = new Set(shown.map((tile) => tile.dataset.post)).size;
    if (status)
      status.textContent = photoCount(document.documentElement.lang, copy, shown.length, posts);
    menus.forEach((menu) => {
      const value = menu.querySelector<HTMLElement>('[data-photo-menu-value]');
      const chosen = menu.querySelector('[data-value]:not([data-value=""])[aria-current="true"]');
      menu.toggleAttribute('data-chosen', !!chosen);
      if (!value) return;
      value.textContent = chosen
        ? (chosen.querySelector('[data-photo-option-name]')?.textContent?.trim() ?? '')
        : String(menu.querySelectorAll('[data-value]:not([data-value=""], [data-none])').length);
    });
    updateLinks();
  };
};

const connectMenus = (root: HTMLElement, signal: AbortSignal) => {
  const opened = () => root.querySelector<HTMLDetailsElement>('[data-photo-menu][open]');
  document.addEventListener(
    'click',
    (event) => {
      const menu = opened();
      if (!menu || !(event.target instanceof Element)) return;
      if (event.target.closest('[data-facet]') && menu.contains(event.target)) {
        menu.open = false;
        menu.querySelector('summary')?.focus({ preventScroll: true });
      } else if (!menu.contains(event.target)) menu.open = false;
    },
    { capture: true, signal }
  );
  root.addEventListener('keydown', (event) => {
    const menu = opened();
    if (event.key !== 'Escape' || !menu) return;
    event.preventDefault();
    menu.open = false;
    menu.querySelector('summary')?.focus();
  });
  root.addEventListener('focusout', (event) => {
    const menu = opened();
    if (menu && event.relatedTarget instanceof Node && !menu.contains(event.relatedTarget))
      menu.open = false;
  });
};

const connectImages = (root: HTMLElement, tiles: HTMLElement[], update: () => void) => {
  const missing = root.querySelector<HTMLElement>('[data-photo-wall]')?.dataset.missing ?? '';
  let loaded = 0;
  let failed = 0;
  const fail = (image: HTMLImageElement) => {
    const tile = image.closest<HTMLElement>('[data-item]');
    if (!tile || tile.dataset.failed) return;
    const unseen = image.getBoundingClientRect().top > window.innerHeight;
    failed += 1;
    tile.dataset.failed = unseen && loaded > failed * 4 ? 'gone' : 'kept';
    image.hidden = true;
    image.parentElement?.append(missing);
    tile.querySelector('.photo-words')?.removeAttribute('aria-hidden');
    update();
  };
  for (const tile of tiles) {
    const image = tile.querySelector('img');
    if (!image) continue;
    if (image.complete && image.naturalWidth) loaded += 1;
    else if (image.complete && image.currentSrc && !image.naturalWidth) fail(image);
    else image.addEventListener('load', () => (loaded += 1), { once: true });
    image.addEventListener('error', () => fail(image), { once: true });
  }
  root.addEventListener('contextmenu', (event) => {
    if (event.target instanceof HTMLImageElement) event.preventDefault();
  });
  root.addEventListener('dragstart', (event) => event.preventDefault());
};

let leaving = new AbortController();

const mount = () => {
  const root = document.querySelector<HTMLElement>('[data-photos]');
  if (!root || root.dataset.ready !== undefined) return;
  root.dataset.ready = '';
  leaving.abort();
  leaving = new AbortController();
  const tiles = Array.from(root.querySelectorAll<HTMLElement>('[data-item]'));
  const update = connectStatus(root, tiles);
  root.addEventListener('instant:change', () => queueMicrotask(update));
  connectMenus(root, leaving.signal);
  connectImages(root, tiles, update);
  connectViewer(root, tiles);
  update();

  const row = root.querySelector<HTMLElement>('.chip-row');
  const person = row?.querySelector<HTMLElement>('.chip[aria-current="true"]');
  if (row && person) row.scrollLeft = person.offsetLeft - row.clientWidth / 3;

  root.querySelector('[data-photos-top]')?.addEventListener('click', (event) => {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches)
      root.querySelector<HTMLElement>('[data-instant-search]')?.focus({ preventScroll: true });
  });
};

document.addEventListener('astro:before-swap', () => leaving.abort());
document.addEventListener('astro:page-load', mount);
mount();
