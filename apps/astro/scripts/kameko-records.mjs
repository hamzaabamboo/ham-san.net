import { postFields } from './kameko-cms.mjs';

export const belongs = (tags) => tags.includes('カメコしてみた');

export const isDate = (value) => typeof value === 'string' && Number.isFinite(Date.parse(value));

export const normalizeJson = (value) => {
  if (Array.isArray(value)) return value.map(normalizeJson);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, normalizeJson(value[key])])
    );
  }
  return value;
};

export const mismatchedFields = (expected, actual, fields = postFields) =>
  fields.filter(
    (field) =>
      JSON.stringify(normalizeJson(expected[field])) !==
      JSON.stringify(normalizeJson(actual?.[field]))
  );

export const validateCatalog = (catalog) => {
  if (!catalog)
    throw new Error('Photo catalog metadata is not initialized; import the seed first.');
  if (typeof catalog.account !== 'string' || !catalog.account.trim()) {
    throw new Error('Photo catalog account is invalid.');
  }
  if (
    !Array.isArray(catalog.hashtagQueries) ||
    catalog.hashtagQueries.length === 0 ||
    !catalog.hashtagQueries.every((query) => typeof query === 'string' && query.trim())
  ) {
    throw new Error('Photo catalog hashtagQueries are invalid.');
  }
  if (!isDate(catalog.fetchedAt)) throw new Error('Photo catalog fetchedAt is invalid.');
  if (catalog.newestSeenAt !== null && !isDate(catalog.newestSeenAt)) {
    throw new Error('Photo catalog newestSeenAt is invalid.');
  }
};

export const indexExisting = (posts) => {
  const indexed = new Map();
  for (const post of posts) {
    if (typeof post.sourceId !== 'string' || !/^\d+$/.test(post.sourceId)) {
      throw new Error('CMS contains a post without a numeric sourceId.');
    }
    if (indexed.has(post.sourceId)) throw new Error('CMS contains duplicate sourceIds.');
    indexed.set(post.sourceId, post);
  }
  return indexed;
};
