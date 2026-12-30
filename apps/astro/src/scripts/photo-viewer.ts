import { slowLink } from '~/components/home/room-settings';
import { ownSwipes, sideways as across } from '~/utils/own-swipes';
import { pressed } from '~/utils/pressed';

const still = window.matchMedia('(prefers-reduced-motion: reduce)');
const swipeDistance = 48;

export const connectViewer = (root: HTMLElement, tiles: HTMLElement[]) => {
  const viewer = root.querySelector<HTMLDialogElement>('[data-photo-viewer]');
  if (!viewer) return;
  const part = <T extends HTMLElement = HTMLElement>(name: string) =>
    viewer.querySelector<T>(`[data-viewer-${name}]`)!;
  const stage = part('stage');
  const image = part<HTMLImageElement>('image');
  const error = part('error');
  const link = part<HTMLAnchorElement>('link');
  const words = viewer.querySelector<HTMLElement>('.photo-viewer-words')!;
  const requests = new Map<number, HTMLImageElement>();
  let loading: AbortController | undefined;
  let current = 0;
  let closing = false;

  const visible = () =>
    tiles.flatMap((tile, index) => (tile.hidden || tile.dataset.failed === 'gone' ? [] : [index]));
  const pictureOf = (index: number) => tiles[index].querySelector<HTMLImageElement>('img')!;
  const loaded = (picture: HTMLImageElement) => picture.complete && picture.naturalWidth > 0;

  const discard = (index: number) => {
    requests.get(index)?.removeAttribute('src');
    requests.delete(index);
  };

  const request = (index: number) => {
    const known = requests.get(index);
    if (known) return known;
    const source = new URL(pictureOf(index).src);
    source.searchParams.set('name', 'large');
    const large = new Image();
    large.referrerPolicy = 'no-referrer';
    large.decoding = 'async';
    large.src = source.href;
    requests.set(index, large);
    large.addEventListener(
      'error',
      () => {
        if (requests.get(index) === large) requests.delete(index);
      },
      { once: true }
    );
    return large;
  };

  const showImage = (index: number) => {
    loading?.abort();
    loading = new AbortController();
    const small = pictureOf(index);
    const ratio = Number(small.getAttribute('width')) / Number(small.getAttribute('height'));
    const large = request(index);
    const settle = (failed: boolean) => {
      delete viewer.dataset.loading;
      if (!failed) image.src = large.src;
      else if (!loaded(image)) {
        error.hidden = false;
        image.hidden = true;
      }
    };
    error.hidden = true;
    image.hidden = false;
    image.alt = small.alt;
    image.style.setProperty('--ratio', String(ratio));
    if (loaded(large)) return settle(false);
    viewer.dataset.loading = '';
    image.src = loaded(small) ? small.currentSrc : small.src;
    const options = { once: true, signal: loading.signal };
    large.addEventListener('load', () => settle(false), options);
    large.addEventListener('error', () => settle(true), options);
  };

  const show = (index: number) => {
    const tile = tiles[index];
    const order = visible();
    const place = order.indexOf(index);
    const nearby = new Set([index]);
    if (!slowLink() && order.length > 1) {
      for (const step of [1, -1]) nearby.add(order[(place + step + order.length) % order.length]);
    }
    for (const key of requests.keys()) if (!nearby.has(key)) discard(key);
    current = index;
    showImage(index);
    for (const key of nearby) if (key !== current) request(key);
    part('name').textContent = tile.querySelector('.photo-name')?.textContent ?? '';
    part('event').textContent = tile.dataset.event
      ? (tile.querySelector('.photo-event')?.textContent?.trim() ?? '')
      : '';
    part('date').textContent = tile.dataset.shotOn ?? '';
    part('caption').textContent = tile.dataset.caption ?? '';
    words.scrollTop = 0;
    link.href = tile.dataset.post!;
    part('position').textContent = (viewer.dataset.position ?? '')
      .replace('{n}', String(place + 1))
      .replace('{total}', String(order.length));
    viewer.toggleAttribute('data-single', order.length < 2);
  };

  const morph = async (from: HTMLElement | null, to: () => HTMLElement | null, run: () => void) => {
    if (still.matches || !document.startViewTransition) {
      run();
      return;
    }
    const names: HTMLElement[] = [];
    const name = (element: HTMLElement | null) => {
      if (!element) return;
      element.style.viewTransitionName = 'photo';
      names.push(element);
    };
    name(from);
    const transition = document.startViewTransition(async () => {
      if (from) from.style.viewTransitionName = '';
      run();
      const target = to();
      name(target);
      if (target === image)
        await Promise.race([
          image.decode().catch(() => {}),
          new Promise((resolve) => setTimeout(resolve, 120))
        ]);
    });
    await transition.finished.catch(() => {});
    names.forEach((element) => (element.style.viewTransitionName = ''));
  };

  const open = (index: number) => {
    const small = pictureOf(index);
    return morph(
      loaded(small) ? small : null,
      () => image,
      () => {
        show(index);
        viewer.showModal();
      }
    );
  };

  const close = async () => {
    if (closing || !viewer.open) return;
    closing = true;
    const tile = tiles[current];
    const back = () => {
      viewer.close();
      loading?.abort();
      for (const index of requests.keys()) discard(index);
      image.removeAttribute('src');
      delete viewer.dataset.loading;
      const { top, bottom } = tile.getBoundingClientRect();
      if (top < 80 || bottom > window.innerHeight)
        tile.scrollIntoView({ block: 'center', behavior: 'instant' });
      tile.querySelector('a')?.focus({ preventScroll: true });
    };
    await morph(
      image.hidden ? null : image,
      () => (loaded(pictureOf(current)) ? pictureOf(current) : null),
      back
    );
    closing = false;
  };

  const step = (direction: number) => {
    const order = visible();
    if (order.length < 2) return;
    show(order[(order.indexOf(current) + direction + order.length) % order.length]);
  };

  tiles.forEach((tile, index) => {
    const anchor = tile.querySelector('a');
    anchor?.setAttribute('aria-haspopup', 'dialog');
    anchor?.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      pressed(anchor, () => open(index));
    });
  });
  viewer
    .querySelectorAll<HTMLElement>('[data-viewer-step]')
    .forEach((button) =>
      button.addEventListener('click', () => step(Number(button.dataset.viewerStep)))
    );
  part('close').addEventListener('click', () => pressed(part('close'), close));
  viewer.addEventListener('cancel', (event) => {
    event.preventDefault();
    void close();
  });
  viewer.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowLeft') step(-1);
    else if (event.key === 'ArrowRight') step(1);
    else return;
    event.preventDefault();
  });

  let start: { x: number; y: number; id: number } | null = null;
  let swiped = false;
  const zoomed = () => (window.visualViewport?.scale ?? 1) > 1.01;
  ownSwipes(stage, undefined, (...move) => !zoomed() && across(...move));
  const settleBack = () => {
    const shift = image.style.translate;
    image.style.translate = '';
    if (shift && !still.matches)
      image.animate([{ translate: shift }, { translate: '0' }], {
        duration: 250,
        easing: 'cubic-bezier(0.2, 0, 0, 1)'
      });
  };
  stage.addEventListener('click', (event) => {
    if (event.target !== image && !swiped) void close();
    swiped = false;
  });
  stage.addEventListener('pointerdown', (event) => {
    swiped = false;
    if (event.pointerType === 'mouse' || zoomed()) return;
    if (start) {
      start = null;
      settleBack();
      return;
    }
    start = { x: event.clientX, y: event.clientY, id: event.pointerId };
  });
  stage.addEventListener('pointermove', (event) => {
    if (!start || event.pointerId !== start.id || still.matches) return;
    const shift = event.clientX - start.x;
    if (Math.abs(shift) > Math.abs(event.clientY - start.y)) image.style.translate = `${shift}px 0`;
  });
  stage.addEventListener('pointercancel', () => {
    start = null;
    settleBack();
  });
  stage.addEventListener('pointerup', (event) => {
    if (!start || event.pointerId !== start.id) return;
    const shift = event.clientX - start.x;
    const sideways = Math.abs(shift) > Math.abs(event.clientY - start.y);
    start = null;
    if (!sideways || Math.abs(shift) < swipeDistance || visible().length < 2) {
      settleBack();
      return;
    }
    swiped = true;
    const direction = shift < 0 ? 1 : -1;
    image.style.translate = '';
    step(direction);
    if (!still.matches)
      image.animate(
        [
          { translate: `${direction * stage.clientWidth * 0.6}px 0`, opacity: 0 },
          { translate: '0' }
        ],
        { duration: 250, easing: 'cubic-bezier(0.2, 0, 0, 1)' }
      );
  });
};
