# Skill trees live in the code

ADR 0007 keeps editorial content out of the application. The skill trees are the exception. A tree is typed data: every skill has needs, a level, a source for each of them and a moment in a video, and scripts check that every need exists, nothing goes in a circle and every address answers. Outline documents cannot carry or check that. The files are in `apps/astro/src/skills/data/` (kept by an exception in `.gitignore`), one for each hobby, and a page loads only its own.

Hobby notes stay in Outline. A note whose title names a hobby with a tree links to it (`utils/skill-tree.ts`).

The instructions are English in all three languages, with the Japanese name of a trick beside it. Controls and headings are translated. A translation of the instructions is added per skill once a person has checked it; until then the pages say that they are in English.

Marks stay in the visitor's browser. For the owner they are kept in the account on personal.ham-san.net, through `src/skills/personal-sync`, a copy of the shared client. It is off unless `PUBLIC_SKILLS_ACCOUNT_URL` is set at build time. The production build sets it in `.github/workflows/deploy.yml`.
