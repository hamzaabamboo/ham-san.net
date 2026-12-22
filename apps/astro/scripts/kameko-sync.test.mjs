import { describe, expect, test } from 'bun:test';
import { gunzipSync } from 'node:zlib';
import { createFxTwitter, toPost } from './kameko-fxtwitter.mjs';
import { belongs, mismatchedFields } from './kameko-records.mjs';
import { syncPhotos, withdrawPosts } from './kameko-sync.mjs';
import { packSnapshot, toSnapshot } from './kameko-workflow.mjs';
import { parseKamekoPosts } from '../src/utils/kameko.ts';
import stored from './fixtures/catalogue-posts.json';
import statuses from './fixtures/fxtwitter-media.json';

const watermark = '2026-10-08T00:00:02.000Z';
const heldId = '2123105301801115730';
const newIds = [
  '2120305504606187808',
  '2120305504908107884',
  '2120305755958243530',
  '2131953045881925651'
];

const fakeCms = (hooks = {}) => {
  const posts = structuredClone(stored);
  const calls = [];
  let catalog = {
    account: 'HamP_punipuni',
    hashtagQueries: ['#カメコしてみた'],
    fetchedAt: '2026-10-23T12:56:20.195Z',
    newestSeenAt: watermark
  };
  return {
    calls,
    posts,
    catalog: () => catalog,
    listPosts: async () => structuredClone(posts),
    getCatalog: async () => structuredClone(catalog),
    createPost: async (record) => {
      hooks.beforeCreate?.(record, posts);
      calls.push(`create ${record.sourceId}`);
      posts.push(hooks.alter ? hooks.alter(structuredClone(record)) : structuredClone(record));
    },
    updateCatalog: async (record) => {
      calls.push('watermark');
      catalog = structuredClone(record);
    }
  };
};

const fakeSource = () => ({
  names: [],
  async postsSince(account, since) {
    return statuses
      .map(toPost)
      .map((post) => ({ ...post, text: post.text.replace('撮れなかった🫠', '撮れなかった') }))
      .filter((post) => Date.parse(post.createdAt) >= since);
  },
  async displayName(userName) {
    this.names.push(userName);
    return `name of ${userName}`;
  }
});

const sync = (cms, options = {}) =>
  syncPhotos({
    cms,
    source: options.source ?? fakeSource(),
    backup: async () => cms.calls.push('backup'),
    dryRun: false,
    accepted: newIds,
    ...options
  });

const respond = (status, body) => new Response(JSON.stringify(body), { status });
const page = (results, bottom) => respond(200, { code: 200, results, cursor: { bottom } });

const client = (responses) => {
  const urls = [];
  const starts = [];
  let clock = 0;
  const source = createFxTwitter({
    now: () => clock,
    sleep: async (ms) => {
      clock += ms;
    },
    fetchImpl: async (url, options) => {
      urls.push(`${url}`);
      starts.push(clock);
      expect(options.headers['User-Agent']).toBe('photo-catalog-sync/1.0');
      return responses.shift();
    }
  });
  return { source, urls, starts };
};

describe('FxTwitter posts', () => {
  test('a recorded post maps to the fields already stored for it', () => {
    for (const record of stored) {
      const post = toPost(statuses.find(({ id }) => id === record.sourceId));
      const mapped = {
        ...record,
        postedAt: post.createdAt,
        text: post.text,
        authorUserName: post.author.userName,
        hashtags: post.hashtags,
        media: post.media
      };
      expect(mismatchedFields(mapped, record)).toEqual([]);
      expect(post.mentions).toEqual(record.mentions.map(({ userName }) => userName));
    }
  });

  test('a malformed post is refused', () => {
    expect(() => toPost({ ...statuses[0], created_timestamp: null })).toThrow('invalid fields');
    const media = { photos: [{ url: 'https://example.com/a.jpg', width: 1, height: 1 }] };
    expect(() => toPost({ ...statuses[0], media })).toThrow('unexpected photo host');
  });

  test('pages are followed until one is entirely older than the cutoff', async () => {
    const { source, urls, starts } = client([
      page(statuses.slice(0, 5), 'next page'),
      page(statuses.slice(-1), 'more')
    ]);
    const since = Date.parse('2026-10-07T00:00:02.000Z');
    const posts = await source.postsSince('HamP_punipuni', since, 5);
    expect(posts.map(({ id }) => id)).toEqual(statuses.slice(0, 5).map(({ id }) => id));
    expect(new URL(urls[1]).searchParams.get('cursor')).toBe('next page');
    expect(starts[1] - starts[0]).toBeGreaterThanOrEqual(1000);
  });

  test('an empty 404 page is retried, then fails instead of reading as no news', async () => {
    const empty = () => respond(404, { code: 404, results: [], cursor: { bottom: null } });
    const recovered = client([empty(), page(statuses.slice(-1), 'more')]);
    expect(await recovered.source.postsSince('a', Date.now(), 5)).toEqual([]);
    const failed = client([empty(), empty(), empty(), empty()]);
    await expect(failed.source.postsSince('a', 0, 5)).rejects.toThrow('HTTP 404');
  });

  test('a timeline that stops short of the cutoff is an error', async () => {
    const ended = client([page(statuses.slice(0, 2), null)]);
    await expect(ended.source.postsSince('a', 0, 5)).rejects.toThrow('ended before');
    const capped = client([page(statuses.slice(0, 2), 'more')]);
    await expect(capped.source.postsSince('a', 0, 1)).rejects.toThrow('within 1');
  });
});

