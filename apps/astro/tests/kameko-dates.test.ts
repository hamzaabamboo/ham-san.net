import { expect, test } from 'bun:test';
import { parseKamekoPosts } from '../src/utils/kameko';

const shotOn = (createdAt: string, date: string) =>
  parseKamekoPosts([
    {
      id: '1',
      url: 'https://x.com/a/status/1',
      createdAt,
      text: `${date}\nNew Year live`,
      author: { userName: 'a', name: 'a' },
      hashtags: ['カメコしてみた'],
      mentions: [],
      media: []
    }
  ])[0].shotOn;

test('last year typed by habit is corrected from the first hour of the Japanese year', () => {
  expect(shotOn('2026-12-31T20:00:00Z', '2026.1.1')).toBe('2027-01-01');
  expect(shotOn('2027-01-01T03:00:00Z', '2026.1.1')).toBe('2027-01-01');
});

test('a photo of last December keeps its year', () => {
  expect(shotOn('2026-12-31T20:00:00Z', '2026.12.31')).toBe('2026-12-31');
  expect(shotOn('2026-12-31T20:00:00Z', '12月31日')).toBe('2026-12-31');
});
