import { parseArgs } from 'node:util';
import { openTab, sleep } from './tab.mjs';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { phone: { type: 'boolean' }, seconds: { type: 'string', default: '18' } }
});
const [url] = positionals;
const tab = await openTab(values.phone ? { width: 390, height: 844 } : {});
await tab.go(url);
if (!(await tab.roomReady())) throw new Error('The room did not start');
await sleep(5000);

const watch = (each, time) => `(async () => {
  const lengths = [];
  const from = performance.now();
  let last = from;
  await new Promise((done) => {
    const step = (now) => {
      lengths.push(now - last);
      last = now;
      (${each})(now - from);
      if (now - from < ${time}) requestAnimationFrame(step);
      else done();
    };
    requestAnimationFrame(step);
  });
  lengths.sort((a, b) => a - b);
  return JSON.stringify({
    frames: lengths.length,
    middle: Math.round(lengths[lengths.length >> 1]),
    worst: Math.round(lengths.at(-1)),
    late: lengths.filter((length) => length > 34).length
  });
})()`;
const line = (name, text) => {
  const { frames, middle, worst, late } = JSON.parse(text);
  console.log(
    `${name.padEnd(12)} ${frames} frames, usually ${middle} ms, worst ${worst} ms, ${late} late`
  );
};

const time = Number(values.seconds) * 1000;
const scroll = `(now) => {
  const content = document.querySelector('.room-tour-content');
  scrollTo({ top: (Math.min(1, now / ${time}) * (content.offsetHeight - innerHeight)), behavior: 'instant' });
}`;
line('standing', await tab.run(watch('() => {}', 8000)));
line('scrolling', await tab.run(watch(scroll, time)));
for (const path of ['projects', 'events', 'hobbies', 'notes', 'about', '']) {
  const link = path ? `a[href$="/${path}"]` : '.shell-nav-brand';
  await tab.run(`document.querySelector('.shell-nav ${link}, .site-menu ${link}').click()`);
  line(path || 'home', await tab.run(watch('() => {}', 2200)));
}
if (tab.problems.size) console.log('errors:', [...tab.problems].join('\n'));
process.exit(0);
