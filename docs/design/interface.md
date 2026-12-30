# Interface: a printed head with the room, then paper

This is the contract for every page outside the 3D scene. It replaces the older chrome rules in `README.md` wherever they differ. Projects (`pages/[locale]/projects/index.astro`, `styles/projects.css`) is the model page.

## Idea

The home page is Ham's real room. Every other page keeps that same room in its head, turned to the wall that belongs to the page. The head is printed: a field in tangerine or sky, or an overprinted title on paper. Below it the page is paper. Tickets, stamps and film carry the content where they fit; long text stands on plain paper.

| Page | Head | Below |
| --- | --- | --- |
| Home | sky above, tangerine ground, the room on both | the room |
| Projects | warm paper, overprinted title | tickets in paper, sky and tangerine |
| Events | sky with the total, tangerine with the next tickets | paper and pale sky, printed charts |
| Photography | paper, overprinted title | contact sheet |
| Skill trees | tangerine with level and exams, no room | stamp card on paper and pale sky |
| Hobbies | paper, overprinted title | things in two inks |
| About, a note, a hobby, a project | tangerine | plain paper |
| Notes, contact, tags, not found | sky | plain paper |

## Kept from the brand

Square corners, the H mark, real content only, EN/JA/TH, every filter, search and link that exists today. Colours and type are in `README.md`.

## Dropped

The sidebar, amber label chips above headings, uppercase tracked labels, monospace for small data (keep it for code and chord sheets), boxes inside boxes, stat strips in bordered grids, hard offset shadows, black frames around buttons and chips, hairline rules, one flat orange field for a whole page, condensed type, objects drawn in SVG code, greyed-out images that colour on hover, arrows appended to link text, metadata joined with dots.

## Building blocks (`styles/interface.css`, which imports `shell`, `controls` and `dialogs`)

| Need | Use |
| --- | --- |
| Page opening | `<PageMasthead corner heading lede>` as the first child of `<MainLayout>`; extra controls go in its slot |
| Column | `.page` (max 1360px plus gutters); long text 60–72ch |
| Section heading | `h2.section-title`, optional `<small>` for a count |
| Main and secondary action | `.action`, `.action.action-quiet` |
| Ticket, row of dots, grain | `.ticket`, `.perforation`, `.printed` (`styles/print.css`, new) |
| Overprinted title | `.overprint` with `data-text`, set by `PageMasthead` |
| Filter or toggle | `.chip` with `aria-pressed` or `aria-current`, `[data-facet-count]`; row `.chip-row` scrolls sideways on phones |
| Text input | `.field` wrapping icon and input |
| Inline link | `.text-link` |
| Empty or unavailable | `.notice` with `h2`, `p`, `.notice-actions` |
| The room in a header | `<RoomModel model>`, already part of `PageMasthead`. The whole room, free-standing, never a cut-out |
| Close-up of the room elsewhere | `hobbyStill` and `missingStill` in `utils/stills.ts` (hobbies, not found) |
| Live filtering | `scripts/instant-list.ts`: `[data-instant-list]`, `[data-instant-search]`, `[data-facet][data-value]`, `[data-item][data-words]`, `[data-instant-group]`, `[data-instant-status][data-template]`, `[data-instant-empty]`, `[data-instant-clear]` |
| Motion | `--ease`, `--quick` 150ms, `--steady` 250ms, `--slow` 420ms |

## Reactivity

1. Filtering, sorting, searching and paging happen in place, keep the address shareable, and announce the new count. Without JavaScript the same links still work.
2. Every control answers hover (fine pointers only), keyboard focus and press (2 px down, replaces the global `scale: 0.96`). Images and titles inside a link answer together.
3. Anything that waits shows it on the control itself, in the next picture: internal links get `data-pending` automatically, and `utils/pressed.ts` marks a control before work that keeps the picture still (photos, filters). Menu and search open from a small script in the page head, so both work as soon as they can be seen.
4. A place where swipes belong to the page takes them with `utils/own-swipes.ts`. Without it Chrome on Android swallows every tap for about a second after a quick swipe.
5. Motion explains a change. Typing never animates. No entrance animation on scroll. Name the properties in a transition, never `all`.
6. Reduced motion keeps the change and drops the movement.
7. Space is reserved for images and late data, so nothing jumps.

## Phones (`styles/phone.css`, up to 720px)

1. Content starts on the first screen: the page header is about 250px, with the title on the left and the room on the right.
2. Lists are scanned, not scrolled past: projects are rows under one lead picture, hobbies two columns, photos in low rows that keep each photo's own shape.
3. The top bar slides away while scrolling down and returns on the way up. Anything sticky uses `--bar-top`, not `--bar`.
4. The result count shows only while a filter is active. It is always announced.
5. Clearing a filter never opens the keyboard.

## Loading

- Pages are answered from memory (`withQuickLastGood`) and refreshed behind the visitor. `server.mjs` fills that memory at boot.
- A section that isn't ready says it is loading and retries. It says it failed only after the last retry. An incomplete page is never cacheable.
- The room starts in small steps and shows its still picture until the first finished frame. See `pages/home.md`.
- Latin fonts are served by the site with size-matched fallbacks. Japanese and Thai fonts load without blocking.

## Quality floor

Works from 320px to 1920px in all three languages, touch targets 44px, visible focus, text contrast 4.5:1, long and missing content handled, no horizontal page scroll.
