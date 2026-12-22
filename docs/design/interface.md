# Interface: every page is a corner of the room

This is the contract for every page outside the 3D scene. It replaces the older chrome rules in `README.md` wherever they differ. Projects (`pages/[locale]/projects/index.astro`, `styles/projects.css`) is the model page.

## Idea

The homepage moves through Ham's real room. Every other page opens on the matching corner of that same room, then gets out of the way of the content. The room image is the only bold element on a page. Everything below it is calm, legible and quick.

## Kept from the brand

Palette tokens, amber as the only signal colour, square corners, Newsreader for display and Manrope for text, the H mark, real content only, EN/JA/TH.

## Dropped

The sidebar, amber label chips above headings, uppercase tracked labels, monospace for small data (keep it for code and chord sheets), boxes inside boxes, stat strips in bordered grids, hard offset shadows, greyed-out images that colour on hover, arrows appended to link text, metadata joined with dots.

## Building blocks (`styles/interface.css`)

| Need | Use |
| --- | --- |
| Page opening | `<PageMasthead corner heading lede>` as the first child of `<MainLayout>`; extra controls go in its slot |
| Column | `.page` (max 1360px plus gutters); long text 60–72ch |
| Section heading | `h2.section-title`, optional `<small>` for a count |
| Main and secondary action | `.action`, `.action.action-quiet` |
| Filter or toggle | `.chip` with `aria-pressed` or `aria-current`, `[data-facet-count]`; row `.chip-row` scrolls sideways on phones |
| Text input | `.field` wrapping icon and input |
| Inline link | `.text-link` |
| Empty or unavailable | `.notice` with `h2`, `p`, `.notice-actions` |
| Room picture elsewhere | `<CornerImage corner>` |
| Live filtering | `scripts/instant-list.ts`: `[data-instant-list]`, `[data-instant-search]`, `[data-facet][data-value]`, `[data-item][data-words]`, `[data-instant-group]`, `[data-instant-status][data-template]`, `[data-instant-empty]`, `[data-instant-clear]` |
| Motion | `--ease`, `--quick` 150ms, `--steady` 250ms, `--slow` 420ms |

## Reactivity

1. Filtering, sorting, searching and paging happen in place, keep the address shareable, and announce the new count. Without JavaScript the same links still work.
2. Every control answers hover (fine pointers only), keyboard focus and press (`scale: 0.96`, already global). Images and titles inside a link answer together.
3. Anything that waits shows it on the control itself: internal links get `data-pending` automatically.
4. Motion explains a change. Typing never animates. No entrance animation on scroll. Name the properties in a transition, never `all`.
5. Reduced motion keeps the change and drops the movement.
6. Space is reserved for images and late data, so nothing jumps.

## Quality floor

Works from 320px to 1920px in all three languages, touch targets 44px, visible focus, text contrast 4.5:1 over room images, long and missing content handled, no horizontal page scroll.
