# PRD — Phase 3: Newspaper layout render

| Field | Value |
|-------|--------|
| **Phase** | 3 of 5 (`DEV_PLAN.md`) |
| **Status** | Not started |
| **Prerequisites** | Phase 1 `DONE`, Phase 2 `DONE` ([phase-2 report](../../reports/phase-2-hn-api-client-report.md)) |
| **Sources** | `DEV_PLAN.md` (Phase 3), `ROADMAP.md` (features 3, Step 4 polish split), `AGENTS.md` |
| **Implementation** | Not started — this document only |

## Phase size assessment

**Verdict: appropriately sized for one agent session**, but it is the **largest functional phase so far** (new render module + CSS + orchestration). Scope includes three render functions, styling three tiers, and wiring `main.js`—not loading/error UI or deploy.

If implementation adds loading skeletons, `#error`, `@media print`, or removes Phase 2 logging gates, treat that as scope creep and defer to Phases 4–5.

**Note on ROADMAP vs DEV_PLAN:** `ROADMAP.md` Step 3 mentions loading/error in `main.js`; **`DEV_PLAN.md` assigns those to Phase 4**. This PRD follows **DEV_PLAN Phase 3** only. A brief placeholder-to-content flash is acceptable until Phase 4.

---

## Goal

Render the **top 10 live Hacker News stories** into the existing newspaper shell: **headline** (#1), **sections** (#2–#4), and **listing** (#5–#10), with correct links, metadata, and visual hierarchy. Reuse `src/api/hn.js` without changes to fetch logic; add `src/render/newspaper.js` and update `main.js` plus `newspaper.css`.

End users see real story titles and links in the page—not only in the console.

---

## Scope

### In scope

1. **`src/render/newspaper.js`** (new)

   **Exported helpers (recommended)**

   | Function | Purpose |
   |----------|---------|
   | `getStoryUrl(story)` | `story.url` if truthy, else `https://news.ycombinator.com/item?id=${story.id}` |
   | `formatCommentCount(descendants)` | Number when defined; `0` or `—` when missing (pick one style project-wide; default `0`) |
   | `formatRelativeTime(unixSeconds)` | Human-readable relative time from `story.time` (e.g. `Intl.RelativeTimeFormat` or equivalent) |
   | `renderHeadline(story)` | Render into `#headline` |
   | `renderSections(stories)` | Render **exactly 3** items into `#sections` (input: stories at indices 1–3) |
   | `renderListing(stories)` | Render **exactly 6** rows into `#listing` (input: stories at indices 4–9) |

   **Render contract**

   - Target containers: `#headline`, `#sections`, `#listing` (get via `document.getElementById`).
   - **Clear** container contents (`textContent = ''` or `replaceChildren()`) before inserting new DOM—removes Phase 1 placeholders.
   - **No `fetch`** in this file; accept normalized story objects from Phase 2 (`id`, `title`, `url`, `score`, `by`, `time`, `descendants`).
   - Title links: `href` from `getStoryUrl(story)`; `target="_blank"`; `rel="noopener noreferrer"`.
   - **Do not sort** stories inside render functions; caller passes pre-ordered slices.

   **Per-region content (refinement)**

   | Region | Rank | Required visible fields |
   |--------|------|-------------------------|
   | Headline | 1 | Linked **title**, **score**, **author** (`by`), **relative time**, **comment count** |
   | Sections | 2–4 | Linked **title**, **score**, **author**, **comment count** (shorter layout than headline; relative time optional) |
   | Listing | 5–10 | Visible **rank number** (5–10), linked **title**, **score**, **author**, **comment count** |

   Use semantic markup where practical (`<article>`, `<h2>`/`<h3>`, `<a>`, `<ol>` for listing).

2. **`src/main.js`** (alter)

   - Keep `setEditionDate()` on `DOMContentLoaded`.
   - Pipeline: `fetchTopStoryIds(10)` → `fetchStories(ids)` → render:
     - `renderHeadline(stories[0])`
     - `renderSections(stories.slice(1, 4))`
     - `renderListing(stories.slice(4, 10))`
   - Preserve **topstories order**; never sort by `score`.
   - On success: remove or gate Phase 2 verification `console.log` (recommended: wrap in `if (import.meta.env.DEV)` or delete).
   - On failure: keep `console.error` only—**no** user-visible error UI (Phase 4).

   **Precondition:** `stories.length === 10` after successful fetch (Phase 2 contract). If fewer, render what exists or skip render with `console.warn`—default: only call render when `stories.length === 10` to match acceptance tests.

3. **`src/styles/newspaper.css`** (alter)

   - Style rendered content (not placeholder bars): headline largest; sections as cards/columns; listing compact numbered rows.
   - **Basic responsive rules** (e.g. stack section columns on narrow viewports)—per DEV_PLAN / ROADMAP Step 4 partial.
   - Replace or override Phase 1 placeholder-only rules as needed; avoid duplicate/conflicting layout.

4. **`index.html`** (alter only if required)

   - **Prefer** rendering via JS into existing `#headline`, `#sections`, `#listing`.
   - Optional: remove static placeholder nodes from HTML if render always rebuilds containers—not required if JS clears containers on load.

5. **Build**

   - `npm run build` succeeds; no new dependencies.

### Deliverables checklist

| Action | Path |
|--------|------|
| Create | `src/render/newspaper.js` |
| Alter | `src/main.js` |
| Alter | `src/styles/newspaper.css` |
| Alter (optional) | `index.html` |

**Do not create:** `#error`, loading skeleton markup, deploy scripts.

---

## Out of scope

| Item | Phase |
|------|--------|
| Loading skeletons, “Loading…” in regions | 4 |
| User-visible error region / masthead error message | 4 |
| GitHub Pages deploy | 5 |
| Changes to `src/api/hn.js` (unless bugfix—avoid in Phase 3) | — |
| Mock/hardcoded story data in UI | — |
| Search, filters, pagination, dark mode, i18n, analytics | — |
| `@media print` polish (optional in ROADMAP Step 4) | 3 optional / defer if timeboxed |
| Retry, caching, `Promise.allSettled` | — |
| Unit test files | — |

---

## User flow

```text
1. User opens site (dev or preview).
2. Phase 1 shell appears briefly (placeholders in three regions).
3. main.js fetches top 10 stories (Phase 2 API).
4. newspaper.js fills #headline, #sections, #listing with live HN content.
5. User reads headline (#1), scans sections (#2–#4) and listing (#5–#10).
6. User clicks a title:
   - With url → external article in new tab
   - Without url → HN discussion item page in new tab
7. User may hard refresh → same flow (live data, no mock).
```

No in-app navigation beyond external links.

---

## UI states

| State | Visible UI | When |
|-------|------------|------|
| **Placeholder** | Phase 1 copy / empty slots | Initial paint until render runs |
| **Loaded** | Live HN stories in three tiers | After successful fetch + render |
| **Failed** | Placeholders may remain; no dedicated error block | Fetch/render throw; `console.error` only (Phase 4 improves) |

**Not in Phase 3:** dedicated Loading or Error UI components.

**Acceptable:** short placeholder → content flash (documented limitation until Phase 4).

---

## Technical notes

### Story slicing (caller: `main.js`)

```js
const stories = await fetchStories(ids); // length 10
renderHeadline(stories[0]);
renderSections(stories.slice(1, 4));   // 3 stories, ranks 2–4
renderListing(stories.slice(4, 10));  // 6 stories, ranks 5–10
```

Listing rank labels: **5** through **10** (not 0-based index).

### `getStoryUrl(story)`

```js
export function getStoryUrl(story) {
  return story.url || `https://news.ycombinator.com/item?id=${story.id}`;
}
```

### Relative time

Use `story.time` (Unix seconds). Example with `Intl.RelativeTimeFormat('en-US', { numeric: 'auto' })` and day/hour deltas—or a minimal “N hours ago” formatter. Display in headline only unless sections also show time (optional).

### DOM approach

Acceptable patterns:

- `createElement` + `append` (no innerHTML with untrusted strings—use `textContent` for titles/scores/authors).
- Or `replaceChildren(...builtNodes)` on `#headline`, etc.

