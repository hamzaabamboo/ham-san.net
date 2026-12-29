# Site work · 29 December 2026

## Current state

The room branch includes the skill trees at `8ed9a53c`. The later skill-tree update at `914387c2` does not touch room files. Keep the work on this branch until a release is approved. Leave other worktrees and the CMS alone.

- **Scene.** Removed 14 placements of ten rejected meshes including all five copies on the shelf. The retained cat plays the keyboard, the round cushion hops on the letters, the drum bounces on the beanbag and the white cat skips rope. The dog stays at its original position. Decoded attributes, indices, transforms, textures and material settings matched for all five retained items. The compressed collection went from 1,413,464 to 299,900 bytes. The original set is in Git at `823ca23d`.
- **References.** Keep originals, comparison sheets, source links, model experiments and screenshots in ignored `.scratch/room-references-29/`. Of 43 details from 20 real photos, 5 match a product, 9 a family, 28 are open and one is the protected dog. Some crops overlap. See `products.html`, `inventory.json`, `angles.html` and the 83 digest-checked files in `sources.jsonl`. The extra views for items 08 and 09 show the side locks and uniforms. The back labels obscure part of the hair. The reverse label confirms the edition of 19. Do not transfer its outfit to 17 or 18. The illustration of 17 matches the uniform but cannot confirm the back or the label. No confirmed edition for 23–25. The orange frill and brim are visible but the identification remains open.
- **Kanata trial.** Built a local control with curved cloth panels, a flat stitched face, two hair panels, long locks, the clip, a cardigan, checked skirt, socks and separate feet. The seven product photos include both sides, back, underside and labels. The Blender connector was unavailable. `kanata.mjs`, `cloth.mjs` and `uniform.mjs` produce the GLB without using photographs as textures. The neutral comparison is `kanata-four.png`. The lights, the 3D control and the local rack preview are distinct checks. Keep the trial out of production until the visual and frame-time checks pass.
- **Next trial.** The remote comparison has not started. Check the local queue, budget and scope before using the four public product views. Keep room photos local. Compare against the panel control using `methods.md`. [TRELLIS](https://github.com/microsoft/TRELLIS) specifies 16 GB of GPU memory. Exclude [Hunyuan3D 2.0](https://github.com/Tencent-Hunyuan/Hunyuan3D-2/blob/main/LICENSE) due to territorial restrictions. No generator has passed the comparison.
- **Checks.** Build and workspace checks passed, 568 tests in 61 files passed. The local production build used recorded CMS data. The corrected day and night runs loaded the room feeds and confirmed the three remaining plush holders and moving toys. Baseline frames over 34 ms before inserting the trial were 4/1,626 by day and 2/1,626 at night. See `day3.log` and `night1.log`. Both `fitday.log` and `fitnight.log` show petting, release and pickup after entering the room. No failed browser requests or browser errors in those runs.
- **Trial review.** The second review of 27 images confirmed the white eye and wink. See `kanata-light.png`. The first distant insertion stalled for 268 ms by day and 217 ms by night. Both close samples stayed below 34 ms for 529 frames each. Investigate first use, improve fabric, tapered limbs, head proportions, separated rear locks and shelf contact. Keep the trial out of the site. Keep first load under 3 MB.
- **Coverage.** Read through EOF for research (12 lines), agent-usage (47 and script 451), colab-gpu (55 and ledger 159), agent-browser (53 and core 275), diagnosing-bugs (138), real-testing-evidence (58), three-best-practices (334 and glTF 219), surgical-patch (16) and the-council (59). Follow up on uncertain plushies and the separate figure and acrylic inventory before toy controls and skill-tree links. For a new visual direction show alternatives before implementation.

## Previous release

[ham-san.net](https://ham-san.net/) received `169ac36e` at 02:13:40 JST on 28 December. The hour of observation is complete. [CI](https://github.com/hamzaabamboo/ham-san.net/actions/runs/52137020186) and [deployment](https://github.com/hamzaabamboo/ham-san.net/actions/runs/52142380513) passed.

- **Comb.** Wait for Ham’s colour reference. Compare it with [the existing material](../apps/astro/src/components/home/studio/comb.ts) in day and night light before proposing a change. Do not infer its colour.
- **Recovery.** The previous image for both services was `30f18d08`. A fresh CMS archive passed its listing check before the swap. Strapi stayed on 5.68.0. The local reverse patch `.scratch/site-round/undo-169ac36e.patch` reproduced the previous tree in an isolated index and matches the full binary diff. Recheck the running versions and [deployment procedure](../docs/architecture.md#deploy) before use. Preserve CMS data.
- **Ownership.** Keep project text, pictures, reels and names in Strapi. Courta Sports belongs in Projects only. Leave the existing product names unchanged. No editorial changes, paid services, server load tests or releases without the corresponding authorisation.
- **Local setup.** The root and Astro dependency folders were removed during machine maintenance. For the next development task, check disk space first and restore dependencies with `bun install --frozen-lockfile` at the root. Use the shared heavy queue for builds, type checks and tests. Build container images on GitHub. Run one muted, headless 3D browser at a time.

## What shipped

- Both phone introductions use the personal tour. [Home](../docs/design/pages/home.md) links to the monitor and the album. Short phones show the room first. Projects looks out from the keyboard. [About](../docs/design/pages/about.md) shows a wide corner and introduces LLerNote. Its Japanese heading keeps the three-line layout with 3D off. The home header keeps Projects and About visible. The portrait tablet menu leaves more of the room in view.
- [Projects](../docs/design/pages/projects.md) keeps the filters above the list. When larger text leaves too little room for the title, the picture comes first. On [project details](../docs/design/pages/project-detail.md) the gallery comes first. Reels load on demand.
- [Photography](../docs/design/pages/photos.md) shares one indexed gallery per language and embed mode. Direct links and forms still work without scripts. Interactive filtering and Clear stay in the browser. See [ADR 0006](../docs/adr/0006-server-rendered-pages-with-cdn-and-last-good-cache.md) for rendering limits and [the architecture guide](../docs/architecture.md#the-photos-data-flow) for invalidation.
- Startup prioritises sections and their first links. The three sitemaps share a published-slug query. The CMS image includes the prebuilt editor and production dependencies. The laptop can read ListenBrainz when configured. It omits the song when no provider returns one.
- [One place](../docs/adr/0008-the-home-page-is-a-tour-of-the-room.md) remains the approved direction. Use the [design guide](../docs/design/README.md) and the live scene under [studio](../apps/astro/src/components/home/studio/). Retake stills after changes to framing, signs, lighting or broad surfaces. See [room entry checks](../docs/architecture.md#checking-room-entry) for graphics failures, data saving and local media access.

## Release evidence

Local paths below are relative to the ignored `.scratch/site-round/` directory in this worktree. Keep the evidence out of the public repository. Phone checks used muted headless Chromium at the listed viewport sizes.

| Check | Result | Evidence |
| --- | --- | --- |
| Visitor review | 17 page types × 3 languages × 2 sizes. All 102 cases checked in each of four modes, including keyboard, reduced motion and slow connections. 97 projects illustrated, 267 reel links checked, 89 reels played. | `site-review.html`, `round-two.html` |
| Final local checks | Production build and workspace checks passed. 568 tests passed across 61 files. | `site34-review-close-run.log`, `site34-review-close-suite.log` |
| Phone review | English, Japanese and Thai at 390 × 844 and 320 × 568. 216 standard layouts, 150 enlarged layouts, 12 script-free menu visits and 9 keyboard and wheel cases. Physical Safari and its collapsing toolbar remain unverified. | `site34-implementation.html`, `site34-review-phones/`, `site34-width2/`, `site34-zoom2/`, `site34-nav2/`, `site34-key1/` |
| Room recovery | Six visits with WebGL blocked, three on-demand attempts and six live visits. Tested focus after late headings arrived, Finder during graphics loss and recovery, and Tokyo sunrise and sunset. | `site34-webgl-off5/`, `site34-on-request/`, `site34-final-phones/`, `site34-light-boundary/` |
| Photography | 351 local responses matched the baseline. Checked scripts on and off, reduced motion, data saving and removal of a published photo. | `site34-browser1/`, `site34-browser3/`, `site34-first-phone-guard.log` |
| Production | 72/72 addresses passed. All seven browser journeys passed their interaction checks. 22 captures. Three sitemaps each matched 318 unique URLs. About showed five jobs, two schools and 42 skills. Photo filters took the count from 360 to 189 to 21 and back to 360. CMS sign-in form only. | `site34-ship-live-smoke.log`, `site34-ship-live-169ac36e/` |

The live browser command exited 1. Its ten failed requests were all for the analytics host blocked locally. There were no failed site requests or console errors. The production monitor loaded its images. Keep network failures visible and check the host before attributing a failure to the site.

From 02:14:25 to 03:14:25 JST, 61/61 visits across 33 paths returned 200. Median time to first byte was 279 ms and the maximum was 2,437 ms. See `health-169ac36.jsonl`. [Astro](https://github.com/hamzaabamboo/ham-san.net/actions/runs/52150774482) and [Strapi](https://github.com/hamzaabamboo/ham-san.net/actions/runs/52150875102) showed no restarts or out-of-memory kills. Six reports recorded no 5xx for 876 visitor and 1,749 crawler requests. Memory served 1,403 of 1,521 filtered photo requests.

Three of 98 internal startup requests returned 503 in Hobbies. Exact URLs were absent from the reports. All 21 candidate lists and details returned 200 with expected content in a fresh browser session. See `site34-ship-live-hobbies-1/visits.jsonl`. No rollback.

## Worktree and handover

- The active worktree holds the local review galleries, test evidence, rollback copies and finished build. Leave the original checkout and three pre-existing stashes alone. No site server, browser, scheduled job or cloud runtime needs stopping.
- The older comparison under `main-6c5cbde6/` retains media, fixtures and the generated GraphQL client. Its temporary code copy came from `git archive 6c5cbde6 -- package.json bun.lock apps/astro libs`. The historical replay scripts need the matching build to run again.
- `clean-shit-up` read through EOF, guide 1–119, cleanup 1–372, Git checks 1–89 and system checks 1–99. Inventory and ownership verified. Saved operational lessons in `7af60ab2` ([CI](https://github.com/hamzaabamboo/ham-san.net/actions/runs/52211249745)). Removed 57 checked paths, 8,577,024 bytes. All 9,012 retained files and links matched the pre-cleanup digest. Two inactive dependency links in the old comparison directory remain protected. This record is the handover.
- For the detailed verification and skill coverage, read this file at `17b9206c`. Earlier releases are recorded at `89a4d0ca`. The original room references and poster exceptions are at `d03bd3c9`. Historical versions do not grant release authority.

## 確定した方針
- 不合格：平面の絵による読み込み画面、ひもで吊った文字、全員が一度に動く部屋、縮む壁や家具、3Dの上に浮かぶ文字枠、フェードや切替、色の帯、拡大した物、部屋の切り分け、階移動、飛び回る素材、裏返る地面、写真で埋めた壁、降ってくるチケット、実物と見分けのつく仮の絵、スクロールを遅らせるスクリプト、強すぎる橙と青。
- 部屋は常に主役。内容は部屋の実物に載せる。柔らかいオレンジが主色、柔らかい青は押せる物。軽さと速さを最優先（初回3MB未満、34ms超のコマなし）。
- 注意：このMacはメモリが少ない。ビルド・型検査・テストは `~/.awesome-agent/meta/heavy` で1つずつ、3Dのブラウザーは同時に1つ、Dockerのイメージ作成はGitHubで行う。
