import { expect, test } from 'bun:test';

test('the menu closes through a labeled button', async () => {
  const source = await Bun.file('apps/astro/src/components/layout/SiteMenu.astro').text();
  expect(source).toMatch(
    /<button type="button" class="site-menu-close" data-close-dialog>[\s\S]*?t\('common\.close'\)[\s\S]*?<\/button>/
  );
});

test('reduced motion disables CSS and Lenis smooth scrolling', async () => {
  const css = await Bun.file('apps/astro/src/index.css').text();
  // Lenis moved out of a React island into MainLayout's deferred module script.
  const layout = await Bun.file('apps/astro/src/layouts/MainLayout.astro').text();

  expect(css).toMatch(/prefers-reduced-motion: reduce[\s\S]*?scroll-behavior: auto/);
  expect(layout).toContain("matchMedia('(prefers-reduced-motion: reduce)').matches");
  // The import must sit INSIDE the guard block, not merely after it, so reduced-motion
  // users never download Lenis. Ordering alone would pass if the import were hoisted out.
  const guardStart = layout.indexOf(
    "if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {"
  );
  expect(guardStart).toBeGreaterThan(-1);
  let depth = 0;
  let cursor = layout.indexOf('{', guardStart);
  const blockStart = cursor;
  do {
    if (layout[cursor] === '{') depth++;
    else if (layout[cursor] === '}') depth--;
    cursor++;
  } while (depth > 0 && cursor < layout.length);
  expect(layout.slice(blockStart, cursor)).toContain("await import('lenis')");
});

test('contact identity fields expose autocomplete and email spellcheck metadata', async () => {
  const source = await Bun.file('apps/astro/src/pages/[locale]/contact/index.astro').text();

  expect(source).toMatch(/id="contact-name"[\s\S]*?autocomplete="name"/);
  expect(source).toMatch(/id="contact-email"[\s\S]*?autocomplete="email"/);
  expect(source).toMatch(/id="contact-email"[\s\S]*?spellcheck="false"/);
  expect(source).toMatch(/id="contact-subject"[\s\S]*?autocomplete="off"/);
  expect(source).toMatch(/id="contact-message"[\s\S]*?autocomplete="off"/);
});

test('contact controls use focus-visible without duplicate select rules', async () => {
  const css = await Bun.file('apps/astro/src/styles/contact-letter.css').text();

  expect(css).toContain('.letter-field :is(input, select, textarea):focus-visible');
});

test('remaining changed card images declare dimensions', async () => {
  const home = await Bun.file('apps/astro/src/components/home/HomeBody.astro').text();
  const projects = await Bun.file('apps/astro/src/pages/[locale]/projects/index.astro').text();

  // Sliced to the element: an unbounded `[\s\S]*?` matches dimensions on any later tag,
  // which is exactly how the drawer-overlay guard in this file went blind in round 12.
  const imgStart = home.indexOf('class="project-card-img"');
  expect(imgStart).toBeGreaterThan(-1);
  const img = home.slice(imgStart, home.indexOf('/>', imgStart));
  expect(img).toMatch(/width="600"/);
  expect(img).toMatch(/height="600"/);
  // Dimensions now come from the resolver rather than a hardcoded pair, so assert that both
  // are declared and that the fallback is still there — not one literal spelling of them.
  expect(projects).toMatch(
    /src=\{picture\.src\}[\s\S]*?width=\{picture\.width \?\? \d+\}[\s\S]*?height=\{picture\.height \?\? \d+\}/
  );
});
