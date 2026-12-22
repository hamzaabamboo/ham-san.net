const apiBase = 'https://api.fxtwitter.com';
const pageSize = 100;
const minGapMs = 1100;
const retryDelaysMs = [2000, 5000, 10000];
const headers = { Accept: 'application/json', 'User-Agent': 'photo-catalog-sync/1.0' };

const isRecord = (value) => Boolean(value && typeof value === 'object' && !Array.isArray(value));
const isText = (value) => typeof value === 'string';
const isSize = (value) => value == null || (Number.isInteger(value) && value > 0);

const photoUrl = (value, id) => {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`FxTwitter returned an invalid photo URL for post ${id}.`);
  }
  if (url.protocol !== 'https:' || !url.hostname.toLowerCase().endsWith('.twimg.com')) {
    throw new Error(`FxTwitter returned an unexpected photo host for post ${id}.`);
  }
  return `${url.origin}${url.pathname}`;
};

export const toPost = (status) => {
  const id = status?.id;
  const facets = status?.raw_text?.facets;
  const photos = status?.media?.photos ?? [];
  const replyingTo = status?.replying_to?.screen_name ?? null;
  if (
    !isText(id) ||
    !/^\d+$/.test(id) ||
    !Number.isInteger(status.created_timestamp) ||
    !isText(status.author?.screen_name) ||
    !status.author.screen_name ||
    !(status.author.name == null || isText(status.author.name)) ||
    !isText(status.raw_text?.text) ||
    !Array.isArray(facets) ||
    !facets
      .filter((facet) => ['hashtag', 'mention'].includes(facet?.type))
      .every((facet) => isText(facet.original) && facet.original) ||
    !(replyingTo === null || isText(replyingTo)) ||
    !Array.isArray(photos) ||
    !photos.every(
      (photo) =>
        isRecord(photo) &&
        isSize(photo.width) &&
        isSize(photo.height) &&
        (photo.altText == null || isText(photo.altText))
    )
  ) {
    throw new Error(`FxTwitter returned a post with invalid fields (id ${id ?? 'missing'}).`);
  }

  const originals = (type) =>
    facets.filter((facet) => facet.type === type).map((facet) => facet.original);
  return {
    id,
    createdAt: new Date(status.created_timestamp * 1000).toISOString(),
    text: status.raw_text.text,
    author: { userName: status.author.screen_name, name: status.author.name ?? null },
    hashtags: originals('hashtag'),
    mentions: originals('mention'),
    media: photos.map((photo) => ({
      url: photoUrl(photo.url, id),
      width: photo.width ?? null,
      height: photo.height ?? null,
      alt: photo.altText ?? null
    })),
    replyingTo,
    reposted: Boolean(status.reposted_by)
  };
};

export const createFxTwitter = ({
  fetchImpl = fetch,
  sleep = (ms) => new Promise((done) => setTimeout(done, ms)),
  now = Date.now
} = {}) => {
  let lastRequestAt = -Infinity;
  let requests = 0;

  const attempt = async (url) => {
    const wait = lastRequestAt + minGapMs - now();
    if (wait > 0) await sleep(wait);
    lastRequestAt = now();
    requests += 1;
    try {
      const response = await fetchImpl(url, { headers, signal: AbortSignal.timeout(20000) });
      const retryAfter = Number(response.headers.get('retry-after')) || 0;
      if (!response.ok) return { status: response.status, retryAfter };
      return { status: response.status, data: await response.json() };
    } catch {
      return { status: 0 };
    }
  };

  const get = async (path, usable) => {
    const url = new URL(path, apiBase);
    let result;
    for (const delay of [...retryDelaysMs, null]) {
      result = await attempt(url);
      if (result.data && usable(result.data)) return result;
      if (result.status === 400 || delay === null) break;
      await sleep(Math.max(delay, Math.min(result.retryAfter ?? 0, 60) * 1000));
    }
    return { status: result.status, data: null };
  };

  const mediaPage = async (account, cursor) => {
    const query = new URLSearchParams({ count: String(pageSize) });
    if (cursor) query.set('cursor', cursor);
    const { status, data } = await get(
      `/2/profile/${encodeURIComponent(account)}/media?${query}`,
      (body) => body.code === 200 && Array.isArray(body.results) && body.results.length > 0
    );
    if (!data) {
      throw new Error(`FxTwitter returned no usable media timeline page (HTTP ${status}).`);
    }
    return { posts: data.results.map(toPost), next: data.cursor?.bottom ?? null };
  };

  const postsSince = async (account, since, maxPages) => {
    const posts = new Map();
    const seen = new Set();
    let cursor = null;
    for (let page = 1; page <= maxPages; page += 1) {
      const result = await mediaPage(account, cursor);
      result.posts.forEach((post) => posts.set(post.id, post));
      if (result.posts.every((post) => Date.parse(post.createdAt) < since)) {
        return [...posts.values()].filter((post) => Date.parse(post.createdAt) >= since);
      }
      if (!result.next || seen.has(result.next)) {
        throw new Error('The FxTwitter media timeline ended before it reached the watermark.');
      }
      seen.add(result.next);
      cursor = result.next;
    }
    throw new Error(`The watermark was not reached within ${maxPages} FxTwitter pages.`);
  };

  const displayName = async (userName) => {
    const { status, data } = await get(
      `/2/profile/${encodeURIComponent(userName)}`,
      (body) => body.code === 200 && isText(body.user?.name) && Boolean(body.user.name)
    );
    if (data) return data.user.name;
    if (status === 404) return userName;
    throw new Error(`FxTwitter could not read the profile of @${userName} (HTTP ${status}).`);
  };

  return { postsSince, displayName, requestCount: () => requests };
};
