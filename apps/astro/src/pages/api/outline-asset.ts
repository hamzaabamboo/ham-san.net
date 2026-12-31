import type { APIRoute } from 'astro';
import { outlineApiToken, outlineServerUrl } from '~/utils/outline-api';
import { isOutlineAssetVersion } from '~/utils/outline-assets';

export const prerender = false;

const unstored = { 'CDN-Cache-Control': 'no-store', 'Cache-Control': 'no-store' };

export const GET: APIRoute = async ({ url, request }) => {
  const id = url.searchParams.get('id');
  if (!id) {
    return new Response('Missing asset id', { status: 400, headers: unstored });
  }
  if (!isOutlineAssetVersion(id, url.searchParams.get('v'))) {
    return new Response('Asset not found', { status: 404, headers: unstored });
  }

  const outlineBaseUrl = outlineServerUrl.replace(/\/api$/, '');
  const upstreamUrl = `${outlineBaseUrl}/api/attachments.redirect?${new URLSearchParams({ id })}`;
  const waiting = new AbortController();
  const timeout = setTimeout(() => waiting.abort(), 8000);
  let upstreamResponse: Response;
  try {
    const upstreamHeaders = new Headers({ Authorization: `Bearer ${outlineApiToken}` });
    for (const key of ['range', 'if-range']) {
      const value = request.headers.get(key);
      if (value) upstreamHeaders.set(key, value);
    }
    upstreamResponse = await fetch(upstreamUrl, {
      headers: upstreamHeaders,
      signal: waiting.signal
    });
  } catch {
    return new Response('Asset upstream unavailable', { status: 504, headers: unstored });
  } finally {
    clearTimeout(timeout);
  }

  const headers = new Headers();
  for (const key of [
    'content-type',
    'content-length',
    'cache-control',
    'etag',
    'last-modified',
    'accept-ranges',
    'content-range'
  ]) {
    const value = upstreamResponse.headers.get(key);
    if (value) {
      headers.set(key, value);
    }
  }

  // This proxy serves every Outline image on the site. Without an explicit CDN header it
  // is a guaranteed miss, so each byte re-streams through the origin on every request.
  if (upstreamResponse.ok) {
    headers.set('CDN-Cache-Control', 'public, max-age=86400, immutable');
    if (!headers.has('cache-control')) {
      headers.set('Cache-Control', 'public, max-age=86400');
    }
  } else {
    for (const [key, value] of Object.entries(unstored)) headers.set(key, value);
  }

  return new Response(upstreamResponse.body, {
    status: upstreamResponse.status,
    headers
  });
};
