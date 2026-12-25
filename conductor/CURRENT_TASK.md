# ホーム再設計
## 夜間作業 2026-12-25（ブランチ `night-shift`、本番未公開）
- 所有者の指示：今の公開版はそのまま残し、候補を並べて選べるようにする。没入感と一体感のある体験、めまいのしない流れ、個別ページの一体化、参戦の別の見せ方、机の上の手に取れる名刺、名刺ページの刷新、痛バッグの観察、椅子に座る、部屋の行けない場所をなくす、粗いモデルの作り直し。使用量の残りが20%になったら止める。
- 見る方法：`tools/room-harness/browser/preview.sh 4392` → http://127.0.0.1:4392/en 。画面下の切替で候補を選ぶ（本番ビルドには出ない。`PUBLIC_ROOM_FREE_VIEW` があるときだけ）。
- 候補（`room-flows.ts`、`room-corner.ts`、`studio/turn.ts` の `hero*`、`home-flows.css`）
  - **One place**（本命）：全ページが部屋の一角を全幅で映し、名前は実物の立体文字（`things/letters.ts`、`things/trace.ts`）。ホームは水平に各所を巡り、ページ移動は部屋の中を移動する。
  - **Quarter turns**：部屋全体を右に置いたまま章ごとに約90度回す。左は普通のスクロール。文字に触れると部屋の物が光る。
  - **Menu**：スクロールなし。物の名前の一覧と部屋が連動する。
  - 参戦：ペンライト12本を12か月に見立て、2014年から順に点灯。LED板に年と回数（`things/show-lights.ts`）。
- 取り込み済み：名刺（`play/namecards.ts`、`scripts/namecards/make.sh`）、椅子・痛バッグ・うちわ（`play/held.ts`、`studio/seat`系）、床の接地影（`contact.ts`）、エアコンとビーズクッションの作り直し。
  - 詳細ページも一角で開く：制作は本人のモニター、ノートは開いた手帳、趣味はその道具（`RoomScene.astro`、`room-corner.ts` の `scenes`）。絵の中の物に触れるとそのまま遊べる。窓の外は `things/window-view.ts`。
