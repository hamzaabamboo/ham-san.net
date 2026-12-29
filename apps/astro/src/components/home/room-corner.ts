import { keptFlow } from './room-flows';

export const wantsCorners = (root: HTMLElement) => {
  const flow = keptFlow();
  const on =
    Boolean(flow) &&
    flow !== 'now' &&
    !root.hasAttribute('data-room-still') &&
    !document.querySelector('[data-room-dock]');
  root.toggleAttribute('data-room-corners', on);
  document.documentElement.toggleAttribute('data-corners', on);
};
