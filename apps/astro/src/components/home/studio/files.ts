import type { Daylight } from '~/utils/corners';

export const roomFile = (name: string) =>
  new URL(`../../../assets/room/${name}`, import.meta.url).href;

const read = async (name: string, priority: RequestPriority = 'auto') => {
  const optional = name === 'soft.bin' || name === 'dog.bin';
  const response = await fetch(roomFile(name), {
    priority,
    signal: optional ? AbortSignal.timeout(12000) : undefined
  });
  if (!response.ok) throw new Error(`Room file ${name} answered ${response.status}`);
  return response.blob();
};

const early = new Map<string, Promise<Blob>>();
export const roomBlob = (name: string) => {
  const started = early.get(name);
  early.delete(name);
  return started ?? read(name);
};

const first = ['oak.avif', 'oak-normal.avif', 'wallpaper-normal.avif', 'veneer.avif'];
const heavy = ['items.bin', 'towels.avif', 'stands-small.avif', 'itabag.avif'];
const preload = (name: string, priority: RequestPriority) => {
  const file = read(name, priority);
  file.catch(() => undefined);
  early.set(name, file);
};

export const fetchShell = (light: Daylight) => {
  first.forEach((name) => preload(name, 'high'));
  preload(`light-${light}.bin`, 'high');
};

export const fetchFurnishings = (soft: Promise<void>, signal: AbortSignal) => {
  heavy.forEach((name) => preload(name, 'low'));
  void soft.then(() => {
    if (!signal.aborted) preload('soft.bin', 'low');
  });
};

const dot =
  'AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADrbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAAAAAAAOcGl0bQAAAAAAAQAAAB5pbG9jAAAAAEQAAAEAAQAAAAEAAAETAAAAFwAAAChpaW5mAAAAAAABAAAAGmluZmUCAAAAAAEAAGF2MDFDb2xvcgAAAABqaXBycAAAAEtpcGNvAAAAFGlzcGUAAAAAAAAAAQAAAAEAAAAQcGl4aQAAAAADCAgIAAAADGF2MUOBAAwAAAAAE2NvbHJuY2x4AAEADQAGgAAAABdpcG1hAAAAAAAAAAEAAQQBAoMEAAAAH21kYXQSAAoFGAAGBCAyDBmAEEEEBAAAsBKgIA==';
export const readsRoomPictures = async () => {
  try {
    const picture = await createImageBitmap(
      await (await fetch(`data:image/avif;base64,${dot}`)).blob()
    );
    picture.close();
    return true;
  } catch {
    return false;
  }
};
