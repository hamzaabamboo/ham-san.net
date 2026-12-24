# Namecard faces keep their own design

Each namecard is a deliberate artwork for a fan community and is handed out at events. The faces (`components/namecard/`, `.print-card`) keep their own drawing, colours and type, and print at 91 × 55 mm. Site tokens, fonts and the brand mark never reach them.

Changed on 2026-12-25: the pages around the cards used to have a layout of their own and felt like another site. They now use `MainLayout`, with the site's bar, type, blue buttons and orange field. The ground behind a card takes its colour, or its stripes, from that card.

The same faces are photographed for the 3D room (`scripts/namecards/make.sh`), so there is one source for paper, page and room.
