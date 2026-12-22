# Room

- **URL:** `/{locale}/room`
- **Source:** `apps/astro/src/pages/[locale]/room.astro`, UI in `src/components/home/RoomHome.astro`, scene in `room-runtime.ts`, objects in `studio/`, games in `play/`, copy in `room-copy.ts` and `play/copy.ts`
- **Layout:** `BaseLayout` (full-bleed, no site shell)

## Purpose

This is an explorable 3D model of Ham's real room. Objects in the room open the site's content: the monitor opens projects, the desk papers open notes, and the shelf and props open hobbies. It is an alternative way into the site, reachable from the "Room" navigation item. It is not the home page.

## Anatomy

```
[mark] Ham                               [Leave room]  00:58 Tokyo  EN JA TH
┌ entry panel ────────────────┐
│ My room                     │        3D room (static preview until loaded)
│ Work on the monitor …       │
│ [Enter room]                │
│ Browse the website ↗        │
└─────────────────────────────┘
Projects Notes Hobbies Namecard Events Photos
```

After entering, the header shows "Leave room". The bottom edge carries the controls help line, the page links on the left, and a toolbar on the right: a Lights group (Light, Left, Right, and "Tokyo automatic" once changed) and a room group (Curtains, its automatic reset, Closet, Lie down). Toggle buttons keep a fixed label and show state with a small square: filled amber means on. The reticle appears only while the pointer is locked. Object labels hide when a wall blocks them or when they would land under the header or the bottom toolbar; hobby markers are dots until the visitor is within 2.2 m, then they show their name. Choosing an object moves the camera to a close-up and opens an examine `<dialog>` holding the matching page in an iframe (`?roomEmbed=1` hides the site shell).

## Data and caching

- The room itself has no CMS data. Most objects are built in code; soft items and prints are static files in `public/models/studio/`.
- The embedded pages carry their own data and caching.

## Interactions

- **Desktop:** WASD movement, arrow-key or mouse look (pointer lock on click), click an object to examine it, Escape to close.
- **Touch:** drag to look, tap the floor to move, tap an object to examine it.
- **Controls:** lights on/off (manual day preview), left and right lights, automatic restore; curtains; closet; lie down.
- **Games:** darts, Rubik's Cube, piano, typing, yo-yo, penlights, cardistry, pen spinning, kendama and juggling. Each opens with its own view, has separate instructions for touch, and leaves every object where it was. One Sound button mutes all of them and is remembered.
- **Camera:** clicking the camera picks it up. The visitor looks through a viewfinder, zooms from 24 to 200 mm, and takes photos that can be saved. It focuses on whatever is in the middle of the frame.
- **Balcony:** clicking the glass door opens it. The visitor can walk out to the rail, look over the street and come back.
- **Closet:** the folding doors open on Ham's clothes.
- **Small objects:** plushies, cushions, the chair, bottles and other loose things react to a click with a small movement and a sound. They have no label.
- **Moving the view:** opening an object turns the camera in a time that fits the distance. A move across the whole room fades through dark instead.
- **Desk fan:** clicking the fan toggles its rotor; it spins up and down smoothly. It has no label (`label: false`), only the hover hint.
- **Lighting** follows Asia/Tokyo time (day and night).

## Rules

- Amber is the only state colour in the HUD: the primary "Enter room" button and the on-state square. Hover uses a surface tint, not amber.
- The clock shows hours and minutes only; it refreshes every 30 seconds.
- The examine dialog header names the section; the embedded page carries its own H1. Focus goes to the close button until the page loads, then into the page, so Escape always closes it.
- The entry panel shows one "Enter room" control. The status line is empty once the room is ready and only carries loading or error text.
- The brand uses the shared `BrandMark`.
- `room-design-prototype` is not a public route (removed 2026-09-27).
- 3D materials use photo-derived natural colour. HTML controls use Atelier tokens and image-filter tokens (`--atelier-image-preview`, `--atelier-image-dimmed`).
- Model work follows `conductor/room-spec.md` and `conductor/room-model-design-spec.md`.