### CSS class naming (refinement)

Use BEM-style consistent with Phase 1, e.g.:

- `.story-headline`, `.story-headline__title`, `.story-headline__meta`
- `.story-sections`, `.story-card`
- `.story-listing`, `.story-listing__rank`, `.story-listing__row`

Exact names are implementation choice; hierarchy must be obvious.

### Module boundaries

| Module | Allowed |
|--------|---------|
| `hn.js` | fetch only |
| `newspaper.js` | DOM + formatting; no fetch |
| `main.js` | orchestration |

### Files unchanged by default

- `vite.config.js`, `package.json`

---

## Acceptance criteria

- [ ] `src/render/newspaper.js` exports `renderHeadline`, `renderSections`, `renderListing`.
- [ ] `getStoryUrl` (or equivalent) used for all title links; external links use `target="_blank"` and `rel="noopener noreferrer"`.
- [ ] `#headline` shows rank **#1** with title, score, author, relative time, comment count.
- [ ] `#sections` shows **exactly 3** stories (#2–#4) with title, score, author, comment count.
- [ ] `#listing` shows **exactly 6** rows (#5–#10) with visible rank numbers **5–10**.
- [ ] All titles are live HN data (no hardcoded/mock titles in source).
- [ ] Order matches topstories (first visible = current HN #1).
- [ ] Click story with `url` opens article; story without `url` opens `news.ycombinator.com/item?id=…`.
- [ ] `newspaper.js` contains no `fetch` / no imports from `api/` for fetching.
- [ ] `main.js` calls API then render; does not sort by score.
- [ ] `npm run build` succeeds; no new npm dependencies.
- [ ] No loading skeletons or `#error` region added.

---

## Manual validation

| # | Step | Expected result |
|---|------|-----------------|
| 1 | `npm run dev` | Server starts |
| 2 | Hard refresh page | Placeholders may flash, then live content |
| 3 | Headline | Current #1 HN story title (compare [news.ycombinator.com](https://news.ycombinator.com)) |
| 4 | Sections | 3 stories, ranks 2–4 |
| 5 | Listing | 6 rows, ranks labeled 5–10 |
| 6 | Metadata | Each story shows title, score, author; comment count as number or `0`/`—` |
| 7 | Headline time | Relative time visible (e.g. “3 hours ago”) |
| 8 | Link with URL | Opens destination in new tab |
| 9 | Link without URL (if in top 10) | Opens HN item page in new tab |
| 10 | DevTools → Network | 1 + 10 HN requests (unchanged from Phase 2) |
| 11 | Viewport ~375px width | Layout readable; sections not broken (basic responsive) |
| 12 | `npm run build` | Exit 0 |

---

## Risks / open questions

| Risk / question | Impact | Recommendation |
|-----------------|--------|----------------|
| Placeholder flash before render | Low | Accept in Phase 3; Phase 4 adds loading state |
| XSS via `innerHTML` with titles | Medium | Use `textContent` / `createElement` for user-visible strings |
| Ask/job post without `url` in top 10 | Low | `getStoryUrl` fallback |
| Phase 2 `console.log` left in production | Low | Gate with `import.meta.env.DEV` in Phase 3 |
| `stories.length < 10` | Low | Do not render partial edition; `console.warn` + keep placeholders |
| ROADMAP Step 3 vs DEV_PLAN split | Medium | Follow DEV_PLAN: no loading/error UI in Phase 3 |

**Open questions (non-blocking):**

1. **Comment count missing:** display `0` or `—`? Default: **`0`** (ROADMAP allows either; pick one consistently).
2. **Sections show relative time?** Optional; default: **no** (headline only).
3. **Remove placeholder HTML in `index.html`?** Optional; default: **JS clears containers** (minimal HTML diff).

---

## Traceability

| PRD section | `DEV_PLAN.md` | `ROADMAP.md` |
|-------------|---------------|--------------|
| Three-tier layout | Phase 3 render rules | Core feature 3 |
| Link fallback | Phase 3 bullets | Core feature 2 |
| No loading/error UI | Phase 3 out of scope | Step 3 split → Phase 4 in DEV_PLAN |
| Responsive CSS | Phase 3 deliverable | Step 4 partial |
| `getStoryUrl` | Phase 2 report carryover | AGENTS.md |

---

## Post-implementation

When complete:

1. Set `DEV_PLAN.md` Phase 3 status to `DONE`.
2. Add `reports/phase-3-newspaper-layout-render-report.md` (optional).
3. Begin **Phase 4 — Loading & error states**.

---

*Previous: [Phase 2 PRD](./phase-2-hn-api-client.md)*
