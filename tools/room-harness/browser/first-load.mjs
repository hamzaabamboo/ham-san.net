import { mkdirSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { openTab, sleep } from './tab.mjs';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    warm: { type: 'boolean' },
    phone: { type: 'boolean' },
    at: { type: 'string' },
    seconds: { type: 'string', default: '8' },
    out: { type: 'string' }
  }
});
const [url] = positionals;
const size = values.phone ? { width: 390, height: 844 } : {};
const tab = await openTab({ ...size, at: values.at, cold: !values.warm });

const recorder = () => {
  const cells = [120, 75];
  const small = document.createElement('canvas');
  [small.width, small.height] = cells;
  const pen = small.getContext('2d', { willReadFrequently: true });
  const frames = [];
  const marks = {};
  window.firstLoad = { frames, marks };
  let drawn = 0;
  const screen = WebGL2RenderingContext.prototype;
  for (const name of ['drawElements', 'drawArrays']) {
    const draw = screen[name];
    screen[name] = function (...rest) {
      if (!this.getParameter(this.DRAW_FRAMEBUFFER_BINDING)) drawn++;
      return draw.apply(this, rest);
    };
  }
  const sample = () => {
    const canvas = document.querySelector('.room-stage canvas');
    if (!canvas?.width) return;
    pen.clearRect(0, 0, ...cells);
    pen.drawImage(canvas, 0, 0, ...cells);
    const { data } = pen.getImageData(0, 0, ...cells);
    const filled = Uint8Array.from({ length: data.length / 4 }, (_, i) =>
      Number(data[i * 4 + 3] > 40)
    );
    frames.push({
      at: Math.round(performance.now()),
      filled,
      picture: small.toDataURL('image/png')
    });
  };
  const next = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (step) =>
    next((time) => {
      const before = drawn;
      step(time);
      if (drawn !== before) sample();
    });
  new MutationObserver(() => {
    const room = document.querySelector('.room-tour');
    if (room?.hasAttribute('data-room-revealed')) marks.shown ??= Math.round(performance.now());
    if (room?.hasAttribute('data-room-tour-ready')) marks.whole ??= Math.round(performance.now());
  }).observe(document, { subtree: true, childList: true, attributes: true });
};
await tab.early(`(${recorder})()`);
await tab.go(url);
const ready = await tab.roomReady();
await sleep(Number(values.seconds) * 1000);

const report = await tab.run(`(() => {
  const { frames, marks } = window.firstLoad;
  const wallsRise = 600;
  const [page] = performance.getEntriesByType('navigation');
  const paint = performance.getEntriesByName('first-contentful-paint')[0];
  const end = frames.at(-1)?.filled ?? [];
  const passing = frames.flatMap(({ at, filled, picture }) => {
    const cells = filled.reduce((sum, on, i) => sum + Number(on && !end[i]), 0);
    return cells > 12 && at > marks.shown + wallsRise ? [{ at, cells, picture }] : [];
  });
  return JSON.stringify({
    html: Math.round(page.responseEnd),
    text: Math.round(paint?.startTime ?? 0),
    ...marks,
    frames: frames.length,
    passing
  });
})()`);
const { passing, ...times } = JSON.parse(report);
console.log(values.warm ? 'warm' : 'cold', 'room ready', ready, JSON.stringify(times));
console.log(
  'drawn and gone again:',
  passing.map(({ at, cells }) => `${at} ms (${cells} cells)`).join(', ') || 'nothing'
);
if (values.out && passing.length) {
  mkdirSync(values.out, { recursive: true });
  for (const { at, picture } of passing)
    writeFileSync(`${values.out}/${at}.png`, Buffer.from(picture.split(',')[1], 'base64'));
}
if (tab.problems.size) console.log('errors:', [...tab.problems].join('\n'));
process.exit(0);
