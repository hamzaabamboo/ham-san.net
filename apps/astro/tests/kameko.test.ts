import { expect, test } from 'bun:test';
import { parseKamekoPosts } from '../src/utils/kameko';

const post = (id: string, date: string, createdAt = '2026-12-20T03:00:00.000Z') => ({
  id,
  url: `https://x.com/a/status/${id}`,
  createdAt,
  text: `${date}\nEvent\n\n葉山風花さん\n#カメコしてみた`,
  author: { userName: 'a', name: 'a' },
  hashtags: ['カメコしてみた'],
  mentions: [],
  media: []
});
const daysOf = (...posts: ReturnType<typeof post>[]) =>
  parseKamekoPosts(posts).map(({ shotOn }) => shotOn);

test.each(['2026.13.1', '2026.12.32', '2026/19/12', '12月32日'])(
  'a mistyped date (%s) falls back to the day of the post',
  (date) => {
    expect(daysOf(post('1', '2026.12.18'), post('2', date))).toEqual(['2026-12-18', '2026-12-20']);
  }
);

test("last year's number in a post from the first hours of January is corrected", () => {
  expect(daysOf(post('1', '2026.1.1', '2026-12-31T20:00:00.000Z'))).toEqual(['2027-01-01']);
  expect(daysOf(post('2', '2026.1.1', '2027-01-01T03:00:00.000Z'))).toEqual(['2027-01-01']);
  expect(daysOf(post('3', '2026.12.31', '2026-12-31T20:00:00.000Z'))).toEqual(['2026-12-31']);
});
