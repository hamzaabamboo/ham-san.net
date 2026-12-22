import { cornerImage, daylightAt, type Corner } from '~/utils/corners';

const still = window.matchMedia('(prefers-reduced-motion: reduce)');
const fine = window.matchMedia('(hover: hover) and (pointer: fine)');

const bar = () => document.getElementById('main-nav');
let ticking = false;
const updateBar = () => {
  ticking = false;
  bar()?.classList.toggle('scrolled', window.scrollY > 24);
};
window.addEventListener(
  'scroll',
  () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(updateBar);
  },
  { passive: true }
);

const light = () => {
  const now = daylightAt();
  document.querySelectorAll<HTMLImageElement>('img[data-corner-image]').forEach((image) => {
    const { src, srcset } = cornerImage(image.dataset.cornerImage as Corner, now);
    if (image.getAttribute('src') === src) return;
    image.srcset = srcset;
    image.src = src;
  });
};
window.setInterval(light, 60_000);

let lean = 0;
document.addEventListener(
  'pointermove',
  (event) => {
    if (still.matches || !fine.matches || lean) return;
    lean = requestAnimationFrame(() => {
      lean = 0;
      const view = document.querySelector<HTMLElement>('.masthead-view');
      if (!view || window.scrollY > view.offsetHeight) return;
      view.style.setProperty('--lean-x', (0.5 - event.clientX / window.innerWidth).toFixed(3));
      view.style.setProperty('--lean-y', (0.5 - event.clientY / window.innerHeight).toFixed(3));
    });
  },
  { passive: true }
);

const showCorner = (menu: HTMLElement, corner: string) =>
  menu.querySelectorAll<HTMLElement>('[data-menu-view]').forEach((view) => {
    view.toggleAttribute('data-shown', view.dataset.menuView === corner);
  });

const dialog = (name: string) => document.querySelector<HTMLDialogElement>(`dialog[data-${name}]`);

document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;
  const opener = event.target.closest<HTMLElement>('[data-open-menu]');
  const menu = dialog('site-menu');
  if (opener && menu) {
    menu.showModal();
    menu.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((image) => {
      image.loading = 'eager';
    });
    return;
  }
  const closer = event.target.closest('[data-close-dialog]');
  if (closer) closer.closest('dialog')?.close();
  else if (
    event.target instanceof HTMLDialogElement &&
    event.target.hasAttribute('data-light-dismiss')
  )
    event.target.close();

  const link = event.target.closest<HTMLAnchorElement>('a[href]');
  if (
    !link ||
    event.defaultPrevented ||
    event.button ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    link.target ||
    link.origin !== location.origin ||
    (link.pathname === location.pathname && link.search === location.search)
  )
    return;
  link.dataset.pending = '';
});

const settle = () =>
  document
    .querySelectorAll('[data-pending]')
    .forEach((link) => link.removeAttribute('data-pending'));
window.addEventListener('pageshow', settle);

const preview = (event: Event) => {
  if (!(event.target instanceof Element)) return;
  const link = event.target.closest<HTMLElement>('[data-menu-corner]');
  const menu = link?.closest<HTMLElement>('dialog');
  if (link && menu) showCorner(menu, link.dataset.menuCorner!);
};
document.addEventListener('pointerover', preview);
document.addEventListener('focusin', preview);

document.addEventListener('astro:page-load', () => {
  settle();
  updateBar();
  light();
});
updateBar();
light();
