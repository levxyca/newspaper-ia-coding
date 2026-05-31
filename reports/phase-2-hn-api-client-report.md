# Phase 2 Report — HN API client

| Field | Value |
|-------|--------|
| **Phase** | 2 — HN API client |
| **PRD** | [docs/prd/phase-2-hn-api-client.md](../docs/prd/phase-2-hn-api-client.md) |
| **Status** | Complete (local validation confirmed by reporter) |
| **Date** | 2026-05-31 |

---

## Summary

Phase 2 added a **pure data layer** for the Hacker News Firebase API: fetch the first **10** IDs from `topstories.json`, load each item in parallel via `Promise.all`, and return **normalized story objects** from `src/api/hn.js`. Integration in `src/main.js` logs `{ title, score, by }` for verification only.

The **visible page is unchanged** from Phase 1 (placeholders in `#headline`, `#sections`, `#listing`). No `src/render/` module, no loading/error UI, and no new npm dependencies.

---

## Files created or changed

### Created (application)

| Path | Role |
|------|------|
| `src/api/hn.js` | `HN_API_BASE`, `fetchJson`, `fetchTopStoryIds`, `fetchStory`, `fetchStories`, `normalizeStory` |

### Changed (application)

| Path | Change |
|------|--------|
| `src/main.js` | Single `DOMContentLoaded` handler: edition date + `fetchTopStoryIds(10)` → `fetchStories(ids)` → `console.log` / `console.warn` / `console.error` |

### Changed (planning)

| Path | Change |
|------|--------|
| `DEV_PLAN.md` | Phase 2 status set to `DONE` |

### Unchanged (per PRD)

| Path | Note |
|------|------|
| `index.html` | Phase 1 shell only |
| `src/styles/newspaper.css` | No changes |
| `vite.config.js`, `package.json` | No new dependencies |
| `src/render/newspaper.js` | Not created |

---

## Technical decisions

| Decision | Rationale |
|----------|-----------|
| **Internal `fetchJson(url)`** | Shared non-OK and network error handling with URL in message (PRD technical notes). |
| **`normalizeStory(item, id)`** | Single place for null/missing-field checks; rejects missing `id`, `title`, `by`, or `time`. |
| **`score: item.score ?? 0`** | PRD default when API omits score. |
| **`url` / `descendants` passed through** | `undefined` when absent on API payload; no link-URL helper in this phase (Phase 3). |
| **`fetchStories` fail-fast** | `Promise.all` — one failed item rejects entire batch (PRD; no `allSettled`). |
| **Order preserved** | `slice(0, limit)` on topstories + `Promise.all` map order; no sort by score. |
| **One grouped `console.log`** | PRD default: `'HN top stories:'` + array of `{ title, score, by }`. |
| **`console.warn` if `stories.length < 10`** | PRD open-question default for rare short lists. |
| **Errors in `main.js` only** | `console.error` on failure; no `#error` DOM (Phase 4). |
| **No `document` / `console` in `hn.js`** | AGENTS.md / PRD module boundary. |

---

## Validation

### Automated (during implementation)

| Step | Result |
|------|--------|
| `npm run build` | Success; bundle includes API module (5 modules transformed) |
| Node smoke test (`fetchTopStoryIds` + `fetchStories`) | `count: 10`; normalized keys included `by`, `descendants`, `id`, `score`, `time`, `title`, `url` |
| `src/api/hn.js` grep | No `document`, `getElementById`, or `console` |
| `src/main.js` grep | No `render/` import |

### Local (reporter-confirmed)

Reporter stated **local validation completed** after implementation, aligned with PRD manual validation:

| PRD step | Status |
|----------|--------|
| 1 `npm run dev` | Confirmed (local) |
| 2 Phase 1 layout visible | Confirmed (local) |
| 3 Console: 10 stories with `title`, `score`, `by` | Confirmed (local) |
| 4 Order matches HN top stories (#1 first) | Confirmed (local) |
| 5 Network: 1 + 10 requests, 200 | Confirmed (local) |
| 6 No uncaught errors (happy path) | Confirmed (local) |
| 7 Offline → `console.error`, UI unchanged | **Not recorded** in this report |
| 8 `npm run build` | Confirmed (implementation session) |

---

## PRD acceptance criteria

| Criterion | Met |
|-----------|-----|
| `hn.js` exports `fetchTopStoryIds`, `fetchStory`, `fetchStories` | Yes |
| `hn.js` uses fetch + JSON only; no DOM | Yes |
| `fetchTopStoryIds(10)` returns first 10 IDs (or fewer with warn) | Yes |
| `fetchStories` uses `Promise.all` | Yes |
| Normalized shape: `id`, `title`, `url`, `score`, `by`, `time`, `descendants` | Yes |
| Console order = topstories order (not sorted by score) | Yes (local) |
| `main.js` logs `title`, `score`, `by` for 10 stories | Yes (local) |
| Network: 1× `topstories.json` + 10× `item/{id}.json` | Yes (local) |
| Readable `Error` from `hn.js`; `console.error` in `main.js` on failure | Yes (code path; offline check optional) |
| Failed load: visible page unchanged | Yes (by design; local for happy path) |
| No `src/render/newspaper.js`; Phase 1 placeholders in DOM | Yes |
| `npm run build` succeeds; no new runtime npm deps | Yes |
| `DEV_PLAN.md` Phase 2 → `DONE` | Yes |

**No mandatory PRD criterion left open.**

**Not in scope / not claimed**

- User-visible error region or loading states (Phases 4–3).
- `getStoryUrl()` helper (Phase 3).
- Gating/removing `console.log` for production (optional before Phase 5).

---

## Issues and resolutions

| Issue | Resolution |
|-------|------------|
| PowerShell `&&` unsupported in implementation environment | Use `;` between commands |
| Strict `time` required in `normalizeStory` | Reject item if `time` missing — stricter than minimum log fields; ensures Phase 3 has `time` for relative display |

No blockers reported during local validation.

---

## Carryover for Phase 3 (Newspaper layout render)

### Ready

- `fetchTopStoryIds`, `fetchStories` (and `fetchStory`) exported from `src/api/hn.js`
- Normalized story objects with fields needed for headline/sections/listing
- DOM regions `#headline`, `#sections`, `#listing` unchanged and available for render functions

### Limitations / notes

- **Console logging remains** in `main.js` — remove or gate with `import.meta.env.DEV` before Phase 5 deploy if desired.
- **No DOM updates** yet — users still see Phase 1 placeholder copy.
- **No `getStoryUrl()`** — implement in `src/render/newspaper.js`: `url` if set, else `https://news.ycombinator.com/item?id={id}`.
- **No loading/error UX** — Phase 4; Phase 3 may show content pop-in unless loading is added later.
- **Fail-fast fetch** — one bad item in top 10 fails entire load; Phase 4 may need clearer user messaging.
- **`descendants` optional** — display `0` or `—` when undefined (ROADMAP acceptance criteria).

---

## Next phase

**Phase 3 — Newspaper layout render** per [DEV_PLAN.md](../DEV_PLAN.md): create `src/render/newspaper.js` (`renderHeadline`, `renderSections`, `renderListing`) and wire `main.js` to populate the three regions with live data.

---

*Previous: [Phase 1 report](./phase-1-vite-scaffold-and-static-shell-report.md)*
