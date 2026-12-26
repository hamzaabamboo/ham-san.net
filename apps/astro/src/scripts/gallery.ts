import { getCarouselKeyAction } from '~/components/ui/carousel-motion';

const still = window.matchMedia('(prefers-reduced-motion: reduce)');

const connectTrack = (track: HTMLElement, onChange: (index: number) => void) => {
  const slides = Array.from(track.children) as HTMLElement[];
  let current = -1;
  let destination = 0;
  let held = false;
  let release = 0;

  const restingPlace = (slide: HTMLElement) =>
    slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2;
  const nearest = () =>
    slides.reduce(
      (best, slide, index) =>
        Math.abs(restingPlace(slide) - track.scrollLeft) <
        Math.abs(restingPlace(slides[best]) - track.scrollLeft)
          ? index
          : best,
      0
    );
  const show = (index: number) => {
    destination = restingPlace(slides[index]);
    if (index === current) return;
    current = index;
    slides.forEach((slide, position) => {
      const active = position === index;
      slide.toggleAttribute('data-current', active);
      slide.setAttribute('aria-hidden', String(!active));
      if (slide.matches('a')) slide.tabIndex = active ? 0 : -1;
      if (Math.abs(position - index) < 2)
        slide.querySelectorAll('img').forEach((image) => (image.loading = 'eager'));
    });
    onChange(index);
  };
  const free = () => {
    held = false;
    window.clearTimeout(release);
  };
  const go = (index: number, instant = false) => {
    const target = (index + slides.length) % slides.length;
    window.clearTimeout(release);
    held = true;
    show(target);
    track.scrollTo({
      left: destination,
      behavior: instant || still.matches ? 'instant' : 'smooth'
    });
    release = window.setTimeout(free, 900);
  };

  const resize = () => {
    if (current >= 0 && track.clientWidth && restingPlace(slides[current]) !== destination)
      go(current, true);
  };

  track.addEventListener(
    'scroll',
    () => {
      resize();
      if (!held && track.clientWidth) show(nearest());
    },
    { passive: true }
  );
  track.addEventListener('scrollend', free);
  track.addEventListener('pointerdown', free, { passive: true });
  track.addEventListener('wheel', free, { passive: true });
  return { go, show, slides, resize, index: () => current };
};

const pictureIn = (slide: HTMLElement) => slide.querySelector('img') ?? slide;

const morph = (before: HTMLElement, after: HTMLElement, change: () => void) => {
  if (still.matches || !document.startViewTransition) {
    change();
    return;
  }
  const page = document.documentElement;
  page.dataset.viewing = '';
  before.style.viewTransitionName = 'gallery-picture';
  const transition = document.startViewTransition(() => {
    before.style.viewTransitionName = '';
    change();
    after.style.viewTransitionName = 'gallery-picture';
  });
  transition.finished.finally(() => {
    after.style.viewTransitionName = '';
    delete page.dataset.viewing;
  });
};

