# PRD — Phase 4: Loading & error states

| Field | Value |
|-------|--------|
| **Phase** | 4 of 5 (`DEV_PLAN.md`) |
| **Status** | Not started |
| **Prerequisites** | Phases 1–3 `DONE` ([phase-3 report](../../reports/phase-3-newspaper-layout-render-report.md)) |
| **Sources** | `DEV_PLAN.md` (Phase 4), `ROADMAP.md` (Step 3 loading/error, acceptance criteria), `AGENTS.md` |
| **Implementation** | Not started — this document only |

## Phase size assessment

**Verdict: appropriately sized for one agent session.** Work is orchestration and UX in existing files: loading indicators in three regions, one error surface, CSS, and small helpers in `newspaper.js`. No new API logic, no deploy, no changes to story layout rules from Phase 3.

If implementation adds retry buttons, toast libraries, per-region error messages, or backend proxies, scope has expanded beyond plan.

---

## Goal

Make the **fetch lifecycle visible** so users never see an empty or misleading page during slow or failed loads. Before HN data arrives, all three content regions show a **loading** state; on success, Phase 3 content appears; on failure, **one** clear, user-visible error appears and regions must not look like a successfully loaded edition.

---

## Scope

### In scope

1. **Loading state (before fetch completes)**

   - Trigger: immediately when `main.js` starts the load pipeline (after `setEditionDate()`), **before** `fetchTopStoryIds`.
   - Targets: `#headline`, `#sections`, `#listing` — **all three** show loading UI simultaneously.
   - Allowed indicators (pick one approach, apply consistently):
     - Text: **“Loading…”** (now allowed; reserved for this phase per Phase 1 PRD), or
     - CSS skeleton blocks (pulse bars) per region shape.
   - Must not leave empty white blocks inside regions during fetch.
   - Hide/remove loading when render functions run successfully.

2. **Error state (fetch or validation failure)**

   - Trigger: `catch` from API calls **or** `stories.length !== 10` after fetch (refinement: treat short count as failure for user-visible error, not silent `return`).
   - **One** user-visible message — not three region-specific errors.
   - **Placement (choose one; default):** dedicated `#error` in `index.html` (recommended for clarity vs masthead edition line).
     - Alternative per AGENTS.md: message in masthead — only if `#error` is rejected; do not use both.
   - Message: plain language (e.g. “Could not load today’s stories. Check your connection and reload.”); optional inclusion of `err.message` in DEV only or as secondary muted text — keep primary message human-readable.
   - On error: clear loading from regions; **do not** call Phase 3 render functions; regions must not display fake headlines or stale success content.
   - Keep `console.error('Failed to load HN stories:', err)` (or equivalent) — do not use empty `catch`.
   - Hide `#error` (or clear masthead error) at the start of each load attempt.

3. **`src/main.js`** (alter)

   Suggested pipeline:

   ```text
   setEditionDate()
   hideError()
   showLoading()           // all three regions
   try:
     ids = fetchTopStoryIds(10)
     stories = fetchStories(ids)
     if stories.length !== 10 → throw or showError(...)
     renderHeadline / Sections / Listing  // replaces loading via replaceChildren
   catch:
     showError(message)
     clearRegions() or showLoading(false) // regions not showing fake stories
   ```

   - Phase 3 render calls unchanged in contract (order, slices).
   - Dev-only `console.log` may remain gated with `import.meta.env.DEV`.

4. **`src/render/newspaper.js`** (alter — helpers only)

   Optional exports (names illustrative):

   | Function | Purpose |
   |----------|---------|
   | `showLoading()` | Set loading UI in `#headline`, `#sections`, `#listing` |
   | `clearRegions()` | Clear three regions (empty or minimal) on error |
   | `hideError()` / `showError(message)` | If error DOM managed from render module — **or** keep error DOM in `main.js` only |

   - **No `fetch`** added to this file.
   - Phase 3 `renderHeadline` / `renderSections` / `renderListing` behavior unchanged; successful render still uses `replaceChildren` (which removes loading nodes).

