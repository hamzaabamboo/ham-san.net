import { parseKamekoPosts } from '../src/utils/kameko.ts';
import { catalogFields } from './kameko-cms.mjs';
import { belongs, indexExisting, mismatchedFields, validateCatalog } from './kameko-records.mjs';

const overlapMs = 24 * 3_600_000;

const sameAccount = (left, right) => left?.toLowerCase() === right.toLowerCase();

const skipReason = (post, account, known) => {
  if (known.has(post.id)) return 'already in catalogue';
  if (post.reposted || !sameAccount(post.author.userName, account)) return 'repost';
  if (post.replyingTo && !sameAccount(post.replyingTo, account)) return 'reply to someone else';
  if (post.media.length === 0) return 'no photo';
  if (!belongs(post.hashtags)) return 'other tags';
  return null;
};

const knownMentionNames = (records) =>
  new Map(
    [...records]
      .sort((a, b) => Date.parse(a.postedAt) - Date.parse(b.postedAt))
      .flatMap((record) => record.mentions ?? [])
      .map((mention) => [mention.userName.toLowerCase(), mention.name])
  );

const toRecord = (post, names) => ({
  sourceId: post.id,
  url: `https://x.com/${post.author.userName}/status/${post.id}`,
  postedAt: post.createdAt,
  text: post.text,
  authorUserName: post.author.userName,
  authorName: post.author.name,
  hashtags: post.hashtags,
  mentions: post.mentions.map((userName) => ({
    userName,
    name: names.get(userName.toLowerCase())
  })),
  media: post.media
});

const parseRecords = (records) =>
  parseKamekoPosts(
    records.map((record) => ({
      id: record.sourceId,
      url: record.url,
      createdAt: record.postedAt,
      text: record.text ?? '',
      author: { userName: record.authorUserName, name: record.authorName ?? '' },
      hashtags: record.hashtags,
      mentions: record.mentions,
      media: record.media
    }))
  );

const holdUnclear = (existing, candidates, accepted, withheld) => {
  const entries = new Map(
    parseRecords([...existing, ...candidates]).map((entry) => [entry.id, entry])
  );
  const people = new Set(
    existing.flatMap(({ sourceId }) => entries.get(sourceId).subjects.map(({ name }) => name))
  );
  const isHeld = (record) =>
    withheld.includes(record.sourceId) ||
    entries
      .get(record.sourceId)
      .subjects.some(
        ({ name, handle }) => !handle && !people.has(name) && !record.hashtags.includes(name)
      );
  const suspicious = candidates.filter(isHeld);
  const stray = accepted.filter((id) => !suspicious.some((record) => record.sourceId === id));
  if (stray.length) throw new Error(`--accept names posts that are not held: ${stray.join(', ')}.`);
  const held = suspicious.filter((record) => !accepted.includes(record.sourceId));
  const describe = (record) => entries.get(record.sourceId);
  return {
    created: candidates.filter((record) => !held.includes(record)),
    held: held.map(describe),
    describe
  };
};

const planSync = async ({ cms, source, accepted, withheld, maxPages }) => {
  const catalog = await cms.getCatalog();
  validateCatalog(catalog);
  if (!catalog.newestSeenAt) throw new Error('Photo catalog has no watermark to continue from.');
  const existing = await cms.listPosts();
  const known = indexExisting(existing);
  const watermark = Date.parse(catalog.newestSeenAt);
  const posts = await source.postsSince(catalog.account, watermark - overlapMs, maxPages);

  const skipped = {};
  const selected = [];
  for (const post of posts) {
    const reason = skipReason(post, catalog.account, known);
    if (reason) skipped[reason] = (skipped[reason] ?? 0) + 1;
    else selected.push(post);
  }
  selected.sort((a, b) => (BigInt(a.id) < BigInt(b.id) ? -1 : 1));

  const names = knownMentionNames(existing);
  for (const userName of new Set(selected.flatMap((post) => post.mentions))) {
    const key = userName.toLowerCase();
    if (!names.has(key)) names.set(key, await source.displayName(userName));
  }
  const candidates = selected.map((post) => toRecord(post, names));
  const { created, held, describe } = holdUnclear(existing, candidates, accepted, withheld);
  const newest = posts
    .filter((post) => !post.reposted && sameAccount(post.author.userName, catalog.account))
    .reduce((latest, post) => Math.max(latest, Date.parse(post.createdAt)), watermark);

  const limit = Math.min(newest, ...held.map((entry) => Date.parse(entry.postedAt)));

  return {
    catalog,
    existing,
    found: posts.length,
    skipped,
    created,
    held,
    entries: created.map(describe),
    newestSeenAt: new Date(Math.max(watermark, limit)).toISOString()
  };
};

