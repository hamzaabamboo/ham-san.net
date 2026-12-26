# Site work · 2026-12-26

## Current work
- Work on `site-round-2026-12-26` from `origin/main` d03bd3c, separate from the other checkouts. Main publishes the site. Wait for explicit approval for each release and monitor for one hour after publishing. Round 1 c5cc5ee was pushed and shown for approval. No release yet. No production load tests, paid services or CMS edits.
- Next address slow cold reads, music availability, project discovery and room performance. Complete keyboard, motion, slow network and playback checks. Keep the One place composition. Show picture options for visible redesigns before implementing. Preserve effort order, filters, links, galleries, names under review and the current CMS. The comb still needs a color reference. Phone checks use emulation. Local Outline is unavailable. Use published views for populated content.
- The initial live sweep recorded 102/102 responses at 390 and 1440 px across 17 page types and three languages. Project cards start below the fold in all six lists. English, Japanese and Thai start at 873, 897 and 882 px on phones. Catalog and page order match across 93 entries per language, 93 with images, 85 with reels, 36 recently updated. The 35 recent reels played through without a stall or dropped frame. Continue the older set. Evidence in ignored `.scratch/site-round/`.
- Round 1 restored furnished room stills, current signs and missing localized titles, checked WebGL before loading the room, and deferred offscreen reels. Data Saver makes no video request before Play. With 3D disabled, all 24 local checks at 320 and 1440 px made no room feed or binary requests. Use `tools/room-harness/browser/fallback.mjs` and `opening.mjs` with `furnished` after the time. Workspace check, build and 471 tests passed. Independent review caught broken keyboard focus after context loss. Fixed and checked 19/19 stops, deep link, Esc and context restore. Isolated the loading camera to keep the sky in place across 441 draws.
- Round 2 limits rendering to three HTML pages with 24 queued. Cache hits bypass the queue. Shared failures elect one retry. CMS readers share cold requests and back off after failed stale refreshes. Home retries twice without unique query strings. Startup visits all three languages before retries. Workspace check, build and 479 tests passed. Verified 87 local HTTP responses and 33 routes with the upstream services offline. Fixed incomplete About caching and added cache headers to namecards. Independent review identified public copies retained after withdrawal. Reproduced and fixed it. All 19 page tests passed including five withdrawal cases. Cold local Projects still took 6.7 seconds using the public CMS. An unavailable stats feed can leave an empty heading.

## Reading and evidence
- Read the project instructions, domain terms, architecture, eight decisions, design guide and all 17 page notes, plus local decisions. The current procedural room supersedes old Blender work. Dated notes below are historical.
- Read through EOF for agent-browser, agent-usage, the-council, real-testing-evidence, dogfood and antislop with UI, mobile and copy references. Diagnosing-bugs, frontend-design and three-best-practices covered the reproduced fallback and capture failures. UI Radar and UIZZE returned icons only. Finish the interface and accessibility references for the full review.

