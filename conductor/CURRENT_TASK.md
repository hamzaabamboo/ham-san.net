# Site work · 2026-12-26

## Current work
- Work on `site-round-2026-12-26` from `origin/main` d03bd3c, separate from the other checkouts. Main publishes the site. Wait for explicit approval for each release and monitor for one hour after publishing. Round 1 c5cc5ee approved, published and verified at 10:23 JST (Deploy 51876604966). Monitor through 11:24 JST. Round 2 e5316a2 is on the branch only. No production load tests, paid services or CMS edits.
- Next address slow cold reads, music availability, project discovery and room performance. Complete keyboard, motion, slow network and playback checks. Keep the One place composition. Show picture options for visible redesigns before implementing. Preserve effort order, filters, links, galleries and CMS ownership. Courta Sports belongs in Projects only. The content editor is handling the records. The comb still needs a color reference. Phone checks use emulation. Local Outline is unavailable. Use published views for populated content.
- The initial live sweep recorded 102/102 responses at 390 and 1440 px across 17 page types and three languages. Project cards start below the fold in all six lists. English, Japanese and Thai start at 873, 897 and 882 px on phones. Catalog and page order match across 93 entries per language, 93 with images, 85 with reels, 36 recently updated. The 35 recent reels played through without a stall or dropped frame. Continue the older set. Evidence in ignored `.scratch/site-round/`.
- Round 1 restored furnished room stills, current signs and missing localized titles, checked WebGL before loading the room, and deferred offscreen reels. Data Saver makes no video request before Play. With 3D disabled, all 24 local checks at 320 and 1440 px made no room feed or binary requests. Use `tools/room-harness/browser/fallback.mjs` and `opening.mjs` with `furnished` after the time. Workspace check, build and 471 tests passed. Independent review caught broken keyboard focus after context loss. Fixed and checked 19/19 stops, deep link, Esc and context restore. Isolated the loading camera to keep the sky in place across 441 draws.
- Round 2 limits rendering to three HTML pages with 24 queued. Cache hits bypass the queue. Shared failures elect one retry. CMS readers share cold requests and back off after failed stale refreshes. Home retries twice without unique query strings. Startup visits all three languages before retries. Workspace check, build and 479 tests passed. Verified 87 local HTTP responses and 33 routes with the upstream services offline. Fixed incomplete About caching and added cache headers to namecards. Independent review identified public copies retained after withdrawal. Reproduced and fixed it. All 19 page tests passed including five withdrawal cases. Cold local Projects still took 6.7 seconds using the public CMS. An unavailable stats feed can leave an empty heading.
- During API maintenance at 10:24 JST, uncached Japanese and Thai requests for two projects returned 503 on the deployed version. All four recovered at 10:25. Data Saver passed on 12/12 live visits. The one-minute samples in `.scratch/site-round/health-c5cc5ee.jsonl` are separate from these checks. Keep the 93-project baseline for comparisons and recapture after content changes.
- Round 3 uses one published Strapi REST catalog request in place of 20 GraphQL requests on cold reads. ADR 0007 still governs ownership. Keep the typed GraphQL path as fallback and keep project details separate. Independent review caught unexpected media beyond the query window and a missing fallback for API failures. Corrected both. Full equality across 55,686 values for 279 translations, 4 catalog tests and a real fallback shared by three readers. Build, workspace checks and 483 tests passed before review. Rebuilt and rechecked after repairs. All 93 entries across the list, room feed, search and sitemap match in all three languages, as do adjacent links on the sampled detail. A cold local production build served the first list in 1.39 s and the other languages in 19 and 17 ms.

