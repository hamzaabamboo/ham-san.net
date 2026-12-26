import { roomTour } from './room-tour';

type RoomHomeLifecycle = {
  root?: HTMLElement;
  dispose?: () => void;
  tour?: ReturnType<typeof roomTour>;
};
const windowWithRoom = window as Window & { __roomHomeLifecycle?: RoomHomeLifecycle };
const lifecycle = windowWithRoom.__roomHomeLifecycle ?? {};
windowWithRoom.__roomHomeLifecycle = lifecycle;

const swapUsually = () => Reflect.deleteProperty(document, 'startViewTransition');
const swapPlainly = () =>
  Object.defineProperty(document, 'startViewTransition', {
    configurable: true,
    value(update: () => Promise<void>) {
      swapUsually();
      const done = Promise.resolve().then(update);
      return {
        ready: done,
        finished: done,
        updateCallbackDone: done,
        types: new Set(),
        skipTransition() {}
      };
    }
  });

const mount = () => {
  const root = document.querySelector<HTMLElement>('[data-room-home]');
  if (!root || lifecycle.root === root) return;
  lifecycle.dispose?.();
  const status = root.querySelector<HTMLElement>('[data-room-status]');
  if (!status) return;
  const tour = roomTour(root, status);
  Object.assign(lifecycle, { root, tour, dispose: tour.dispose });
  tour.arrive();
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
  event.loader = async () => {
    const started = performance.now();
    await loader();
    if (event.signal.aborted || event.defaultPrevented) return;
    const leaving = tour.head(event.to, navigationType === 'traverse', event.signal, started);
    if (!leaving) return;
    await leaving.left;
    if (!leaving.plain || event.signal.aborted) return;
    swapPlainly();
    event.signal.addEventListener('abort', swapUsually);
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
document.addEventListener('astro:after-swap', () => {
  swapUsually();
  lifecycle.tour?.arrive();
});
document.addEventListener('astro:page-load', mount);
mount();