const verifyCreated = async (cms, created) => {
  if (!created.length) return 0;
  const readback = indexExisting(await cms.listPosts());
  for (const record of created) {
    const fields = mismatchedFields(record, readback.get(record.sourceId));
    if (fields.length) {
      throw new Error(`post ${record.sourceId} differs in ${fields.join(', ')}.`);
    }
  }
  return created.length;
};

const nextCatalog = (catalog, newestSeenAt) => ({
  account: catalog.account,
  hashtagQueries: catalog.hashtagQueries,
  fetchedAt: new Date().toISOString(),
  newestSeenAt
});

const verifyCatalog = async (cms, updated) => {
  const fields = mismatchedFields(updated, await cms.getCatalog(), catalogFields);
  if (fields.length) throw new Error(`Catalog readback differs in ${fields.join(', ')}.`);
};

const publishThroughApi = async (cms, created, updated) => {
  let written = 0;
  for (const record of created) {
    try {
      await cms.createPost(record);
    } catch (error) {
      throw new Error(
        `Post ${record.sourceId} was not written (${written} of ${created.length} done). ` +
          `The watermark did not move and a rerun continues. ${error.message}`
      );
    }
    written += 1;
  }
  try {
    await verifyCreated(cms, created);
  } catch (error) {
    throw new Error(`Readback failed, so the watermark did not move: ${error.message}`);
  }
  await cms.updateCatalog(updated);
};

export const syncPhotos = async ({
  cms,
  source,
  backup,
  dryRun,
  publish,
  accepted = [],
  withheld = [],
  maxPages = 40
}) => {
  const plan = await planSync({ cms, source, accepted, withheld, maxPages });
  const { catalog, existing, created, newestSeenAt } = plan;
  const result = {
    found: plan.found,
    skipped: plan.skipped,
    held: plan.held,
    entries: plan.entries,
    written: 0,
    verified: 0,
    newestSeenAt: catalog.newestSeenAt
  };
  if (dryRun || (publish && !created.length)) return result;

  const updated = nextCatalog(catalog, newestSeenAt);
  if (created.length) await backup({ catalog, posts: existing });
  if (publish) await publish(created, updated);
  else await publishThroughApi(cms, created, updated);
  result.verified = await verifyCreated(cms, created);
  await verifyCatalog(cms, updated);
  return { ...result, written: created.length, newestSeenAt };
};

const emptied = (record) => ({
  sourceId: record.sourceId,
  url: record.url,
  postedAt: record.postedAt,
  text: 'removed',
  authorUserName: record.authorUserName,
  authorName: record.authorName,
  hashtags: [],
  mentions: [],
  media: []
});

export const withdrawPosts = async ({ cms, backup, publish, ids }) => {
  const catalog = await cms.getCatalog();
  validateCatalog(catalog);
  const existing = await cms.listPosts();
  const known = indexExisting(existing);
  const absent = ids.filter((id) => !known.has(id));
  if (absent.length) throw new Error(`Not in the catalogue: ${absent.join(', ')}.`);
  const records = ids.map((id) => emptied(known.get(id)));
  const updated = nextCatalog(catalog, catalog.newestSeenAt);
  await backup({ catalog, posts: existing });
  await publish(records, updated, { create: 0, update: records.length });
  await verifyCreated(cms, records);
  await verifyCatalog(cms, updated);
  return records.length;
};
