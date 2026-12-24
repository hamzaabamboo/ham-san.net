import { describe, expect, test } from 'bun:test';
import { brainzListen, lastfmListen } from '../src/utils/listens';
import { contributionsIn, hoursIn, readFigure } from '../src/utils/live-stats';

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
      lastfmListen({ recenttracks: { track: [playing, played], '@attr': { total: '48210' } } })
    ).toEqual({
      playing: true,
      track: 'Song A',
      artist: 'Artist A',
      cover: 'https://covers.example/300x300/a.jpg',
      total: 48210
    });
    expect(lastfmListen({ recenttracks: { track: played } })).toEqual({
      playing: false,
      track: 'Song B',
      artist: 'Artist B',
      cover: undefined,
      total: undefined
    });
    expect(() => lastfmListen({ recenttracks: { track: [] } })).toThrow();
  });

  test('ListenBrainz: what plays now beats the last song, and a cover needs its archive number', () => {
    const song = (name: string, id?: number) => ({
      payload: {
        listens: [
          {
            track_metadata: {
              track_name: name,
              artist_name: 'Artist',
              mbid_mapping: id ? { caa_id: id, caa_release_mbid: 'release' } : null
            }
          }
        ]
      }
    });
    const silence = { payload: { listens: [] } };
    expect(brainzListen(song('Now', 7), song('Before'), 1200)).toEqual({
      playing: true,
      track: 'Now',
      artist: 'Artist',
      cover: 'https://coverartarchive.org/release/release/7-250.jpg',
      total: 1200
    });
    expect(brainzListen(silence, song('Before'))).toMatchObject({
      playing: false,
      track: 'Before',
      cover: undefined
    });
    expect(brainzListen(undefined, song('Before'))).toMatchObject({ playing: false });
    expect(() => brainzListen(silence, silence)).toThrow();
  });
});

describe('readFigure', () => {
  test('leaves a source alone for a while after it failed', async () => {
    let asked = 0;
    const read = () => {
      asked += 1;
      return Promise.reject(new Error('down'));
    };
    expect(await readFigure('broken', read, 1000)).toBeUndefined();
    expect(await readFigure('broken', read, 1000)).toBeUndefined();
    expect(asked).toBe(1);
  });
});
