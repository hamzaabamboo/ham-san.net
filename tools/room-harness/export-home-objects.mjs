import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { prune } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import { fileURLToPath } from 'node:url';

const models = fileURLToPath(new URL('../../apps/astro/public/models/', import.meta.url));
await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'meshopt.decoder': MeshoptDecoder,
  'meshopt.encoder': MeshoptEncoder
});
const document = await io.read(models + 'room.glb');
const root = document.getRoot();
const scene = root.listScenes()[0];
const navigation = root.listNodes().find((node) => node.getExtras().roomNavigation)?.getExtras().roomNavigation;
if (!navigation) throw new Error('Missing room navigation');
scene.setExtras({ roomNavigation: navigation });
const contents = [
  /^(Backdrop |Balcony curtain (left|right)|Window curtain (left|right)|Outdoor AC)/,
  /^(Bay |Binders |Books |Bottom album|Magazine|Photobooks|Clear |Case |Shrine |U\d |Top frame|Shelf leaning|Cube case .*step)/,
  /^(Camera |Carrot |Generated |Mochi |Plush|Rack (?!post)|Striped tote|Tote |Cheer |Pennant |Print |Poster |Tapestry )/,
  /^(Dart \d|Dart holder|Darts stand floral|Hero dart|PH_Dartboard|Juggling|Kendama|Rubik |Skill toy)/,
  /^(Desk fan|Desk pen|Desk_|PC |Mouse |Mic|Tablet|Switch |Laptop |Monitor screen image|Beanbag)/,
  /^(Lanyard |Penlight (row|spill|hooks)|Event |Live )/
];
for (const node of scene.listChildren()) {
  if (!contents.some((pattern) => pattern.test(node.getName()))) scene.removeChild(node);
}
await document.transform(prune({ keepAttributes: true }));
for (const node of root.listNodes()) {
  const extras = Object.entries(node.getExtras()).filter(([key]) =>
    /^(roomTarget|roomCurtain|roomBackdrop|roomAcrylicInputPNG)/.test(key)
  );
  node.setExtras(Object.fromEntries(extras));
}
await io.write(models + 'home-objects.glb', document);
