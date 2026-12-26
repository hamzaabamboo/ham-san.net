import { describe, expect, test } from 'bun:test';
import { read, stripComments } from './contract-source';

describe('no page hand-rolls the eyebrow chip', () => {
  test('the chip is only ever built inside its own component', async () => {
    // Round 41 replaced the ONE hand-rolled eyebrow it was shown (`/events`) and I reported
    // the vocabulary closed. It was not: `/about` still built its own in grey and `/` in
    // `accent-soft`, so the site carried THREE eyebrow colours for one component. Fixing the
    // instance is not fixing the class — this asserts the class.
    const glob = new Bun.Glob('**/*.astro');
    const offenders: string[] = [];
    let scanned = 0;
    for await (const file of glob.scan({ cwd: 'apps/astro/src/pages' })) {
      scanned++;
      const whole = stripComments(await read(`apps/astro/src/pages/${file}`));
      // The page HERO only — everything above its h1. Chips in body content (the home page's
      // principle row) are a different role, the same way card titles differ from section
      // headings, and are not forced to converge.
      const h1 = whole.indexOf('as="h1"');
      const source = h1 === -1 ? '' : whole.slice(0, h1);
      // The chip's signature: the surface-highest fill with a line border on a small box.
      for (const match of source.matchAll(
        /bg="var\(--atelier-surface-highest\)"[\s\S]{0,320}?fontSize="10px"/g
      )) {
        offenders.push(`${file}: ${match[0].slice(0, 40).replace(/\s+/g, ' ')}`);
      }
    }
    expect(scanned).toBeGreaterThan(8);
    expect(offenders).toEqual([]);
  });

  test('the heroes that carry an eyebrow use the component', async () => {
    for (const page of [
      'index',
      'about/index',
      'projects/index',
      'contact/index',
      'notes/index',
      'hobbies/index',
      'tags/index',
      'events/index'
    ]) {
      const source = await read(`apps/astro/src/pages/[locale]/${page}.astro`);
      // No trailing space in the match: prettier wraps multi-prop JSX onto the next line.
      const usesDirectly = /<Eyebrow[\s/>]/.test(source);
      const usesMasthead = /<PageMasthead[\s/>]/.test(source);
      expect(`${page} ${usesDirectly || usesMasthead}`).toBe(`${page} true`);
    }
  });
});
