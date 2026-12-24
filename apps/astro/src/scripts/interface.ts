import {
  cornerImage,
  daylightAt,
  fieldColour,
  frontStill,
  roomModelImage,
  type Corner,
  type RoomModelName
} from '~/utils/corners';

const bar = () => document.getElementById('main-nav');
const phone = window.matchMedia('(max-width: 720px)');
let ticking = false;
let lastY = 0;
const updateBar = () => {
  ticking = false;
  const y = Math.max(0, window.scrollY);
  bar()?.classList.toggle('scrolled', y > 24);
  if (y > 200 && Math.abs(y - lastY) < 8) return;
  document.documentElement.toggleAttribute('data-bar-away', phone.matches && y > 200 && y > lastY);
  lastY = y;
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
  document.documentElement.dataset.light = now;
  document.querySelectorAll<HTMLImageElement>('img[data-room-model]').forEach((image) => {
    const src = roomModelImage(image.dataset.roomModel as RoomModelName, now);
    if (image.getAttribute('src') !== src) image.src = src;
  });
  document.querySelectorAll<HTMLImageElement>('img[data-front-still]').forEach((image) => {
    const { src, srcset } = frontStill(now);
    if (image.getAttribute('src') === src) return;
    image.srcset = srcset;
    image.src = src;
  });
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', fieldColour[now]);
  document.querySelectorAll<HTMLImageElement>('img[data-corner-image]').forEach((image) => {
    const { src, srcset } = cornerImage(image.dataset.cornerImage as Corner, now);
    if (image.getAttribute('src') === src) return;
    image.srcset = srcset;
    image.src = src;
  });
};
window.setInterval(light, 60_000);

const scrolledInto = () => {
  const page = document.querySelector('.shell-main');
  return Math.max(0, -(page?.getBoundingClientRect().top ?? 0));
};
let leftAt = 0;
document.addEventListener('astro:before-preparation', () => {
  delete document.documentElement.dataset.pageArrived;
});
document.addEventListener('astro:before-swap', () => {
  leftAt = scrolledInto();
});
document.addEventListener('astro:after-swap', () => {
  const { dataset, style } = document.documentElement;
  dataset.pageArrived = '';
  style.setProperty('--left-at', `${leftAt}px`);
  style.setProperty('--opened-at', `${scrolledInto()}px`);
});

const showCorner = (menu: HTMLElement, corner: string) =>
  menu.querySelectorAll<HTMLElement>('[data-menu-view]').forEach((view) => {
    view.toggleAttribute('data-shown', view.dataset.menuView === corner);
  });

document.addEventListener(
  'click',
  (event) => {
    if (!(event.target instanceof Element)) return;
    const language = event.target.closest<HTMLAnchorElement>('a[hreflang]');
    if (language?.origin === location.origin) language.search = location.search;
  },
  { capture: true }
);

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
