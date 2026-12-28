# ham-san.net design system

This is the reference for how every page on ham-san.net looks and behaves. Each page has its own document in [`pages/`](pages/).

The owner replaced the dark Atelier look on 2026-12-24 (ADR 0008). The Atelier comps in `stitch_exports/4878703984446574546/` remain useful for what each page contains, not for its colours or type. The custom properties keep the `--atelier-*` prefix.

## Principles

1. **One place.** Every page shares one flat tangerine field, a little deeper at night (Tokyo time). A fully saturated orange was tried and was too strong. The room stands on it, and the same running room moves from page to page.
2. **The front page is loud, the other pages are calm.** The home page is the room and the things in it. Every other page is a plain page on the same field: a large title, the room at header size, then content.
3. **Nothing floats over the 3D picture.** Words in the room are printed on its objects.
4. **Tangerine is the main colour, sky blue is the second.** Tangerine is the field. Sky blue (`--atelier-signal`) is the footer and the letters of the name, and marks what can be pressed and what is current: main buttons, selected filters, the current page and stop, hovered links, link markers, chart bars, the signs in the room and the corners of the mark. Sky blue is a fill with ink on it (`--atelier-on-signal`), never text on tangerine. Pink, mint, lilac and yellow belong to tickets and book covers only.
5. **Paper for things you read or fill in.** Search fields, the latest note and other raised surfaces are cream.
6. **Link to the source.** Photos are shown straight from X and every one links to its original post. Nothing is re-hosted.

## Brand

| Asset | Source | Output |
| --- | --- | --- |
| Mark (header, drawer, room) | `apps/astro/src/components/brand/BrandMark.tsx` | inline SVG + "Ham" wordmark |
| Favicon | `apps/astro/scripts/brand/favicon.svg` (16-unit grid) | `public/favicon.svg`, `public/favicon-64.png` via `icon.html` |
| Touch icon | `apps/astro/scripts/brand/touch.html` | `public/apple-touch-icon.png` (180×180) |
| Social image | `apps/astro/scripts/brand/og.html` | `public/og-default.png` (1200×630) |
| Master mark | `apps/astro/scripts/brand/mark.svg` (32-unit grid) | reference |

**The mark** is a block H held between two framing corners, top-left and bottom-right. It reads as a viewfinder or crop marks, tying Ham's photography to the builder side. Geometry on a 32-unit grid:

- Corners: `M2 2h9v2H4v7H2z` and `M28 21h2v9h-9v-2h7z`, filled `--atelier-signal`.
- H: `M9 8h4v6h6V8h4v16h-4v-6h-6v6H9z`, filled `currentColor` (normally `--atelier-fg`).
- The favicon is redrawn on a 16-unit grid (not scaled) inside a tangerine `#ffa047` tile with 3-unit radius, so every edge lands on a pixel at 16 px.

**The wordmark** is "Ham" in `--font-display`, weight 800, 23 px in the header, letter-spacing −0.05em, like the large "Ham" on the home page. It is never uppercased or set in mono. Below 640 px only the mark is shown; the link keeps `aria-label="Ham"`.

**Regenerating PNGs:** open each HTML source in a browser at the exact output size (64×64, 180×180, 1200×630) and screenshot the viewport. Do not scale the 32-grid mark down to make a favicon.

## Colour

All colours come from the `--atelier-*` custom properties in `apps/astro/src/index.css`. The Panda tokens in `src/theme/tokens/atelier.ts` point at those properties, so there is one definition. The one exception are the drawn toys and branches of the skill trees, defined in `src/skills/toys/colours.css` ([skill trees](pages/skills.md)). Raw hex values in components are defects; `@pandacss/no-hardcoded-color` warns on them. `BaseLayout` sets `data-light` on `<html>` from the time in Tokyo, and `scripts/interface.ts` keeps it current.

