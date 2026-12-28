# Skill trees

- **URL:** `/{locale}/hobbies/skills`, `/{locale}/hobbies/skills/{hobby}`, `/{locale}/hobbies/skills/{hobby}/{skill}`
- **Source:** `apps/astro/src/pages/[locale]/hobbies/skills/`, app in `apps/astro/src/skills/`
- **Layout:** `SkillLayout`: bar, menu and search, without the room, so that the tree has the whole screen and nothing heavy loads

## Purpose

A path from the first try to pro for each hobby. The visitor marks a skill as Learning or Learned and sees what comes next.

## Rules

- One column for each branch, one band for each level. Lines never cross and never run through a name.
- The toy of the hobby shows the state: plain, half painted, fully painted. The paint is the branch's colour.
- An open skill has a ring, the skills it needs first have a dashed ring, everything else fades. No extra lines. What it opens is a short list in the sheet.
- In the whole view a tap anywhere zooms in at that place, so the small toys are no targets of their own.
- On wide screens the map keeps clear of the sheet.
- The sheet shows where a level comes from, or says that it is our own judgement.
- Six branch colours (`--branch-1` to `--branch-6`) and the colours of the drawn toys (`--toy-…`) are defined in `src/skills/toys/colours.css` and used nowhere else on the site.
- The sheet is paper. Sky blue marks what can be pressed, always with an ink border.
- "See the trick" loads YouTube's own player after the tap, at the moment of the trick. Nothing is copied.
- Balisong shows a comb trainer, never a live blade. Sources that show one are named without a link.
- Visitors start with no marks and see nothing about an account.
