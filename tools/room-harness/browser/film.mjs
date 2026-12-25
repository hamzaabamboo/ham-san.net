import { mkdirSync, writeFileSync } from 'node:fs';
import { openTab, sleep } from './tab.mjs';

const [url, out, seconds = '20', standing = '0.9'] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const shots = [];
const tab = await openTab({
  width: 1280,
  height: 800,
  onFrame({ data, metadata }) {
    const name = `${String(shots.length).padStart(5, '0')}.jpg`;
    writeFileSync(`${out}/${name}`, Buffer.from(data, 'base64'));
    shots.push([name, metadata.timestamp]);
  }
});
await tab.go(url);
if (!(await tab.roomReady())) throw new Error('The room did not start');
await sleep(3000);
await tab.run(`document.querySelectorAll('.flow-switch, astro-dev-toolbar').forEach((bar) => bar.remove())`);
await tab.send('Page.startScreencast', { format: 'jpeg', quality: 82 });
await sleep(Number(standing) * 1000);
await tab.run(`new Promise((done) => {
  const content = document.querySelector('.room-tour-content');
  const from = performance.now();
  const step = (now) => {
    const share = Math.min(1, (now - from) / ${Number(seconds) * 1000});
    scrollTo({ top: share * (content.offsetHeight - innerHeight), behavior: 'instant' });
    if (share < 1) requestAnimationFrame(step);
    else done();
  };
  requestAnimationFrame(step);
})`);
await sleep(1200);
await tab.send('Page.stopScreencast');
const lasting = shots.map(([, at], i) => Math.max(0.001, (shots[i + 1]?.[1] ?? at + 0.04) - at));
writeFileSync(
  `${out}/list.txt`,
  shots.map(([name], i) => `file '${name}'\nduration ${lasting[i].toFixed(4)}`).join('\n')
);
console.log(`${shots.length} pictures`);
process.exit(0);
