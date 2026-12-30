# Home

- **URL:** `/{locale}`. The root `/` redirects here using the preferred locale, falling back to `en`.
- **Source:** `apps/astro/src/pages/[locale]/index.astro`, first screen in `src/components/home/HomeFront.astro`, sections in `HomeBody.astro`, the room element in `RoomHome.astro` (rendered by `MainLayout` on every page), page binding in `room-tour.ts` and `room-pages.ts`, motion and connection settings in `room-settings.ts`, scene in `room-runtime.ts` and `studio/`, styles in `src/styles/home-front.css`, `home-tour.css`, `home.css`, `home-compact.css`, `home-navigation.css` and `home-chapters.css`
- **Layout:** `MainLayout`

## Purpose

The home page is Ham's room (ADR 0008). It opens on the whole room seen from outside, like a model on tangerine ground under a sky-blue sky, with "Ham" as big sky-blue letters lying on the ground beside it. Scrolling moves the camera from corner to corner, from a wide view into a close one. The content is on the real things, so nothing floats over the 3D picture.

## What each stop shows

The stops, their length and their camera views are `heroes` in `room-flows.ts`; the views are in `studio/turn.ts`. `room-path.ts` follows the scroll with a speed limit, so a fast flick still passes every corner. The dots, Home and End go straight there.

| Stop | Things | Content |
| --- | --- | --- |
| Start | the whole room, the letters, role, "Enter the room", contact | |
| Hobbies | floor, cards and cube, pen and yo-yo, kendama and comb (`things/acts.ts`) | each toy performs in the corner being looked at, two at a time |
| Notes | a row of the bookshelf (`things/note-shelf.ts`) | every note and job as a book with its title on the spine |
| Events | the penlights and an LED board (`things/show-lights.ts`) | the lights go down and the years pass, one penlight per month |
| Photography | the album on the floor (`things/photo-album.ts`) | recent photo posts, one post per spread. The pages turn while motion is on and no picture is held |
| Projects | the monitor (`things/project-screen.ts`) and the laptop | every project, live numbers and music when available |
| End | the whole room again, fitted between header and footer | "Enter the room", contact |

Projects and About me are the first two links after the brand. Both stay in the header on phones. Leave room for the full height of the header above the introduction and the tour controls.

On phones, Ham introduces himself and the room. The two links under the greeting take the visitor to the monitor and the photo album. Move focus to the matching heading so the next Tab reaches that section. Keep real localized links to Projects and Photography for a new tab, the loading screen, a missing stop, slow connections and devices without 3D. Use `home-invitation.css` for this introduction. The header links still open full pages.

On short phones the room comes first. Place the introduction and both actions below the room in portrait and on the right in landscape. Reserve space for all seven stops and the motion switch. The opening picture and the camera use the same box. Keep the landscape framing for the final stop. With enlarged text, let the introduction scroll when needed and make it reachable by keyboard. When the landscape view is too short for the buttons beside the room, put them below it. Taller phones keep the introduction above the room and desktop keeps it to the left.

## Life in the room

The room keeps moving when nobody scrolls, but never more than two acts at once (`together` in `things/party.ts`): three plushies cross the letters, one bounces on the beanbag, the cat plays the keyboard. The others bob and turn to the visitor. Nothing moves with motion off. Without input for 25 seconds, and on phones that are not being scrolled, it draws 30 frames a second.

## Sky and ground

- The two fields are drawn behind the transparent canvas (`styles/print.css`, `--horizon`). The horizon lies above the shadow of the room, so the shadow falls on the ground only. It moves away with the room at the end of the page.
- The dots at the edge are plain. On portrait screens they appear with the first scroll, and the Projects link leaves the bar while "My projects" stands below the greeting.

## Rules for the things

