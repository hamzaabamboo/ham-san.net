# Feeds and endpoints

These routes have no visual design, but they are part of the site's public surface.

## RSS: `/{locale}/rss.xml`

- **Source:** `apps/astro/src/pages/[locale]/rss.xml.ts`
- **Content:** Outline `shares.list`, one `<item>` per public note (title, link to `/{locale}/notes/{id}`, excerpt). The channel title and description come from `note.rss-title` and `note.rss-description`.
- **Caching:** `Cache-Control: public, max-age=3600`. When Outline fails it returns 503 with an empty item list and `no-store`.

## Sitemap: `/{locale}/sitemap.xml`

- **Source:** `apps/astro/src/pages/[locale]/sitemap.xml.ts`
- **Content:** every static route for `en`, `ja` and `th`:
  - `/`, `/projects`, `/notes`, `/hobbies`, `/about`, `/contact`, `/tags`, `/events`, `/hobbies/photography`;
  - plus one entry per project.
- **Caching:** 3600 s. When the CMS fails it returns 503 with static routes only, so crawlers don't treat a truncated list as authoritative.
- `/room` is not listed: it answers with a redirect to the home page.

## Room feeds: `/{locale}/room-things/{part}.json`

- **Source:** `apps/astro/src/pages/[locale]/room-things/[part].json.ts`, `src/utils/room-things.ts`
- **Content:** what the running room prints on its objects. `projects`, `photos`, `events` (attended events, venues, upcoming, most seen artist), `shelf` (notes and jobs), and `now` (live numbers and music, `src/utils/live-stats.ts`).
- **Caching:** 300 s at the CDN, and a stale copy may be served for a day while it refreshes. `now` is kept for 20 s. When the source fails it returns 503 with `no-store`, and the room asks again.

## Outline asset proxy: `/api/outline-asset?id=…` (also `/{locale}/api/outline-asset`)

- **Source:** `apps/astro/src/pages/api/outline-asset.ts`
- **Behaviour:** proxies `attachments.redirect` with the server-side Outline token and an 8 s timeout.
- **Caching:** success returns `CDN-Cache-Control: public, max-age=604800, immutable`. A missing id returns 400; upstream failure returns 504.

## Root redirect: `/`

- **Source:** `apps/astro/src/pages/index.astro`
- **Behaviour:** redirects to `/{preferredLocale}`, falling back to `/en`.
