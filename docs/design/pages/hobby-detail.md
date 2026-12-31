# Hobby detail and hobby sub-pages

- **URLs:** `/{locale}/hobbies/{rootId}` and `/{locale}/hobbies/{rootId}/doc/{childId}` (for example Music → Trombone)
- **Source:** `apps/astro/src/pages/[locale]/hobbies/[...slug]/index.astro`, styles in `src/components/hobbies/hobbyStyles.tsx`, embeds in `src/components/hobbies/`
- **Layout:** `MainLayout`

## Purpose

This page shows one hobby's notes: a title, a short description, the body, related sub-pages, and an interactive module when the hobby has one (darts board, chord player, Rubik's algorithms, typing stats, photo gallery links, link library).

## Anatomy

```
← Back to hobbies            (sub-pages: ← Back to parent hobby)
[HOBBIES] or [module name], with status only when the note states it
Music                                        [banner, only if the note has one]
Trombone / Piano / Transcriptions
LAST UPDATED / JUN 2, 2026
┌ body markdown / interactive module ┐ ┌ Related pages ┐
└────────────────────────────────────┘ └───────────────┘
```

## Data and caching

- Read `documents.info` within the configured collection. Once the document is known, read its parent title and child pages together. Follow every page of `documents.list` and save only the IDs and titles of related pages. A missing parent title uses the translated back link. A blank title uses the local word for Untitled.
- Status codes and cache headers come from `getHobbyDetailResponse()` in `src/utils/hobby-detail-response.ts`: 503 or no-store when unavailable, and a redirect to `/{locale}/404` for a missing or withdrawn document or a malformed `doc` segment. Keep a saved document readable during refresh for up to five minutes after it was last read, cache a page built from it for one minute at most, and discard it on withdrawal. Cache a complete page for up to four minutes from the start of the request, since its source may already be one minute old. Expire the page at that deadline.

## States

- **CMS unavailable:** `hobbies.status-unavailable` with `hobbies.empty-description`.
- **Child list unavailable:** an inline status notice.
- **No body and no children:** a `hobbies.empty-source-state` panel linking back to the hobby list.

## Interactions

- `HobbyInteractiveEmbed` mounts as a React island (`client:visible`) when the note declares an embed type.
- A banner image that fails to load removes its whole frame.

## Rules

- The banner frame renders only when the note has a banner; without one the hero is a single column. There is no letter-mark plate (owner decision 2026-10-22).
- The head is tangerine and ends where the content begins. On phones it holds the picture, the title and the facts.
- Embeds use dark, blue and pale sky for controls. The cube, the dartboard and the lit piano keys keep their colours.
- The headline's gutter rule is transparent at 1024px and wider, where the rail border already draws that line.
- On narrow screens related pages sit above the body. The piano lights the keys of the chord being played; darts shows an empty state when there are no stats.
