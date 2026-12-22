import { describe, expect, test } from 'bun:test';

const read = (path: string) => Bun.file(path).text();

// Comments name the tokens they explain, so a guard that matches raw source matches its own
// rationale. Strip them first.
const stripComments = (source: string) =>
  source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

const EVENTS_CSS = 'apps/astro/src/styles/events-report.css';
const CHARTS_CSS = 'apps/astro/src/styles/events-charts.css';
const RANKINGS_CSS = 'apps/astro/src/styles/events-rankings.css';
const EVENTS_PARTS = 'apps/astro/src/components/events';

describe('amber is a signal, not an ink', () => {
  test('no chart value on /events is set in the accent colour', async () => {
    // 213 amber text nodes on one page is not a signal — it is the page's body colour, and
    // the reader has nothing left to look at.
    const css = stripComments(await read(EVENTS_CSS));
    const amberStrong = [...css.matchAll(/([^}]*strong[^{]*)\{([^}]*)\}/g)].filter(
      ([, selector, body]) =>
        !/:hover|:focus/.test(selector) && /color:\s*var\(--atelier-accent[\w-]*\)/.test(body)
    );
    expect(amberStrong.map(([, selector]) => selector.trim())).toEqual([]);
  });

  test('no decorative left rule is amber outside an interactive state', async () => {
    for (const path of [EVENTS_CSS, 'apps/astro/src/index.css']) {
      const css = stripComments(await read(path));
      const rules = [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)].filter(
        ([, selector, body]) =>
          /border-left:[^;]*var\(--atelier-accent[\w-]*\)/.test(body) &&
          !/:hover|:focus|\[aria-current|\[data-active/.test(selector)
      );
      expect(rules.map(([, selector]) => `${path} ${selector.trim()}`)).toEqual([]);
    }
  });

  test('the hobby monograms are not amber', async () => {
    const source = await read('apps/astro/src/pages/[locale]/hobbies/index.astro');
    const glyph = source.slice(source.indexOf('fontSize="76px"'));
    expect(glyph.slice(0, 200)).not.toContain('--atelier-accent');
  });
});

describe('the one amber leader marks the leading value', () => {
  test('no leader is selected by DOM position', async () => {
    // `:first-of-type` is the leader only in a list sorted descending. The weekday and
    // month-of-year charts are in calendar order, and the attendance table's first row is
    // its header, which has no bar to paint.
    const css = stripComments((await read(CHARTS_CSS)) + (await read(RANKINGS_CSS)));
    const positional = [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)].filter(
      ([, selector, body]) =>
        /:first-(child|of-type)\s+i\b/.test(selector) && /var\(--atelier-accent\)/.test(body)
    );
    expect(positional.map(([, selector]) => selector.trim())).toEqual([]);
    expect(css).toContain('[data-leader] i');
  });

  test('every chart marks its leader from the data', async () => {
    const bars = await read(`${EVENTS_PARTS}/BarChart.astro`);
    const ranks = await read(`${EVENTS_PARTS}/RankList.astro`);
    expect(bars).toContain('data-leader={leads(bar.count) || undefined}');
    expect(ranks).toContain('data-leader={(start === 1 && index === 0) || undefined}');
    for (const source of [bars, ranks])
      expect(source).not.toMatch(/data-leader=\{(?![^}]*\|\| undefined)/);
  });
});

describe('one page-name scale, one section-heading specimen', () => {
  const INDEX_PAGES = [
    'index',
    'projects/index',
    'notes/index',
    'hobbies/index',
    'tags/index',
    'about/index',
    'contact/index'
  ];

  test('every index page takes its title from the masthead', async () => {
    for (const page of INDEX_PAGES.filter((name) => name !== 'index')) {
      const source = await read(`apps/astro/src/pages/[locale]/${page}.astro`);
      expect(
        `${page} ${source.includes('<PageMasthead') || source.includes('masthead-title')}`
      ).toBe(`${page} true`);
    }
  });

  test('every list page draws its empty state the same way', async () => {
    for (const page of ['notes/index', 'projects/index', 'hobbies/index']) {
      const source = await read(`apps/astro/src/pages/[locale]/${page}.astro`);
      expect(`${page} ${/class="page notice">\s*<h2/.test(source)}`).toBe(`${page} true`);
    }
  });

  test('no section heading is set in the UI sans', async () => {
    const css = stripComments(await read('apps/astro/src/styles/controls.css'));
    const rule = css.match(/\.section-title \{([^}]*)\}/)?.[1] ?? '';
    expect(rule).toContain('font-size');
    expect(rule).not.toContain('var(--font-body)');
  });
});

