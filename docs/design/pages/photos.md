# Photography

- **URL:** `/{locale}/hobbies/photography`, with `?person=`, `?event=`, `?tag=` and `?q=` filters (combinable, shareable). The old address `/{locale}/photos` answers 301 and keeps the filters (`pages/[locale]/photos.ts`)
- **Source:** `apps/astro/src/pages/[locale]/hobbies/photography/index.astro`, parser in `src/utils/kameko.ts`, styles in `src/styles/photos.css`, sync in `apps/astro/scripts/sync-photos.mjs`
- **Layout:** `MainLayout`

## Purpose

This is Ham's event portrait gallery: posts on X by @HamP_punipuni tagged `#カメコしてみた`, plus match-day portraits from 2024 to 2026 that were imported by hand. Only posts that name at least one person are included. Every photo stays on X and links to its post.

## Anatomy

```
Photography
Portraits I shot at events and posted on X …
← Back to hobbies   Camera and lens notes
Search photos [__________________]
People  [All] [百瀬安由未 64] [楡井希実 15] …
+ Events 29        (collapsed unless an event filter is active)
+ Tags 32          (collapsed unless a tag filter is active)
277 photos · 127 posts   Clear filters
┌──────────┬────────┬──────────────┐   justified collage:
│          │        │              │   each tile keeps its photo's
├───────┬──┴──────┬─┴───────┬──────┤   real aspect ratio,
│       │         │         │      │   rows fill the width
└───────┴─────────┴─────────┴──────┘
Photos load from X and link to their original posts …
Posted by @HamP_punipuni · Updated Sep 27, 2026
```

## Data and caching

- 写真一覧は `src/utils/photo-catalog.ts` から Strapi の `photo-catalog` と `kameko-posts` を読み込む。画像は引き続き X の URL を使用する。Git のカタログや実行時フォールバックは使用しない。
- 本番 CMS に 150 投稿を移行し、全フィールドとカタログ情報の読み戻し照合が完了した。Git の移行用 JSON は削除し、復旧用コピーを Git 管理外の `.scratch/cms-validation/kameko-posts.recovery.json` に保持する。既存の ADR 0003 は旧構成の記録。
- **Parser** (`parseKamekoPosts`), for the template `date / event / name @handle / caption / #tags`:
  - Legacy date formats `M月D日（曜）` and `YYYY-MM-DD` are supported.
  - Names come from `name @handle` lines, known names (subsequence match for typos and nicknames), and performer hashtags (the `performerTags` map).
  - Handles are canonicalised per name, and event spellings that differ only in spacing are merged.
  - Without a handle, a name is read from 「○○役　名前さん」, 「姓 名」 or 「名前さん」. A short line with an emoji is a caption, never a name.
  - Entries without a name are dropped.
- CMS 読み込みは同時リクエストを共有し、60 秒間キャッシュする。取得に失敗した場合は過去に取得できた CMS データを使用する。初回取得も失敗した場合は 503 と `no-store` を返し、検索結果が空であるかのように表示しない。
- `CDN-Cache-Control: public, max-age=60, must-revalidate`。
- **Refresh:** `cd apps/astro && bun run sync:photos --workflow`. A T3 task runs it every two weeks. It needs no key of its own, only `gh` signed in as `hamzaabamboo`.
  - New posts come from FxTwitter (free, no key): the account's media timeline, from 24 hours before the catalog watermark to now. Known posts, reposts, replies to others, posts without a photo and posts without `#カメコしてみた` are skipped. A performer's tag alone never qualifies, because personal posts carry it too.
  - **Nothing is written on its own.** A new post is written only when its ID is passed with `--accept=<post id>`. Every other new post stays held, and the watermark waits behind it.
  - `--dry-run` lists the new posts with their picture addresses. Without a flag the script writes through the CMS API and needs `STRAPI_API_TOKEN`.
  - `--workflow` sends only the new posts to the "Import photo catalog" workflow, which writes them inside the server. The CMS is offline for about 40 seconds. With nothing new, no workflow runs.
  - Every new post is read back and compared field by field. The watermark moves only after that. A copy of the catalog from before the write is kept in `.scratch/photo-catalog-backups/`.
  - **Names:** a person the catalog does not know, without a handle, is marked "name not seen before". Read the caption and accept the post only when it is a real name.
  - **Personal posts stay out:** no instant photos, two-shots, selfies, merchandise, signed goods or tickets, whatever the tags. Look at every picture of a post before accepting it.
  - `--workflow --remove=<post id>` takes a post off the page: it empties the record (photos, text, tags, names) and keeps the ID, so the post is never taken in again.
- **Paid fallback:** `bun run fetch:kameko` uses twitterapi.io and bills per returned post. `KAMEKO_DEEP=1` runs a full sweep. Both need the owner's approval and a credit estimate. The key lives in `with-meets-reminder/.env`, is read at runtime only and is never written to this repo.

## Interactions

- An ordinary click opens the photo viewer. The link leads straight to X without JavaScript or on a modified click.
- The dialog shows the name, date, event, caption and the link to the original post. The large image replaces the thumbnail when ready. Reuse the tile metadata and load only the current picture when data saving is on or the link is slow. Otherwise prepare one picture in each direction. Release the requests on close.
- Use the arrows, arrow keys or a swipe to move through the current results. Close with Escape, the close button or the backdrop. Return focus to the current tile.
- Keep normal links and a GET form. A shared URL must show the same results with scripts disabled. While the gallery is open, changing filters updates the address, counts, language links and form without fetching another page. Keep automatic prefetch off for the filters and Clear.
- The public page index in `src/middleware/photo-page.ts` reads the form, facet links, menu labels, status and tile attributes from an unfiltered render. When changing this markup, check both a direct filtered visit and the same selection in the browser, including a selection with no matches.
- A failed thumbnail leaves a link and a message. Occasional failures outside the viewport can be skipped when most images are loading successfully.
- Wait up to 850 ms for the optional camera link. If only the camera link is missing, share the public gallery for five seconds. Never cache a text search or a failed catalog response.

## Responsive

- Rows aim for 22rem on desktop and 11rem at widths up to 720 px.
- The photos lie on film strips. The first photo of each post shows name, date and event, the others show them on hover or keyboard focus. Posts with more than one photo show the place of each, for example 1/2. On phones only name and place are shown.
- The gallery filters as you type. Without JavaScript a Search button submits the form. A Clear link appears for active filters and a Back to top link ends the grid.
- When failed images hide tiles, the result line and the viewer's previous/next skip them, and the empty message shows if none remain.
- Keep the viewer controls available in both orientations. Place the caption beside the photo on wide and short landscape screens and below it on narrow screens. At large text sizes, let the link and arrows occupy separate rows.

## Rules

- **Never crop:** tiles use `aspect-ratio: var(--w) / var(--h)` from the photo's real size. A browser check confirms that tile width/height equals the photo ratio.
- **Never re-host:** images are always served from `pbs.twimg.com` with `referrerpolicy="no-referrer"`.
- **Never guess names:** a post without an identifiable person is excluded rather than labelled with an assumed name.
- No stat boxes. Counts live in the one result line.