- 不具合の修正（未公開）：ブラウザーが「戻る」用に残したページごとに3Dの記憶域（1つ500MB超）を持ち続けていたため、`pagehide` で手放し `pageshow` で戻す。
- 第三者レビューは2回とも完了し、不具合は全て修正済み（1回目9件、2回目14件）。スマホのホームは画面全体用の構図（`turn.ts` の `tall`）を使い、ページ用の `narrow` とは別。3Dが使えない端末では候補の配置をやめて通常の配置と静止画に戻る（`wantsCorners`）。
- 次の一手：所有者が候補を選ぶ。作業用チェックアウト `../ham-san.net-bump` とポート4392のプレビューはそのために残してある。`night-shift` は push 済み、CI成功、本番未公開。
- One place の追加調整：写真ページは開いたアルバムと機材棚を写す。タグは独自の構図。スマホは各ページの主役が入る構図（`turn.ts` の `narrow`）。部屋の文字と同じ見出しは画面上で省き、3Dが使えないとき（`data-room-broken`）は戻す（`PageMasthead.astro`）。昼の窓外は横に広げた街並み（`window-view.ts`）。ダーツ棚は奥から見るとき一式で畳む（`diorama.ts` の `onDartRack`）。
- 2026-12-25 朝の訂正：プレビューの初期表示が公開版（Now）のままで、One place の最初の画面も公開版と同じだった。プレビューは One place で開くようにし（`keptFlow`）、最初の画面を専用に作り直した：部屋全体のアイソメは維持、床沿いに寝かせた立体の「Ham」（`letter-spots.ts` の `heroHome`、押すと鍵盤のように沈む）、地面と実際の影（`things/ground.ts`）、紹介文は左上。
- One place のスクロール：`room-path.ts` がスクロール位置を速度制限つきで追いかけ、速く送っても角を飛ばさず順に見せる（点の選択と End/Home は直行）。カメラは引き（`hero*`）から寄り（`close*`）へ。趣味は寄り4か所で芸をする：お手玉と縄跳び（`things/floor-tricks.ts`、黄色いぬいぐるみが跳ぶ）、カード返しとキューブ、ペンとヨーヨー、けん玉とバリソンコーム（`comb.ts`、実寸は市販品の開22cm・閉13cm、色は仮で所有者の写真待ち）。参戦は照明が落ち年が進む。写真はアルバム、制作はモニターが替わる。各ページ名は吊らずに床・窓台・壁に立つ青い側面の立体（`letter-spots.ts`）。最後の画面は部屋全体をヘッダーとフッターの間に収める（`aboveFooter`）。録画は `tools/room-harness/browser/run.sh film <URL> <出力先> <秒>`。
- 2026-12-25 午後（所有者の指示：部屋に活気を、色はタンジェリンとスカイブルーを多めに）：原因はスクロールが止まると描画も止まる作りだったこと。今は常に動く。所有者の好みは「トイ・ストーリーの活気、ただし最初の版より一段静か」：見せ場は同時に二つまで（`things/party.ts` の `together` と `program`）。「Ham」の文字を渡る3体、ビーズクッションで跳ねる1体、鍵盤を弾く猫が間を置いて重なり、最初の画面では縄跳びも動く。跳び方は `things/hops.ts`、復帰は `things/crew.ts`。ほかは軽く弾み、見る人を向く。趣味の道具は寄った場所の物だけが時間で繰り返す（`things/acts.ts`）。窓は雲の流れる空（`things/window-sky.ts`）、カーテンは弱い風。動きを止める設定では全て静止。操作が25秒ないとき、またはスマホでスクロールしていないときは毎秒30コマに落とす。
- 色：`--atelier-bg` #ffa047、`--atelier-signal` #63c6ff（文字は必ずインク色）、細線は `--atelier-signal-deep`。リンクと現在地はスカイブルーの蛍光ペン風、フッターは全面スカイブルー。OG画像とアイコンも同じ色で作り直し済み（`scripts/brand`）。
- 選ばれた後に必要：候補の仕組みを本実装へ整理、3Dを読まない端末用の静止画の撮り直し、`docs/design/pages/*` の更新、第三者レビュー、公開。
## 公開済み 2026-12-25 03:29（`main` 08114e6）
- 版を全て更新：Node 26、Bun 1.5、Astro 7.5、React 19.3（CMSは18）、Strapi 5.68、three.js 0.186（0.187以降は反射光の形式が変わり重くなるため据え置き）、TypeScript 6（7は未対応の道具待ち）。Svelte・Nx・Lerna・Jestは撤去し、最終形は `svelte-final` に保存。
- 公開の仕組みは `docs/architecture.md` の Deploy。CMSは公開前にDBを保存し、版が変わるときは写しで試す。戻す場合は d8e265b。
- 同時に公開：しま服の犬の震え修正、触れた物へ直接寄るカメラ、写真を `/hobbies/photography` へ、Escで退室。
- 05:05頃から障害、05:26〜05:38は停止。原因：毎回ページを描き直す処理がサーバーの処理能力（1基を約20サービスで共有、2GB）を超え、待ち行列が約520件に達し、nginxの接続上限768も枯渇（CMSとレジストリも500）。`restart-site.yml` で再起動し、05:42に 3214759 を公開：完成ページを圧縮して記憶（`page-memory.ts`）、失敗ページは残さない、canonical・og:image が `localhost` だった古い不具合の修正。公開後は72件すべて応答、通常0.18秒。
- 未公開の追加（`night-shift`）：応答の種類の集計ログ、失敗した数字の再取得を5分休む、絞り込みURLを robots.txt で除外。
- 所有者の判断が必要：サーバーの増強、または Cloudflare でHTMLをキャッシュする規則。
- 残り：ListenBrainz の利用者名（本番はサーバーの環境変数）、実機のスマホでの確認。
## 確定した方針
- 不合格：3Dの上に浮かぶ文字枠、フェードや切替、色の帯、拡大した物、部屋の切り分け、階移動、飛び回る素材、裏返る地面、写真で埋めた壁、降ってくるチケット、3Dの前に出す静止画、スクロールを遅らせるスクリプト、強すぎる橙と青。
- 部屋は常に主役。内容は部屋の実物に載せる。柔らかいオレンジが主色、柔らかい青は押せる物。軽さと速さを最優先（初回3MB未満、34ms超のコマなし）。
- 注意：このMacはメモリが少ない。ビルド・型検査・テストは `~/.awesome-agent/meta/heavy` で1つずつ、3Dのブラウザーは同時に1つ、Dockerのイメージ作成はGitHubで行う。
## 現行の方針 2026-12-22（以下の旧記録より優先）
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
