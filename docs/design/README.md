# ham-san.net design system

This is the reference for how every page on ham-san.net looks and behaves. Each page has its own document in [`pages/`](pages/). The order of the change is in [`print-look-plan.md`](print-look-plan.md).

The look is called **Printed matter** (ADR 0009, chosen by the owner on 2026-12-29). [The sheet](printed-matter.webp) shows inks, type, tickets, stamps, the learning path and the do's and don'ts in one picture. It holds no photos, no event numbers and no video stills; the pages themselves show those. Where this text and the sheet differ, the sheet shows the intent and this text gives the exact value. It replaces the single tangerine field of 2026-12-24.

The owner replaced the dark Atelier look on 2026-12-24 (ADR 0008). The Atelier comps in `stitch_exports/4878703984446574546/` remain useful for what each page contains, not for its colours or type. The custom properties keep the `--atelier-*` prefix.

## Principles

1. **Two inks on paper.** Tangerine and blue on cream paper. No page stands on one flat colour from top to bottom.
2. **Things you take home from a show.** A project is a ticket, a learned skill is a stamp, photos are a contact sheet. Use a form only where its meaning fits.
3. **The front page is loud, the other pages are calm.** On the home page a sky field meets a tangerine ground and the room stands on both. Other pages print in the head and then turn to paper. The more there is to read, the calmer the paper.
4. **Nothing floats over the 3D picture.** Words in the room are printed on its objects.
5. **True colour where colour is the message:** cube states, dart targets, photos, project pictures and video. Everything else is in two inks, also cube and dartboard when they only stand for the hobby.
6. **Only real numbers.** Film numbers, dates, counts and stamps come from the data. No invented serial numbers or decoration that looks like data.
7. **Link to the source.** Photos are shown straight from X and every one links to its original post. Nothing is re-hosted.

What holds the pages together: the two inks, the paper, one typeface, the row of dots, the notch, and the room in the head. The skill trees leave the room out, because the card needs the screen and nothing heavy loads there.

**Different on purpose:** the 3D room itself, whose materials and light do not change, and the namecards, which keep their own design (ADR 0005). The bar above a namecard follows this look.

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

All colours come from the `--atelier-*` custom properties in `apps/astro/src/index.css`. The Panda tokens in `src/theme/tokens/atelier.ts` point at those properties, so there is one definition. Raw hex values in components are defects; `@pandacss/no-hardcoded-color` warns on them. `BaseLayout` sets `data-light` on `<html>` from the time in Tokyo, and `scripts/interface.ts` keeps it current.

| Name | Day | Night | Token | Use |
| --- | --- | --- | --- | --- |
| Paper | `#fff6e9` | `#ffeedb` | `--atelier-bg` | the ground of every page |
| Warm paper | `#fbe6cb` | `#f8ddbb` | `--atelier-surface-low` | the ground under paper tickets |
| Pale sky | `#dff2ff` | `#cfe6f7` | `--atelier-surface-sky` | every second band or row |
| Tangerine | `#ffa047` | `#f5943c` | `--atelier-tangerine` | large fields, one ticket in three |
| Sky | `#63c6ff` | `#54b4ee` | `--atelier-signal` | large fields, one ticket in three, second button on paper |
| Blue | `#1f4fb4` | `#1a4399` | `--atelier-blue` | the second ink: pictures, stamps, lines, link underline, hover of a button |
| Text | `#17130a` | `#17130a` | `--atelier-fg` | words on every field, main button |
| Muted text | `#4f2f16` | `#43260f` | `--atelier-fg-muted` | secondary text on paper |
| Error | `#8a1c14` | `#74130d` | `--atelier-danger` | errors |

- **Overprint.** Blue multiplied over tangerine gives `#1f3232`. It appears in page titles and in the shadows of printed pictures, never as a flat fill.
- **Contrast of text:** 17.3 on paper, 15.2 on warm paper, 9.8 on sky, 9.2 on tangerine. Blue reads as text on paper (6.9), pale sky (6.4) and warm paper (6.1), not on sky (3.9) or tangerine (3.7).
- **Sky and tangerine** are equally light (1.07). They may meet edge to edge as fields. Neither is ever text on the other, and no meaning rests on the difference alone.
- **Grain.** One 192 px tile over the flat fields (`src/assets/print/grain.png`). It ships as dark specks with transparency, so that no blend mode is needed. Never over photos, project pictures, video or the room.
- Night values lower the paper and both inks a little. They are not measured on a screen at night yet.

Pictures are shown at true colour everywhere. `--atelier-image-dimmed` is the room behind an open panel. `BaseLayout`'s theme colour comes from `fieldColour` in `src/utils/corners.ts` and has to match the top edge of the page, see the table of heads in [interface.md](interface.md).

