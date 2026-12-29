import { loadHobby } from '../data/load';
import { sprites } from '../icon/objects';
import { place } from './place';

const WAIT = 4000;
/** The pictures of every hobby, also of those whose map was not opened yet. */
const pictures = () =>
  ['grain.png', ...Object.values(sprites).map(({ file }) => file)].map(
    (file) => new URL(`${place.assets}icons/${file}`, location.origin).pathname
  );
const saves = () => (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;

/** Languages whose pages are saved. Their sheets stay with them. */
const savedLanguages = async () => {
  const saved = await Promise.all(
    (await caches.keys()).map(async (name) => (await caches.open(name)).keys())
  );
  return saved
    .flat()
    .flatMap(({ url }) => new URL(url).pathname.match(/^\/(\w\w)\/hobbies\/skills/)?.[1] ?? []);
};

/** After the first visit every sheet opens without a connection. The worker only looks after the skill pages, never the rest of the site. */
export const keepForOffline = (hobbies: string[]) => {
  if (
    !('serviceWorker' in navigator) ||
    !import.meta.env.PROD ||
    (location.protocol !== 'https:' && location.hostname !== 'localhost')
  )
    return;
  const keep = async () => {
    await navigator.serviceWorker.register('/skills-sw.js', { scope: place.base });
    const worker = await navigator.serviceWorker.ready;
    const pages = [
      place.base,
      ...(saves() ? [] : [`${place.base}/me`, ...hobbies.map((hobby) => `${place.base}/${hobby}`)])
    ];
    if (!saves()) {
      const languages = [...new Set([place.lang, ...(await savedLanguages())])];
      await Promise.all([
        import('./Tree'),
        ...languages.flatMap((lang) => hobbies.map((hobby) => loadHobby(hobby, lang)))
      ]);
    }
    const files = performance
      .getEntriesByType('resource')
      .map(({ name }) => new URL(name))
      .filter(
        ({ origin, pathname }) =>
          origin === location.origin && /^\/(_astro|images\/skills)\//.test(pathname)
      )
      .map(({ pathname }) => pathname);
    worker.active?.postMessage({
      keep: [...new Set([...files, ...(saves() ? [] : pictures())])],
      pages,
      all: !saves()
    });
  };
  setTimeout(() => void keep().catch(() => undefined), WAIT);
};
