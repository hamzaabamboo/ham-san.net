import * as THREE from 'three';
import { roomBlob } from './files';

type Look = {
  map?: string;
  normal?: string;
  relief?: number;
  tile?: [number, number];
  double?: boolean;
};

const flipsBitmaps = () => {
  if (typeof createImageBitmap === 'undefined') return false;
  const agent = navigator.userAgent;
  const version = (pattern: RegExp) => Number(pattern.exec(agent)?.[1] ?? 0);
  if (/^((?!chrome|android).)*safari/i.test(agent)) return version(/Version\/(\d+)/) >= 17;
  return !agent.includes('Firefox') || version(/Firefox\/(\d+)/) >= 98;
};

export const finishes = (mobile: boolean) => {
  const flips = flipsBitmaps();
  const open = async (name: string) => {
    const blob = await roomBlob(`${name}.avif`);
    if (flips)
      return createImageBitmap(blob, {
        imageOrientation: 'flipY',
        premultiplyAlpha: 'none',
        colorSpaceConversion: 'none'
      });
    const picture = await createImageBitmap(blob);
    const flipped = document.createElement('canvas');
    flipped.width = picture.width;
    flipped.height = picture.height;
    const pen = flipped.getContext('2d')!;
    pen.scale(1, -1);
    pen.drawImage(picture, 0, -picture.height);
    picture.close();
    return flipped;
  };
  const cache = new Map<string, THREE.Texture>();
  const loads = new Map<string, Promise<void>>();
  const texture = (name: string, colour: boolean) => {
    const existing = cache.get(name);
    if (existing) return existing;
    const map = new THREE.Texture();
    map.flipY = false;
    loads.set(
      name,
      open(name).then(
        (image) => {
          map.image = image;
          map.needsUpdate = true;
        },
        () => undefined
      )
    );
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.anisotropy = 8;
    if (colour) map.colorSpace = THREE.SRGBColorSpace;
    cache.set(name, map);
    return map;
  };
  const finish = (color: number, metalness: number, roughness: number, look: Look = {}) => {
    const material = new THREE.MeshStandardMaterial({ color, metalness, roughness });
    if (look.map) material.map = texture(look.map, true);
    if (look.normal) {
      material.normalMap = texture(look.normal, false);
      material.normalScale.setScalar(look.relief ?? 1);
    }
    if (look.tile) material.userData.tile = look.tile;
    if (look.double) material.side = THREE.DoubleSide;
    return material;
  };
  const glow = (r: number, g: number, b: number) =>
    new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) });
  const linen = { normal: 'linen-normal', double: true };
  const print = (name: string) => {
    const map = texture(name === 'stands' ? 'stands-small' : name, true);
    map.wrapS = map.wrapT = THREE.ClampToEdgeWrapping;
    return map;
  };
  const shut = (image: unknown) => {
    if (image instanceof ImageBitmap) image.close();
  };
  let stands: THREE.Texture | undefined;
  let run = 0;
  const sharpen = async (renderer: THREE.WebGLRenderer, scene: THREE.Scene) => {
    if (mobile || !cache.has('stands-small')) return;
    const mine = ++run;
    const image = await open('stands').catch(() => undefined);
    if (!image) return;
    if (mine !== run) return shut(image);
    const { width, height } = image;
    const large = new THREE.DataTexture(null, width, height);
    large.colorSpace = THREE.SRGBColorSpace;
    large.minFilter = THREE.LinearMipmapLinearFilter;
    large.magFilter = THREE.LinearFilter;
    large.anisotropy = 8;
    large.source.dataReady = false;
    large.needsUpdate = true;
    renderer.initTexture(large);
    const picture = new THREE.Texture(image);
    const rows = 256;
    for (let y = 0; y < height; y += rows) {
      const region = new THREE.Box2(
        new THREE.Vector2(0, y),
        new THREE.Vector2(width, Math.min(height, y + rows))
      );
      large.generateMipmaps = y + rows >= height;
      renderer.copyTextureToTexture(picture, large, region, region.min);
      await new Promise((resolve) => requestAnimationFrame(resolve));
      if (mine === run) continue;
      shut(image);
      return large.dispose();
    }
    const shown = stands ?? cache.get('stands-small')!;
    scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      for (const material of [object.material].flat())
        if (material.map === shown) material.map = large;
    });
    stands = large;
    shown.dispose();
    [shown.image, image].forEach(shut);
  };
  const palette = {
    plaster: finish(0xe9e7e1, 0, 0.93, {
      normal: 'wallpaper-normal',
      relief: 0.55,
      tile: [0.42, 0.42]
    }),
    ceiling: finish(0xe6e3dc, 0, 0.95, {
      normal: 'wallpaper-normal',
      relief: 0.35,
      tile: [0.42, 0.42]
    }),
    oak: finish(0xffffff, 0, 0.36, {
      map: 'oak',
      normal: 'oak-normal',
      relief: 0.6,
      tile: [1.8, 1.2]
    }),
    veneer: finish(0xf4ece2, 0, 0.46, { map: 'veneer', tile: [0.62, 2.2] }),
    trim: finish(0xb79a86, 0, 0.5, { map: 'veneer', tile: [0.62, 2.2] }),
    laminate: finish(0xeeeeea, 0, 0.34),
    aqua: finish(0x7ccfce, 0, 0.5),
    enamel: finish(0xe4e5e3, 0.12, 0.36),
    sash: finish(0xb9bcbd, 0.62, 0.4),
    concrete: finish(0xc3bdb2, 0, 0.9),
    door: finish(0x8b7f80, 0.18, 0.5),
    chrome: finish(0xdfe1e3, 1, 0.17),
    steel: finish(0x222427, 0.35, 0.4),
    rubber: finish(0x1c1d1f, 0, 0.78),
    foam: finish(0x4b4a4c, 0, 0.94),
    cognac: finish(0x9c5a2c, 0, 0.4, { normal: 'linen-normal', relief: 0.12, double: true }),
    cream: finish(0xe9e1d2, 0, 0.88, { ...linen, relief: 0.5 }),
    beige: finish(0xe2d5bf, 0, 0.93, { ...linen, relief: 0.6 }),
    olive: finish(0x9c9374, 0, 0.9, { ...linen, relief: 0.4 }),
    powder: finish(0x8ba3b6, 0, 0.9, { ...linen, relief: 0.4 }),
    sheer: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 1,
      transparent: true,
      opacity: 0.5,
      side: THREE.DoubleSide,
      depthWrite: false
    }),
    shag: finish(0xffffff, 0, 1, { map: 'shag', normal: 'shag-normal', tile: [0.5, 0.5] }),
    kilim: finish(0xffffff, 0, 0.96, { map: 'kilim' }),
    paper: finish(0xf0eadb, 0, 0.8),
    porcelain: finish(0xf1efe8, 0, 0.26),
    lacquer: finish(0x111113, 0.1, 0.3),
    aluminium: finish(0xb9c1ca, 0.85, 0.26),
    brass: finish(0xdca15c, 0.84, 0.26),
    gunmetal: finish(0x3d4450, 0.7, 0.32),
    obsidian: finish(0x151a23, 0.36, 0.24),
    glass: new THREE.MeshStandardMaterial({
      color: 0xe4eef2,
      roughness: 0.05,
      transparent: true,
      opacity: 0.035,
      depthWrite: false
    }),
    frosted: new THREE.MeshStandardMaterial({
      color: 0xe6eef0,
      roughness: 0.75,
      transparent: true,
      opacity: 0.86,
      emissive: 0xdfeaf0,
      emissiveIntensity: 0.4
    }),
    amber: glow(5.8, 2.17, 0.42),
    standby: glow(0.2, 1.4, 0.7)
  };
  const settled = async (names = [...loads.keys()]) =>
    void (await Promise.all(names.map((name) => loads.get(name))));
  return { palette, print, sharpen, settled };
};

export type Finishes = ReturnType<typeof finishes>['palette'];
