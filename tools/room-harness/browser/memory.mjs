import { parseArgs } from 'node:util';
import { openTab, sleep } from './tab.mjs';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { phone: { type: 'boolean' }, seconds: { type: 'string', default: '9' } }
});
const [url] = positionals;
const tab = await openTab(values.phone ? { width: 390, height: 844 } : {});
await tab.send('Page.addScriptToEvaluateOnNewDocument', {
  source: `(() => {
    const list = (window.glMemory = new Map());
    const bytes = { 0x8058: 4, 0x8c43: 4, 0x881a: 8, 0x8814: 16, 0x81a5: 2, 0x81a6: 4, 0x8cac: 4, 0x88f0: 4, 0x8229: 1, 0x822b: 2, 0x8c3a: 4, 0x1908: 4, 0x822f: 4, 0x8cad: 8 };
    const gl = WebGL2RenderingContext.prototype;
    const bound = new WeakMap();
    const wrap = (name, make) => { const old = gl[name]; gl[name] = function (...a) { make.call(this, ...a); return old.apply(this, a); }; };
    const note = (key, what, size) => list.set(key, { what, size });
    let id = 0;
    const idOf = (o) => { if (!o) return 'none'; o.memoryId ??= ++id; return o.memoryId; };
    wrap('bindTexture', function (t, x) { bound.set(this, { ...bound.get(this), texture: x }); });
    wrap('bindRenderbuffer', function (t, x) { bound.set(this, { ...bound.get(this), buffer: x }); });
    wrap('bindBuffer', function (t, x) { bound.set(this, { ...bound.get(this), ['b' + t]: x }); });
    wrap('texStorage2D', function (t, levels, f, w, h) { note('t' + idOf(bound.get(this)?.texture), 'texture ' + w + 'x' + h, w * h * (bytes[f] ?? 4) * (levels > 1 ? 1.33 : 1) * (t === 0x8513 ? 6 : 1)); });
    wrap('texImage2D', function (t, level, f, ...a) { if (level || a.length < 5) return; const [w, h] = a; if (w && h) note('t' + idOf(bound.get(this)?.texture), 'target ' + w + 'x' + h, w * h * (bytes[f] ?? 4)); });
    wrap('renderbufferStorageMultisample', function (t, n, f, w, h) { note('r' + idOf(bound.get(this)?.buffer), 'buffer ' + n + 'x ' + w + 'x' + h, w * h * n * (bytes[f] ?? 4)); });
    wrap('renderbufferStorage', function (t, f, w, h) { note('r' + idOf(bound.get(this)?.buffer), 'buffer ' + w + 'x' + h, w * h * (bytes[f] ?? 4)); });
    wrap('bufferData', function (t, d) { const size = typeof d === 'number' ? d : (d?.byteLength ?? 0); note('b' + idOf(bound.get(this)?.['b' + t]), 'geometry', size); });
    wrap('deleteTexture', (x) => list.delete('t' + idOf(x)));
    wrap('deleteRenderbuffer', (x) => list.delete('r' + idOf(x)));
    wrap('deleteBuffer', (x) => list.delete('b' + idOf(x)));
  })()`
});
await tab.go(url);
if (!(await tab.roomReady())) throw new Error('The room did not start');
await sleep(Number(values.seconds) * 1000);
const found = JSON.parse(
  await tab.run(`JSON.stringify([...glMemory.values()].reduce((all, { what, size }) => {
    all[what] ??= [0, 0]; all[what][0]++; all[what][1] += size; return all; }, {}))`)
);
const rows = Object.entries(found).sort((a, b) => b[1][1] - a[1][1]);
const mb = (size) => (size / 1048576).toFixed(1).padStart(7);
console.log(`${mb(rows.reduce((sum, [, [, size]]) => sum + size, 0))} MB in all`);
for (const [what, [count, size]] of rows.slice(0, 22)) console.log(`${mb(size)} MB ${count} x ${what}`);
process.exit(0);