## Typography

| Face | Token | Use |
| --- | --- | --- |
| Manrope | `--font-body`, `--font-display` | everything, headings at `--weight-display` |
| JetBrains Mono | `--font-code` | code and chord sheets |

No condensed face. `--weight-display` is 800, and 700 for Japanese and Thai, the heaviest weight their fonts are served in. Japanese and Thai are never letter-spaced or uppercased; the `html:lang(ja|th)` rules in `index.css` enforce this.

- **Page title:** `clamp(2.75rem, 10vw, 9.5rem)`, letter-spacing -0.06em, line height 0.86 (Japanese and Thai 1.25, no letter-spacing).
- **Overprinted title:** only the page title, only on paper or warm paper, only from 32 px. Measured in the finished picture at 109 px and at 33 px in English, Japanese and Thai: 11 to 1 where both inks lie, which is about four fifths of each letter; the rest is the coloured edge. Tangerine lies below, blue is multiplied over it and shifted right by 0.032em and down by 0.026em. For Japanese and Thai the shift is 0.02em and 0.016em, because their strokes are finer. The second layer is a pseudo-element with an empty alternative (`content: attr(data-text) / ""`), so that screen readers read the title once. Browsers without that syntax show the plain dark title. On sky, tangerine and in forced colours the title is one dark colour.
- **Section heading:** 30 to 46 px, 800, one dark colour.
- **Text:** 17 to 22 px. Nothing a visitor has to read is smaller than 15 px, except the names under stamps and over the branches of the map (13 px), which also stand in the list at 18 px.

Text drawn on objects in the room uses `things/paper.ts`: Manrope with installed Japanese and Thai faces, so no web font is downloaded for it.

Weights must be ones the font request actually serves; `apps/astro/tests/atelier-fonts.test.ts` checks this.

## Layout

- **Spacing** uses 8, 16, 24, 40, 56 and 80 px. The page gutter is 56 px on desktop and 16 px on phones.
- **Bar** (`Navigation.astro`) keeps the brand and search in reach. Show the three languages from 640 px. Show all page links from 1080 px when the bar has at least 61 rem of usable width. The shortcut hint needs 65 rem. The current page is a dark label with paper words.
- **Home bar** puts Projects and About me first and keeps both visible when the other links move into Menu. Stack the two links if enlarged text needs more space. Keep the bar transparent over the first and last view and solid between them. The menu, search, footer and inner pages keep their usual link order.
- **Menu** (`SiteMenu.astro`) gives the same links and languages full screen whenever the page links do not fit in the bar. Close stays within reach as the links scroll. Give the room its own space beside the links or above the languages on narrow screens. On portrait tablets use smaller link type to leave more of the room in view.
- **Header** (`PageMasthead.astro`): title, one line of explanation and "See it in the room" on the left, the room on the right. On phones the title stands left and the room right.
- **Footer** (`Footer.astro`): copyright and links, aligned to the content column.
- **Embedded pages** (`?roomEmbed=1`) use a plain heading and omit the room. The room’s dialog hides the bar and footer. Opening the same URL directly keeps the links and shows Menu when they do not fit.
- **Inside the room** the scene fills the screen with its own overlay header, over the page it was entered from. `/room` is not a page: links to it enter the running room in place, and the address itself redirects to the home page and goes in.

## Moving between pages

The room is one element that survives the change (`mount-room.ts`, `room-tour.ts`), so there are never two rooms on the screen. One order, always:

1. The click starts the progress line. The current page stays readable.
2. When the next page is ready it is put in place below the edge of the screen while nothing moves.
3. The old sheet is pulled up and out, and the new one follows directly behind it, so there is no empty page in between. The room stays above both and then flies into the new head. A page without the room (skill trees, a long note) sends it up and out.

There is no fade. Watched and timed on 29 December 2026 between Events, About and Projects: about 0.35 s out and 0.5 s in, no slow frame while the sheets move. The first plan, to lay the new sheet over the old one, would need both pages in the document at once, and scripts would find the old content first.

## Components

