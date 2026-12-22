import type { Parts } from './parts';

export const closet = (room: Parts) => {
  const recess = room.group('Closet recess');
  recess.box('plaster', [2.31, 1.08, 2.44], [1.9, 2.2, 0.04]);
  for (const x of [1.386, 3.234]) recess.box('plaster', [x, 1.08, 2.13], [0.04, 2.2, 0.66]);
  recess.box('ceiling', [2.31, 2.18, 2.13], [1.9, 0.04, 0.66]);
  recess.box('oak', [2.31, 0.012, 2.13], [1.84, 0.024, 0.66]);
};
