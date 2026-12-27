import { strict as assert } from 'node:assert';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { openTab, sleep } from './tab.mjs';

const [base, directory, light, shape = 'tall'] = process.argv.slice(2);
assert.ok(['day', 'night'].includes(light));
assert.ok(['tall', 'wide'].includes(shape));
const hour = light === 'day' ? 10 : 22;
const wide = shape === 'wide';
const [width, height, frame] = wide ? [844, 390, 164] : [390, 844, 270];
const tab = await openTab({ width, height, at: `2026-12-27T${hour}:00:00+09:00` });
await tab.send('Emulation.setDeviceMetricsOverride', {
  width,
  height,
  deviceScaleFactor: 2,
  mobile: true
});
await tab.send('Emulation.setTouchEmulationEnabled', { enabled: true });
await tab.send('Emulation.setEmulatedMedia', {
  features: [{ name: 'prefers-reduced-motion', value: 'reduce' }]
});

for (const locale of ['en', 'ja', 'th']) {
  const path = `/${locale}/about`;
  await tab.go(base + path);
  assert.ok(await tab.roomReady(), 'The room did not start');
  await tab.run('document.fonts.ready.then(() => true)');
  await sleep(750);
  const dock = await tab.run(`(() => {
    const room = document.querySelector('[data-room-revealed][data-room-corners]');
    const { x, y, width, height } = document.querySelector('[data-room-dock=about]').getBoundingClientRect();
    return { path: location.pathname, motion: room?.dataset.roomMotion, x, y, width, height };
  })()`);
  assert.equal(dock.path, path);
  assert.equal(dock.motion, 'off');
  assert.equal(dock.x, 0);
  assert.equal(dock.width, width);
  assert.equal(Math.round(dock.height), frame);
  assert.deepEqual([...tab.problems], []);
  const { data } = await tab.send('Page.captureScreenshot', {
    format: 'webp',
    quality: 85,
    captureBeyondViewport: false,
    clip: { x: 0, y: Math.round(dock.y), width, height: frame, scale: 1 }
  });
  const output = join(directory, `about-${light}-${locale}${wide ? '-wide' : ''}.webp`);
  writeFileSync(output, Buffer.from(data, 'base64'), { flag: 'wx' });
  console.log(output, dock);
  await tab.go('about:blank');
}
process.exit(0);
