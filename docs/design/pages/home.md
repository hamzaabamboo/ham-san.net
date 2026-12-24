# Home

- **URL:** `/{locale}`. The root `/` redirects here using the preferred locale, falling back to `en`.
- **Source:** `apps/astro/src/pages/[locale]/index.astro`, first screen in `src/components/home/HomeFront.astro`, sections in `HomeBody.astro`, the room element in `RoomHome.astro` (rendered by `MainLayout` on every page), page binding in `room-tour.ts` and `room-pages.ts`, motion and connection settings in `room-settings.ts`, scene in `room-runtime.ts` and `studio/`, styles in `src/styles/home-front.css`, `home-tour.css`, `home.css` and `home-chapters.css`
- **Layout:** `MainLayout`

## Purpose

The home page is Ham's room (ADR 0008). It opens on the whole room seen from outside, like a model on a flat orange field with a large "Ham" behind it. Scrolling turns the room one full circle. The content is printed on the real things in it, so nothing floats over the 3D picture.

## What each stop shows

Scroll positions are the stops in `homeStops` (`src/utils/corners.ts`). The camera views are in `studio/turn.ts`.

| Stop | Things | Content |
| --- | --- | --- |
| 0 | the whole room, "Ham", role, "Enter the room", contact | |
| 1 | the monitor (`things/project-screen.ts`) | every project, with a strip of small pictures to choose from. On touch screens: large text and two arrows |
| 2 | the laptop on the desk (`things/laptop-screen.ts`) | live numbers: fastest typing, coding hours, GitHub contributions, shows this year, and the song playing now or last |
| 3 to 5 | a photo album beside the camera (`things/photo-album.ts`, `album-book.ts`, `album-cover.ts`, `album-page.ts`) | recent photo posts, mixed so that people and shows vary, one post per spread. The album leans on the camera shelf, slides flat, opens, and its pages turn with the scroll. The cover and the last page open Hobbies / Photography |
| 6 | a row of the bookshelf (`things/note-shelf.ts`) | every note and job as a book with its title on the spine |
| 7 and 8 | a ticket box under the towels (`things/ticket-box.ts`, `ticket-face.ts`) | one ticket per attended event, filed by year behind tabs. Scrolling flips through them. The front plate and three cards at the back give the total, the next event, the most seen artist and the venues |
| 9 | the low table (`things/hobby-labels.ts`) | the name of each hobby beside its real object. Clicking one enters the room and starts it |
| 10 | the dartboard and the shelf under it | darts and juggling, in the same way |
| 11 | the whole room again | "Enter the room", contact |

## Rules for the things

- No text panels over the 3D picture. Words are printed on objects: signs are blue with cream words, tickets and books use the ticket colours, album pages are black card with cream words.
- The room stays whole. Nothing is taken out of it, enlarged or cut up. Walls between the camera and the room fold down.
- Photos are never cropped and never cover the walls. A picked-up photo links to its post on X.
- A photo, book or ticket can be picked up. It flies to the camera and tilts with the pointer. Clicking it again opens its page; clicking elsewhere or Escape puts it back.
- Touching a thing that has its own stop goes straight there: the camera only pulls back when both ends are close-ups that lie far apart (`turn.ts`, `direct`).
- Nothing falls or flies in. Tickets stay in their box and the album stays by the camera.
- Pointing along the ticket box opens it at that place. A click takes out the ticket shown there, and a click on a year card opens Events for that year.
- Blue signs, and the counter on the monitor, open the full page.
- On the first and last view, clicking a thing in the room does what it does inside: the lamp switches the light, the monitor, camera, notes and penlights turn the room to that stop, and the games open with the room entered.

## Camera rules

- The room turns in one direction, and the camera rests at every stop.
- A jump of more than about two stops moves straight to the new view instead of racing past everything between.
- There are no fades and no cuts.
- After the last stop the page scrolls on like any other: the room, the words and the buttons move up together and the footer follows below them. The footer never covers them (`--lifted`).
- With motion off, the page shows one still view per stop and the things are already in place.

## One room across all pages

