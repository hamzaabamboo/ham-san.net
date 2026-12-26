import { writeFileSync } from 'node:fs';
import { openTab, sleep } from './tab.mjs';

const [url, out, shape = 'wide', at, view = 'shell'] = process.argv.slice(2);
const type = out.endsWith('.png') ? 'image/png' : 'image/webp';
const size = shape === 'tall' ? { width: 860, height: 844 } : { width: 1800, height: 900 };
const tab = await openTab({ ...size, at });
await tab.send('Page.addScriptToEvaluateOnNewDocument', {
  source: `
    window.__THREE_DEVTOOLS__ = new EventTarget();
    window.threeParts = [];
    __THREE_DEVTOOLS__.addEventListener('observe', ({ detail }) => threeParts.push(detail));
    const next = requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (step) =>
      next((time) => {
        step(time);
        const canvas = window.wantOpening && document.querySelector('.room-stage canvas');
        if (canvas && !window.opening) window.opening = canvas.toDataURL('${type}', 0.86);
      });`
});
await tab.go(url);
if (!(await tab.roomReady())) throw new Error('The room did not start');
await sleep(5000);
await tab.run(`(() => {
  const stays = ['Shell', 'Page names', 'Window sky', 'Ground'];
  const scene = threeParts.find((part) => part.isScene && part.getObjectByName('Shell'));
  const { shadowMap } = threeParts.find((part) => part.shadowMap);
  const { parent } = scene.getObjectByName('Shell');
  const clouds = scene.getObjectByName('Window sky').material.uniforms.time;
  Object.defineProperty(clouds, 'value', { get: () => 0, set() {} });
  const clear = () => {
    for (const part of parent.children)
      if (!stays.includes(part.name)) {
        part.scale.setScalar(1e-6);
        part.children.forEach((child) => (child.visible = false));
      }
    shadowMap.needsUpdate = true;
    requestAnimationFrame(clear);
  };
  if (${view === 'shell'}) clear();
})()`);
await sleep(1500);
await tab.run('window.wantOpening = true');
await sleep(500);
const picture = await tab.run('window.opening');
writeFileSync(out, Buffer.from(picture.split(',')[1], 'base64'));
console.log(out);
process.exit(0);
