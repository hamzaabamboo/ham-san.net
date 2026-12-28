# Skill trees

- **URL:** `/{locale}/hobbies/skills`, `/{locale}/hobbies/skills/{hobby}`, `/{locale}/hobbies/skills/{hobby}/{skill}`
- **Source:** `apps/astro/src/pages/[locale]/hobbies/skills/`, app in `apps/astro/src/skills/`
- **Layout:** `SkillLayout`: bar, menu and search, without the room, so that the tree has the whole screen and nothing heavy loads

## Purpose

A path from the first try to pro for each hobby. The visitor marks a skill as Learning or Learned and sees what comes next.

## Rules

- One column for each branch, one band for each level. Lines never cross and never run through a name.
- The toy of the hobby shows the state: plain, half painted, fully painted. The paint is the branch's colour.
- A tap draws only what the skill needs first. What it opens is a short list in the sheet.
- The sheet is paper. Sky blue marks what can be pressed, always with an ink border.
- "See the trick" loads YouTube's own player after the tap, at the moment of the trick. Nothing is copied.
- Balisong shows a comb trainer, never a live blade. Sources that show one are named without a link.
- Visitors start with no marks and see nothing about an account.