- No text panels over the 3D picture. Words are printed on objects: signs are sky blue with ink words, tickets and books use the ticket colours, album pages are black card with cream words.
- The room stays whole. Nothing is taken out of it, enlarged or cut up. Walls between the camera and the room fold down.
- Photos are never cropped and never cover the walls. A picked-up photo links to its post on X.
- A photo, book or ticket can be picked up. It flies to the camera and tilts with the pointer. Clicking it again opens its page; clicking elsewhere or Escape puts it back.
- Touching a thing that has its own stop goes straight there: the camera only pulls back when both ends are close-ups that lie far apart (`turn.ts`, `direct`).
- Nothing falls or flies in. Tickets stay in their box and the album stays by the camera.
- Pointing along the ticket box opens it at that place. A click takes out the ticket shown there, and a click on a year card opens Events for that year.
- Blue signs, and the counter on the monitor, open the full page.
- On the first and last view, clicking a thing in the room does what it does inside: the lamp switches the light, the monitor, camera, notes and penlights turn the room to that stop, and the games open with the room entered.

## Camera rules

- The camera travels level from corner to corner in one order and never swings over the room.
- A jump of more than about two stops moves straight to the new view instead of racing past everything between.
- At Photography, frame the cover and the open album clear of the header and tour controls. Keep the link on the door readable on a phone. The keyboard label identifies a focused link and clears the controls. Following a link straight to a chapter leaves the room unobstructed.
- On the portrait homepage the Projects stop looks along the keyboard toward the desk. Keep the monitor and laptop in view and the link below the wall letters clear of the picture frames. The page headers keep their own camera.
- There are no fades and no cuts.
- After the last stop the page scrolls on like any other: the room, the words and the buttons move up together and the footer follows below them. The footer never covers them (`--lifted`).
- With motion off, the page shows one still view per stop and the things are already in place.

## One room across all pages

- `MainLayout` renders `RoomHome` once. When a visitor opens another page in the same language, `mount-room.ts` keeps the running room and moves it into the new page.
- A page header reserves a place for it (`RoomModel.astro`, `data-room-dock`). The room shrinks into that place and turns to the wall that belongs to the page. The album lies open on Photography.
- A page change has a fixed order, because reading and laying out a page blocks the browser for a moment: the progress line starts at the click and the current page stays readable until the next one is ready. Up to 120 ms of the wait counts toward the 380 ms exit. The words leave, the new page is put in place while nothing moves, then the room flies and the new page slides in. `room-tour.ts` holds the room still (`held`) until frames are quick again (`onceCalm`).
- While the live room runs, `mount-room.ts` swaps pages without a browser view transition (`swapPlainly`), which would freeze the picture and draw every layer twice. Hobby tiles and their pages still use one, because the picture grows from the tile into the page.
- Pages without a header (a project, a note, a tag) send the room up and out of view.
- A docked room lies in the page and scrolls with it. It draws only while something moves, and not at all while it is out of view. During a move it is fixed to the screen (`data-room-flying`), so a page left half-way down does not make it jump.
- Devices that never load the live room get a still of the same view from `src/assets/stills/`. Where the live room runs, no still is shown or downloaded (`components/common/Still.astro` keeps it in a `<template>`). After changing the room or `models` in `turn.ts`, start the dev server and run `apps/astro/scripts/room-models/make.sh`, which also renders the first screen's still. `NAMES="front events"` renders only those.

## Start-up

