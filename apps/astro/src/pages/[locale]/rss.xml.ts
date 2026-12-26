import type { APIRoute } from 'astro';
import { escapeXml } from 'utils/xml';
import { useTranslations, validateLocale } from '~/i18n/utils';
import { within } from '~/utils/cms-cache';
import { makeExcerpt } from '~/utils/excerpt';
import { recentShares } from '~/utils/note-list';

export const prerender = false;

const SITE_URL = 'https://ham-san.net';

export const GET: APIRoute = async ({ params }) => {
  const locale = validateLocale(params.locale) ? params.locale : 'en';
  const t = useTranslations(locale);
  let items = '';
  let cmsUnavailable = false;

  try {
    const { rows } = await within(recentShares({ freshOnly: true }), 7000);
    const esc = escapeXml;

    items = rows
      .slice(0, 25)
      .map((share) => {
        const title = share.documentTitle?.trim() || t('note.untitled');
        const created = Date.parse(share.createdAt ?? '');
        const pubDate = Number.isFinite(created) ? new Date(created).toUTCString() : undefined;
        const link = `${SITE_URL}/${locale}/notes/${share.id}`;
        const description = makeExcerpt(share.documentSummary, 280) ?? '';

        return `    <item>
      <title>${esc(title)}</title>
      <link>${esc(link)}</link>${pubDate ? `\n      <pubDate>${pubDate}</pubDate>` : ''}
      <description>${esc(description)}</description>
    </item>`;
      })
      .join('\n');
  } catch {
    cmsUnavailable = true;
  }

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(t('note.rss-title'))}</title>
    <link>${SITE_URL}/${locale}/notes</link>
    <description>${escapeXml(t('note.rss-description'))}</description>
    <language>${locale}</language>
    <atom:link href="${SITE_URL}/${locale}/rss.xml" rel="self" type="application/rss+xml"/>
    <image>
      <url>${SITE_URL}/favicon-64.png</url>
      <title>${escapeXml(t('note.rss-title'))}</title>
      <link>${SITE_URL}/${locale}/notes</link>
    </image>
${items}
  </channel>
</rss>`;

  return new Response(rss, {
    status: cmsUnavailable ? 503 : 200,
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      ...(cmsUnavailable && { 'Retry-After': '3' }),
      'Cache-Control': cmsUnavailable ? 'no-store' : 'public, max-age=3600',
      'CDN-Cache-Control': cmsUnavailable ? 'no-store' : 'public, max-age=3600, must-revalidate'
    }
  });
};
