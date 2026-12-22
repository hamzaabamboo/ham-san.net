import { tokyoTime } from './room-logic';

type RoomHomeLifecycle = { root?: HTMLElement; dispose?: () => void };
const windowWithRoom = window as Window & { __roomHomeLifecycle?: RoomHomeLifecycle };
const lifecycle = windowWithRoom.__roomHomeLifecycle ?? {};
windowWithRoom.__roomHomeLifecycle = lifecycle;
const mount = () => {
  const root = document.querySelector<HTMLElement>('[data-room-home]');
  if (!root || lifecycle.root === root) return;
  lifecycle.dispose?.();
  const enterButton = root.querySelector<HTMLButtonElement>('[data-room-enter]');
  const status = root.querySelector<HTMLElement>('[data-room-status]');
  const timeElement = root.querySelector<HTMLElement>('[data-room-time]');
  if (!enterButton || !status) return;
  lifecycle.root = root;
  let disposed = false;
  let runtimeDispose: (() => void) | undefined;
  const updateClock = () => {
    if (timeElement) timeElement.textContent = tokyoTime();
  };
  updateClock();
  const clockTimer = window.setInterval(updateClock, 30_000);
  const onEnter = async () => {
    if (disposed || runtimeDispose || enterButton.disabled) return;
    enterButton.disabled = true;
    status.textContent = root.dataset.roomLoading ?? '';
    window.clearInterval(clockTimer);
    try {
      const { initRoom } = await import('./room-runtime');
      if (disposed || !root.isConnected) return;
      runtimeDispose = initRoom(root, true);
    } catch {
      status.textContent = root.dataset.roomError ?? '';
      status.dataset.roomStatusError = '';
      enterButton.hidden = true;
    }
  };
  if (root.hasAttribute('data-room-tour')) {
    const sections = Array.from(root.querySelectorAll<HTMLElement>('[data-tour-stop]'));
    const stops = sections.map((section) => section.getAttribute('aria-labelledby') ?? '');
    const reducedMedia = window.matchMedia('(prefers-reduced-motion: reduce)');
    let motionPreference: string | null = null;
    try {
      motionPreference = localStorage.getItem('room-motion');
    } catch {}
    let motionEnabled = motionPreference ? motionPreference === 'on' : !reducedMedia.matches;
    const motionButton = root.querySelector<HTMLButtonElement>('[data-room-motion]');
    const updateMotion = () => {
      root.dataset.roomMotion = motionEnabled ? 'on' : 'off';
      if (!motionButton) return;
      motionButton.setAttribute('aria-pressed', String(motionEnabled));
      motionButton.setAttribute(
        'aria-label',
        motionEnabled ? (root.dataset.roomMotionOn ?? '') : (root.dataset.roomMotionOff ?? '')
      );
      const text = motionButton.querySelector('span');
      if (text) text.textContent = motionButton.ariaLabel;
    };
    const onMotion = () => {
      motionEnabled = !motionEnabled;
      motionPreference = motionEnabled ? 'on' : 'off';
      try {
        localStorage.setItem('room-motion', motionPreference);
      } catch {}
      updateMotion();
    };
    const onMotionPreference = () => {
      if (motionPreference) return;
      motionEnabled = !reducedMedia.matches;
      updateMotion();
    };
    motionButton?.addEventListener('click', onMotion);
    reducedMedia.addEventListener('change', onMotionPreference);
    updateMotion();
    let anchors: number[] = [];
    let exact = 0;
    let smooth = 0;
    let last = 0;
    let active = -1;
    const number = root.querySelector<HTMLElement>('[data-tour-number]');
    const caption = root.querySelector<HTMLElement>('[data-tour-caption]');
    const track = root.querySelector<HTMLElement>('[data-tour-track]');
    const jumps = sections.map((section) => {
      const label = section.querySelector('h1, h2')?.textContent?.trim() ?? '';
      const jump = document.createElement('button');
      jump.type = 'button';
      jump.setAttribute('aria-label', label);
      jump.title = label;
      jump.addEventListener('click', () => {
        const far = Math.abs(sections.indexOf(section) - exact) > 1.2;
        if (!motionEnabled || !far) {
          section.scrollIntoView({
            behavior: motionEnabled ? 'smooth' : 'instant',
            block: 'start'
          });
          return;
        }
        root.dataset.tourCut = '';
        window.setTimeout(() => {
          section.scrollIntoView({ behavior: 'instant', block: 'start' });
          read();
          smooth = exact;
          delete root.dataset.tourCut;
        }, 240);
      });
      track?.append(jump);
      return jump;
    });
    const read = () => {
      const y = window.scrollY;
      const next = anchors.findIndex((anchor) => anchor > y);
      const index = next < 0 ? anchors.length - 1 : Math.max(0, next - 1);
      const span = Math.min(window.innerHeight, (anchors[index + 1] ?? 0) - anchors[index]);
      const remaining = (anchors[index + 1] ?? 0) - y;
      const portion = span > 0 ? Math.min(1, Math.max(0, 1 - remaining / span)) : 0;
      exact = index + portion;
      root.toggleAttribute('data-tour-moving', portion > 0.12 && portion < 0.8);
      const current = Math.round(exact);
      if (current !== active) {
        active = current;
        if (number) number.textContent = String(current + 1).padStart(2, '0');
        if (caption) caption.textContent = jumps[current].title;
        sections.forEach((section, i) => {
          section.toggleAttribute('data-tour-active', i === current);
          if (i === current) jumps[i].setAttribute('aria-current', 'step');
          else jumps[i].removeAttribute('aria-current');
        });
      }
    };
    const measure = () => {
      anchors = sections.map((section) => section.getBoundingClientRect().top + window.scrollY);
      read();
    };
    const progress = () => {
      const now = performance.now();
      const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
      last = now;
      smooth = !motionEnabled ? exact : smooth + (exact - smooth) * (1 - Math.exp(-6 * dt));
      if (Math.abs(smooth - exact) < 0.0005) smooth = exact;
      return smooth;
    };
    const observer = new ResizeObserver(measure);
    sections.forEach((section) => observer.observe(section));
    window.addEventListener('scroll', read, { passive: true });
    measure();
    smooth = exact;
    root.dataset.tourConductor = '';
    const enterButtons = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-room-enter]'));
    const environment = navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
      deviceMemory?: number;
    };
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const constrained =
      environment.connection?.saveData === true ||
      /(^|-)2g$/.test(environment.connection?.effectiveType ?? '');
    const automatic =
      !constrained &&
      (!coarse ||
        ((environment.connection?.effectiveType ?? '4g') === '4g' &&
          (environment.deviceMemory ?? 4) >= 4));
    let starting = false;
    let entrySource: HTMLElement | null = null;
    const start = async (enterWhenReady: boolean) => {
      if (disposed) return;
      if (!root.hasAttribute('data-room-tour-ready')) {
        if (enterWhenReady) root.dataset.entryPending = '';
        status.textContent = root.dataset.roomLoading ?? '';
        if (enterWhenReady) enterButtons.forEach((button) => (button.disabled = true));
      }
      if (runtimeDispose || starting) return;
      starting = true;
      try {
        const { initRoom } = await import('./room-runtime');
        if (disposed || !root.isConnected) return;
        runtimeDispose = initRoom(root, enterWhenReady, {
          stops,
          progress,
          reducedMotion: () => !motionEnabled,
          entrySource: () => entrySource
        });
      } catch {
        status.dataset.roomStatusError = '';
        status.textContent = root.dataset.roomError ?? '';
        enterButtons.forEach((button) => {
          button.hidden = true;
        });
      }
    };
    const onDemand = (event: Event) => {
      entrySource = event.currentTarget instanceof HTMLElement ? event.currentTarget : null;
      void start(true);
    };
    enterButtons.forEach((button) => {
      button.disabled = false;
      button.addEventListener('click', onDemand);
    });
    let idle = automatic
      ? requestAnimationFrame(() => {
          idle = requestAnimationFrame(() => void start(false));
        })
      : 0;
    lifecycle.dispose = () => {
      if (disposed) return;
      disposed = true;
      window.clearInterval(clockTimer);
      enterButtons.forEach((button) => button.removeEventListener('click', onDemand));
      observer.disconnect();
      motionButton?.removeEventListener('click', onMotion);
      reducedMedia.removeEventListener('change', onMotionPreference);
      cancelAnimationFrame(idle);
      track?.replaceChildren();
      window.removeEventListener('scroll', read);
      runtimeDispose?.();
    };
    return;
  }
  enterButton.addEventListener('click', onEnter);
  lifecycle.dispose = () => {
    if (disposed) return;
    disposed = true;
    window.clearInterval(clockTimer);
    enterButton.removeEventListener('click', onEnter);
    runtimeDispose?.();
  };
};
const unmount = () => {
  lifecycle.dispose?.();
  lifecycle.root = undefined;
  lifecycle.dispose = undefined;
};
document.addEventListener('astro:before-swap', unmount);
document.addEventListener('astro:page-load', mount);
mount();
