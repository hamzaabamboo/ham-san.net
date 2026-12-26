# Hobbies

- **URL:** `/{locale}/hobbies`
- **Source:** `apps/astro/src/pages/[locale]/hobbies/index.astro`
- **Layout:** `MainLayout`

## Purpose

This is an index of Ham's hobbies (photography, typing, music, darts, Rubik's, posture, pen spinning, kendama, GeoGuessr, cardistry, drawing, yo-yo), each linking to its notes.

Each tile shows a close-up of the hobby's real object in the current room, with a day and a night version (`hobbyStill` in `utils/stills.ts`). The camera positions are in `scripts/room-models/closeups.ts`; after the room changes, start the dev server and run `NAMES="hobby-camera …" apps/astro/scripts/room-models/make.sh`, or run it without names for every picture. A hobby whose title matches nothing in `utils/hobby-object.ts` gets the notebook.

Photography comes first and opens the photo gallery ([photos.md](photos.md)) with its photo and post counts. The Camera note is not a tile of its own: the gallery links to it, and it links back.

## Anatomy

```
Hobbies                                     (h1, amber eyebrow chip above)
Camera, music, typing, puzzles, darts, maps, and reference notes.
──────────────────────────────────────────────────────────────
[C] Camera                      [UPDATED …] [12 LINKS · 3 PAGES]
Wishlist / Research
──────────────────────────────────────────────────────────────
[P] Pen Spinning                [UPDATED …]   (no public notes: not a link)
──────────────────────────────────────────────────────────────
```

Each tile starts with its picture (the note's own banner, or the close-up from the room), then the title, a description (only when the hobby has source content) and the facts: status, content type, link and page counts, last update.

## Data and caching

- Read the Outline collection selected by `getOutlineSettings()`. Hobbies, Photography and search share one paginated `documents.list` read across all three languages. Apply the local title for an unnamed document after reading the list.
- Refresh the last complete collection after one minute. Reject invalid or repeating pages. On a first failure, wait three seconds before asking again.
- Without a collection return HTTP 503 and `no-store`. A loaded page uses a five-minute CDN lifetime.

## Status and empty rows

- A status pill (Active / Inactive) appears only when the note sets `status` or `active` explicitly. It is never inferred.
- A hobby with no public source material renders as a muted, non-linked row with "No public notes for this hobby yet."
- Descriptions built from child page titles show the first three and "+N more".

## States

- **Unavailable:** `hobbies.status-unavailable`, `hobbies.empty-title` and `hobbies.empty-description`.
- **Empty collection:** `hobbies.status-empty`, `hobbies.empty-none-title` and `-description`.

## Rules

- A banner that cannot be loaded falls back to the close-up from the room, never to an empty box.
- Hobbies without source content show the `hobbies.overview-empty-page` description.
- Row hover: a faint amber wash and underlined title, both driven from `hobbyRow` and `hobbyCardTitle`.
