import { receivedNow } from '~/utils/listen-time';
import type { RoomNow } from '~/utils/live-stats';
import { selectAlbum, type RoomAlbum, type RoomPhoto } from '~/utils/room-photos';
import type { RoomEvents, RoomProject, RoomShelf } from '~/utils/room-things';
import type { Target } from './studio/turn';

type Parts = {
  projects: RoomProject[];
  photos: RoomPhoto[];
  events: RoomEvents;
  shelf: RoomShelf;
  now: RoomNow;
};

const all = ['projects', 'now', 'shelf', 'photos', 'events'] as const;

export const visibleParts = (view?: Target): readonly (keyof Parts)[] => {
  if (!view?.live || view.fixed) return all;
  switch (view.model) {
    case 'heroScreen':
      return ['projects'];
    case 'heroProjects':
      return ['projects', 'now', 'photos'];
    case 'heroContact':
    case 'heroTyping':
    case 'heroNow':
      return ['projects', 'now'];
    case 'heroTags':
    case 'heroPhotos':
      return ['events', 'photos'];
    case 'heroEvents':
      return ['events'];
    case 'heroNotes':
    case 'heroBooks':
      return ['shelf'];
    case 'heroAbout':
    case 'heroHobbies':
      return [];
    default:
      return all;
  }
};

const onDemand = () => {
  let ask!: () => void;
  const asked = new Promise<void>((resolve) => {
    ask = resolve;
  });
  return { asked, ask };
};

export const roomPart = <T>(read: () => Promise<T | undefined>) => {
  let requested = false;
  let settled = false;
  const { asked, ask: start } = onDemand();
  const value = asked.then(read);
  return {
    ask() {
      if (requested) return;
      requested = true;
      start();
    },
    attach(place: (value: T | undefined) => Promise<unknown> | undefined) {
      const mounted = value.then(place).finally(() => {
        settled = true;
      });
      if (requested) return mounted;
    },
    get settled() {
      return settled;
    }
  };
};

export type RoomPart<T> = ReturnType<typeof roomPart<T>>;

export const roomFeed = (locale: string, signal: AbortSignal) => {
  const load = async <K extends keyof Parts>(
    name: K,
    tries = 3,
    prepare?: (value: Parts[K], requestedAt: number) => Parts[K]
  ): Promise<Parts[K] | undefined> => {
    for (let i = 0; i < tries && !signal.aborted; i++) {
      try {
        const deadline =
          name === 'now' && 'any' in AbortSignal
            ? AbortSignal.any([signal, AbortSignal.timeout(5000)])
            : signal;
        const requestedAt = Date.now();
        const response = await fetch(`/${locale}/room-things/${name}.json`, { signal: deadline });
        if (response.ok) {
          const value: Parts[K] = await response.json();
          return prepare ? prepare(value, requestedAt) : value;
        }
      } catch {
        if (signal.aborted) return;
      }
      if (i < tries - 1) await new Promise((resolve) => setTimeout(resolve, 3000));
    }
  };
  const homeAlbum = (): RoomAlbum | undefined => {
    const saved = document.querySelector<HTMLScriptElement>(
      '.home-gallery script[data-room-album]'
    );
    if (saved?.dataset.roomAlbum !== locale || !saved.textContent) return;
    try {
      const item = JSON.parse(saved.textContent);
      if (Array.isArray(item?.posts) && Number.isInteger(item.count)) return item;
    } catch {
      return;
    }
  };
  const album = async () => {
    const saved = homeAlbum();
    if (saved) return saved;
    const photos = await load('photos');
    return photos ? selectAlbum(photos) : (homeAlbum() ?? selectAlbum([]));
  };
  const soft = onDemand();
  const parts = {
    projects: roomPart(() => load('projects', 4)),
    photos: roomPart(album),
    events: roomPart(() => load('events')),
    shelf: roomPart(() => load('shelf')),
    now: roomPart(() => load('now', 3, receivedNow))
  };
  return {
    ...parts,
    soft: soft.asked,
    latest: () => load('now', 1, receivedNow),
    visit(view?: Target) {
      if (!view?.live || (view.model !== 'heroScreen' && view.model !== 'heroContact')) soft.ask();
      for (const name of visibleParts(view)) parts[name].ask();
    }
  };
};
export type RoomFeed = ReturnType<typeof roomFeed>;
