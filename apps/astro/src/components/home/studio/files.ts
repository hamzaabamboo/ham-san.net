export const roomFile = (name: string) =>
  new URL(`../../../assets/room/${name}`, import.meta.url).href;

const read = async (name: string, priority: RequestPriority = 'auto') => {
  const response = await fetch(roomFile(name), { priority });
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
const heavy = ['items.bin', 'towels.avif', 'stands-small.avif', 'itabag.avif', 'soft.bin'];
export const fetchEarly = () =>
  [...first, ...heavy].forEach((name, at) => {
    const file = read(name, at < first.length ? 'high' : 'low');
    file.catch(() => undefined);
    early.set(name, file);
  });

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
