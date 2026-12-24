import { cardistry } from './play/cardistry';
import { darts } from './play/darts';
import { dog } from './play/dog';
import { cheerfan, itabag, photobag } from './play/held';
import { juggling } from './play/juggling';
import { kendama } from './play/kendama';
import { namecards } from './play/namecards';
import { penlight } from './play/penlight';
import { penspinning } from './play/penspinning';
import { photo } from './play/photo';
import { piano } from './play/piano';
import { rubik } from './play/rubik';
import { toggle } from './play/stage';
import { muted, setMuted } from './play/tone';
import { typing } from './play/typing';
import { playIds, type PlayContext, type PlayId, type PlaySession } from './play/types';
import { yoyo } from './play/yoyo';

export type { PlayContext, PlayId, PlaySession };

export const isPlayable = (id: string): id is PlayId => playIds.includes(id as PlayId);

const sessions: Record<PlayId, (context: PlayContext) => PlaySession> = {
  darts,
  rubik,
  piano,
  typing,
  yoyo,
  penlight,
  cardistry,
  penspinning,
  kendama,
  juggling,
  photos: photo,
  dog,
  namecard: namecards,
  itabag,
  photobag,
  cheerfan
};

export const startPlay = (id: PlayId, context: PlayContext) => {
  const session = sessions[id](context);
  const sound = toggle(context.copy.sound, !muted(), (on) => setMuted(!on));
  sound.classList.add('room-play-sound');
  context.controls.append(sound);
  if (import.meta.env.DEV || import.meta.env.PUBLIC_ROOM_FREE_VIEW)
    Object.assign(window, { roomGame: session, roomScene: context.scene });
  return session;
};
