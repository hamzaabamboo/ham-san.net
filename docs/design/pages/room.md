# Room

- **URL:** `/{locale}/room` answers 302 to `/{locale}#room`, and the home page then walks into the room by itself (`pages/[locale]/room.ts`, `arrive` in `room-tour.ts`)
- **Source:** UI in `src/components/home/RoomHome.astro`, scene in `room-runtime.ts`, objects in `studio/`, games in `play/`, copy in `room-copy.ts` and `play/copy.ts`

## Purpose

This is the inside of the room that turns on the home page and sits in every page header: one explorable 3D model of Ham's real room. Objects open the site's content: the monitor opens projects, the desk papers open notes, and the shelf and props open hobbies.

There is no separate Room page. The "Room" link and the "Enter the room" buttons take the camera from wherever the room is on the screen into it, on any page, and leaving puts it back.

After entering, the header shows "Leave room". The bottom edge carries the controls help line, the page links on the left, and a toolbar on the right: a Lights group (Light, Left, Right, and "Follow Tokyo time" once changed) and a room group (Curtains, its automatic reset, Closet, Lie down). Toggle buttons keep a fixed label and show state with a small square: filled amber means on. The reticle appears only while the pointer is locked. Object labels hide when a wall blocks them or when they would land under the header or the bottom toolbar; hobby markers are dots until the visitor is within 2.2 m, then they show their name. Choosing an object moves the camera to a close-up and opens an examine `<dialog>` holding the matching page in an iframe (`?roomEmbed=1` hides the site shell).

## Data and caching

- The room itself has no CMS data. Most objects are built in code; soft items and prints are files in `src/assets/room/`.
- The embedded pages carry their own data and caching.

## Interactions

- **Desktop:** WASD movement, arrow-key or mouse look (pointer lock on click), click an object to examine it.
- **Touching something** sends the camera straight to it, from the home page as well as from inside, in under 0.8 s. It never stops at the standing view first, and another thing can be touched while the camera still moves (`explore.ts`: `free` allows touching, `enabled` also asks for a still camera).
- **Escape** closes one thing at a time: a game, an open page, then the chair or the beanbag. With nothing open it leaves the room. While the mouse is locked, browsers keep the key and only release the mouse, so a release nobody asked for counts as Escape (`walk.ts`). Tab frees the mouse for the buttons.
- **Touch:** drag to look, tap the floor to move, tap an object to examine it. A tap finds its own way round the furniture (`studio/ways.ts`); a tap on furniture stops at the nearest open floor.
- **Controls:** lights on/off (manual day preview), left and right lights, automatic restore; curtains; closet; lie down; and Stand up while sitting or lying.
- **The desk chair:** touching it sits the visitor down at 1.17 m, facing the monitor. They can look all the way round, and the chair turns with them. Everything can be touched as usual, and closing it returns to the seat. WASD, a tap on the floor, Escape, the Stand up button or the chair itself gets them up, onto open floor beside the chair. On the home page the chair still spins (`studio/seats.ts`).
- **Things to hold:** the itabag, the card itabag and the cheer fan are taken from their places and held in front of the visitor. Details below.
- **Games:** darts, Rubik's Cube, piano, typing, yo-yo, penlights, cardistry, pen spinning, kendama and juggling. Each opens with its own view, has separate instructions for touch, and leaves every object where it was. One Sound button mutes all of them and is remembered.
- **Camera:** clicking the camera picks it up. The visitor looks through a viewfinder, zooms from 24 to 200 mm, and takes photos that can be saved. It focuses on whatever is in the middle of the frame.
- **The dog plush:** clicking the dog in its bed picks it up. The room behind it goes dark and out of focus, and it can be turned, brought closer, petted (the pile keeps the stroke marks for a while) and squeezed. Let go, it falls and tumbles over the real furniture; on the floor any part of it can be grabbed and thrown. Put back while it is held, it returns to its bed; left on the floor, it stays there until the page is reloaded. Details below.
- **The namecards:** a small fan of Ham's real cards lies on the desk. Touching it lifts one up in front of the camera while the room goes dim. Drag turns it, Space, a double tap or the button flips it, arrow keys, buttons or a swipe beside it change the design, and scrolling or pinching comes close enough to read the small print. "Open page" opens that card's page. Details below.
- **Balcony:** clicking the glass door opens it. The visitor can walk out to the rail, look over the street and come back.
- **Closet:** the folding doors open on Ham's clothes.
- **Small objects:** plushies, cushions, bottles and other loose things react to a click with a small movement and a sound. They have no label.
- **Moving the view:** opening an object turns the camera in a time that fits the distance. A move across the whole room fades through dark instead.
- **Desk fan:** clicking the fan toggles its rotor; it spins up and down smoothly. It has no label (`label: false`), only the hover hint.
- **Lighting** follows Asia/Tokyo time (day and night).