5. **`index.html`** (alter — recommended)

   - Add hidden-by-default error container, e.g. after masthead or before `<main>`:

     ```html
     <div id="error" class="edition-error" role="alert" hidden></div>
     ```

   - `hidden` attribute until error; remove `hidden` and set `textContent` on failure.
   - Do not remove `#headline`, `#sections`, `#listing`.

6. **`src/styles/newspaper.css`** (alter)

   - `.region--loading` or skeleton classes for headline / sections / listing shapes.
   - `.edition-error` — visible, readable (contrast, padding); not only console-red.
   - Ensure error state does not break Phase 3 layout when hidden.

7. **Build**

   - `npm run build` succeeds; no new dependencies.

### Deliverables checklist

| Action | Path |
|--------|------|
| Alter | `src/main.js` |
| Alter | `src/render/newspaper.js` (helpers, optional error helpers) |
| Alter | `src/styles/newspaper.css` |
| Alter | `index.html` (add `#error`, default) |

**Do not alter:** `src/api/hn.js` (unless critical bugfix — avoid).

---

## Out of scope

| Item | Phase |
|------|--------|
| GitHub Pages deploy | 5 |
| Retry button / auto-retry / exponential backoff | — |
| Per-region error messages (three different errors) | — |
| Backend, proxy, API key | — |
| New features (search, filters, >10 stories) | — |
| Changes to story link rules, sort order, or tier layout | — |
| `@media print` polish | — (still optional) |
| Removing `import.meta.env.DEV` console.log | 5 (optional) |
| Toast/modal libraries | — |

---

## User flow

### Happy path (slow network)

```text
1. User opens site.
2. Masthead + edition date appear.
3. #headline, #sections, #listing show loading (all three).
4. Fetch completes (1 + 10 HN requests).
5. Loading replaced by Phase 3 newspaper content.
6. #error stays hidden.
```

### Error path

```text
1. User opens site (or reloads offline).
2. Loading visible in three regions.
3. Fetch fails OR fewer than 10 stories.
4. Loading cleared; regions empty or neutral (no fake stories).
5. Single #error message visible (role="alert").
6. console.error in DevTools.
```

### Recovery

```text
1. User fixes network (or unblocks host).
2. User reloads page.
3. Full happy path runs again; #error hidden at start of load.
```

No in-app “Retry” button required — browser reload is sufficient per DEV_PLAN manual acceptance.

---

## UI states

| State | `#headline` `#sections` `#listing` | `#error` | Masthead |
|-------|-----------------------------------|----------|----------|
| **Initial HTML** | Phase 1 placeholders (brief) | hidden | title + date |
| **Loading** | Loading/skeleton in all three | hidden | unchanged |
| **Loaded** | Phase 3 live stories | hidden | unchanged |
| **Error** | Cleared / neutral (no success layout) | visible, one message | unchanged (default) |

**State machine (simplified)**

```text
Loading → Loaded     (fetch OK, 10 stories, render OK)
Loading → Error      (fetch fail OR count !== 10)
Error   → Loading    (new page load only)
Loaded  → Loading    (new page load only)
```

---

## Technical notes

### When to show error (refinement)

| Condition | User-visible error? |
|-----------|---------------------|
| Network/offline | Yes |
| HN HTTP non-OK | Yes |
| `fetchStory` rejects (null item, etc.) | Yes |
| `stories.length < 10` | Yes (replace Phase 3 silent `return`) |
| Render throws (unlikely) | Yes (`catch` same path) |

### Loading implementation options

**Option A — Text:** Each region `replaceChildren` with `<p class="region-loading">Loading…</p>`.

**Option B — Skeleton:** CSS animated bars mimicking headline / 3 cards / 6 rows (no fake titles).

Default if unspecified: **Option A** (simplest, meets DEV_PLAN).

### Error placement default