## Historical baseline · 2026-12-25 夕方：部屋を巡るホーム（旧 `night-shift`）
- 所有者が選んだ案は One place。ホーム・各ページの見出し・詳細ページが同じ部屋の一角を映す。構成と規則は `docs/design/pages/home.md`、色は `docs/design/README.md`（タンジェリン #ffa047 とスカイブルー #63c6ff）。
- 活気の度合い：「トイ・ストーリーの活気、ただし最初の版より一段静か」。見せ場は同時に二つまで（`things/party.ts`）。
- 読み込み中は同じカメラで撮った実際の空の部屋の写真（`opening-*.webp`）。殻・窓・照明・文字・色を変えたら `run.sh opening` で撮り直す。
- 壁と家具は縮めない。カメラが壁の面を越えた瞬間に切り替える（`diorama.ts` の `stands`）。
- 三角形は約145万→約97万（`studio/simplify.ts` と各部品の分割数）。
- 公開前の確認：テスト471件、ローカルの負荷試験は毎秒3,876件で失敗なし、停止中もスクロール中も遅いコマは0。
- ほかの案（`?flow=now|turns|menu`）は `PUBLIC_ROOM_FREE_VIEW` のあるビルドだけで開く。使わないと決まれば `room-flows.ts` と `home-flows.css` から削除できる。
- 残り：実機のスマホでの確認。バリソンコームの色は仮（所有者の写真待ち）。3Dを使えない端末向けの静止画は旧い看板の色のまま（`apps/astro/scripts/room-models/make.sh` で撮り直す）。Last.fm が403を返している。
- 公開済み：2026-12-25 16:34、`main` 38b7c6c。実サイトで72件すべて応答（通常0.13〜0.18秒、初回だけ数秒かかるページあり）、停止中とスクロール中の遅いコマは0、3言語と写真ページを画面で確認。CMSも同時に更新され応答あり。
- 作業用チェックアウトとプレビューは撤去済み。プレビューは `FREE_VIEW= tools/room-harness/browser/preview.sh 4392` で作り直せる。
- 次の一手：公開から1時間ほどサーバーの応答を見て、止まるようなら `restart-site.yml`。その後は上の「残り」。
- 戻す場合は `main` を 291f57b の内容に戻すコミットを公開する。
## 公開済み 2026-12-25 03:29（`main` 08114e6）
- 版を全て更新：Node 26、Bun 1.5、Astro 7.5、React 19.3（CMSは18）、Strapi 5.68、three.js 0.186（0.187以降は反射光の形式が変わり重くなるため据え置き）、TypeScript 6（7は未対応の道具待ち）。Svelte・Nx・Lerna・Jestは撤去し、最終形は `svelte-final` に保存。
- 公開の仕組みは `docs/architecture.md` の Deploy。CMSは公開前にDBを保存し、版が変わるときは写しで試す。戻す場合は d8e265b。
- 同時に公開：しま服の犬の震え修正、触れた物へ直接寄るカメラ、写真を `/hobbies/photography` へ、Escで退室。
- 05:05頃から障害、05:26〜05:38は停止。原因：毎回ページを描き直す処理がサーバーの処理能力（1基を約20サービスで共有、2GB）を超え、待ち行列が約520件に達し、nginxの接続上限768も枯渇（CMSとレジストリも500）。`restart-site.yml` で再起動し、05:42に 3214759 を公開：完成ページを圧縮して記憶（`page-memory.ts`）、失敗ページは残さない、canonical・og:image が `localhost` だった古い不具合の修正。公開後は72件すべて応答、通常0.18秒。
- 2026-12-25 夕方に追加で公開：応答の種類の集計ログ、失敗した数字の再取得を5分休む、絞り込みURLを robots.txt で除外。
- 所有者の判断が必要：サーバーの増強、または Cloudflare でHTMLをキャッシュする規則。
- 残り：ListenBrainz の利用者名（本番はサーバーの環境変数）、実機のスマホでの確認。
## 確定した方針
- 不合格：平面の絵による読み込み画面、ひもで吊った文字、全員が一度に動く部屋、縮む壁や家具、3Dの上に浮かぶ文字枠、フェードや切替、色の帯、拡大した物、部屋の切り分け、階移動、飛び回る素材、裏返る地面、写真で埋めた壁、降ってくるチケット、実物と見分けのつく仮の絵、スクロールを遅らせるスクリプト、強すぎる橙と青。
- 部屋は常に主役。内容は部屋の実物に載せる。柔らかいオレンジが主色、柔らかい青は押せる物。軽さと速さを最優先（初回3MB未満、34ms超のコマなし）。
- 注意：このMacはメモリが少ない。ビルド・型検査・テストは `~/.awesome-agent/meta/heavy` で1つずつ、3Dのブラウザーは同時に1つ、Dockerのイメージ作成はGitHubで行う。
## Historical production notes · 2026-12-22
- ブランチ `home-studio-polish`。`main` への push は本番公開になるため、毎回所有者の許可を得る。
- 形状・色・質感の基準は実写のみ：`~/Downloads/Photos-1-001 (1).zip` の18枚と `~/Downloads/PXL_20261127_101519129.mp4`。旧 `.blend`、`room.glb`、旧ライトマップ、旧レンダー、`docs/ref` の画面は参照にも素材にも使わない。
- 配置は owner-floorplan-v2。濃紺・ガンメタル・真鍮・LED帯の架空スタジオ調は廃止。
- 実室の色：白い織り目の壁紙と天井、蜂蜜色のオーク床、黄土オリーブのカーテンと白いレース、青灰の奥カーテン、白い棚と青緑の背板、コニャック色のシェル椅子、茶の毛足マット、濃灰のダーツマットと青緑のキリム、白いワイヤーネット、木の折れ戸。
- 全面作り直し。残すのは「Hキーから実際の部屋へスクロールで入る」という発想と、実コンテンツ・3言語・リンク・遊べる趣味のみ。旧モデル・旧小物・旧ポスターは代替表示にも使わない。`home-objects.glb` の読込と `/room` の旧静止画は撤去済み。
- 小物の工程：実写の切抜き→製品画像で角度確認→GPT画像で単体の清浄な参照→検査→TRELLIS.2（Colab）→実写と同角度で検査→配置。不合格の入力や出力は使わない。人物の写った切抜きは外部へ送らない。
- 作業場所 `.scratch/recook`。`items.txt` 対象、`gates.json` 合否、`refs/` 参照、`models/` 生成物、`colab/` 実行スクリプト、`gpu.sh` 割当の再試行。進捗画面は `viewer/server.ts`、http://127.0.0.1:4330/ 。
- 2026-12-22 訂正：GPTで生成した印刷物10点は全て不採用。旧ポスター等の平面的で単純な絵柄（`assets/room/art/gen`）が正式な作風で、旧モデル禁止の例外として使う。小物は所有者指定で「単純化、ただし特徴は全て残す」。必須特徴は `keep.txt`、合格した単純化参照12件は `simple/`、切抜きは `inputs/`。写実版は `realistic/` に保管し使わない。L4/A100/G4は容量不足で503、T4は即時割当。Colab `ham-room-items`（T4 High-RAM、約1.3 CU/時、15:56開始）でTRELLIS.2を導入中。終了時は必ず停止し残高を記録する。
- 確定した見た目の基準は `.scratch/recook/baseline/w3.jpg`（明るい実室と窓外の街並み）。以後の変更は同じ構図で比較し、ここから外れたら戻す。
- DINOv3は非ゲートのtimm版を変換し、公式timmモデルと数値照合してから使う。トークンは求めない。
- 所有者指定：3D側に推測させない。全品目で正面・左・右・背面（上から見える物は上面も）を実写付きで先に作画する。手順は `run_views.sh`→`feed.sh`→Colab `conveyor.py`（四面条件で形状生成）→`project4.py`（顔は図から直接、他は部位別に着色）→`painted/` と `checks/`。顔の範囲は `colab/faces.json`。検査合格後に `models/` へ移し、`build-room-items.mjs` で梱包、`studio/items.ts` で配置。
- サイト文言は3言語とも平易な表現へ変更済み。募集状況は所有者指定で「Open to opportunities」に統一。
- 小物は全て配置・コミット済み（42d910c）。生成物は `rebake-room-item.py` で焼き直してから `build-room-items.mjs`。GPU環境は停止済み。T4では `fastline.py`（fp16）を使い、`stream.py` の定期接続を維持する。
- 所有者要求の①キーボード ②棚とアクリル ③痛バッグ ④全ページUI刷新は実装済み。追加要求：性能最優先、3言語の訳の正確さ、モバイルの使いにくさ解消。
- 2026-12-23 実施：スマホ用の共通層 `styles/phone.css`（規則は `docs/design/interface.md` の Phones と Loading）、CMS応答は常にメモリから返し裏で更新（`withQuickLastGood`）、起動時に `apps/astro/server.mjs` が全ページを読み込む、部屋の起動を小分け化、ラテン書体は自サイト配信、部屋の角の写真20枚を撮り直し。独立レビュー14件は全て修正。
- 本番の事実（2026-12-23計測）：`https://ham-san.net/en/projects` は7.9秒、Cloudflareは `DYNAMIC` でHTMLを保存していない。
- 検証手順：`apps/astro` で `ASTRO_ADAPTER=node bunx astro build` → `.scratch/recook/prod.sh wait` → `phone.sh`（画面）、`act.sh`（操作と320px×3言語×12ページ）、`lh.sh`（採点）、`reveal.sh`（部屋の表示時間）。`prod.sh stop` で終了。
- ノートの象徴は低い白机の上の開いたノートとペン（`studio/notebook.ts`）。ホームのNotes章、ページ見出しの写真、部屋内のタップ先を共通化。
- 2026-12-23 後半（f804cb7、ローカルのみ）：Hキーは独立した先行スクリプトで即描画し、部屋は `studio/fit-out.ts` が背後で2段階に組む。実測（本番ビルド）は最初の動きまで1.5秒→0.15〜0.3秒。反射光は `scripts/room-light/bake.sh` で焼いた `light-*.bin`。広い面・窓・照明を変えたら焼き直す。
- ツアーは水平固定・一方向・章ごとに静止。遠い移動は暗転。規則は `docs/design/pages/home.md`。
- 追加済み：実景の街と空、歩いて出られるベランダ、服の入ったクローゼット、カメラの作り直しと撮影モード（`play/photo.ts`）、けん玉・ジャグリング・ダーツ・キューブの作り直し、小物の反応（`studio/pokes.ts`）、ほこり（`studio/motes.ts`）、配置の整頓。
- 写真：毎日12:30のT3定期タスクが新着を調べる。`bun run sync:photos --workflow` は `--accept=<投稿ID>` を付けた投稿だけを書く（既定は全て保留）。全画像を見てから許可する。掲載は `#カメコしてみた` のイベント写真のみ。`2123105301801115730` は新サイト公開まで許可しない。
- 第三者レビュー：12件、全件修正し実画面で確認済み（ツアーの速度と暗転は `tour-pace.ts`）。再確認は `.scratch/recook/review/fixed.sh <jump|room|camera|piano|labels>`。
- 公開済み：2026-12-23 04:36、`main` 0b4b831（戻す場合は 92d18cf）。3言語30ページが200・1秒未満、ホームの操作とエラーなしを実サイトで確認。再起動直後の約1分は一部のページが503。`build.sh` でビルド、`detach.sh 4391` で確認、`review/live-check.sh` と `live.sh` で実サイトを確認。残り：実機での確認、未使用の `Carousel.tsx`・`ProjectCard.tsx`・`LinkItem.tsx`。
## 以前の記録
- 2026-12-23 プロジェクト欄：93件×3言語を手間順で公開済み。控え・素材・投入ツールは `.scratch/projects-refresh/`。
- 旧制作の停止記録は docs/HANDOFF_2026-11-28_ROOM_COORDINATOR.md と docs/HANDOFF_2026-11-28_ROOM_MODEL_OWNER.md。仕様は `conductor/room-spec.md`、`room-model-design-spec.md`、`room-reference-map.md`。