| Token | Day | Night | Role |
| --- | --- | --- | --- |
| `--atelier-bg` | `#ffa047` | `#f5943c` | the field every page stands on |
| `--atelier-surface-low` | `#ffb76e` | `#f5a660` | tinted panels |
| `--atelier-surface` / `-high` / `-highest` | `#fff6e9` / `#ffe9cf` / `#ffd3a3` | `#ffeedb` / `#ffdfbd` / `#ffcb96` | paper: fields, raised cards, hover fills |
| `--atelier-fg` | `#17130a` | `#17130a` | text |
| `--atelier-fg-muted`, `--atelier-outline` | `#4f2f16` | `#43260f` | secondary text |
| `--atelier-line` | brown at 28% | brown at 34% | borders and rules |
| `--atelier-accent` | `#17130a` | `#17130a` | focus outline, the largest bar in a chart |
| `--atelier-on-accent` | `#fff6e9` | `#fff6e9` | text on the accent |
| `--atelier-signal` | `#63c6ff` | `#54b4ee` | sky blue, the second colour, see principle 4 |
| `--atelier-on-signal` | `#17130a` | `#17130a` | text on sky blue, always ink |
| `--atelier-signal-deep` | `#0a5590` | `#084a80` | thin lines and icons that sky blue is too light for |
| `--atelier-danger` | `#8a1c14` | `#74130d` | errors |

Links and the current page carry a sky-blue marker stroke behind the lower half of the words (`--mark-tall`, `--mark-drop`). The footer is a full sky-blue band. Sky blue and tangerine are equally light, so sky blue never carries meaning alone: buttons and chips add an ink border.

`BaseLayout`'s theme colour comes from `fieldColour` in `src/utils/corners.ts`, which has to match the two field values. Controls inside the entered room, and the not-found page, sit on a dark scene (`.scene`), where the signal colour is orange.

Pictures are shown at true colour everywhere. `--atelier-image-dimmed` is the room behind an open panel.

## Typography

| Face | Token | Use |
| --- | --- | --- |
| Manrope | `--font-body`, `--font-display` | everything, headings at `--weight-display` |
| JetBrains Mono | `--font-code` | code and small data labels |

`--weight-display` is 800, and 700 for Japanese and Thai, the heaviest weight their fonts are served in. Japanese and Thai fall back to installed system faces (`Hiragino`, `Yu`, `Noto` stacks) and are never letter-spaced or uppercased. The `html:lang(ja|th)` rules in `index.css` enforce this.

Text drawn on objects in the room uses `things/paper.ts`: Manrope with installed Japanese and Thai faces, so no web font is downloaded for it.

Weights must be ones the font request actually serves; `apps/astro/tests/atelier-fonts.test.ts` checks this.

## Layout

- **Bar** (`Navigation.astro`) keeps the brand and search in reach. Show the three languages from 640 px. Show all page links from 1080 px when the bar has at least 61 rem of usable width. The shortcut hint needs 65 rem. The current page is underlined.
- **Home bar** puts Projects and About me first and keeps both visible when the other links move into Menu. Stack the two links if enlarged text needs more space. Keep the bar transparent over the first and last view and solid between them. The menu, search, footer and inner pages keep their usual link order.
- **Menu** (`SiteMenu.astro`) gives the same links and languages full screen whenever the page links do not fit in the bar. Close stays within reach as the links scroll. Give the room its own space beside the links or above the languages on narrow screens. On portrait tablets use smaller link type to leave more of the room in view.
- **Header** (`PageMasthead.astro`): title, one line of explanation and "See it in the room" on the left, the room on the right. On phones the room comes first.
- **Footer** (`Footer.astro`): copyright and links, aligned to the content column.
- **Embedded pages** (`?roomEmbed=1`) use a plain heading and omit the room. The room’s dialog hides the bar and footer. Opening the same URL directly keeps the links and shows Menu when they do not fit.
- **Inside the room** the scene fills the screen with its own overlay header, over the page it was entered from. `/room` is not a page: links to it enter the running room in place, and the address itself redirects to the home page and goes in.

## Moving between pages

The room is one element that survives the change (`mount-room.ts`, `room-tour.ts`). The text of the old page slides away upwards, the page is swapped while the room holds still, then the room flies and the new page rises into place (`styles/dialogs.css`). There is no fade.

## Components

