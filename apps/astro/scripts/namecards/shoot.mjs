import { writeFileSync } from 'node:fs';
import { openTab, sleep } from '../../../../tools/room-harness/browser/tab.mjs';

const [site, out] = process.argv.slice(2);
const tab = await openTab();
await tab.send('Emulation.setEmulatedMedia', { media: 'print' });
await tab.go(`${site}/en/namecard/all`);
let cards = [];
for (let i = 0; i < 60 && !cards.length; i++) {
  await sleep(250);
  cards = await tab.run(`(async () => {
    const faces = [...document.querySelectorAll('.print-card')];
    if (document.readyState !== 'complete' || !faces.length) return [];
    await document.fonts.ready;
    const pictures = faces.flatMap((face) => [...face.querySelectorAll('img')]);
    await Promise.all(pictures.map((picture) => {
      picture.loading = 'eager';
      return picture.decode();
    }));
    window.faces = faces;
    return faces.map(({ dataset }) => ({ ...dataset }));
  })()`);
}
if (!cards.length) throw new Error('The page shows no cards');
for (const [i, { variant, side }] of cards.entries()) {
  await tab.run(`faces.forEach((face, k) => {
    face.style.setProperty('position', k === ${i} ? 'fixed' : 'relative', 'important');
    face.style.cssText += k === ${i} ? ';top:0;left:0;visibility:visible' : ';visibility:hidden';
  })`);
  await sleep(60);
  const { data, message } = await tab.send('Page.captureScreenshot', {
    format: 'png',
    clip: { x: 0, y: 0, width: 344, height: 208, scale: 3 }
  });
  if (!data) throw new Error(`${variant}, ${side}: ${message}`);
  writeFileSync(`${out}/${variant}-${side}.png`, Buffer.from(data, 'base64'));
}
const designs = cards
  .filter(({ side }) => side === 'front')
  .map(({ variant, label, colour, stripes }) => ({
    variant,
    label,
    colour,
    stripes: stripes ? stripes.split(' ') : []
  }));
writeFileSync(`${out}/cards.json`, JSON.stringify(designs, null, 2) + '\n');
console.log(`${cards.length} faces`);
process.exit(0);
