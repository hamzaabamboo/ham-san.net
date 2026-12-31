import { createHmac, timingSafeEqual } from 'node:crypto';
import { outlineApiToken } from './outline-api';

const versionOf = (id: string) =>
  createHmac('sha256', outlineApiToken).update(`outline-asset:${id.toLowerCase()}`).digest();

export const isOutlineAssetVersion = (id: string, version: string | null) => {
  const given = Buffer.from(version ?? '', 'base64url');
  const expected = versionOf(id);
  return given.length === expected.length && timingSafeEqual(given, expected);
};

// Cloudflare keeps a file only when its address has a file ending, whatever its headers say.
export const getOutlineAssetProxyPath = (locale?: string) =>
  `${locale ? `/${locale}` : ''}/api/outline-asset.webp`;

export const resolveOutlineAssetUrl = (
  rawUrl?: string,
  {
    assetsPrefix,
    assetProxyBasePath = getOutlineAssetProxyPath()
  }: { assetsPrefix?: string; assetProxyBasePath?: string } = {}
) => {
  const value = rawUrl
    ?.trim()
    .replace(/^["']|["']$/g, '')
    .replace(/&amp;/g, '&');
  if (!value) return value;
  if (value.startsWith('data:')) return value;

  if (value.includes('attachments.redirect')) {
    const query = value.split('?')[1];
    if (query) {
      const id = new URLSearchParams(query).get('id')?.match(/[0-9a-f-]{36}/i)?.[0];
      if (!id) return assetProxyBasePath;
      return `${assetProxyBasePath}?id=${id}&v=${versionOf(id).toString('base64url')}`;
    }
    if (!assetsPrefix || /^(?:[a-z]+:)?\/\//i.test(value)) return value;
  }

  if (/^(?:[a-z]+:)?\/\//i.test(value)) return value;
  if (!assetsPrefix) return value;

  const normalizedUrl = value.startsWith('/') ? value : `/${value.replace(/^\.?\/*/, '')}`;
  return `${assetsPrefix}${normalizedUrl}`;
};
