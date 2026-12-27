# About

- **URL:** `/{locale}/about`
- **Source:** `apps/astro/src/pages/[locale]/about/index.astro`
- **Layout:** `MainLayout`

## Purpose

The profile covers Ham’s work, education, skills and contact information.

## Anatomy

1. On phones, open with a full-width view of the room and the localized About sign. The introduction below it links to LLerNote and explains what Ham made it for. Keep the links to the room and Contact together where they fit. The Japanese heading has a line each for location, frontend and engineer, including with 3D off. At larger text sizes allow more lines. Desktop and embedded pages keep the original introduction.
2. Experience and education. Each job includes the role, company, dates, skills and description.
3. Current stack, skills by category, tools and the link to all tags.
4. How I work, then focus, location, availability and contact links.

## Data and caching

- The homepage, About, tags and the room shelf share career records. Read Japanese with English fallback and use the English directory for Thai and for tag membership. Keep the last complete result for up to five minutes and refresh after one minute. While a usable copy remains, retry failed refreshes after 30 seconds or at expiry. When there is no usable copy, allow a retry after three seconds.
- Cache complete pages for up to four minutes. Set an explicit expiry so the page cannot extend a saved directory beyond five minutes. Revalidate browser HTML on each visit. Leave missing data and failed refreshes out of both caches. During a slow refresh pages and the shelf can reuse complete records for up to a minute within their original five-minute limit. After five idle minutes the next visitor waits for new records.

## States

- Give each shared read up to 850 ms to deliver the complete page. Repeat visits during that read share the same deadline. On a slow read show the introduction, tools, approach and contact information while waiting. Reuse the same career read and renderer at `/{locale}/about/records`. Keep the fragment out of caches and search results. Pending responses use 202, unavailable records use 503.
- Keep the active link or reading position when records arrive. Remember offsets only for full pages. Restore Back and Forward within the last 16 visits unless the reader moved. Reload restores one position from tab storage when available. One recovery attempt follows a failed request. With scripting disabled a reload link leads back to About, including the embedded view.
- If history cannot load, show a retry and a link to Contact. Empty sections use `common.records-pending`.

## Rules

- Follow the shared page masthead and section styles. Preserve Ham’s wording for availability and focus unless Ham approves a change.
- Match the phone stills to the live framing in `room-corner.ts`. After a camera, scene or sign change, capture all three languages with `tools/room-harness/browser/run.sh about <local-origin> <empty-directory> <day|night> <tall|wide>` for both shapes and both lighting conditions. Inspect the results before copying them to `apps/astro/src/assets/stills`. Live 3D must make no request for these files.