| Component | File | Contract |
| --- | --- | --- |
| `PageMasthead` | `components/common/PageMasthead.astro` | `corner` (which way the room faces), `heading` (h1), optional `lede`. |
| `RoomModel` | `components/common/RoomModel.astro` | The room's place in a header, with a still until the live room is ready. |
| `SectionHeading` | `components/common/SectionHeading.astro` | h2 in the display face followed by a hairline rule. The only section-title form on the site. |
| `BrandMark` | `components/brand/BrandMark.tsx` | Mark plus wordmark. Must stay crisp at 32 px (`shapeRendering="crispEdges"`). |
| Buttons | `.action`, `.action.action-quiet` (`styles/controls.css`), `.front-enter` | The main one is sky blue with ink words and an ink border, the quiet one an ink outline. |
| Chips | `.chip` (`styles/controls.css`) | 1 px `--atelier-line` border; the selected one is sky blue with an ink border. |
| Project | projects page | Screenshot when the project has one; otherwise a grid-line plate with the project monogram. |
| Gallery tile | `pages/[locale]/hobbies/photography/index.astro` | Justified collage tile at the photo's real aspect ratio, linking to the X post, with an expand button that opens the viewer. |

## Imagery and third-party content

- **Gallery photos:** 投稿メタデータは Strapi、画像本体は `pbs.twimg.com` から取得する。各写真は元の X 投稿へリンクし、`referrerpolicy="no-referrer"` と `draggable="false"` を設定する。画像の読み込みに失敗した写真は非表示にする。Git のカタログは使用しない。
- **The home page** shows recent photo posts in an album in the room, and the newest photo of four people in the plain page. All link to X.
- **CMS images** (projects, hobbies) come from the Strapi/Outline APIs. A missing image renders the grid-line monogram plate.
- **Gallery refresh:** `cd apps/astro && bun run fetch:kameko` は CMS の確定済みウォーターマークから取得し、全投稿の読み戻し照合後に更新を確定する。実行環境に CMS と取得元の認証情報を設定する。有料の取得処理は所有者の明示承認時のみ実行する。

## Motion

- Motion answers an action: scrolling turns the room, a link moves it, hover scales photo tiles (1.025).
- Nothing on the plain pages animates in on scroll.
- `prefers-reduced-motion` disables tile and caption transitions.

## Accessibility

- Every interactive element has a visible `2px` focus outline in `--atelier-accent`.
- Brand links carry `aria-label="Ham"`. Language links carry `lang` and `hreflang`, and the current one carries `aria-current`.
- Gallery tiles: the link is labelled "Open on X: {names · event · date}", and the expand button "View photo: …".
- The viewer is a native `<dialog>`: Escape closes it, ←/→ navigate, swipe on touch, and the close and previous/next buttons are labelled.
- Touch targets are at least 44 px in the shell.

## Copy rules

- Name things by what the visitor gets ("Open on X", "All photos", "Send message").
- Do not invent claims. Status lines such as availability or "current focus" appear only if Ham states them.
- Empty states say what is missing and what to do. Do not apologise, and do not use "parked" or "coming soon" filler.
- EN, JA and TH are all maintained in `libs/i18n/{en,ja,th}`. `apps/astro/tests/atelier-fonts.test.ts` (i18n reachability) fails on keys that nothing renders.

## Verification

| Check | Command |
| --- | --- |
| Contract tests | `bun test --max-concurrency=2 apps/astro/tests` (from repo root) |
| Type check + build | `cd apps/astro && bun run build` |
| Lint | `cd apps/astro && npx eslint <files>` |
| Visual | run `bun run dev -- --host 127.0.0.1 --port 4321`, then screenshot every route in [`pages/`](pages/) at 1440×900 and 390×844 |

Page documents: [home](pages/home.md) · [about](pages/about.md) · [contact](pages/contact.md) · [events](pages/events.md) · [hobbies](pages/hobbies.md) · [hobby detail](pages/hobby-detail.md) · [namecard](pages/namecard.md) · [notes](pages/notes.md) · [note detail](pages/note-detail.md) · [photography](pages/photos.md) · [projects](pages/projects.md) · [project detail](pages/project-detail.md) · [room](pages/room.md) · [skill trees](pages/skills.md) · [tags](pages/tags.md) · [tag detail](pages/tag-detail.md) · [not found](pages/not-found.md) · [feeds and endpoints](pages/feeds-and-endpoints.md)
