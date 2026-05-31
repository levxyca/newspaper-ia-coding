# PRD — Phase 2: HN API client

| Field | Value |
|-------|--------|
| **Phase** | 2 of 5 (`DEV_PLAN.md`) |
| **Status** | Not started |
| **Prerequisite** | Phase 1 complete ([report](../../reports/phase-1-vite-scaffold-and-static-shell-report.md)) |
| **Sources** | `DEV_PLAN.md` (Phase 2), `ROADMAP.md` (Step 2), `AGENTS.md` |
| **Implementation** | Not started — this document only |

## Phase size assessment

**Verdict: appropriately sized for one agent session.** Work is confined to one module (`src/api/hn.js`), a thin wiring change in `src/main.js`, and console-based verification. If implementation adds DOM updates, loading UI, `src/render/newspaper.js`, or user-visible error regions, the phase has grown beyond plan—defer to Phases 3–4.

---

## Goal

Implement a **pure JavaScript data layer** that fetches the current top **10** Hacker News story IDs and their item metadata from the public Firebase API, returning normalized story objects via exported functions. Verify integration temporarily through **`console.log` in `main.js`**—no newspaper rendering and no change to the visible static shell beyond what Phase 1 already shows.

Success means Phase 3 can import `fetchTopStoryIds` / `fetchStories` without rewriting fetch logic.

---

## Scope

### In scope

