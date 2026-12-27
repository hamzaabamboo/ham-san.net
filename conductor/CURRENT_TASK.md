# Site work · 2026-12-27

## Current work
- Round 2 with header A is live at 30f18d08. CMS maintenance a09940c0 included. CI 52047163187 and deploy 52047520651 passed. Both images answered. Rollback to site c5cc5ee and API 38b7c6cf preserves the current CMS data. Patch checked against the pre-release tree.
- Keep One place and previous choices. Choose responsive details, show together for release. No production load tests, paid services or CMS edits. Courta Sports in Projects only. Leave product names alone. Comb needs a color reference. Use public volumes, one helper and one muted headless browser. Shared heavy queue, jobs under three minutes. Close the browser after each group.
- Live audit. 17 page types, EN/JA/TH, 390/1440 px, 102/102 each for normal, slow, reduced motion and keyboard. Six rooms and six card flips. All 97 projects illustrated. Checked 267 reel links. All 89 played without stalls. Older reels dropped 24/20,706 frames, 39 new clips dropped none. The editor knows the gaps. Evidence under ignored `.scratch/site-round/` including `site-review.html`.
- The accepted phone opening puts the room first on short screens. Projects looks out from the keyboard. Keep three lines for Japanese About with 3D off. Header A leads with Projects and About, and the portrait tablet menu gives the room more space. Project filters above the list, picture first with large text, gallery first on phone details.
- Production history and verification for both releases through the pre-release header checks are in this record at 89a4d0ca. The 58 comparisons, camera views and phone cases are in the local round-two gallery. Photography keeps all tile metadata client-side, direct X links, search-as-you-type, combined shareable filters, script-free GET forms, keyboard, reduced motion and Save Data support.
- Current scope is work branch only. No release, production changes, registry push, CMS edits or load testing. Validate a smaller API image on an isolated Linux runner with throwaway Postgres and object storage, including admin, publishing, upload, readback and maintenance startup. Measure both image size and compressed export. The current image already uses production dependencies but includes browser and build packages.
- Reduce requests even on a healthy start, keeping the multilingual top links. Check the existing sitemap work against the current branch. Gallery filters currently bypass page memory on every query even though the browser already has the complete gallery. Eliminate repeated page rendering without sharing a visitor’s search or altering links, no-script access or the embedded view.
- Look at the first ten seconds of Home and About on phones. Show two proposals using real content and wait for the owner’s choice before changing either page. Keep the approved room, openings, palette and navigation.
- Release checks. Workspace, build and 553 tests passed. Also verified 750 boundary widths and 224 tour targets. On the final CMS read, 30 translations changed. Rechecked 291 details, 381 outbound links and 576 neighbours. All six localized Room visits opened and exited. Local cache 2,997 responses/s with three connections, zero failures. Production checks use small sequential requests only.
- Second review. All three findings resolved. Containment tested by simulation in headless Chromium. Physical Safari and the collapsing toolbar remain unverified. Pictures and measurements in the local header32 series.
- Production. Verified 102 views in 17 areas across three languages at 390 and 1440 px. Six complete About records and six Room entries and exits. The first Japanese desktop records request returned 503. On the next visit, 202 then 200. See `.scratch/site-round/release32-live/verification.json`.
- Watch 12:14:53–13:14:53 JST. 61/61 scheduled visits passed. Median first byte 252 ms. Server report 52055447055 recorded 10 HTTP 5xx in 2881 responses over the hour (4 visitor, 4 crawler, 2 warm-up). No Astro restarts or OOM kills.
- At 13:00 JST the host had 8–23 runnable processes on one CPU, active swapping and 38/768 web connections (52053957478). Six slow pages including one note with a 503 recovered in 128–580 ms. Final check returned 72/72 correct responses. One article exceeded three seconds (4439 ms, 253 ms on retry, 403 ms after expiry). Two initial sitemap failures recovered to 318 URLs. Evidence in `.scratch/site-round/release32-live-summary.json`. Keep production at 30f18d08 until separately approved.
- Branch only, 5a4bf96d. Read 7,517 bytes of published project addresses instead of a 2,489,111 byte catalogue. After review, exclude entries with no address at source and sort ties by slug. Both public queries returned the same 97 slugs. The local build delivered 318 URLs in 383 ms, 2709 ms with delayed REST, and an uncached 503 after seven seconds with both sources stalled. Verified 24 responses, build, workspace check and 557 tests.
- Branch only, 58a847bc. Skip further optional preloads for a section after two distinct slow or failed entries. Keep the first three in each language. Simulated slow notes took 11 s instead of 35 s to warm, skipping 29. Healthy startup warmed all 205 details. Six delayed visits recovered. Both fixes reviewed. Workspace checks and 560 tests passed.