describe('columns earn their width', () => {
  test('the note contents rail only takes a column when it has entries to show', async () => {
    // Measured before: a 540px article between a 220px rail holding ONE entry (the note's
    // own title) and a 280px rail, on a 3405px page.
    const page = await read('apps/astro/src/pages/[locale]/notes/[...slug]/index.astro');
    expect(page).toContain('const showContents = headings.length >= CONTENTS_MIN_ENTRIES;');
    // The name alone is satisfied by `= 0`, which restores the one-entry rail on every note.
    expect(page).toMatch(/CONTENTS_MIN_ENTRIES = ([2-9]\d*)/);
    expect(page).toContain('data-contents={showContents || undefined}');
    const css = stripComments(await read('apps/astro/src/styles/reader-contents.css'));
    expect(css).toContain('.reader[data-contents]');
  });
});

describe('round 23 design fixes', () => {
  test('the hobby plates carry no accent', async () => {
    // The glyphs were greyed in round 22 but the TILES were not: 53 amber gradient stops in
    // `::before`/`::after`, invisible to a `getComputedStyle(element)` probe, painting the
    // largest accent surface on the site down the whole page.
    const page = await read('apps/astro/src/pages/[locale]/hobbies/index.astro');
    const visual = page.slice(page.indexOf('const hobbyVisual = css({'));
    const block = visual.slice(0, visual.indexOf('\n});'));
    expect(block.match(/rgba\(255, (?:176, 0|213, 151)/g) ?? []).toEqual([]);
  });

  test('no selected state takes a solid accent fill', async () => {
    // The `/events` year chip kept the exact pattern the sidebar was demoted from.
    const css = stripComments(await read('apps/astro/src/styles/events-report.css'));
    const active = css.slice(css.indexOf("a[data-active='true']"));
    expect(active.slice(0, 200)).not.toMatch(/background: var\(--atelier-accent\)/);
  });

  test('no face is ever synthetically obliqued', async () => {
    // The per-locale italic suppression is keyed to the DOCUMENT lang, so Thai and Japanese
    // CMS text inside an `lang="en"` page still got a faux oblique.
    const css = stripComments(await read('apps/astro/src/index.css'));
    expect(css).toMatch(/font-synthesis(-style)?: none/);
  });
});

describe('round 24: nothing renders as an unfinished page', () => {
  test('a hobby with no body and no children still gets a real state', async () => {
    // Six of twelve hobby detail pages rendered an h1, one sentence, then ~370px of nothing
    // to the footer. The emptiness is in the CMS, but the blank page was the template's.
    const page = await read('apps/astro/src/pages/[locale]/hobbies/[...slug]/index.astro');
    // Whitespace-tolerant: prettier wraps this condition across three lines.
    expect(page.replace(/\s+/g, ' ')).toContain(
      'bodyParts.length === 0 && childDocuments.length === 0 && !childDocumentsUnavailable'
    );
  });

  test('the homepage hero is the room tour instead of a catalog photo', async () => {
    const page = stripComments(await read('apps/astro/src/pages/[locale]/index.astro'));
    const hero = page.slice(page.indexOf('<MainLayout'), page.indexOf('<HomeBody'));
    expect(hero).toContain('<RoomHome locale={locale} tour>');
    expect(hero).toContain('data-tour-stop="entry"');
    expect(hero).not.toContain('data-kameko-image');
  });
});

describe('round 25: composition', () => {
  test('the empty hobby state does not echo its own hero sentence', async () => {
    // The panel repeated the hero subtitle verbatim 190px lower in the same face, which
    // made the new empty state read as an unfiltered dump.
    const page = await read('apps/astro/src/pages/[locale]/hobbies/[...slug]/index.astro');
    expect(page.match(/hobbies\.overview-empty-page/g) ?? []).toEqual([]);
  });

  test('the homepage holds one left edge for its whole length', async () => {
    // The hero sat on 288 while every section below it sat on 312 and the status labels on
    // 344, under a rule that began at 288 — the landing page was the one misaligned route.
    const page =
      (await read('apps/astro/src/pages/[locale]/index.astro')) +
      (await read('apps/astro/src/components/home/HomeBody.astro'));
    expect(page).not.toContain("px={{ base: '0', lg: '6' }}");
    const status = await read('apps/astro/src/components/home/StatusRow.astro');
    expect(status).not.toMatch(
      /<Stack\s+p=\{\{ base: '5', sm: '8' \}\}\s+gap="3"\s+minW="0"\s+borderRight/
    );
  });

  test('the about column is not a card inside a card', async () => {
    // A 2px frame wrapped two 1px-framed blocks, one carrying a third inset border.
    const page = await read('apps/astro/src/pages/[locale]/about/index.astro');
    expect(page).not.toContain('className="blocky-shadow"\n            p="6"');
    expect(page).not.toContain('rgba(255, 176, 0, 0.35)');
  });

  test('the stacked hero CTAs share one right edge', async () => {
    const css = stripComments(await read('apps/astro/src/index.css'));
    const mobile = css.slice(css.indexOf('@media (max-width: 640px)'));
    expect(mobile.slice(0, 200)).toContain('.home-hero-cta');
  });
});

describe('round 26', () => {
  test('no background shorthand carries two bare colours', async () => {
    // `background: var(--x), var(--x)` is invalid, so the whole declaration is dropped and
    // the element computes to transparent. It made the featured note card LESS elevated
    // than the ordinary cards below it, inverting the page's one hierarchy — and no
    // source-reading guard would catch it, only the computed value.
    for (const file of ['apps/astro/src/index.css', 'apps/astro/src/styles/events-report.css']) {
      const css = stripComments(await read(file));
      const doubled = [...css.matchAll(/background:\s*var\(--[\w-]+\)\s*,\s*var\(--[\w-]+\)\s*;/g)];
      expect(doubled.map((m) => `${file}: ${m[0]}`)).toEqual([]);
    }
  });

  test('the archive ribbon does not push a card off its row baseline', async () => {
    // Stacked above the media it added a 33px band, so a five-across row showed three
    // different title baselines. The meta row also reserves two lines, because a longer
    // category wraps in a narrow column and a shorter one does not.
    const card = await read('apps/astro/src/components/projects/ProjectCard.tsx');
    const ribbon = card.slice(card.indexOf('card-archive') - 900, card.indexOf('card-archive'));
    expect(ribbon).toContain('position="absolute"');
    expect(card).toContain('minH="2.4rem"');
  });

  test('markdown body links are not set in the accent colour', async () => {
    // Twenty amber bold links in one body reads as highlighter and spends the system's one
    // signal colour on prose.
    const md = await read('apps/astro/src/components/lib/Markdown.tsx');
    const link = md.slice(md.indexOf('const isExternal'), md.indexOf('hr: ('));
    expect(link).not.toContain('color="var(--atelier-accent-soft)"');
    expect(link).toContain('color="var(--atelier-fg)"');
  });

  test('the 404 sits on the same spine as every other page', async () => {
    const page = await read('apps/astro/src/pages/404.astro');
    expect(page).not.toContain('textAlign="center"');
    expect(page).not.toContain('justifyContent="center"');
  });
});

describe('round 27', () => {
  test('a ranking bar is as long as its value', async () => {
    const ranks = await read(`${EVENTS_PARTS}/RankList.astro`);
    expect(ranks).toContain('--size: ${(count / maximum) * 100}%');
    expect(ranks).not.toContain('Math.sqrt');
    expect(stripComments(await read(RANKINGS_CSS))).toContain('max(var(--size), 3px)');
  });

  test('project prose keeps a bounded measure', async () => {
    const css = stripComments(await read('apps/astro/src/styles/project-detail.css'));
    expect(css).toMatch(/max-width:\s*\d+ch/);
  });
});

describe('round 28', () => {
  test('a lone markdown hard-break escape does not reach the page', async () => {
    const md = await read('apps/astro/src/components/lib/Markdown.tsx');
    expect(md).toContain(String.raw`if (/^\\+$/.test(text.trim())) return null;`);
  });
});

describe('round 29', () => {
  test('every index masthead comes from one component', async () => {
    // Four sibling pages carried three different eyebrow treatments and two of them had no
    // eyebrow at all.
    for (const page of ['projects/index', 'notes/index', 'hobbies/index', 'tags/index']) {
      const source = await read(`apps/astro/src/pages/[locale]/${page}.astro`);
      expect(`${page} ${source.includes('<PageMasthead')}`).toBe(`${page} true`);
      // The old hand-rolled h1 must be gone, not merely joined by the component.
      expect(`${page} ${/<Heading as="h1"/.test(source)}`).toBe(`${page} false`);
    }
  });

  test('a short carousel does not carry three navigation affordances', async () => {
    const carousel = await read('apps/astro/src/components/common/Carousel.tsx');
    expect(carousel).toContain('hidden={images.length <= 3}');
    // Static classes: Panda drops a computed gridTemplateColumns and the strip collapses.
    expect(carousel).toContain('thumbnailStripWide : thumbnailStrip');
  });
});

describe('round 30', () => {
  test('the thumbnail strip is a row at every width', async () => {
    // A fixed 160px track inside a 308px container resolves to one column, so the strip
    // stacked and stood 504px tall against a 195px slide.
    const carousel = await read('apps/astro/src/components/common/Carousel.tsx');
    expect(carousel).toContain("gridAutoFlow: 'column'");
    expect(carousel).toContain("overflowX: 'auto'");
  });

  test('the archive list announces itself', async () => {
    const page = await read('apps/astro/src/pages/[locale]/projects/index.astro');
    expect(page).toContain("t('project.inactive')");
  });
});

describe('round 31', () => {
  test('the about closing quote is not a footnote to the last job', async () => {
    // It sat inside the Experience column under that column's rule, with the left rail
    // ending ~230px above it.
    const page = await read('apps/astro/src/pages/[locale]/about/index.astro');
    const grid = page.indexOf('</Grid>');
    expect(page.indexOf("t('about-me.bio-integrity')")).toBeGreaterThan(grid);
  });
});

describe('round 32', () => {
  test('the about closing rule spans the container', async () => {
    // `maxW` on the Stack put the border 224px short of the cards above and the strip below.
    const page = await read('apps/astro/src/pages/[locale]/about/index.astro');
    const quote = page.slice(
      page.indexOf('borderTop="1px solid var(--atelier-line)"', page.indexOf('</Grid>'))
    );
    expect(quote.slice(0, 120)).not.toContain('maxW');
  });
});

describe('round 33', () => {
  test('Thai underlines clear the lower zone', async () => {
    // A Latin-tuned 4px offset lands on Thai below-vowels and descenders, and `skip-ink`
    // cannot rescue a mark that sits on the line.
    const css = stripComments(await read('apps/astro/src/index.css'));
    expect(css).toMatch(/html:lang\(th\)[^{]*\{\s*text-underline-offset: 0\.28em/);
  });

  test('the accent does not mark a missing thumbnail', async () => {
    // The amber bar lived in the no-image branch, so in a mixed row the eye went to the one
    // card with no artwork.
    const card = await read('apps/astro/src/components/projects/ProjectCard.tsx');
    const fallback = card.slice(card.indexOf('fallback-grid-lines'));
    expect(fallback.slice(0, 1200)).not.toMatch(/bg="var\(--atelier-accent\)"/);
  });

  test('the home page uses one section-header idiom', async () => {
    // A full-width underline on Featured projects against an inline rule on Life — two forms
    // on one page, and the inline rule is the sitewide one.
    const page = await read('apps/astro/src/components/home/HomeBody.astro');
    const headers = page.slice(page.indexOf('data-tour-stop'));
    expect(headers).not.toMatch(/borderBottom="1px solid"[\s\S]{0,120}as="h2"/);
    expect(headers).not.toMatch(/borderBottom="1px solid"[\s\S]{0,120}as="h2"/);
    // Round 34 moved the rule into `SectionHeading`, so counting the literal element would
    // now pass only by accident. Assert the component — the stronger contract.
    expect((headers.match(/<SectionHeading /g) ?? []).length).toBeGreaterThanOrEqual(3);
  });
});

describe('round 34: one section-header vocabulary', () => {
  test('no page hand-rolls a section rule', async () => {
    // The section-header form was invented five times across the pages — an inline rule, a
    // full-width underline, a Wrap with a glyph, a bare heading. One component now owns it,
    // which is the actual fix: the earlier rounds unified the LOOK page by page and the
    // vocabulary drifted again each time a section was added.
    const glob = new Bun.Glob('**/*.astro');
    const offenders: string[] = [];
    let scanned = 0;
    for await (const file of glob.scan({ cwd: 'apps/astro/src/pages' })) {
      scanned++;
      const source = await read(`apps/astro/src/pages/${file}`);
      // A SECTION rule specifically: it stretches. A plain 1px divider inside a card is a
      // different thing and stays.
      for (const match of source.matchAll(
        /<Box h="1px"[^/]*(?:flex="1"|w="full")[^/]*bg="var\(--atelier-line\)"/g
      )) {
        offenders.push(`${file}: ${match[0].slice(0, 50)}`);
      }
    }
    expect(scanned).toBeGreaterThan(8);
    expect(offenders).toEqual([]);
  });
});

describe('round 35', () => {
  test('the section heading has no one-off variants', async () => {
    // The optional `icon` prop was used exactly once, on a label that renders bare on
    // another page — the same inconsistency the component was extracted to remove,
    // surviving inside the component.
    const component = await read('apps/astro/src/components/common/SectionHeading.astro');
    expect(component).not.toContain('icon');
    const about = await read('apps/astro/src/pages/[locale]/about/index.astro');
    expect(about).not.toMatch(/<SectionHeading[^/]*icon=/);
  });

  test('a card with no external links keeps its CTA on the row baseline', async () => {
    // The icon row is a sibling below the link stack; when it collapsed the stack absorbed
    // the slack and the bottom-pinned CTA dropped ~32px below its neighbours.
    const card = await read('apps/astro/src/components/projects/ProjectCard.tsx');
    // Order-independent: prettier reorders props, so pinning their sequence is brittle.
    const footer = card.slice(card.lastIndexOf('</Link>'));
    expect(footer).toContain('minH="3rem"');
  });
});

describe('round 36', () => {});

describe('round 39: multi-lens sweep', () => {
  test('taxonomy is read from one locale, not per-locale', async () => {
    // `cmsLocale` was used as if it were a content-availability map: the ja tag entities
    // carry no `projects`/`experiences` relations, so /ja/tags rendered 4 chips all (0)
    // against 33 with real counts on en and th — contradicted by /ja/tags/<slug> itself.
    const page = await read('apps/astro/src/pages/[locale]/tags/index.astro');
    expect(page).toContain("withQuickLastGood('about:en'");
    expect(page).not.toMatch(/cmsLocale/);
  });

  test('the about lede is the authored line on every locale', async () => {
    // The CMS `introduction` is resume boilerplate that reads boastful against this voice,
    // and it surfaced on /en alone because ja's is null and th never took the branch.
    const page = await read('apps/astro/src/pages/[locale]/about/index.astro');
    expect(page).not.toContain('aboutMe?.introduction');
  });

  test('the note reader rail stays in view', async () => {
    const css = stripComments(await read('apps/astro/src/styles/reader-contents.css'));
    expect(css).toMatch(/\.reader-rail \{[^}]*position: sticky/);
  });

  test('events anchors clear the fixed bars', async () => {
    const css = stripComments(await read(EVENTS_CSS));
    expect(css).toContain('scroll-margin-top: calc(var(--bar) + var(--report-bar)');
  });

  test('the badge size variants are actually emitted', async () => {
    // `size` is passed as a variable, so panda emitted the default variant only and
    // `.badge--size_sm` matched no rule at all — zero padding at the inherited 14px.
    const config = await read('apps/astro/panda.config.ts');
    expect(config).toMatch(/badge: \[\{ size: \['sm', 'md'\], variant: \['outline'\] \}\]/);
  });

  test('the ja font request does not pay for an unused weight', async () => {
    // Each weight of Noto Sans JP is ~30 KB gz across ~124 subsets. Weight 500 had a single
    // consumer (`.shell-nav-link`). A `400..700` variable range is NOT smaller — measured
    // 122,356 B against 91,937 — because subset count dominates, not the weight axis.
    const fonts = await read('apps/astro/src/utils/fonts.ts');
    expect(fonts).toContain('Noto+Sans+JP:wght@400;700');
    const css = stripComments(await read('apps/astro/src/index.css'));
    expect(css).not.toMatch(/\.shell-nav-link[^}]*font-weight: 500/);
  });

  test('the menu exposes the current page and locale', async () => {
    const menu = await read('apps/astro/src/components/layout/SiteMenu.astro');
    expect(menu).toContain("aria-current={current?.path === path ? 'page' : undefined}");
    expect(menu).toContain("aria-current={code === lang ? 'true' : undefined}");
  });

  test('the carousel region is named', async () => {
    // ARIA requires a name alongside `aria-roledescription`; an unnamed region also drops
    // out of the landmark list.
    const carousel = await read('apps/astro/src/components/common/Carousel.tsx');
    expect(carousel).toMatch(/aria-label=\{slideLabel\}/);
  });
});

describe('round 40', () => {
  test('the note contents rail marks the section actually in view', async () => {
    const reader = await read('apps/astro/src/scripts/reader.ts');
    expect(reader).toContain("link.setAttribute('aria-current', 'true')");
    const css = stripComments(
      (await read('apps/astro/src/styles/reader.css')) +
        (await read('apps/astro/src/styles/reader-contents.css'))
    );
    expect(css).toMatch(/\[aria-current(='true')?\]/);
  });

  test('the namecard language switcher marks the current locale', async () => {
    // Every other surface marks it; here all three rendered identically.
    const page = await read('apps/astro/src/pages/[locale]/namecard/[variant]/index.astro');
    expect(page).toContain("aria-current={isCurrent ? 'true' : undefined}");
  });

  test('the skip link lands content clear of the fixed nav', async () => {
    const css = stripComments(await read('apps/astro/src/index.css'));
    expect(css).toMatch(/#main \{\s*scroll-margin-top: 88px;/);
  });
});

describe('round 41', () => {});

describe('round 42', () => {});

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

describe('round 43', () => {
  test('the events hero gutter compensation is not half-overridden at mobile', async () => {
    // The base rule hangs the rail in the gutter with `padding-left: 1.5rem` against
    // `margin-left: calc(-1.5rem - 2px)`. A mobile override changed the padding to 1rem and
    // left the margin, so the pair no longer cancelled: -26 + 16 + 2 = -8. The hero sat 8px
    // left of every section below it on all three locales — broken registration, not a bleed.
    const css = stripComments(await read('apps/astro/src/styles/events-report.css'));
    const mobile = css.slice(css.indexOf('@media (max-width: 520px)'));
    expect(mobile).not.toMatch(/\.event-report__hero \{[^}]*padding-left/);
  });
});

describe('a copy-only change still deploys', () => {
  test('the path filters cover the libraries the site renders from', async () => {
    // All site copy lives in `libs/i18n`. Outside the filter, a copy fix pushes green and
    // silently never ships.
    const source = await read('.github/workflows/deploy.yml');
    const workflow = source.slice(source.indexOf('filters: |'));
    for (const target of ['backend:', 'frontend:']) {
      const block = workflow.slice(workflow.indexOf(target), workflow.indexOf(target) + 400);
      expect(block).toContain("- 'libs/**'");
      expect(block).toContain("- 'package.json'");
    }
  });
});
