# Print look: what changes, page by page

State on 29 December 2026: ground work and all pages of steps 2 and 3 are built on the branch. Open: step 1, the checks under Open, and the accessibility review before the release.

Rules: [README](README.md), [interface](interface.md). Picture: [printed-matter.webp](printed-matter.webp). Branch `print-look`, from `origin/main`.

Size: **S** up to about 100 changed lines, **M** up to about 400, **L** more. Estimates from the size of the files, not measured.

Every step keeps all filters, links, states and texts that exist today, works without JavaScript where it does now, and is checked in EN, JA and TH at 390 and 1440 px, day and night, with motion off.

## 0. Ground work, before any page

| What | Where | Size |
| --- | --- | --- |
| New values: paper as ground, tangerine and sky as fields, blue as second ink | `index.css`, `theme/tokens/atelier.ts` | M |
| Check the 49 places that use `--atelier-bg` as "the orange field". Each becomes paper or `--atelier-tangerine` | `styles/*.css`, components | M |
| Tickets, row of dots, grain, overprinted title | new `styles/print.css` | S |
| Buttons and chips without frames, focus drawn outside the notch | `styles/controls.css` | S |
| Page head: field or paper, title, room | `PageMasthead.astro`, `RoomModel.astro`, `styles/shell.css`, `phone.css` | M |
| Header, menu, footer | `Navigation.astro`, `SiteMenu.astro`, `Footer.astro` | M |
| Colour of the browser bar follows the head of the page | `utils/corners.ts`, `BaseLayout.astro`, `scripts/interface.ts` | S |

**The site goes online in the new look in one go:** ground work, skill trees and all pages of steps 2 and 3 together. The branch changes the shared values directly, so there is no switch to remove afterwards.

Not in this round: the sign-in page. Required before the release: the pictures of all hobbies made from data (cube, shogi, typing, darts, piano, most of juggling) and of at least the first two levels of the others.

## 1. Skill trees with the tracker (first)

| What | Where | Size |
| --- | --- | --- |
| Card as first view: one block for each level, stamps in the order of the branches | new `app/CardPage.tsx`, route in `app/route.ts` | L |
| Touch a stamp: lines to what it needs (solid) and opens (dotted), slip with both in words, second touch opens the skill | `CardPage.tsx`, data from `needs` | M |
| Map as second view in the same print | `app/TreePage.tsx`, `tree/TreeNode.tsx`, `tree/palette.ts` | M |
| Head with level ring, percent and exams, switch Card, Map, List | `app/parts.tsx`, `HobbyPage.tsx` | S |
| List, sheet, log, exams, mock exam, progress, level up, share picture | the other files in `app/` | M |
| Pictures: one for each skill, one sprite for each hobby | replaces `toys/*.tsx` and `toys/colours.css` | L, see below |

**Pictures, done of total:** kendama 63 of 63. Open: cube 63, yo-yo 59, photography 59, jump rope 58, pen spinning 55, shogi 53, juggling 50, cardistry 50, darts 49, typing 48, balisong 34, piano not counted. Cube, shogi, darts, typing and piano are placed by script on one scene. The others are posed by hand, one by one, from the checked video moment. Until a picture exists, the stamp shows its ring and its name.

The tree files are changed by the session that owns the tracker, on its own branch. This branch provides the ground work and the pictures.

## 2. Home, projects, events, photography

| Page | What | Where | Size |
| --- | --- | --- | --- |
| Home | sky above, tangerine ground, plain CSS behind the transparent canvas. Button as ticket. The shadow of the room falls on both fields, so its colour has to be checked. Signs and tickets in the room keep their colours | `home-front.css`, `home-tour.css`, `HomeFront.astro`, `things/ground.ts` | M |
| Home without 3D | sections on paper | `home-chapters.css`, `HomeBody.astro` | M |
| Projects | rows of tickets with days of work on the stub and the real picture on the right. Search, both filter rows and the four groups stay | `projects/index.astro`, `projects.css`, `ProjectTile` | M |
| Project page | tangerine head, paper, picture large | `project-detail.css` | S |
| Events | sky with the total, tangerine with the next tickets, the visible title Events, the rest on paper and pale sky. Year filter, all bars, the artist lines, the calendar, rankings and tables stay | `events-report.css`, `events-charts.css`, `events-rankings.css` | L |
| Photography | contact sheet with number and date. Rows keep each photo's shape. Search, the People, Events and Tags filters, name and event on the first photo of a post, links and viewer stay | `photos.css`, `photography/index.astro` | M |

## 3. The calm pages

| Page | What | Size |
| --- | --- | --- |
| Hobbies | paper, things in two inks instead of close-ups of the room | M |
| Hobby page, modules | tangerine head, paper. Darts, piano and cube keep their colours | M |
| Notes, note | sky head for the list, tangerine for a note, plain paper, dots instead of rules | S |
| About | tangerine head, plain paper, jobs divided by dots | S |
| Contact | sky head, letter on paper, tickets as links | S |
| Tags, tag | sky head, paper, bands in pale sky | S |
| Not found | the dark room stays, buttons as tickets | S |

## Not changed

The 3D room, its light and materials, the games, the namecard designs and their print, all texts and data.

## Open

- Night values are chosen by calculation, not looked at.
- Overprinted titles, grain and the page change on a real phone.
- `docs/design/pages/*.md` still describe the old look in 8 files. Each is updated together with its page.
