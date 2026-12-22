# Home

- **URL:** `/{locale}`. The root `/` redirects here using the preferred locale, falling back to `en`.
- **Source:** `apps/astro/src/pages/[locale]/index.astro`, chapters in `src/components/home/HomeBody.astro`, tour controls in `mount-room.ts`, scene in `room-runtime.ts` and `studio/`, styles in `src/styles/home.css` and `home-tour.css`
- **Layout:** `MainLayout`

## Purpose

The home page is a scroll tour of Ham's room (ADR 0008). It opens on one lit H key, pulls back to the desk and walks around the room. Each chapter shows one part of Ham's life with real content beside the matching object.

## Chapters

| # | Chapter | What the camera shows |
| --- | --- | --- |
| 1 | Introduction | the H key, close up, with drifting dust |
| 2 | Work | the desk |
| 3 | Projects | the monitor |
| 4 | Hobbies | the dartboard and plush rack |
| 5 | Notes | the open notebook on the low table |
| 6 | Events | penlights and towels; the room lights dim |
| 7 | Photos | the camera on its shelf |
| 8 | Closing | the whole room, with the button to enter it |

## Camera rules

These rules exist because earlier versions made people dizzy.

- The horizon stays level. No roll, no motion blur, no idle sway.
- The camera goes round the room in one direction. Between two chapters it steps back, turns, then walks in.
- Every chapter has a rest: the camera stands still while its text is read, and moves only in the gap before the next one.
- The camera covers at most about one chapter a second. When it falls more than a chapter behind (a jump, fast scrolling, or a room that was still being built), the picture fades to dark and opens again at the right chapter.
- With motion off, the page shows one still view per chapter.

## Start-up

- The H key needs nothing from the room, so it is drawn as soon as its own script arrives. The rest of the room is a second script (`studio/indoors.ts`), built behind it in short steps that never hold a frame.
- The room is added in two parts, the desk side and the shelf side. If a visitor scrolls faster than it builds, the camera waits at the last finished chapter.
- The soft reflected light is baked for day and night in `public/models/studio/light-*.bin`. After changing large surfaces, windows or lamps, start the dev server and run `apps/astro/scripts/room-light/bake.sh`. Without the files the room still works, but it computes the light on every visit.
- Phones on slow connections, with little memory or with data saving on, get the still pictures and load the room only when asked.

## Data and caching

- Projects, experience and profile come from Strapi, notes from Outline, events from Eventernote, photos from the photo catalog. Every source is answered from memory and refreshed behind the page.
- A chapter without data keeps its place and links to its page. It never shows a placeholder as content.

## Rules

- Photos are never cropped, and link to their post on X.
- Text stays in HTML, readable without the 3D scene.