## The dog plush

- `play/plush-body.ts` is a soft body in plain numbers, with no 3D library: about 160 points that keep their shape by matching small neighbourhoods, plus gravity, friction, a hand, a grip and colliders. It costs about 1 ms a frame on a desktop. `tests/plush-body.test.ts` covers it.
- It runs on its own clock of 180 steps a second and shows a blend of the last two, because a step as long as the frame made the dog shake on screens with uneven or fast frames. `plush-settle.ts` takes the wobble out of each body part, so it feels stuffed rather than like jelly. `palm.ts` is the petting hand: it follows the held pose, not the pressed fur, and lands and lifts gradually. Aiming at the pressed fur made the hand and the fur chase each other.
- `play/plush-coat.ts` drapes the detailed model over those points and tints the stroked pile. `play/kennel.ts` loads the model once, a moment after someone enters the room, and knows the furniture. `play/dog.ts` is the interaction.
- The model comes from the generated original: `tools/room-harness/make-dog.py` cuts it into its parts, closes them, repaints them and places the points (`src/assets/room/dog.json`). `tools/room-harness/pack-dog.mjs` packs `dog.bin` and puts the light version into `soft.bin`.
- A new thing to pick up needs its own plan and model. The body, the coat and the interaction do not depend on the dog's shape.

## The namecards

- `studio/namecards.ts` lays the fan and draws simple stand-ins in the cards' colours. `play/card-art.ts` loads the photographed faces, `play/namecards.ts` is the interaction, and `utils/card-turn.ts` the turning, shared with the card pages.
- Nothing is downloaded until someone points at or touches the cards. Then the sheet with all sides comes first, the held card's two faces after it, and on computers the faces of the two neighbours. Faces that are no longer near are given back.
- The faces are made by `scripts/namecards/make.sh`, see [namecard](namecard.md).

## Things to hold

- `play/hold.ts` holds any solid object: it brings the object over, darkens and blurs the room, and puts it back exactly where it was. Drag, arrow keys and buttons turn it; scroll, pinch, + and − come closer, towards the pointer. Touching it again on its way back picks it up from where it is.
- A new thing is one entry in `play/held.ts`: the name of the object, where it is held, the direction to look, its size and its weight. Hold it out of the sun beam from the window, or pale things lose their detail. Add the id to `playIds`, `HeldId` and `floorplan.ts`, and its name to `room-copy.ts`.
- Loose parts are optional. `studio/loose.ts` records which vertices of a merged mesh belong to a strap or a badge, and `play/loose-parts.ts` moves only those, so a bag stays at five meshes. Straps, the bow and the ribbon lag and sag, a touched badge tips and spins once, and the reflection slides over the plastic.
- The held object borrows the small rim light of the camera shelf. Adding a light would rebuild every shader in the room.
- The itabag is in `studio/itabag.ts`, with its trim, straps and zip in files next to it. Its stitches are geometry (`studio/stitches.ts`). The prints are the existing `itabag.avif`.

## Walking

- The eye is at 1.45 m and keeps 14 cm from everything in `floorplan.ts`. The window wall counts from the curtains, not from the glass. The beanbag is round, so the path between it, the low table and the shelf stays open.
- `tests/room-ways.test.ts` walks to each corner of the room and stands up from the chair in every direction.

## Rules

- Amber is the only state colour in the HUD: the primary "Enter room" button and the on-state square. Hover uses a surface tint, not amber.
- The clock shows hours and minutes only; it refreshes every 30 seconds.
- The examine dialog header names the section; the embedded page carries its own H1. Focus goes to the close button until the page loads, then into the page, so Escape always closes it.
- The status line is empty once the room is ready and only carries loading or error text.
- The brand uses the shared `BrandMark`.
- `room-design-prototype` is not a public route (removed 2026-09-27).
- 3D materials use photo-derived natural colour. HTML controls use Atelier tokens and image-filter tokens (`--atelier-image-preview`, `--atelier-image-dimmed`).
- Model work follows `conductor/room-spec.md` and `conductor/room-model-design-spec.md`.