1. **`src/api/hn.js`** (new)
   - Constant `HN_API_BASE = 'https://hacker-news.firebaseio.com/v0'`.
   - **`fetchTopStoryIds(limit = 10)`**
     - `GET ${HN_API_BASE}/topstories.json`
     - Parse JSON array of numeric IDs; return **first `limit` IDs** (default 10) in API order.
     - Reject on non-OK HTTP or network failure with a descriptive `Error`.
   - **`fetchStory(id)`**
     - `GET ${HN_API_BASE}/item/${id}.json`
     - Parse JSON; return a **normalized story object** (see shape below).
     - Reject on non-OK HTTP, network failure, `null` body (deleted/invalid item), or missing `id` / `title` on payload (item not usable as a story row).
   - **`fetchStories(ids)`**
     - `Promise.all(ids.map((id) => fetchStory(id)))`
     - Return array of story objects **in the same order as `ids`** (rank #1 = `ids[0]`).
     - If any single `fetchStory` rejects, the whole `fetchStories` rejects (fail-fast; no partial array in Phase 2).
   - **No** `document`, `window` DOM APIs, or `console` inside `hn.js`.

2. **Normalized story shape** (refinement)

   Each successful `fetchStory` returns a plain object with exactly these keys (map from API, do not pass through unknown fields as required contract):

   | Key | Type | Source | Notes |
   |-----|------|--------|--------|
   | `id` | `number` | `item.id` | Required |
   | `title` | `string` | `item.title` | Required |
   | `url` | `string \| undefined` | `item.url` | Omitted or `undefined` when absent (Ask/text/job without external URL) |
   | `score` | `number` | `item.score` | Default `0` if missing |
   | `by` | `string` | `item.by` | Required for acceptance logging |
   | `time` | `number` | `item.time` | Unix seconds; required on object for Phase 3 |
   | `descendants` | `number \| undefined` | `item.descendants` | Comment count; `undefined` when missing |

   **Order:** Never sort by `score`. Order comes only from `topstories.json` slice + `fetchStories` index order.

   **Link URL helper:** Not required in Phase 2. `https://news.ycombinator.com/item?id={id}` fallback belongs in Phase 3 render (`AGENTS.md`).

3. **`src/main.js`** (alter)
   - After existing `DOMContentLoaded` edition-date logic (same listener or separate—implementation choice), run:
     1. `const ids = await fetchTopStoryIds(10)`
     2. `const stories = await fetchStories(ids)`
     3. Log for verification: each story’s `title`, `score`, `by` (see logging rules below).
   - Import only from `./api/hn.js` (no `render/`).
   - On failure: `console.error` with message; **do not** update `#headline` / `#sections` / `#listing` and **do not** add `#error` UI (Phase 4).

4. **Logging rules** (refinement)

   Accept either:
   - One `console.log` of an array of 10 objects including `title`, `score`, `by`, or
   - Ten `console.log` lines (e.g. prefixed with rank 1–10).

   Optional: log `id` for debugging. Remove or gate verbose logs before Phase 5 deploy (not required in Phase 2).

5. **Build**
   - `npm run build` must still succeed (no new dependencies).

### Deliverables checklist

| Action | Path |
|--------|------|
| Create | `src/api/hn.js` |
| Alter | `src/main.js` |

**Do not create:** `src/render/newspaper.js`, loading CSS, `#error` in HTML.

---

## Out of scope

| Item | Phase |
|------|--------|
| DOM story rendering (`renderHeadline`, etc.) | 3 |
| Updating `#headline`, `#sections`, `#listing` with real titles | 3 |
| Loading skeletons, “Loading…” copy, spinners | 4 |
| User-visible error region (`#error` / masthead error) | 4 |
| `getStoryUrl()` in UI or render module | 3 |
| GitHub Pages deploy | 5 |
| Backend, proxy, API keys | — |
| Fetching more or fewer than 10 stories for the edition | — |
| Re-sorting by `score` | — |
| Unit test files (not in DEV_PLAN unless user requests) | — |
| Retry/backoff, caching, `Promise.allSettled` partial success | — (fail-fast only) |

---

## User flow

Phase 2 is a **developer verification flow**; end users still see the Phase 1 static shell.

```text
1. Developer runs `npm run dev`.
2. Browser loads page (masthead, edition date, placeholder regions unchanged).
3. On DOMContentLoaded, main.js calls HN API:
   a. GET topstories.json → 10 IDs
   b. GET 10× item/{id}.json in parallel
4. Developer opens DevTools → Console:
   - Sees 10 stories with title, score, by in topstories order
5. Developer opens DevTools → Network:
   - 1× topstories.json + 10× item/{id}.json
   - No unexpected third-party calls beyond HN Firebase host
6. On API failure (offline / blocked):
   - console.error visible; page layout still Phase 1 placeholders
```

No user clicks, navigation, or visible data binding.

---

## UI states

The **visible UI remains Phase 1 only** (`static-shell`). API work is invisible to non-DevTools users.

| State | Visible to end user | DevTools |
|-------|---------------------|----------|
| **Static shell** (unchanged) | Masthead, edition date, placeholders | — |
| **Fetch success** | No change vs Phase 1 | Console shows 10 stories |
| **Fetch failure** | No change vs Phase 1 | `console.error`; no silent failure |

**Do not introduce** Loading / Loaded / Error UI states in the page (Phases 3–4).

---

## Technical notes

### API endpoints

| Function | Request |
|----------|---------|
| `fetchTopStoryIds` | `GET https://hacker-news.firebaseio.com/v0/topstories.json` |
| `fetchStory` | `GET https://hacker-news.firebaseio.com/v0/item/{id}.json` |

### Shared fetch helper (recommended)

Internal helper e.g. `fetchJson(url)`:

- `const res = await fetch(url)`
- If `!res.ok` → `throw new Error(\`HN API ${res.status}: ${url}\`)`
- `return res.json()`
- Let network errors propagate or wrap with `new Error('HN API network error: …')`

### `topstories.json` edge cases

| Case | Behavior |
|------|----------|
| Array length ≥ 10 | Return first 10 IDs |
| Array length < 10 | Return all available IDs (fewer than 10 logs)—acceptable but rare; log count in console |
| Empty array | `fetchTopStoryIds` rejects with clear error |
| Non-array JSON | Reject |

### `item/{id}.json` edge cases

| Case | Behavior |
|------|----------|
| `null` (deleted) | `fetchStory` rejects |
| `type` not `story` (e.g. poll, job) | Still accept if `id` + `title` present (top stories are usually stories; keep Phase 2 permissive) |
| Missing `url` | `url: undefined` on normalized object |
| Missing `descendants` | `descendants: undefined` |

### `main.js` structure (reference)

```js
import { fetchTopStoryIds, fetchStories } from './api/hn.js';

document.addEventListener('DOMContentLoaded', async () => {
  setEditionDate(); // existing
  try {
    const ids = await fetchTopStoryIds(10);
    const stories = await fetchStories(ids);
    console.log('HN top stories:', stories.map((s) => ({ title: s.title, score: s.score, by: s.by })));
  } catch (err) {
    console.error('Failed to load HN stories:', err);
  }
});
```

Extract `setEditionDate` from inline listener if needed to avoid duplicate listeners.

### CORS

HN Firebase API allows browser `fetch` from local dev and static origins (`ROADMAP.md`). No proxy in Phase 2.

### Dependencies

No new `package.json` entries. Native `fetch` only.

### Files unchanged

- `index.html`, `src/styles/newspaper.css`, `vite.config.js` (unless accidental formatting only).

---

## Acceptance criteria

- [ ] `src/api/hn.js` exports `fetchTopStoryIds`, `fetchStory`, `fetchStories`.
- [ ] `hn.js` uses only `fetch` + JSON; no DOM / `document`.
- [ ] `fetchTopStoryIds(10)` returns 10 numeric IDs from the start of `topstories.json` (or rejects if unavailable).
- [ ] `fetchStories` uses parallel requests (`Promise.all`).
- [ ] Normalized objects include `id`, `title`, `url`, `score`, `by`, `time`, `descendants` per contract above.
- [ ] Story order in console matches topstories order, not sorted by score.
- [ ] `main.js` logs `title`, `score`, `by` for 10 real stories on successful load.
- [ ] Network tab: 1× `topstories.json` + 10× `item/{id}.json` on success.
- [ ] Non-OK or network errors reject with readable `Error` messages from `hn.js`.
- [ ] Failed load: `console.error` in `main.js`; visible page unchanged from Phase 1.
- [ ] No `src/render/newspaper.js`; regions still show Phase 1 placeholders.
- [ ] `npm run build` succeeds; no new runtime npm dependencies.

---

## Manual validation

| # | Step | Expected result |
|---|------|-----------------|
| 1 | `npm run dev` | Server starts |
| 2 | Open app URL (with `/newspaper-ia-coding/` base) | Phase 1 layout visible |
| 3 | DevTools → Console | 10 stories with real `title`, `score`, `by` (or one array of 10) |
| 4 | Console order | First log entry = current #1 on HN top stories (sanity check vs news.ycombinator.com) |
| 5 | DevTools → Network | 1 + 10 HN requests; status 200 |
| 6 | DevTools → Console | No uncaught errors on happy path |
| 7 | Optional: Network → Offline → reload | `console.error`; placeholders unchanged |
| 8 | `npm run build` | Exit 0 |

---

## Risks / open questions

| Risk / question | Impact | Recommendation |
|-----------------|--------|----------------|
| HN API down or rate-limited | Medium | Fail-fast; `console.error`; Phase 4 adds user-facing error |
| `null` item in top 10 | Low | Reject `fetchStory`; document in console which `id` failed |
| CORS blocked (corporate network) | Medium | No backend; surface error in console only in Phase 2 |
| Verbose logs in production | Low | Gate with `import.meta.env.DEV` or remove before Phase 5 |
| Duplicate `DOMContentLoaded` handlers | Low | Consolidate edition date + fetch in one listener |
| Job/poll items in top 10 | Low | Accept if `title` present; Phase 3 handles display/links |

**Open questions (non-blocking):**

1. **Log format:** single array vs 10 lines — either satisfies PRD; prefer one grouped `console.log` for readability.
2. **Fewer than 10 IDs returned:** acceptable to log fewer with a console warning, or reject—default: return/log all available, warn if `< 10`.

If unanswered: one array log; warn when `stories.length < 10`.

---

## Traceability

| PRD section | `DEV_PLAN.md` | `ROADMAP.md` |
|-------------|---------------|--------------|
| Pure `hn.js` | Phase 2 deliverables | Step 2 |
| Console verify | Manual acceptance | Step 2 “Done when” |
| Field list | API contract | Core feature 2 |
| No DOM render | Out of scope | Step 3+ |
| Order preserved | Manual acceptance #4 | AGENTS sort order |

---

## Post-implementation

When complete:

1. Set `DEV_PLAN.md` Phase 2 status to `DONE`.
2. Add `reports/phase-2-hn-api-client-report.md` (optional, same pattern as Phase 1).
3. Begin **Phase 3 — Newspaper layout render** PRD/implementation.

---

*Previous: [Phase 1 PRD](./phase-1-vite-scaffold-and-static-shell.md)*