## Reading and evidence
- Read the project instructions, domain terms, architecture, eight decisions, design guide and all 17 page notes, plus local decisions. The current procedural room supersedes old Blender work. Earlier release and asset history is in this file at d03bd3c. Dated notes below are historical.
- Read through EOF for agent-browser, agent-usage, the-council, real-testing-evidence, dogfood and antislop with UI, mobile and copy references. Common covers the release check. Diagnosing-bugs, frontend-design and three-best-practices covered the reproduced fallback and capture failures. UI Radar and UIZZE returned icons only. Finish the interface and accessibility references for the full review.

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
## Historical production notes · 2026-12-22
- 形状・色・質感の基準は実写のみ：`~/Downloads/Photos-1-001 (1).zip` の18枚と `~/Downloads/PXL_20261127_101519129.mp4`。旧 `.blend`、`room.glb`、旧ライトマップ、旧レンダー、`docs/ref` の画面は参照にも素材にも使わない。
- 配置は owner-floorplan-v2。濃紺・ガンメタル・真鍮・LED帯の架空スタジオ調は廃止。
- 実室の色：白い織り目の壁紙と天井、蜂蜜色のオーク床、黄土オリーブのカーテンと白いレース、青灰の奥カーテン、白い棚と青緑の背板、コニャック色のシェル椅子、茶の毛足マット、濃灰のダーツマットと青緑のキリム、白いワイヤーネット、木の折れ戸。
- 全面作り直し。残すのは「Hキーから実際の部屋へスクロールで入る」という発想と、実コンテンツ・3言語・リンク・遊べる趣味のみ。旧モデル・旧小物・旧ポスターは代替表示にも使わない。`home-objects.glb` の読込と `/room` の旧静止画は撤去済み。
- 小物の工程：実写の切抜き→製品画像で角度確認→GPT画像で単体の清浄な参照→検査→TRELLIS.2（Colab）→実写と同角度で検査→配置。不合格の入力や出力は使わない。人物の写った切抜きは外部へ送らない。
- 2026-12-22 訂正：GPTで生成した印刷物10点は全て不採用。旧ポスター等の平面的で単純な絵柄（`assets/room/art/gen`）が正式な作風で、旧モデル禁止の例外として使う。小物は所有者指定で「単純化、ただし特徴は全て残す」。必須特徴は `keep.txt`、合格した単純化参照12件は `simple/`、切抜きは `inputs/`。写実版は `realistic/` に保管し使わない。L4/A100/G4は容量不足で503、T4は即時割当。Colab `ham-room-items`（T4 High-RAM、約1.3 CU/時、15:56開始）でTRELLIS.2を導入中。終了時は必ず停止し残高を記録する。
- 確定した見た目の基準は `.scratch/recook/baseline/w3.jpg`（明るい実室と窓外の街並み）。以後の変更は同じ構図で比較し、ここから外れたら戻す。
- 所有者指定：3D側に推測させない。全品目で正面・左・右・背面（上から見える物は上面も）を実写付きで先に作画する。手順は `run_views.sh`→`feed.sh`→Colab `conveyor.py`（四面条件で形状生成）→`project4.py`（顔は図から直接、他は部位別に着色）→`painted/` と `checks/`。顔の範囲は `colab/faces.json`。検査合格後に `models/` へ移し、`build-room-items.mjs` で梱包、`studio/items.ts` で配置。
- サイト文言は3言語とも平易な表現へ変更済み。募集状況は所有者指定で「Open to opportunities」に統一。
- ノートの象徴は低い白机の上の開いたノートとペン（`studio/notebook.ts`）。ホームのNotes章、ページ見出しの写真、部屋内のタップ先を共通化。
- 2026-12-23 後半（f804cb7、ローカルのみ）：Hキーは独立した先行スクリプトで即描画し、部屋は `studio/fit-out.ts` が背後で2段階に組む。実測（本番ビルド）は最初の動きまで1.5秒→0.15〜0.3秒。反射光は `scripts/room-light/bake.sh` で焼いた `light-*.bin`。広い面・窓・照明を変えたら焼き直す。
- 追加済み：実景の街と空、歩いて出られるベランダ、服の入ったクローゼット、カメラの作り直しと撮影モード（`play/photo.ts`）、けん玉・ジャグリング・ダーツ・キューブの作り直し、小物の反応（`studio/pokes.ts`）、ほこり（`studio/motes.ts`）、配置の整頓。
- 写真：毎日12:30のT3定期タスクが新着を調べる。`bun run sync:photos --workflow` は `--accept=<投稿ID>` を付けた投稿だけを書く（既定は全て保留）。全画像を見てから許可する。掲載は `#カメコしてみた` のイベント写真のみ。`2123105301801115730` は新サイト公開まで許可しない。
## 以前の記録
- 旧制作の停止記録は docs/HANDOFF_2026-11-28_ROOM_COORDINATOR.md と docs/HANDOFF_2026-11-28_ROOM_MODEL_OWNER.md。仕様は `conductor/room-spec.md`、`room-model-design-spec.md`、`room-reference-map.md`。