Use **`#error`** below masthead, `role="alert"`, `hidden` when inactive. Avoid duplicating error in masthead edition line (edition date should remain visible).

### Accessibility

- `role="alert"` on error container when shown.
- Loading regions: `aria-busy="true"` on `<main class="newspaper">` during load (optional enhancement).
- Remove `aria-busy` when loaded or error.

### Module boundaries

| Module | Loading/error |
|--------|----------------|
| `hn.js` | Unchanged; throws on failure |
| `newspaper.js` | `showLoading`, optional `showError`/`hideError`, `clearRegions`; render* on success |
| `main.js` | Orchestrates sequence |

### `index.html` note

Static placeholders remain in HTML for no-JS fallback; JS should replace them on first paint with loading, then content or error. Consider calling `showLoading()` synchronously at start of `DOMContentLoaded` before `await` to minimize placeholder flash (refinement).

### Files unchanged by default

- `vite.config.js`, `package.json`

---

## Acceptance criteria

- [ ] On load start, all three regions (`#headline`, `#sections`, `#listing`) show a visible loading indicator.
- [ ] On successful fetch of 10 stories, loading is removed and Phase 3 content appears (headline, 3 sections, 6 listing rows).
- [ ] On fetch failure, exactly **one** user-visible error message is shown (`#error` or documented masthead alternative).
- [ ] On failure, regions do not show fake or partial success story UI.
- [ ] `console.error` is called on failure; no empty `catch` blocks.
- [ ] Throttled network (Slow 3G): loading visible before stories appear.
- [ ] Offline/block HN: error visible; reload after recovery restores full edition.
- [ ] Phase 3 checks still pass after successful load (links, ranks, metadata).
- [ ] `npm run build` succeeds; no new npm dependencies.
- [ ] No `fetch` added to `newspaper.js` for API calls.

---

## Manual validation

| # | Step | Expected result |
|---|------|-----------------|
| 1 | `npm run dev` | Server starts |
| 2 | Normal reload | Brief loading → full newspaper; no visible `#error` |
| 3 | DevTools → Network → **Slow 3G** → reload | Loading visible in all 3 regions before content |
| 4 | DevTools → **Offline** → reload | One clear error message; no fake headlines in regions |
| 5 | Console | `console.error` on failure path |
| 6 | Back online → reload | Full edition loads; error hidden |
| 7 | Phase 3 regression | Headline #1, 3 sections, listing 5–10, links work |
| 8 | `npm run build` | Exit 0 |

---

## Risks / open questions

| Risk / question | Impact | Recommendation |
|-----------------|--------|----------------|
| Placeholder flash before `showLoading()` | Low | Call `showLoading()` first line in load handler (sync) |
| `#error` vs masthead | Low | Default `#error` |
| `stories.length < 10` currently silent | Medium | Treat as error in Phase 4 |
| Skeleton vs text loading | Low | Default text “Loading…” |
| `index.html` still has static placeholders | Low | Overwritten immediately by `showLoading()` |

**Open questions (non-blocking):**

1. **Show technical `err.message` to users?** Default: **no** (generic copy only); DEV console keeps detail.
2. **Retry button?** Default: **no** (reload only).

---

## Traceability

| PRD section | `DEV_PLAN.md` | `ROADMAP.md` |
|-------------|---------------|--------------|
| Loading in 3 regions | Phase 4 behavior | Step 3, acceptance #97 |
| Single error | Phase 4, AGENTS.md | Step 3 |
| No fake data on error | Phase 4 manual #2 | Acceptance criteria |
| `#error` optional | Phase 4 deliverable | — |
| Phase 3 unchanged on success | Manual #4 | — |

---

## Post-implementation

When complete:

1. Set `DEV_PLAN.md` Phase 4 status to `DONE`.
2. Add `reports/phase-4-loading-and-error-states-report.md` (optional).
3. Begin **Phase 5 — GitHub Pages deploy**.

---

*Previous: [Phase 3 PRD](./phase-3-newspaper-layout-render.md)*
