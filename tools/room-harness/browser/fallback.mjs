import { strict as assert } from 'node:assert';
import { openTab, sleep } from './tab.mjs';

const [base, locale = 'en'] = process.argv.slice(2);
const tab = await openTab({ width: 390, height: 844 });
const failures = [];
const visit = async (path, image) => {
  await tab.go(base + path);
  const until = Date.now() + 15000;
  while (Date.now() < until) {
    const ready = await tab.run(
      `location.pathname === ${JSON.stringify(path)} && !!document.querySelector('[data-room-page]')`
    );
    if (ready) break;
    await sleep(100);
  }
  const view = await tab.run(`(async () => {
    const selector = ${JSON.stringify(image)};
    const picture = selector && document.querySelector(selector);
    if (picture) await picture.decode().catch(() => {});
    const height = (selector) => document.querySelector(selector)?.getBoundingClientRect().height;
    return {
      path: location.pathname,
      saving: navigator.connection.saveData,
      canvases: document.querySelectorAll('.room-stage canvas').length,
      feeds: performance.getEntriesByType('resource').filter(({ name }) =>
        name.includes('/room-things/') || new URL(name).pathname.endsWith('.bin')
      ).length,
      title: height('main h1'),
      picture: picture?.naturalWidth && picture.checkVisibility() && height(selector),
      file: picture?.currentSrc.split('/').at(-1),
      scene: height('[data-room-scene]'),
      project: document.querySelector('main [data-item]')?.pathname
    };
  })()`);
  const works =
    view.path === path &&
    view.saving &&
    !view.canvases &&
    !view.feeds &&
    view.title > 1 &&
    (image ? view.picture > 0 : view.scene === 0);
  console.log(path, view);
  if (!works) failures.push(path);
  return view;
};

try {
  await tab.send('Emulation.setDataSaverOverride', { dataSaverEnabled: true });
  const home = await visit(`/${locale}`, '.front-opening img');
  assert.match(home.file, /furnished-/);
  await visit(`/${locale}/hobbies`, '.room-dock img');
  const { project } = await visit(`/${locale}/projects`, '.room-dock img');
  assert.ok(project?.startsWith(`/${locale}/projects/`));
  await visit(project);
  assert.deepEqual(failures, []);
  assert.deepEqual([...tab.problems], []);
} finally {
  await tab.send('Emulation.setDataSaverOverride', { dataSaverEnabled: false });
  await tab.go('about:blank');
}
process.exit(0);