| Component | File | Contract |
| --- | --- | --- |
| `PageMasthead` | `components/common/PageMasthead.astro` | `corner` (which way the room faces), `heading` (h1), optional `lede`. |
| `RoomModel` | `components/common/RoomModel.astro` | The room's place in a header, with a still until the live room is ready. |
| `SectionHeading` | `components/common/SectionHeading.astro` | h2 in the display face followed by a row of dots. The only section-title form on the site. |
| `BrandMark` | `components/brand/BrandMark.tsx` | Mark plus wordmark. Must stay crisp at 32 px (`shapeRendering="crispEdges"`). |
| Buttons | `.action`, `.action.action-quiet` (`styles/controls.css`), `.front-enter` | A small ticket: 7 px notch left and right, square corners, no frame, no shadow. The main one is dark with paper words. The quiet one is paper, and sky where it stands on paper. Hover turns the main one blue, pressing moves it 2 px down. |
| Chips | `.chip` (`styles/controls.css`) | Plain bold words with a small count. The selected one is dark with paper words. No frames. |
| Ticket | `.ticket` (new, `styles/print.css`) | 11 px notches, one vertical row of 4 px dots where it tears. The stub carries one number. Paper, sky and tangerine take turns. |
| Row of dots | `.perforation` (new, `styles/print.css`) | 4 px round dots, the only divider. It replaces hairlines. |
| Stamp | `skills/` | Locked: pale. Open: dashed ring. Learning: half a blue ring. Learned: double blue ring and a tick. State lives in the ring and the tick, and in the accessible name. In lists only Learning is also written as a visible word. The picture inside is never repainted. When a stamp is touched, all rings keep their state, the other pictures step back, the touched one gets a thick dark ring. Lines run behind the words: solid to what it needs, dotted to what it opens. A slip names all of them. |
| Level | `skills/` | A ring with one part for each level, blue when reached. |
| Project | projects page | Screenshot when the project has one; otherwise a grid-line plate with the project monogram. |
| Gallery tile | `pages/[locale]/hobbies/photography/index.astro` | Justified collage tile at the photo's real aspect ratio, linking to the X post, with an expand button that opens the viewer. |

## Imagery and third-party content

- **Gallery photos:** 投稿メタデータは Strapi、画像本体は `pbs.twimg.com` から取得する。各写真は元の X 投稿へリンクし、`referrerpolicy="no-referrer"` と `draggable="false"` を設定する。画像の読み込みに失敗した写真は非表示にする。Git のカタログは使用しない。
- **The home page** shows recent photo posts in an album in the room, and the newest photo of four people in the plain page. All link to X.
- **CMS images** (projects, hobbies) come from the Strapi/Outline APIs. A missing image renders the grid-line monogram plate.
- **Gallery refresh:** `cd apps/astro && bun run fetch:kameko` は CMS の確定済みウォーターマークから取得し、全投稿の読み戻し照合後に更新を確定する。実行環境に CMS と取得元の認証情報を設定する。有料の取得処理は所有者の明示承認時のみ実行する。
- **Things** (hobbies, skills) are pictures of the real object in two inks with a thin paper edge, made from the room's 3D models or from pictures of the real thing. No objects drawn by hand in SVG code. One light from the upper left. They have to read at 40 px on paper, sky and tangerine.
- **The hand** in the skill pictures comes from the generic-hand model of `@webxr-input-profiles/assets` (MIT, copyright 2019 Amazon). The site ships finished pictures only, not the model. The clefs in the picture of the grand staff come from Noto Music (Open Font License), the font is not shipped.
- **Every skill has a picture of its own.** An arrow shows the movement where two skills end the same way. A skill whose picture is not made yet shows its number on the card in the ring, in the ink of the ring, and its name. The hobby's object is used only where a correct picture is not possible, never as a filler for a whole card. The balisong is always a comb.
- **The contact sheet:** photos keep their shape. The number under a photo is its place in its post (1, 2, 3, 4), so it stays the same when posts are added or removed. The first photo of a post also carries the name, the date and the event, as today.
- **Charts.** Bars are stacked printed lines with the number on the bar. Line charts use dark and blue in different dashes, with number and name at the end of each line. The calendar shows a small dot for a day without events and ink dots of three sizes for 1, 2, and 3 or more. No separate legend where the name can stand on the mark. Values stay readable by keyboard and screen reader as today.

## Motion

- **From page to page** the old sheet is pulled up and the next one follows it from below, about 0.85 s together, no fade. The one room stays above and flies to its place in the new head.
- **A button** moves 2 px down when pressed and does not scale.
- **A stamp** lands in 0.15 s from 1.15 to 1.0 of its size, with no bounce.
- Hover on a photo scales it by 1.025. Scrolling turns the room. Nothing on the plain pages animates in on scroll.
- `prefers-reduced-motion`: the next page and the stamp are simply there.

## Accessibility

- Every interactive element has a visible 3 px dark focus outline, 4 px outside the element. A mask cuts the outline too, so a ticket drops its notches while it has the keyboard focus. On dark grounds (film, not found, inside the room) the outline is paper.
- The state of a stamp is part of its accessible name. The lines on a card are also written out as Needs and Opens.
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
