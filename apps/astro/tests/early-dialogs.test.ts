import { beforeAll, describe, expect, test } from 'bun:test';
import { parseHTML } from 'linkedom';

const layout = new URL('../src/layouts/BaseLayout.astro', import.meta.url);
let script = '';
beforeAll(async () => {
  const source = await Bun.file(layout).text();
  script = [...source.matchAll(/<script is:inline>([\s\S]*?)<\/script>/g)]
    .map(([, code]) => code)
    .find((code) => code.includes('data-open-menu'))!;
});

const page = (dialogs = true) => {
  const { document, Element, Event } = parseHTML(`<html><body>
    <button data-open-menu><span>Menu</span></button><button data-open-finder>Find</button>
    ${dialogs ? '<dialog data-site-menu><button data-close-dialog>Close</button></dialog><dialog data-finder data-light-dismiss><p>Find</p></dialog>' : ''}
  </body></html>`);
  const ready = { state: 'loading' };
  Object.defineProperty(document, 'readyState', { get: () => ready.state, configurable: true });
  const furnish = () =>
    document.querySelectorAll('dialog').forEach((dialog) =>
      Object.assign(dialog, {
        open: false,
        showModal() {
          Object.assign(this, { open: true }).setAttribute('open', '');
        },
        close() {
          Object.assign(this, { open: false }).removeAttribute('open');
        }
      })
    );
  furnish();
  new Function('document', 'Element', script)(document, Element);
  const click = (selector: string) =>
    document.querySelector(selector)!.dispatchEvent(new Event('click', { bubbles: true }));
  const open = (name: string) => document.querySelector(`[data-${name}]`)!.hasAttribute('open');
  return { document, Event, click, open, furnish };
};

describe('menu and search before the modules have loaded', () => {
  test('open at the first press, also on the sign inside the button', () => {
    const { click, open } = page();
    click('[data-open-menu] span');
    expect(open('site-menu')).toBe(true);
    click('[data-close-dialog]');
    expect(open('site-menu')).toBe(false);
  });

  test('search takes the place of the menu and closes beside its panel only', () => {
    const { click, open } = page();
    click('[data-open-menu]');
    click('[data-open-finder]');
    expect([open('site-menu'), open('finder')]).toEqual([false, true]);
    click('[data-finder] p');
    expect(open('finder')).toBe(true);
    click('[data-finder]');
    expect(open('finder')).toBe(false);
  });

  test('a press before the menu has arrived is made up for', () => {
    const { document, Event, click, open, furnish } = page(false);
    click('[data-open-menu]');
    document.body.insertAdjacentHTML('beforeend', '<dialog data-site-menu></dialog>');
    furnish();
    document.dispatchEvent(new Event('DOMContentLoaded'));
    expect(open('site-menu')).toBe(true);
  });
});