describe('photo sync', () => {
  test('a dry run lists new posts and writes nothing', async () => {
    const cms = fakeCms();
    const result = await sync(cms, { dryRun: true });
    expect(cms.calls).toEqual([]);
    expect(result.entries.map(({ id }) => id)).toEqual(newIds);
    expect(result.entries.map(({ subjects }) => subjects[0].name)).toEqual([
      '百瀬安由未',
      '百瀬安由未',
      '塙有咲',
      '百瀬安由未'
    ]);
    expect(result.entries[0].event).toBe('お台場痛車天国2026AUTUMN');
    expect(result.held.map(({ id }) => id)).toEqual([heldId]);
    expect(result.skipped).toEqual({
      'already in catalogue': 1,
      repost: 1,
      'reply to someone else': 1,
      'no photo': 1,
      'other tags': 1
    });
  });

  test('new posts are backed up, written, read back, then the watermark moves', async () => {
    const cms = fakeCms();
    const source = fakeSource();
    const result = await sync(cms, { source });
    expect(cms.calls).toEqual(['backup', ...newIds.map((id) => `create ${id}`), 'watermark']);
    expect(result).toMatchObject({ written: 4, verified: 4 });
    expect(cms.posts.slice(0, stored.length)).toEqual(stored);
    expect(source.names).toEqual(['arisahanawa']);
    expect(cms.posts[2]).toMatchObject({
      url: 'https://x.com/HamP_punipuni/status/2120305504606187808',
      mentions: [{ userName: 'ayumi_momose_', name: '百瀬安由未' }]
    });
  });

  test('a second run writes no post', async () => {
    const cms = fakeCms();
    await sync(cms);
    cms.calls.length = 0;
    expect(await sync(cms)).toMatchObject({ entries: [], written: 0 });
    expect(cms.calls).toEqual(['watermark']);
  });

  test('a post nobody accepted is never written, even with the tag and a known person', async () => {
    const cms = fakeCms();
    const result = await sync(cms, { accepted: [] });
    expect(result).toMatchObject({ entries: [], written: 0 });
    expect(result.held.map(({ id }) => id)).toEqual([...newIds, heldId].sort());
    expect(cms.posts).toEqual(stored);
    expect(cms.catalog().newestSeenAt).toBe('2026-11-11T00:00:00.000Z');
    const later = await sync(cms, { accepted: [], dryRun: true });
    expect(later.held.map(({ id }) => id)).toEqual(result.held.map(({ id }) => id));
    const known = result.held.find(({ id }) => id === newIds[0]);
    expect(known.subjects[0].name).toBe('百瀬安由未');
    expect(known.unfamiliar).toEqual([]);
  });

  test('a caption read as a person is flagged and stays behind the watermark', async () => {
    const cms = fakeCms();
    const { held } = await sync(cms);
    expect(held).toMatchObject([{ id: heldId, unfamiliar: [expect.any(String)] }]);
    expect(cms.posts.some(({ sourceId }) => sourceId === heldId)).toBe(false);
    expect(cms.catalog().newestSeenAt).toBe('2026-11-18T17:25:23.000Z');
    await sync(cms, { accepted: [heldId] });
    expect(cms.posts.some(({ sourceId }) => sourceId === heldId)).toBe(true);
    expect(cms.catalog().newestSeenAt > '2026-12-13').toBe(true);
    await expect(sync(cms, { accepted: ['1'] })).rejects.toThrow('unknown posts');
  });

  test('a failed write or readback leaves the watermark alone', async () => {
    const failing = fakeCms({
      beforeCreate: (record) => {
        if (record.sourceId === newIds[1]) throw new Error('HTTP 500');
      }
    });
    await expect(sync(failing)).rejects.toThrow('1 of 4 done');
    const altered = fakeCms({ alter: (record) => ({ ...record, text: 'changed' }) });
    await expect(sync(altered)).rejects.toThrow('differs in text');
    for (const cms of [failing, altered]) {
      expect(cms.calls).not.toContain('watermark');
      expect(cms.catalog().newestSeenAt).toBe(watermark);
    }
  });

  test('a publisher gets only the new posts, and its result is read back', async () => {
    const cms = fakeCms();
    const sent = [];
    const publish = async (created, catalog) => {
      sent.push(toSnapshot(created, catalog));
      cms.posts.push(...structuredClone(created));
      await cms.updateCatalog(catalog);
    };
    expect(await sync(cms, { publish })).toMatchObject({ written: 4, verified: 4 });
    expect(sent[0].posts.map(({ id }) => id)).toEqual(newIds);
    expect(sent[0].newestSeenAt).toBe('2026-11-18T17:25:23.000Z');
    expect(JSON.parse(gunzipSync(Buffer.from(packSnapshot(sent[0]), 'base64')))).toEqual(sent[0]);
    cms.calls.length = 0;
    expect(await sync(cms, { publish })).toMatchObject({ written: 0 });
    expect(sent).toHaveLength(1);
    expect(cms.calls).toEqual([]);
  });

  test('a post left out waits with the watermark behind it', async () => {
    const cms = fakeCms();
    const result = await sync(cms, { accepted: newIds.filter((id) => id !== newIds[2]) });
    expect(result.held.map(({ id }) => id)).toEqual([newIds[2], heldId]);
    expect(result.newestSeenAt).toBe('2026-11-11T00:01:00.000Z');
  });

  test('a removed post keeps its ID and nothing else, so it is never taken in again', async () => {
    const cms = fakeCms();
    const publish = async (records, catalog, expected) => {
      expect(expected).toEqual({ create: 0, update: 1 });
      for (const record of records)
        cms.posts[cms.posts.findIndex(({ sourceId }) => sourceId === record.sourceId)] = record;
      await cms.updateCatalog(catalog);
    };
    const id = stored[0].sourceId;
    await withdrawPosts({ cms, backup: async () => {}, publish, ids: [id] });
    expect(cms.posts[0]).toMatchObject({ sourceId: id, media: [], hashtags: [], mentions: [] });
    expect(cms.catalog().newestSeenAt).toBe(watermark);
    const again = await sync(cms, { dryRun: true });
    expect(again.entries.some((entry) => entry.id === id)).toBe(false);
  });

  test('a personal post without the gallery tag stays out', () => {
    expect(belongs(['百瀬安由未', '見本'])).toBe(false);
    expect(belongs(['百瀬安由未', 'カメコしてみた'])).toBe(true);
  });

  test('a publisher that wrote nothing is an error', async () => {
    await expect(sync(fakeCms(), { publish: async () => {} })).rejects.toThrow('differs in');
  });
});

describe('captions', () => {
  const read = (...lines) =>
    parseKamekoPosts([
      {
        ...toPost(statuses.at(-1)),
        mentions: [],
        text: ['2026.11.18', ...lines, '#カメコしてみた'].join('\n')
      }
    ])[0];

  test.each([
    ['春子役　春井奈緒さん', '春井奈緒'],
    ['大園 めぐみ', '大園めぐみ'],
    ['中島怜さん', '中島怜']
  ])('%s names %s', (line, name) => {
    expect(read('#公演', '', line).subjects.map((subject) => subject.name)).toEqual([name]);
  });

  test('a short remark with an emoji is a caption', () => {
    const entry = read('#公演', '', 'これしか撮れなかった🫠');
    expect(entry.subjects).toEqual([]);
    expect(entry.caption).toBe('これしか撮れなかった🫠');
  });

  test('a hash is dropped from tags and kept in episode numbers', () => {
    expect(read('#ピュアリーモンスター 定期公演#4', '').event).toBe(
      'ピュアリーモンスター 定期公演#4'
    );
    expect(read('#102期生卒業祭', '').event).toBe('102期生卒業祭');
  });
});