## Reading and evidence
- Read the project instructions, domain terms, architecture, eight decisions, design guide and all 17 page notes, plus local decisions. The current procedural room supersedes old Blender work. Earlier release and asset history is in this file at d03bd3c. Dated notes below are historical.
- Read through EOF for agent-browser, agent-usage, the-council, real-testing-evidence, dogfood and antislop with UI, mobile and copy references. Common covers the release check. Diagnosing-bugs, frontend-design and three-best-practices covered the reproduced fallback and capture failures. UI Radar and UIZZE returned icons only. UI, ui-design, gpt-taste, taste-design and canvas-design checked against the approved system. Read ux-heuristics, better-interface, better-accessibility, better-layout, better-writing, better-typography, better-ui, better-colors, better-motion and break-ui with required references through EOF. Apply stress cases after normal flows.

## Historical baseline · 2026-12-25 夕方：部屋を巡るホーム（旧 `night-shift`）
- 所有者が選んだ案は One place。ホーム・各ページの見出し・詳細ページが同じ部屋の一角を映す。構成と規則は `docs/design/pages/home.md`、色は `docs/design/README.md`（タンジェリン #ffa047 とスカイブルー #63c6ff）。
- 活気の度合い：「トイ・ストーリーの活気、ただし最初の版より一段静か」。見せ場は同時に二つまで（`things/party.ts`）。
- 読み込み中は同じカメラで撮った実際の空の部屋の写真（`opening-*.webp`）。殻・窓・照明・文字・色を変えたら `run.sh opening` で撮り直す。
- 壁と家具は縮めない。カメラが壁の面を越えた瞬間に切り替える（`diorama.ts` の `stands`）。
- 三角形は約145万→約97万（`studio/simplify.ts` と各部品の分割数）。
- ほかの案（`?flow=now|turns|menu`）は `PUBLIC_ROOM_FREE_VIEW` のあるビルドだけで開く。使わないと決まれば `room-flows.ts` と `home-flows.css` から削除できる。
## 公開済み 2026-12-25 03:29（`main` 08114e6）
- 版を全て更新：Node 26、Bun 1.5、Astro 7.5、React 19.3（CMSは18）、Strapi 5.68、three.js 0.186（0.187以降は反射光の形式が変わり重くなるため据え置き）、TypeScript 6（7は未対応の道具待ち）。Svelte・Nx・Lerna・Jestは撤去し、最終形は `svelte-final` に保存。
- 公開の仕組みは `docs/architecture.md` の Deploy。CMSは公開前にDBを保存し、版が変わるときは写しで試す。戻す場合は d8e265b。
- 05:05頃から障害、05:26〜05:38は停止。原因：毎回ページを描き直す処理がサーバーの処理能力（1基を約20サービスで共有、2GB）を超え、待ち行列が約520件に達し、nginxの接続上限768も枯渇（CMSとレジストリも500）。`restart-site.yml` で再起動し、05:42に 3214759 を公開：完成ページを圧縮して記憶（`page-memory.ts`）、失敗ページは残さない、canonical・og:image が `localhost` だった古い不具合の修正。公開後は72件すべて応答、通常0.18秒。
- 2026-12-25 夕方に追加で公開：応答の種類の集計ログ、失敗した数字の再取得を5分休む、絞り込みURLを robots.txt で除外。
- 所有者の判断が必要：サーバーの増強、または Cloudflare でHTMLをキャッシュする規則。
## 確定した方針
- 不合格：平面の絵による読み込み画面、ひもで吊った文字、全員が一度に動く部屋、縮む壁や家具、3Dの上に浮かぶ文字枠、フェードや切替、色の帯、拡大した物、部屋の切り分け、階移動、飛び回る素材、裏返る地面、写真で埋めた壁、降ってくるチケット、実物と見分けのつく仮の絵、スクロールを遅らせるスクリプト、強すぎる橙と青。
- 部屋は常に主役。内容は部屋の実物に載せる。柔らかいオレンジが主色、柔らかい青は押せる物。軽さと速さを最優先（初回3MB未満、34ms超のコマなし）。
- 注意：このMacはメモリが少ない。ビルド・型検査・テストは `~/.awesome-agent/meta/heavy` で1つずつ、3Dのブラウザーは同時に1つ、Dockerのイメージ作成はGitHubで行う。
## Room references
- See this record at d03bd3c for the 2026-12-22 production notes, including approved poster exceptions, capture references and the real object pipeline. Keep the bright room, the exterior view, time-dependent light and two moving focal points at most. For any change to broad surfaces, windows or lighting use the existing light bake and recapture the real shell and furnished views.
- The backup and rollback procedure is in `docs/architecture.md`. Never use outdated release details as current instructions.
