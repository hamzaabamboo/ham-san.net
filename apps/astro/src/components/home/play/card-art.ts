import * as THREE from 'three';
import { cardDesigns } from '../studio/namecards';

export type Side = 'front' | 'back';

const files = import.meta.glob<string>('../../../assets/cards/*.avif', {
  query: '?url',
  import: 'default',
  eager: true
});
const open = async (name: string) => {
  const response = await fetch(files[`../../../assets/cards/${name}.avif`]);
  if (!response.ok) throw new Error(`Card picture ${name} answered ${response.status}`);
  const map = new THREE.Texture(await createImageBitmap(await response.blob()));
  map.flipY = false;
  map.repeat.y = -1;
  map.offset.y = 1;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  map.needsUpdate = true;
  return map;
};

export const openFace = (design: number, side: Side) =>
  open(`${cardDesigns[design].variant}-${side}`);

export const closeFace = (map: THREE.Texture) => {
  map.dispose();
  if (map.image instanceof ImageBitmap) map.image.close();
};

type Pile = { cards: THREE.Mesh[]; look: THREE.MeshStandardMaterial };

export const pileOf = (room: THREE.Object3D): Pile => {
  const fan = room.getObjectByName('Name cards');
  const cards = cardDesigns.map(({ variant }) => {
    const card = fan?.getObjectByName(`Namecard ${variant}`);
    if (!(card instanceof THREE.Mesh)) throw new Error('The namecards are not on the desk');
    return card;
  });
  return { cards, look: cards[0].material as THREE.MeshStandardMaterial };
};

const dressed = new WeakMap<THREE.Object3D, Promise<THREE.Texture>>();

export const dressCards = (room: THREE.Object3D) => {
  const known = dressed.get(room);
  if (known) return known;
  const coming = open('sheet').then((map) => {
    const { look } = pileOf(room);
    look.map?.dispose();
    look.map = map;
    return map;
  });
  dressed.set(room, coming);
  coming.catch(() => dressed.delete(room));
  return coming;
};
