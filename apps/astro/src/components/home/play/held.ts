import { hold } from './hold';
import { looseParts } from './loose-parts';
import type { PlayContext } from './types';

export const itabag = (context: PlayContext) => {
  const { badges, touchBadges } = context.copy.hold;
  return hold(context, {
    name: 'Itabag',
    at: [2.3, 1.08, -0.18],
    toward: [1, -0.1, -0.1],
    size: [0.56, 0.54],
    distance: 0.95,
    turn: -0.22,
    weight: 0.7,
    life: looseParts,
    words: { intro: badges, touchIntro: touchBadges }
  });
};

export const photobag = (context: PlayContext) =>
  hold(context, {
    name: 'Photo itabag',
    at: [-0.06, 1.02, 0.95],
    toward: [-0.1, -0.1, 1],
    size: [0.54, 0.48],
    distance: 0.95,
    turn: 0.22,
    weight: 0.9,
    life: looseParts
  });

export const cheerfan = (context: PlayContext) =>
  hold(context, {
    name: 'Cheer fan',
    at: [2.5, 1.2, 1.12],
    toward: [1, -0.08, 0],
    size: [0.32, 0.44],
    distance: 0.8,
    turn: -0.2,
    weight: 0.1
  });
