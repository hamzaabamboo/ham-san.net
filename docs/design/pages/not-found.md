# Not found (404)

- **URL:** any unknown path (`/404`). Locale-aware copy comes from the URL.
- **Source:** `apps/astro/src/pages/404.astro`
- **Layout:** `MainLayout`

## Purpose

This page tells the visitor the address doesn't exist and gives the three most useful ways forward.

## Anatomy

```
┌ a dark room ───────────────────────────────┐
  [wall switch]   Page not found.
   Light on       The requested route does not exist or has been relocated.
                  [Return home] [Projects] [Contact]
└────────────────────────────────────────────┘
```

## Rules

- The switch turns the light on and off; it flickers, or changes at once under reduced motion.
- The three links work without scripts.
- The copy states what happened and where to go; it doesn't apologise.
- Detail routes (projects, tags, hobbies, notes, namecards) redirect here for unknown IDs.