const connect = (root: HTMLElement) => {
  if (root.dataset.ready !== undefined) return;
  const stageTrack = root.querySelector<HTMLElement>('[data-gallery-track]');
  const viewer = root.querySelector<HTMLDialogElement>('dialog[data-gallery-viewer]');
  const viewerTrack = viewer?.querySelector<HTMLElement>('[data-gallery-track]');
  if (!stageTrack || !viewer || !viewerTrack) return;
  const strip = root.querySelector<HTMLElement>('[data-gallery-thumbs]');
  const thumbs = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-gallery-thumb]'));

  const opener = root.querySelector<HTMLButtonElement>('[data-gallery-open]');
  const broken = (index: number) => stage.slides[index]?.dataset.failed !== undefined;

  const report = (scope: Element, index: number) =>
    scope.querySelectorAll('[data-gallery-position]').forEach((position) => {
      position.textContent = String(index + 1);
    });
  const centerThumb = (index: number, instant = false) => {
    const thumb = thumbs[index];
    if (strip?.clientWidth && thumb)
      strip.scrollTo({
        left: thumb.offsetLeft - (strip.clientWidth - thumb.offsetWidth) / 2,
        behavior: instant || still.matches ? 'instant' : 'smooth'
      });
  };
  const stage = connectTrack(stageTrack, (index) => {
    if (!viewer.open) report(root, index);
    if (opener) opener.disabled = stageTrack.children[index].hasAttribute('data-failed');
    thumbs.forEach((thumb, position) =>
      thumb.setAttribute('aria-pressed', String(position === index))
    );
    centerThumb(index);
  });
  const large = connectTrack(viewerTrack, (index) => report(viewer, index));
  const active = () => (viewer.open ? large : stage);
  let stripWidth = strip?.clientWidth;
  const sizes = new ResizeObserver(() => {
    stage.resize();
    large.resize();
    if (strip && strip.clientWidth !== stripWidth) {
      stripWidth = strip.clientWidth;
      centerThumb(stage.index(), true);
    }
  });
  for (const element of [stageTrack, stage.slides[0], viewerTrack, strip]) {
    if (element) sizes.observe(element);
  }
  document.addEventListener('astro:before-swap', () => sizes.disconnect(), { once: true });

  const open = (index: number) => {
    if (viewer.open || broken(index)) return;
    morph(pictureIn(stage.slides[index]), pictureIn(large.slides[index]), () => {
      viewer.showModal();
      large.go(index, true);
    });
  };
  const close = () => {
    if (!viewer.open) return;
    const index = large.index();
    morph(pictureIn(large.slides[index]), pictureIn(stage.slides[index]), () => {
      viewer.close();
      stage.go(index, true);
      report(root, index);
      stage.slides[index].focus({ preventScroll: true });
    });
  };

  stage.slides.forEach((slide, index) =>
    slide.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      if (index === stage.index()) open(index);
      else stage.go(index);
    })
  );
  thumbs.forEach((thumb, index) => thumb.addEventListener('click', () => stage.go(index)));
  root.querySelectorAll('[data-gallery-step]').forEach((button) =>
    button.addEventListener('click', () => {
      const track = active();
      track.go(track.index() + Number((button as HTMLElement).dataset.galleryStep));
    })
  );
  opener?.addEventListener('click', () => open(Math.max(0, stage.index())));
  stageTrack.addEventListener(
    'error',
    () =>
      window.setTimeout(() => {
        if (opener) opener.disabled = broken(stage.index());
      }),
    true
  );
  viewer.querySelector('[data-gallery-close]')?.addEventListener('click', close);
  viewer.addEventListener('cancel', (event) => {
    event.preventDefault();
    close();
  });
  large.slides.forEach((slide) =>
    slide.addEventListener('click', (event) => {
      const picture = slide.querySelector('img');
      if (!picture?.naturalWidth) return close();
      const box = picture.getBoundingClientRect();
      const scale = Math.min(box.width / picture.naturalWidth, box.height / picture.naturalHeight);
      const outside =
        Math.abs(event.clientX - box.left - box.width / 2) > (picture.naturalWidth * scale) / 2 ||
        Math.abs(event.clientY - box.top - box.height / 2) > (picture.naturalHeight * scale) / 2;
      if (outside) close();
    })
  );
  root.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || stage.slides.length < 2) return;
    const action = getCarouselKeyAction(event.key, 'horizontal', 'ltr');
    if (action === null) return;
    event.preventDefault();
    const track = active();
    if (action === 'first') track.go(0);
    else if (action === 'last') track.go(track.slides.length - 1);
    else track.go(track.index() + (action === 'next' ? 1 : -1));
    if (!viewer.open && document.activeElement?.matches('[data-gallery-slide]'))
      stage.slides[stage.index()].focus({ preventScroll: true });
  });

  root.dataset.ready = '';
  stage.show(0);
};

const start = () => document.querySelectorAll<HTMLElement>('[data-gallery]').forEach(connect);
document.addEventListener('astro:page-load', start);
start();
