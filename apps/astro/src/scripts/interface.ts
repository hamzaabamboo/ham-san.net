import { slowLink } from '~/components/home/room-settings';
import type { Languages } from '~/i18n/ui';
import { daylightAt, fieldColour, type Daylight, type RoomModelName } from '~/utils/corners';
import type { HobbyObject } from '~/utils/hobby-object';
import { scrolledInto } from '~/utils/page-scroll';
import {
  aboutStill,
  frontStill,
  hobbyStill,
  missingStill,
  modelStill,
  openingStill
} from '~/utils/stills';

const bar = () => document.getElementById('main-nav');
let clips: IntersectionObserver | undefined;
const prepareClips = () => {
  clips?.disconnect();
  const videos = document.querySelectorAll<HTMLVideoElement>('video[data-clip]');
  if (!videos.length) return;
  if (slowLink() || !('IntersectionObserver' in window)) {
    const lead = document.querySelector<HTMLImageElement>('[data-gallery-slide] img');
    if (lead) videos.forEach((video) => (video.poster = lead.currentSrc || lead.src));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting || !(target instanceof HTMLVideoElement)) continue;
        observer.unobserve(target);
        if (target.paused && !target.readyState) target.preload = 'metadata';
      }
    },
    { rootMargin: '160px 0px' }
  );
  clips = observer;
  videos.forEach((video) => observer.observe(video));
};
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

const scenes = ['room-model', 'front-still', 'hobby-still', 'missing-still']
  .map((name) => `img[data-${name}]`)
  .join();
const lightPictures = (root: ParentNode, now: Daylight) => {
  root.querySelectorAll<HTMLImageElement>(scenes).forEach((image) => {
    const { roomModel, hobbyStill: hobby } = image.dataset;
    const { src, srcset } = roomModel
      ? modelStill(roomModel as RoomModelName, now)
      : hobby
        ? hobbyStill(hobby as HobbyObject, now)
        : 'missingStill' in image.dataset
          ? missingStill(now)
          : frontStill(now);
    if (image.getAttribute('src') === src) return;
    if (roomModel === 'about') {
      const locale = document.documentElement.lang as Languages;
      image.parentElement
        ?.querySelectorAll<HTMLSourceElement>('[data-about-still]')
        .forEach((source) => {
          source.srcset = aboutStill(now, locale, source.dataset.aboutStill === 'wide');
        });
    }
    image.previousElementSibling?.setAttribute('srcset', srcset);
    image.src = src;
  });
};
const light = () => {
  const now = daylightAt();
  document.documentElement.dataset.light = now;
  document
    .querySelectorAll<HTMLSourceElement>('.front-opening [data-furnished]')
    .forEach((source) => {
      const srcset = openingStill(now, source.dataset.furnished !== 'all', true);
      if (source.getAttribute('srcset') !== srcset) source.srcset = srcset;
    });
  lightPictures(document, now);
  document.querySelectorAll<HTMLTemplateElement>('template[data-still]').forEach((still) => {
    lightPictures(still.content, now);
  });
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', fieldColour[now]);
};
window.setInterval(light, 60_000);

let leftAt = 0;
document.addEventListener('astro:before-preparation', () => {
  delete document.documentElement.dataset.pageArrived;
});
document.addEventListener('astro:before-swap', () => {
  clips?.disconnect();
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
    if (language?.origin === location.origin && !language.hash) language.search = location.search;
  },
  { capture: true }
);

const dialog = (name: string) => document.querySelector<HTMLDialogElement>(`dialog[data-${name}]`);

document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;
  const opener = event.target.closest<HTMLElement>('[data-open-menu]');
  const menu = dialog('site-menu');
  if (opener && menu) {
    const pictures = menu.querySelector<HTMLTemplateElement>('[data-menu-pictures]');
    if (pictures) {
      lightPictures(pictures.content, daylightAt());
      pictures.replaceWith(pictures.content);
    }
    menu.showModal();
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
  prepareClips();
  updateBar();
  light();
});
updateBar();
light();
