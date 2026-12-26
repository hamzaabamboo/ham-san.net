import { describe, expect, test } from 'bun:test';
import { pick, selectAlbum } from '../src/utils/room-photos';
import { arrange, deal, pageArea } from '../src/components/home/studio/things/album-page';
import { leafing } from '../src/components/home/studio/things/photo-album';

const photo = (post: number, name: string, event: string, ratio = 0.667) => ({
  src: `https://pictures.example/${post}`,
  url: `https://x.example/${post}`,
  date: '2026-01-01',
  name,
  event,
  ratio
});

test('leaves a full reading interval after putting a print back', () => {
  const turn = leafing();
  expect(turn(3.9, 3)).toBe(3);
  expect(turn(0, 3)).toBe(3);
  expect(turn(0.15, 3)).toBe(3);
  expect(turn(3.9, 3)).toBe(4);
  expect(turn(0, 3)).toBe(4);
  expect(turn(0.4, 3)).toBe(4);
});

describe('an album page', () => {
  const pages = [
    [0.667],
    [1.5],
    [0.667, 0.667],
    [1.5, 0.75],
    [0.667, 0.667, 0.667],
    [1.5, 1.5, 0.667],
    [0.667, 0.75, 1, 1.5],
    [0.56, 0.56, 0.56, 0.56]
  ];

  test('keeps every photo whole, on the page and clear of the others', () => {
    for (const area of Object.values(pageArea))
      for (const ratios of pages) {
        const prints = arrange(ratios, area);
        expect(prints).toHaveLength(ratios.length);
        prints.forEach(({ x, y, w, h }, i) => {
          expect(w / h).toBeCloseTo(ratios[i]);
          expect(x).toBeGreaterThan(area.x - 1e-6);
          expect(x + w).toBeLessThan(area.x + area.w + 1e-6);
          expect(y).toBeGreaterThan(area.y - 1e-6);
          expect(y + h).toBeLessThan(area.y + area.h + 1e-6);
          for (const other of prints.slice(i + 1))
            expect(
              x + w <= other.x ||
                other.x + other.w <= x ||
                y + h <= other.y ||
                other.y + other.h <= y
            ).toBe(true);
        });
      }
  });
});

describe('the album', () => {
  const photos = Array.from({ length: 40 }, (_, post) =>
    Array.from({ length: post % 9 === 5 ? 1 : 2 }, () =>
      photo(post, `Person ${post % 5}`, `Show ${post % 7}`)
    )
  ).flat();
  const chosen = pick(photos, 17);

  test('keeps the count and the first and last years of the entire collection', () => {
    const entries = Array.from({ length: 50 }, (_, i) => photo(i, String(i), 'Live'));
    const early = { ...photo(50, 'Other', 'First show'), date: '2024-08-01' };
    const { count, span, posts } = selectAlbum([...entries, early]);
    expect(count).toBe(entries.length + 1);
    expect(span).toBe('2024–2026');
    expect(posts).toEqual(pick(entries, 17));
    expect(selectAlbum(photos).span).toBe('2026');
    expect(selectAlbum([])).toEqual({ count: 0, span: '', posts: [] });
  });

  test('gives a post its own spread, with a photo on each side', () => {
    const pages = deal(chosen, 16, false);
    expect(pages).toHaveLength(16);
    for (let left = 1; left < 15; left += 2) {
      const [a, b] = [pages[left]!, pages[left + 1]!];
      expect(a.photos[0].url).toBe(b.photos[0].url);
      expect(a.photos).toHaveLength(1);
      expect(b.photos).toHaveLength(1);
    }
  });

  test('opens and ends on a photo that stands alone', () => {
    const pages = deal(chosen, 16, false);
    expect(pages[0]!.photos).toHaveLength(1);
    expect(pages[15]!.photos).toHaveLength(1);
  });

  test('keeps a post together on one page when it is held upright', () => {
    const pages = deal(chosen, 16, true);
    expect(pages).toHaveLength(16);
    for (const page of pages) expect(page!.photos).toHaveLength(2);
  });

  test('does not show the same person twice in a row', () => {
    const names = chosen.slice(2).map((post) => post.photos[0].name);
    names.slice(1, 5).forEach((name, i) => expect(name).not.toBe(names[i]));
  });

  test('fills its pages when most posts have one photo', () => {
    const singles = Array.from({ length: 30 }, (_, post) =>
      photo(post, `Person ${post}`, `Show ${post}`)
    );
    for (const turned of [false, true]) {
      const pages = deal(pick(singles, 17), 16, turned);
      expect(pages.filter(Boolean)).toHaveLength(16);
    }
  });

  test('still opens when there are few photos', () => {
    for (const count of [1, 2, 4])
      for (const turned of [false, true]) {
        const pages = deal(pick(photos.slice(0, count), 17), 16, turned);
        expect(pages.filter(Boolean).length).toBeGreaterThan(0);
      }
  });
});