- The first screen opens on a picture of the real empty room (`src/assets/stills/opening-*.webp`), taken with the same camera, so the live room replaces it without a jump. After changing the shell, the light, the letters or the first view, take it again with `tools/room-harness/browser/run.sh opening`. The live room then opens part by part (`studio/fit-out.ts`): floor and walls first, then the desk side, the shelf side, the soft toys, and last the closet, the balcony and the street. Those are only for someone who walks inside: `diorama.ts` keeps that whole part hidden from outside (`userData.unseen`), because its pieces switch themselves on when they are ready. Each part rises from the floor. The room can be turned from the first part on. Someone who scrolls before that sees "Preparing the room…".
- Before the first part shows, the builder works in long slices (`pause` in `studio/parts.ts`). After that it works in long slices only while nothing moves, and takes at most 12 ms of a frame otherwise. Each corner loads the feeds it shows (`/{locale}/room-things/{projects,photos,events,shelf,now}.json`). Entering the room requests any remaining parts. Contact and project details defer soft toys until another view needs them. Only the interactive desktop project browser needs the thumbnail strip. Inside the room, the monitor opens the Projects panel.
- The slow part of a first visit is the graphics driver compiling shaders, and a browser that has seen the room before hides it. Measure with `tools/room-harness/browser/run.sh first-load`. To keep it short, all solid materials share one shader program (`studio/unify.ts`): use `MeshStandardMaterial`, pass new meshes through `unify` or `lens.compile`, and do not add a material type or a map kind for one object.
- Heavy work after the first picture waits for a quiet moment (`studio/calm.ts`), so it never falls into a scroll or a flight.
- The home page includes the album selection from the published catalog. Other entry points can read the photo feed. Keep the true catalog count and year range, even though only recent posts appear inside. The cover keeps its title while the print loads. If the catalog is unavailable the album stays closed and links to Photography.
- Album pages get their photos and textures shortly before they are seen and give them back afterwards. Only the few readable tickets are drawn; the rest are blank stubs in the colour of their year.
- The acrylic stands start with a small texture. The large one follows a moment after someone has entered the room.
- Pages scroll natively. No script may ease, slow or capture scrolling. Project pictures load when the monitor is near.
- The soft reflected light is baked for day and night in `src/assets/room/light-*.bin`. After changing large surfaces, windows or lamps, start the dev server and run `apps/astro/scripts/room-light/bake.sh`. Without the files the room still works, but it computes the light on every visit.
- A press on a light or on the curtains computes its light at the same size as the stored one (`fineness` in `studio/lighting.ts`), one bounce per picture. Another size would build every material's program again and stop the page. The few programs of the computation itself are built in a quiet moment after the room is finished.
- Phones on slow connections, with little memory or with data saving on, do not load the room until asked. They get the sections below the first screen as an ordinary page. Other pages start the live room by themselves only on desktop.
- Room files live in `src/assets/room/` so that their addresses change with their content and Cloudflare keeps them for good. Models end in `.bin`, because Cloudflare does not keep `.glb` files. Keep what the first visit loads under 3 MB (`dog.bin` and the large acrylic texture load later): colour pictures are AVIF, models use meshopt.

## When something fails

- If WebGL, AVIF or a required download fails, show the plain sections. Hide the room entry buttons, links and walking instructions until the room recovers. Show the failure message only to someone who asked to enter. On a slow connection, keep the option to enter unless the room has failed.
- When a feed fails three times, its stop still opens the matching page. The album keeps a labeled cover.
- A photo that cannot be loaded leaves an empty frame on its page.

## Without the 3D room

`HomeBody.astro` renders every section as plain HTML on the server: projects, photos, notes, work, events, room and hobbies, each with links. It is a normal page when the room is not running. While the room runs, the sections stay in the document for screen readers and keyboards. Focusing one of their links turns the room to that stop and shows the link's name.

## Data and caching

- The laptop draws the numbers that arrive within 700 ms from Monkeytype, TypeRacer, Ham's Wakapi server, GitHub and Eventernote. Missing sources leave no square. A partial response or a live playing claim is never cached by the room feed. The laptop checks again after 3 s while a source is pending and every 30 s once complete, only while nearby. The laptop uses the remaining time from the server, including time spent loading the room. After 45 s the song is labeled as last played until confirmed.
- The laptop, tickets and HTML share one calendar. Only the Events report needs the profile and individual artist histories. The homepage recounts saved events at each scheduled start in Tokyo and at midnight. It refreshes the calendar in the background at midnight.
- Music comes from ListenBrainz when `LISTENBRAINZ_USER` names an account on the server (free, no key; it reads Spotify once the account is connected to it). Otherwise it comes from Last.fm with `LASTFM_API_KEY`, which since 2026-12-01 answers only for accounts with Last.fm Pro. With neither, the laptop shows only the numbers. Locally both live in `apps/astro/.env`.
- Projects, experience and profile come from Strapi, notes from Outline, events from Eventernote, photos from the photo catalog. Every source is answered from memory and refreshed behind the page.
- A section without data keeps its place and links to its page. It never shows a placeholder as content.
