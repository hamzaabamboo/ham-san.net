import { describe, expect, test } from 'bun:test';
import { contributionsIn, hoursIn, latestTrack } from '../src/utils/live-stats';

describe('live stats read other sites defensively', () => {
  test('coding time is rounded to whole hours', () => {
    expect(hoursIn('956 hrs 53 mins')).toBe(957);
    expect(hoursIn('1,204 hrs 6 mins')).toBe(1204);
    expect(hoursIn('0 hrs 12 mins')).toBe(0);
    expect(() => hoursIn('not found')).toThrow();
  });

  test('GitHub counts are read from the public page', () => {
    expect(contributionsIn('<h2>\n  3,172\n  contributions\n  in the last year</h2>')).toBe(3172);
    expect(contributionsIn('1 contribution in the last year')).toBe(1);
    expect(() => contributionsIn('<h2>Contributions</h2>')).toThrow();
  });

  test('a song being played comes first and keeps its cover', () => {
    const image = (name: string) => [
      { size: 'small', '#text': `https://covers.example/34s/${name}` },
      { size: 'extralarge', '#text': `https://covers.example/300x300/${name}` }
    ];
    const playing = {
      name: 'Song A',
      artist: { '#text': 'Artist A' },
      image: image('a.jpg'),
      '@attr': { nowplaying: 'true' }
    };
    const played = {
      name: 'Song B',
      artist: { '#text': 'Artist B' },
      image: image('2a96cbd8b46e442fc41c2b86b821562f.png')
    };
    expect(
      latestTrack({ recenttracks: { track: [playing, played], '@attr': { total: '48210' } } })
    ).toEqual({
      playing: true,
      track: 'Song A',
      artist: 'Artist A',
      cover: 'https://covers.example/300x300/a.jpg',
      total: 48210
    });
    expect(latestTrack({ recenttracks: { track: played } })).toEqual({
      playing: false,
      track: 'Song B',
      artist: 'Artist B',
      cover: undefined,
      total: undefined
    });
    expect(() => latestTrack({ recenttracks: { track: [] } })).toThrow();
  });
});
