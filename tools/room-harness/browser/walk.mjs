import { mkdirSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { openTab, sleep } from './tab.mjs';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    phone: { type: 'boolean' },
    at: { type: 'string' },
    out: { type: 'string', default: '.scratch/walk' }
  }
});
const [base, steps] = positionals;
const tab = await openTab({ ...(values.phone && { width: 390, height: 844 }), at: values.at });
const codes = { Enter: 13, Tab: 9, Escape: 27, ' ': 32 };
const key = (type, name) =>
  tab.send('Input.dispatchKeyEvent', {
    type,
    key: name,
    code: name === ' ' ? 'Space' : name,
    windowsVirtualKeyCode: codes[name],
    text: type === 'keyDown' && name === 'Enter' ? '\r' : undefined
  });
const spot = { x: 0, y: 0, down: false };
const mouse = (type) =>
  tab.send('Input.dispatchMouseEvent', {
    type,
    x: spot.x,
    y: spot.y,
    button: spot.down ? 'left' : 'none',
    buttons: Number(spot.down),
    clickCount: Number(type !== 'mouseMoved')
  });
const touch = (type, points) =>
  tab.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y]) => ({ x, y })) });
const between = async (from, to, count, each) => {
  for (let i = 1; i <= count; i++) {
    await each(from.map((value, k) => value + ((to[k] - value) * i) / count));
    await sleep(14);
  }
};

const actions = {
  go: (path) => tab.go(base + path),
  ready: async () => console.log('room ready', await tab.roomReady()),
  wait: (time) => sleep(time),
  click: (selector) => tab.run(`document.querySelector(${JSON.stringify(selector)}).click()`),
  eval: async (code) => console.log('>', JSON.stringify(await tab.run(code))),
  scroll: (share) =>
    tab.run(`(() => {
      const content = document.querySelector('.room-tour-content') ?? document.documentElement;
      scrollTo(0, (content.offsetHeight - innerHeight) * ${share});
    })()`),
  key: async (name) => {
    await key('keyDown', name);
    await key('keyUp', name);
  },
  hold: (name) => key('keyDown', name),
  letgo: (name) => key('keyUp', name),
  move: (x, y, count = 1) =>
    between([spot.x, spot.y], [x, y], count, async ([nextX, nextY]) => {
      Object.assign(spot, { x: nextX, y: nextY });
      await mouse('mouseMoved');
    }),
  down: async () => {
    spot.down = true;
    await mouse('mousePressed');
  },
  up: async () => {
    await mouse('mouseReleased');
    spot.down = false;
  },
  swipe: async (from, to) => {
    await touch('touchStart', [from]);
    await between(from, to, 14, (point) => touch('touchMove', [point]));
    await touch('touchEnd', []);
  },
  shot: async (name) => {
    mkdirSync(values.out, { recursive: true });
    const { data } = await tab.send('Page.captureScreenshot', { format: 'jpeg', quality: 78 });
    writeFileSync(`${values.out}/${name}.jpg`, Buffer.from(data, 'base64'));
  }
};
for (const [action, ...rest] of JSON.parse(steps)) {
  if (!actions[action]) throw new Error(`Unknown step ${action}`);
  await actions[action](...rest);
}
if (tab.problems.size) console.log('errors:', [...tab.problems].join('\n'));
process.exit(0);
