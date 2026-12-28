# Architecture

How ham-san.net is put together, for anyone changing more than one file. Domain words are defined in [`CONTEXT.md`](../CONTEXT.md), the reasons behind the big choices are in [`docs/adr/`](adr/), and page-level design is in [`docs/design/`](design/README.md).

## What is live

| Part | Path | Status |
| --- | --- | --- |
| Website | `apps/astro` | **Live.** Astro 7 SSR with React islands and Panda CSS. |
| CMS | `apps/api` | **Live.** Strapi 5. Serves projects, the about profile and tags over GraphQL. |
| Shared code | `libs/graphql`, `libs/i18n`, `libs/outline`, `libs/utils` | Source shared through path aliases, used by `apps/astro`. Not packages; what they import is listed in the root `package.json`. |
| Live room | `apps/astro/src/components/home/studio/`, `apps/astro/src/assets/room/`, `tools/room-harness/browser/` | Scene, assets and browser checks. The earlier Blender scene lives under `assets/room/`. |
| Planning | `conductor/`, `docs/`, `specs/`, `stitch_exports/` | Specs, handoffs, design references. Not part of the build. |

The workspace is plain Bun: two apps, one lockfile, no task runner. Bun installs packages and runs the tests; Node runs both apps in production. Versions are pinned in `.mise.toml`, `packageManager` in `package.json` and the `Dockerfile`; raise all three together. Each app keeps its own React (Strapi's admin needs 18, the site uses 19), so do not force one version at the root.

The SvelteKit site that came before this one is on the `svelte-final` branch, together with the Nx, Lerna and Jest setup it used.

## Request path (apps/astro)

1. **Middleware** (`src/middleware/index.ts`, `redirect.ts`) prefixes the locale (`en`, `ja`, `th`) onto unprefixed paths. It leaves root assets alone (favicons, `og-default.png`, `robots.txt`, `/images/*`). Anything that looks like a locale code but isn't one becomes a 404.
2. **Finished pages** share an 8 MiB cache in `src/middleware/page-memory.ts` in production. Fresh responses follow `CDN-Cache-Control` for up to five minutes. A stale page can be served with `no-store` for up to ten more minutes, subject to its explicit expiry. A GET can start a refresh in the background. Errors and `no-store` responses never enter the cache. Cookies, authorization and queries bypass it, with a [special path for photo filters](#the-photos-data-flow).
3. **Rendering** shares a pending page across eligible requests. `src/middleware/render-queue.ts` limits concurrent renders to three, with separate queues for feeds and Outline attachments. Development skips page memory and these queues. Use a production build to check them. See [ADR 0006](adr/0006-server-rendered-pages-with-cdn-and-last-good-cache.md).
4. **The page** (`src/pages/[locale]/…`) validates the locale, reads its data and sets `CDN-Cache-Control` according to the result. Readers use source-specific caches or `withLastGood` / `withLastGoodState` in `src/utils/cms-cache.ts`.
5. **Layout.** `MainLayout` wraps the page in `BaseLayout`, adds navigation, search and the footer, and includes one `RoomHome` unless the page is embedded with `?roomEmbed=1`.
6. **Interactivity.** React islands hydrate where needed. The room starts separately and can survive navigation within a language.

## External systems

| System | Reached from | Env var names |
| --- | --- | --- |
| Strapi GraphQL | `src/graphql/index.ts` (typed SDK generated from `libs/graphql/**/*.gql` by `codegen.yml` / `codegen.prod.yml`) | `PRIVATE_BACKEND_API_URL`, `PUBLIC_API_URL` |
| Outline | `src/utils/outline-api.ts` (client from `libs/outline`); settings document parsed by `outline-settings.ts`; attachments proxied by `/api/outline-asset` | `PRIVATE_OUTLINE_SERVER`, `PRIVATE_OUTLINE_API_TOKEN`, `PRIVATE_OUTLINE_SETTINGS_DOCUMENT_ID` |
| Eventernote | `src/utils/eventernote-report.ts`: HTML scrape of the public profile with a 24 h in-module cache; no key | none |
| FxTwitter | `scripts/sync-photos.mjs`, every two weeks from a T3 task; new posts are written to Strapi by the `import-photos.yml` workflow. Never called at runtime | none (`gh` signed in as the owner) |
| twitterapi.io | 明示承認した `scripts/fetch-kameko.mjs` のみ。投稿メタデータは Strapi に保存し、実行時には呼び出さない | `TWEETAPI_IO_API_KEY`、`STRAPI_API_TOKEN`（実行環境のみ） |
| X image host | the browser loads `pbs.twimg.com` directly (ADR 0002) | none |
| Strapi メディア | S3 互換ストレージ `https://s3.ham-san.net/personal/ham-san-net/media/`。CMS にメタデータと関連を保持し、画像本体は Git に保存しない | プロジェクトのプレフィックスに限定した `S3_*` デプロイ設定。リージョンは `local` |

All upstream calls have short timeouts: 7 s for GraphQL and Outline, 12 s for Eventernote, 8 s for the asset proxy.

All three sitemaps share a read of published project addresses in `src/graphql/sitemap-projects.ts`. REST gets up to 2.5 seconds. GraphQL can use the remainder of a seven-second deadline. Both paths check pagination and unique slugs. An incomplete list returns an uncached 503 so crawlers can retry.

## The photos data flow

1. `scripts/sync-photos.mjs` reads the account's media timeline through FxTwitter from the CMS watermark onward, writes only new posts to Strapi, reads every field back, then moves the watermark. No post data is stored in Git. The paid `scripts/fetch-kameko.mjs` remains for full sweeps.
2. `src/utils/kameko.ts` parses each post's text into a photo entry: shoot date, event, the named people, caption and tags. It drops any post that names nobody (ADR 0004).
3. Home and Photography share a single in-flight catalog read in `src/utils/photo-catalog.ts`. After 60 seconds the next read returns the last good data and refreshes it in the background. A failed refresh delays the next attempt for 30 seconds. A first visit with no usable catalog gets a 503 on Photography. Neither route calls the paid provider or reads a catalog from Git.
4. Public photography links reuse one unfiltered page per language and embed mode. `src/middleware/photo-page.ts` indexes the markup once. Only the compressed page and its index stay in memory. A catalog change invalidates all gallery views. Direct visits and script-free forms get the selected photos, counts, links and image priorities. The browser handles subsequent changes locally.
5. Each gallery reserves 256 KiB for recent compressed filter results. Simultaneous requests for the same public selection share the work. Text searches, unknown query keys and oversized queries stay out of this result cache. A request with cookies or authorization takes the ordinary rendering path.

## Publishing project content

Project text, pictures and links live in Strapi. Bulk changes go through a temporary API token:

1. Run the `cms-access.yml` workflow with `issue`. It returns the token encrypted for the caller's public key and restarts the API for about 40 seconds. It shares the `production-deploy` queue, so it waits for a running deploy.
2. Save a copy of the published and draft entries, write the changes, and read every field back.
3. Run the workflow with `revoke` and check that the old token answers 401.

After an edit, an anonymous GET can still return the previous page while it triggers a refresh. A HEAD request alone will not start that refresh. Check the actual edited fields on a subsequent GET after the refresh finishes. A 200 alone cannot tell you which version you saw.

## The room on the site

The room is built in code from photos of the real one in `apps/astro/src/components/home/studio/`. `world.ts` sets up the scene, `fit-out.ts` adds the furnishings in stages and `lens.ts` draws the picture. Soft items, prints and baked light live in `src/assets/room/`. The [home guide](design/pages/home.md) covers startup, camera movement and stills.

### Checking room entry

Enter from About and keep the same tab. The address stays on About. Wait for `[data-room-entered][data-room-tour-ready]`, a visible exit control and a canvas with a nonzero drawing buffer. Press Escape with no object selected and check that About returns with the same canvas. `data-room-live` identifies the home tour. Waiting for it on About, or waiting for `data-room-flying` to clear during entry, can time out in a working room.

Check the monitor in the browser. A media request can return 200 while the browser still blocks the texture. `fetchPicture` uses CORS without credentials. A local production build and the public site send different origins. Compare the response's `Access-Control-Allow-Origin` with the requesting origin. Development and free-view previews use `/dev-media`, so a successful preview alone cannot verify production access.

## The older Blender pipeline

The site no longer loads `room.glb`. These steps apply only when that model is edited.

Order matters; each step reads the previous step's output.

1. Edit `assets/room/room.blend` in Blender through the Blender Lab MCP (port 9876). The live objects are in the `RoomHome` collection.
2. Save, then in Blender run `tools/room-harness/build/physics_audit.py` and `audit_scene.py`. They write `physics-latest.json` and `audit-latest.json`.
3. In Blender, run `assets/room/export_room_web.py`. It writes `assets/room/room-web-current.glb`, keeping `room*` custom properties such as `roomTarget` and `roomNavigation`.
4. `node assets/room/strip_unused_uv.mjs assets/room/room-web-current.glb assets/room/room-web-lean.glb`
5. Compress for the web and publish: `bunx @gltf-transform/cli webp assets/room/room-web-lean.glb /tmp/room-webp.glb --quality 88`, then `bunx @gltf-transform/cli meshopt /tmp/room-webp.glb apps/astro/public/models/room.glb --level medium` (about 47 MB to 9 MB). Do not use `gltf-transform optimize`: its flatten, join and simplify steps drop node names and `room*` extras. Meshopt quantises vertices, so the runtime loads with `MeshoptDecoder` and bakes animated curtain meshes back to float parent-space vertices before moving them.
6. Fit texture density: `node tools/room-harness/fit_texture_density.mjs <meshopt.glb> apps/astro/public/models/room.glb`. Each texture is capped at about 2400 px per metre of the largest object using it (512 px minimum, 2048 px maximum). Names, extras, transforms and accessors are kept. On the 2026-10-21 model this took the file from 22 MB to 12 MB and decoded texels from 207 M to 65 M.
Acrylic stand prints are 1024x1536 transparent PNGs in `assets/room/art/gen/` (one per stand, no faces, text or logos). Generated prints on a chroma-green background are keyed with `node tools/room-harness/key_acrylic_print.mjs <in.jpg> <out.png>` and assigned in Blender with `assets/room/assign_acrylic_png.py`; `acrylic-inputs.json` records each print's stand and source.
7. `node tools/room-harness/build/check-build.mjs --json` checks the audit against `build-plan.json`. It must report `failed: 0`.
8. The browser: `src/components/home/room-runtime.ts` (Three.js) loads `/models/room.glb`. It renders on demand: nothing is drawn while the view is still. While the camera or an animation moves, it renders without post-processing at a motion pixel ratio that adapts to frame time (0.75 to the device ratio, capped at 2). About 160 ms after motion stops it draws one full-resolution frame, through the GTAO ambient-occlusion pass on desktop pointers. Raycasts use `three-mesh-bvh` trees built in idle time after load (curtains are excluded because their vertices move), and hover picking runs at most once per frame. It reads `Floor base.roomNavigation` for entry, colliders and close-up targets, and `roomTarget` for clickable objects. Pure logic such as the day/night phase and darts scoring lives in `room-logic.ts` and is unit-tested.

Requirements for the room live in `conductor/room-spec.md` and `conductor/room-model-design-spec.md`. The live task record is `conductor/CURRENT_TASK.md`.

## Tests and gates

- `bun test --max-concurrency=2 apps/astro/tests` (from the repo root) runs the contract suite. It includes design contracts (`round*-contracts`, `asset-contracts`, `atelier-fonts`), CMS resilience, i18n key reachability, and room logic. A failing contract usually means a design decision changed. Update the test to the new decision in the same commit, and say so.
- `cd apps/astro && bun run build` runs `astro check` then `astro build`; 0 errors is the gate.
- Run the whole suite before pushing CSS, not only the build. `asset-contracts` rejects a bare `fr` grid track, in rows as well as columns: write `minmax(0, 1fr)`.
- Visual changes need a real browser check (see `docs/design/README.md#verification`).

## Deploy

- **CI** (`.github/workflows/ci.yml`) runs `codegen:prod`, `check` and `bun test` on every branch, and as the first job of a deploy.
- **CMS image test** (`.github/workflows/cms-image.yml`) checks changes to the image and its dependencies on work branches. The admin is built with the full toolchain. `apps/api/scripts/pack-runtime.mjs` follows the production Bun dependency links and shares identical files. The test starts the resulting image with disposable PostgreSQL and S3 storage, checks the editor and maintenance commands, and discards the data. The test never pushes an image.
- **Deploy** (`.github/workflows/deploy.yml`, push to `main` or manual):
  - builds the `astro` and `api` images from `Dockerfile` while the checks run, and pushes them to `registry.ham-san.net` under the commit's own tag;
  - once the checks pass, SSHes to the VM and runs `tools/deploy/release.sh` for each changed app. It starts the new image, waits for an answer, and starts the previous image again if none comes. The previous image is kept on the VM, older ones are removed;
  - moves the `latest` tag to what is live.
- **CMS releases** go through `tools/deploy/check-cms.sh` first. It saves the database to `~/cms-backups` on the VM (the last ten are kept). When the Strapi version changes, it also restores that copy into a throwaway database, starts the new version on it, asks it for projects and tags, and compares row counts. The live CMS is only touched after that passes. To restore by hand: `pg_restore --clean --if-exists -d <database> <file>`.
- Before publishing, compare both ways: `git log origin/main..HEAD` and `git log HEAD..origin/main`. Content work is sometimes published from another branch, so `main` can hold commits a long-lived branch lacks. Merge them first; never force the push.
- Record the last successful image for each service separately. A release can change only one, so the previous commit on `main` may identify neither running image. Before a rollback, verify the inverse patch against the intended tree in an isolated Git index. Preserve later changes and editorial data. Reverting site code does not require restoring the CMS database.
- After publishing, run `node tools/smoke.mjs https://ham-san.net`: every page type, feed and redirect in three languages. `tools/room-harness/browser/run.sh` covers the first load, late frames and the room.
- Before a release that changes how pages are made, run `node tools/flood.mjs http://127.0.0.1:4392` against a local copy. It should give thousands of answers a second; rendering every request gives about sixty.
- Watch the site for an hour after a release. It shares one processor and 2 GB with about twenty other services, so a page that is cheap on a workstation can still fill its queue there. When that happens nginx runs out of connections and answers 500 for the CMS and the registry as well, which blocks the next release. Run the `restart-site.yml` workflow first, then release the fix. `server-log.yml` reads the state of the machine; it prints counts only, because the logs of a public repository are public.
- The site image holds only Node, `dist` and `server.mjs`. The build bundles every dependency into `dist/server` (the `self-contained-server` plugin in `astro.config.mjs`), so a package that must stay outside the bundle, such as one with native code, would also have to be copied into the image.
- Startup visits the section pages in all three languages and prioritizes the first three unique detail links on each page. It tries up to three additional English details per section and stops optional work in a section after two distinct slow or failed entries. Further details load on demand.
- In the ten-minute reports, count `visitor`, `crawler` and `warmup` separately. The reports identify the section for a 503 and omit exact URLs. Reopen the section lists and candidate detail links one at a time in each language. Record which pages now work and leave the original failing URL unknown.

## Gotchas

- The room draws every frame while its first view or a corner is on screen, because something in it always moves. Work done at the start of an act shows as a hitch: keep it cached (`standsOn` in `things/letters.ts` works out the landing spots once; doing it with ray casts cost 0.1 s per plushie).
- To count triangles or reach the running scene from a browser script, set `window.__THREE_DEVTOOLS__ = new EventTarget()` before the page loads and listen for `observe`; `tools/room-harness/browser/opening.mjs` does this.
- `heading-rank-differential` takes 20 s and has a 60 s limit, and `page-memory` checks timing. Both can fail on an overloaded computer; run those two files again before looking for a cause.
- Browsers keep whole pages alive for the Back button. `room-runtime.ts` drops its graphics context on `pagehide` and takes it back on `pageshow`; without that every kept page holds over 500 MB.
- three.js stays on 0.186. From 0.187 the reflection light is a cube of at least 256 px instead of the small strip in `src/assets/room/light-*.bin`; moving on means baking and downloading roughly ten times as much light and filtering it on the visitor's graphics chip.
- TypeScript stays on 6 until `typescript-eslint` and `@astrojs/check` accept 7.
- `compressHTML: true` is set on purpose. Astro 7's default removes the spaces between inline elements.
- The tags page always reads English CMS data, because tag names are locale-independent.
- `withLastGood` is per process. After a restart during an outage, pages show their unavailable state until the upstream recovers.
- Keep a single hashed stylesheet with `cssCodeSplit: false` and `inlineStylesheets: 'never'`. The browser reuses it across page changes. Inlining copied about 250 KB into every rendered page, enough to evict the home and section pages from the 8 MiB cache during warm-up. Scope rules with a class. Keep page-specific at-rules such as `@page` in a `<style is:inline>`.
- The Astro build writes smaller gzip copies of scripts, styles and room binaries under `dist/client/_astro/gzip/`. Run `node server.mjs` to test delivery. It selects a copy before Astro serves the request, keeping the same URL, MIME type and immutable cache policy. Ranges use the original file. Running the generated entry directly skips compression and warm-up.
- A redirect cannot carry a `#` through the page router, because `Response.url` has none. Link to `/{locale}#room` inside the site; `/room` is only for typed addresses.
- Namecard faces intentionally ignore the site design system; the pages around them follow it (ADR 0005). After changing a face, run `apps/astro/scripts/namecards/make.sh`.
