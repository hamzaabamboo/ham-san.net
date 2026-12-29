# Skill trees

- **URL:** `/{locale}/hobbies/skills`, `/{locale}/hobbies/skills/{hobby}`, `/{locale}/hobbies/skills/{hobby}/{skill}`
- **Source:** `apps/astro/src/pages/[locale]/hobbies/skills/`, app in `apps/astro/src/skills/`
- **Layout:** `SkillLayout`: bar, menu and search, without the room, so that the tree has the whole screen and nothing heavy loads

## Purpose

A path from the first try to pro for each hobby. The visitor marks a skill as Learning or Learned and sees what comes next.

## Rules

- The stamp card is the first view: one block for each level, the stamps in the order of the branches. Map and list are the other two views.
- A stamp shows its state with the ring: pale and dashed when locked, dashed when open, half blue when learning, double blue with a tick when learned. The state is also part of its name for screen readers, with what a locked one needs.
- A trick without a picture shows its number on the card. The number is never faded like a picture, because it has to be read.
- Touching a stamp draws full lines to what it needs and dotted ones to what it opens. The panel names both and opens the sheet.
- On the map there is one column for each branch and one band for each level. Lines never cross and never run through a name. In the whole view a tap anywhere zooms in at that place.
- On phones the open sheet covers the page, and nothing behind it can be reached. On wide screens the page moves aside.
- The sheet shows where a level comes from, or says that it is our own judgement.
- The video stands at the top of an open sheet and starts by itself, without sound, at the moment of the trick, in YouTube's own player. So YouTube is asked as soon as a sheet is opened, never before. The owner decided that on 2026-12-29; before, it waited for a tap. It has a pause button, and it waits for a tap when the visitor wants less motion or saves data. Nothing is copied.
- A level, progress or exam page opens at its top with the focus on its heading. The way back returns to the place that was left. Title and language links follow the address.
- Real exams come from official pages only, with the day they were read. A mock exam never says that somebody holds a grade.
- After the first visit everything but the videos works without a connection. Names of picture sheets change with their content.
- Storage may be blocked: then marks last until the page is closed.
- Balisong shows a comb trainer, never a live blade. Sources that show one are named without a link.
- Visitors start with no marks and see nothing about an account.
