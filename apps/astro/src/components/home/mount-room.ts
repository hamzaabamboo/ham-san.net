import { roomTour } from './room-tour';
import { tokyoTime } from './room-logic';
import { fetchEarly, readsRoomPictures } from './studio/files';

type RoomHomeLifecycle = {
  root?: HTMLElement;
  dispose?: () => void;
  tour?: ReturnType<typeof roomTour>;
};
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
  if (!status) return;
  lifecycle.root = root;
  if (root.hasAttribute('data-room-tour')) {
    const tour = roomTour(root, status);
    lifecycle.tour = tour;
    lifecycle.dispose = tour.dispose;
    tour.arrive();
    return;
  }
  if (!enterButton) return;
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
      fetchEarly(window.matchMedia('(pointer: coarse)').matches);
      const [{ initRoom }, able] = await Promise.all([
        import('./room-runtime'),
        readsRoomPictures()
      ]);
      if (!able) throw new Error('This browser cannot read AVIF pictures');
      if (disposed || !root.isConnected) return;
      runtimeDispose = initRoom(root, true).dispose;
    } catch {
      status.textContent = root.dataset.roomError ?? '';
      status.dataset.roomStatusError = '';
      enterButton.hidden = true;
    }
  };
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
  lifecycle.tour = undefined;
};
document.addEventListener('astro:before-preparation', (event) => {
  const { root, tour } = lifecycle;
  const { to, navigationType, loader } = event;
  if (!tour || to.pathname.split('/')[1] !== root?.dataset.locale) return;
  const wordsLeft = tour.head(to, navigationType === 'traverse');
  if (wordsLeft)
    event.loader = async () => {
      await Promise.all([loader(), wordsLeft]);
    };
});
document.addEventListener('astro:before-swap', ({ newDocument }) => {
  const { root, tour } = lifecycle;
  const next = newDocument.querySelector<HTMLElement>('[data-room-tour]');
  if (!root || !tour || !next || next.dataset.locale !== root.dataset.locale) return unmount();
  tour.depart();
  root.setAttribute('data-astro-transition-persist', 'room');
  next.setAttribute('data-astro-transition-persist', 'room');
});
document.addEventListener('astro:after-swap', () => lifecycle.tour?.arrive());
document.addEventListener('astro:page-load', mount);
mount();
