# Feeds and endpoints

These routes have no visual design, but they are part of the site's public surface.

## RSS: `/{locale}/rss.xml`

- **Source:** `apps/astro/src/pages/[locale]/rss.xml.ts`
- **Content:** The first 25 public notes in the same `shares.list` order as Home, one `<item>` per note (title, link to `/{locale}/notes/{id}`, excerpt). The channel title and description come from `note.rss-title` and `note.rss-description`.
- **Caching:** `Cache-Control: public, max-age=3600`. A failed refresh returns 503 with `no-store`, an empty list and a retry after three seconds.

## Sitemap: `/{locale}/sitemap.xml`

- **Source:** `apps/astro/src/pages/[locale]/sitemap.xml.ts`
- **Content:** every static route for `en`, `ja` and `th`:
  - `/`, `/projects`, `/notes`, `/hobbies`, `/about`, `/contact`, `/tags`, `/events`, `/hobbies/photography`;
  - plus one entry per project.
- **Caching:** 3600 s. When the CMS fails it returns 503 with static routes only, so crawlers don't treat a truncated list as authoritative.
- `/room` is not listed: it answers with a redirect to the home page.

## Search index at `/{locale}/finder.json`

- Load the site links, projects, recent notes and hobbies. Each source gets up to 2.5 seconds. If one times out, return the other results with `X-Finder-Partial`, `Retry-After` of three seconds and `no-store`. The open search tries again once.
- Keep a complete index for one minute. Do not cache incomplete results, stale projects or notes returned after a failed refresh. A hobby refresh can run in the background.

## Room feeds: `/{locale}/room-things/{part}.json`

- **Source:** `apps/astro/src/pages/[locale]/room-things/[part].json.ts`, `src/utils/room-things.ts`
- **Content:** what the running room prints on its objects. `projects`, `photos`, `events` (attended events, venues, upcoming, most seen artist), `shelf` (notes and jobs), and `now` (live numbers and music, `src/utils/live-stats.ts`).
- **Caching:** The CDN keeps projects, photos and events for 300 s and can serve them for a day during refresh. The shelf lasts up to 240 s with revalidation, at most 60 s during a slow refresh, and never past the five-minute limit on jobs. Keep notes when jobs fail and never cache partial shelves or failed refreshes. Keep complete `now` answers for 20 s unless music is playing. Missing feeds return 503 with `no-store` so the room can retry.

## Outline asset proxy: `/api/outline-asset.webp?id=…` (also `/{locale}/api/outline-asset.webp`)

- **Source:** `apps/astro/src/pages/api/outline-asset.ts`
- **Behaviour:** proxies `attachments.redirect` with the server-side Outline token and an 8 s timeout. Every kind of file uses the `.webp` ending, because Cloudflare keeps a file only when its address has a file ending; the address without it still works. Six requests are open at a time and 240 wait up to 25 s. A note loads a failed picture again after 3 s and 9 s.
- **Caching:** success returns `CDN-Cache-Control: public, max-age=86400, immutable`, so a deleted picture is gone from Cloudflare after a day at most. A missing id returns 400; upstream failure returns 504. Every error is `no-store`.

## Root redirect: `/`

- **Source:** `apps/astro/src/pages/index.astro`
- **Behaviour:** redirects to `/{preferredLocale}`, falling back to `/en`.
