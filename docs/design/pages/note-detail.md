# Note detail

- **URLs:** `/{locale}/notes/{shareId}` and `/{locale}/notes/{shareId}/doc/{docId}`
- **Source:** `apps/astro/src/pages/[locale]/notes/[...slug]/index.astro`
- **Layout:** `MainLayout`

## Purpose

This page is for reading one note in full, with its contents, details and neighbouring notes.

## Anatomy

```
[Contents rail]   [NOTE]                         ┌ Details ─────────┐
(≥3 headings)     Title (display)                │ Published        │
                  lede / banner                  │ Collection       │
                  markdown body                  │ Reading time     │
                  ← Previous entry  Next entry → │ Tags             │
                                                 └──────────────────┘
                                                 [Back to notes]
                                                 [Read in Outline ↗]
```

## Data and caching

- Load `documents.info` first. Check the document ID before requesting sibling pages. Follow each `documents.list` page in order. Read metadata, the parent, the collection tree and links between notes in parallel with the siblings. Wait for the collection tree to preserve the author’s order. If the tree fails, read the child pages directly and leave the result uncached. Give optional metadata and links up to 2.5 seconds.
- **Missing note:** status 404.
- **Upstream unavailable:** status 503, including a response with no document ID. If the sibling list fails, keep the article and show the inline notice.
- Send `no-store` when unavailable, missing, incomplete or after a failed refresh. Cache a complete page for up to four minutes from the start of the request. While the note or the list of notes is being refreshed, cache it for one minute at most, and never past five minutes after either was last read, so that visitors who arrive together share one page. A list older than that is read again first, for up to 2.2 seconds; if that fails, child pages are not shown and the page is not cached. Its source may already be one minute old. Retain navigation titles and links only. Discard withdrawn articles on refresh and expire saved articles after five minutes of upstream failure.

## Reading aids

- Prose is capped at 42rem; code, tables and chord charts can run wider and scroll.
- Below 1280px a collapsible Contents list sits above the body, and a Back to notes link sits above the title.
- The Details box shows the note's real collection name (hidden if unknown) and the date in Asia/Tokyo, matching the list.
- External links carry a visually hidden "opens in a new tab". Bare YouTube and Google Photos URLs are labelled "YouTube video" and "Google Photos album" in each locale; repeats on one page are numbered ("Google Photos album 2").
- Outline links between documents (`/doc/{id}`) are rewritten to `/{locale}/notes/{share}/doc/{id}`, so they open on this site.
- A note or section with child documents lists them under "Pages in this note" after the body, one 44 px row each, in the authored order from `collections.documents`. Previous/Next use the same order.
- A child page shows a link to its parent note above the title.

## States

- **Not found:** `note.status-not-found` with `note.not-found-*`.
- **Unavailable:** `note.status-unavailable` with `note.empty-*`.
- **Siblings unavailable:** an inline notice.

## Interactions

- The table of contents highlights the current heading on scroll (`aria-current`).
- "Read in Outline" opens a new tab.

## Rules

- The head is tangerine with title, first lines and facts. The text stands on plain paper.
- The table of contents only appears with three or more headings.
- Long code and chord blocks keep the mono face. Prose keeps the body face at line-height 1.7.
