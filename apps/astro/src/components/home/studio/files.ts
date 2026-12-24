export const roomFile = (name: string) =>
  new URL(`../../../assets/room/${name}`, import.meta.url).href;

const heavy = ['soft.bin', 'items.bin', 'itabag.avif', 'shag-normal.avif'];
export const fetchEarly = (mobile: boolean) =>
  [...heavy, mobile ? 'stands-small.avif' : 'stands.avif'].forEach((name) => {
    fetch(roomFile(name)).catch(() => undefined);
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