- `MainLayout` renders `RoomHome` once. When a visitor opens another page in the same language, `mount-room.ts` keeps the running room and moves it into the new page.
- A page header reserves a place for it (`RoomModel.astro`, `data-room-dock`). The room shrinks into that place and turns to the wall that belongs to the page. The album lies open on Photography.
- A page change has a fixed order, because reading and laying out a page blocks the browser for a moment: the words leave at the click, the new page is put in place while nothing moves, then the room flies and the new page slides in. `room-tour.ts` holds the room still (`held`) until frames are quick again (`onceCalm`).
- While the live room runs, `mount-room.ts` swaps pages without a browser view transition (`swapPlainly`), which would freeze the picture and draw every layer twice. Hobby tiles and their pages still use one, because the picture grows from the tile into the page.
- Pages without a header (a project, a note, a tag) send the room up and out of view.
- A docked room lies in the page and scrolls with it. It draws only while something moves, and not at all while it is out of view. During a move it is fixed to the screen (`data-room-flying`), so a page left half-way down does not make it jump.
- Devices that never load the live room get a still of the same view from `src/assets/stills/`. Where the live room runs, no still is shown or downloaded (`components/common/Still.astro` keeps it in a `<template>`). After changing the room or `models` in `turn.ts`, start the dev server and run `apps/astro/scripts/room-models/make.sh`, which also renders the first screen's still. `NAMES="front events"` renders only those.

## Start-up

- There is no stand-in picture. The first screen is plain HTML, and the live room opens in the page part by part (`studio/fit-out.ts`): floor and walls first, then the desk side, the shelf side, the soft toys, and last the closet, the balcony and the street. Those are only for someone who walks inside: `diorama.ts` keeps that whole part hidden from outside (`userData.unseen`), because its pieces switch themselves on when they are ready. Each part rises from the floor. The room can be turned from the first part on. Someone who scrolls before that sees "Preparing the room…".
- Before the first part shows, the builder works in long slices (`pause` in `studio/parts.ts`). After that it works in long slices only while nothing moves, and takes at most 12 ms of a frame otherwise. The things load after it, each from its own feed (`/{locale}/room-things/{projects,photos,events,shelf}.json`), so one slow source never holds up the others.
- The slow part of a first visit is the graphics driver compiling shaders, and a browser that has seen the room before hides it. Measure with `tools/room-harness/browser/run.sh first-load`. To keep it short, all solid materials share one shader program (`studio/unify.ts`): use `MeshStandardMaterial`, pass new meshes through `unify` or `lens.compile`, and do not add a material type or a map kind for one object.
- Heavy work after the first picture waits for a quiet moment (`studio/calm.ts`), so it never falls into a scroll or a flight.
- Album pages get their photos and textures shortly before they are seen and give them back afterwards. Only the few readable tickets are drawn; the rest are blank stubs in the colour of their year.
- The acrylic stands start with a small texture. The large one follows a moment after someone has entered the room.
- Pages scroll natively. No script may ease, slow or capture scrolling. Project pictures load when the monitor is near.
- The soft reflected light is baked for day and night in `src/assets/room/light-*.bin`. After changing large surfaces, windows or lamps, start the dev server and run `apps/astro/scripts/room-light/bake.sh`. Without the files the room still works, but it computes the light on every visit.
- Phones on slow connections, with little memory or with data saving on, do not load the room until asked. They get the sections below the first screen as an ordinary page. Other pages start the live room by themselves only on desktop.
- Room files live in `src/assets/room/` so that their addresses change with their content and Cloudflare keeps them for good. Models end in `.bin`, because Cloudflare does not keep `.glb` files. Keep what the first visit loads under 3 MB (`dog.bin` and the large acrylic texture load later): colour pictures are AVIF, models use meshopt.

## When something fails

- No WebGL, no AVIF, a failed download or a lost graphics context: the page goes back to the plain sections, and the enter buttons are hidden. The message about it shows only to someone who asked to enter. If the browser gives the graphics back, the room returns.
- A feed that fails three times: its stop has nothing printed, and a click there opens the matching page.
- A photo that cannot be loaded leaves an empty frame on its page.

## Without the 3D room

`HomeBody.astro` renders every section as plain HTML on the server: projects, photos, notes, work, events, room and hobbies, each with links. It is a normal page when the room is not running. While the room runs, the sections stay in the document for screen readers and keyboards. Focusing one of their links turns the room to that stop and shows the link's name.

## Data and caching

- The laptop's numbers come from `src/utils/live-stats.ts`: Monkeytype and TypeRacer, Ham's Wakapi server, the public GitHub contributions page, Eventernote, and Last.fm. Each source is kept in memory for its own time and fails on its own: a missing one leaves no square. The room asks again every 30 s while the visitor is at the laptop.
- Music comes from ListenBrainz when `LISTENBRAINZ_USER` names an account on the server (free, no key; it reads Spotify once the account is connected to it). Otherwise it comes from Last.fm with `LASTFM_API_KEY`, which since 2026-12-01 answers only for accounts with Last.fm Pro. With neither, the laptop shows only the numbers. Locally both live in `apps/astro/.env`.
- Projects, experience and profile come from Strapi, notes from Outline, events from Eventernote, photos from the photo catalog. Every source is answered from memory and refreshed behind the page.
- A section without data keeps its place and links to its page. It never shows a placeholder as content.
