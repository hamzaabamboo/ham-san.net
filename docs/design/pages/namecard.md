# Namecard

- **URLs:**
  - `/{locale}/namecard` redirects to `/{locale}/namecard/default`.
  - `/{locale}/namecard/{variant}` is one card.
  - `/{locale}/namecard/all` shows every card, front and back.
- **Source:** pages in `apps/astro/src/pages/[locale]/namecard/`, parts in `src/components/namecard/`, behaviour in `src/scripts/namecard.ts` and `src/utils/card-turn.ts`, styles in `src/styles/namecard*.css`, card data in `NAMECARDS` and `NAMECARD_PAGE_LINKS`
- **Layout:** `MainLayout`. The card faces keep their own design (ADR 0005)

## Purpose

Ham's fan-community namecards (HamP / ハムP), shared at events: identity, oshi, social links and a QR code. The same cards lie on the desk in the room.

## Anatomy

- **Card page:** a stage in the card's own colours with a large name behind the card, as on the home page. Under the card: "Turn over" and "Print this card", then the other designs as a hand of cards. Below the stage: greeting, oshi, links to all cards and the room, the social links, and the two drawings.
- **All page:** the cards laid out in pairs, front and back, each pair linking to its page, with "Print all cards".

## Interactions

- The card leans with the mouse, turns when dragged and flips with a click, the button, Space or Enter. A push carries it over (`card-turn.ts`, shared with the room). It draws only while it moves.
- Left and right arrows open the previous and next card.
- Without JavaScript the card flips through a checkbox, and the print buttons are hidden. With motion off it changes side at once and does not lean.
- A picked card flies from the hand to the stage where the browser supports view transitions.

## Print

- Both pages print only cards: `@page` is 91 × 55 mm (`PrintSize.astro`), one side per sheet, in exact colours even with background graphics off. `namecard-print.css` hides everything that is not a `.print-card` or around one.
- One card gives 2 pages, all cards give 12.

## Pictures of the faces

`apps/astro/scripts/namecards/make.sh [site]` opens `/en/namecard/all` of a running site in print mode, photographs every side and writes `src/assets/cards/`: one 2048 px AVIF per side, `sheet.avif` with all sides small, and `cards.json`. Run it after changing a card and commit the result. `tests/namecards.test.ts` fails when a design is missing. The hand of cards uses the sheet; the room uses both.

## Rules

- Never restyle a face to match the site. Check a change with a print preview.
- Faces on the stage are laid out two or three times larger and scaled down, because browsers draw tilted text at low resolution otherwise.
- Static constants only; no CMS. An unknown variant redirects to `/{locale}/404`.
- External links open in a new tab (`rel="noreferrer"`).
