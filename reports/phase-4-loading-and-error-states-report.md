# Phase 4 Report — Loading & error states

| Field | Value |
|-------|--------|
| **Phase** | 4 — Loading & error states |
| **PRD** | [docs/prd/phase-4-loading-and-error-states.md](../docs/prd/phase-4-loading-and-error-states.md) |
| **Status** | Complete (local validation confirmed by reporter) |
| **Date** | 2026-05-31 |

---

## Summary

Phase 4 made the HN fetch lifecycle visible in the UI. On each load, **`showLoading()`** replaces content in `#headline`, `#sections`, and `#listing` with **“Loading…”** before any network request. On success, Phase 3 render functions replace loading with live stories. On failure (API error or fewer than 10 stories), regions are cleared, a **single** message appears in `#error`, and **`console.error`** records the failure.

`src/api/hn.js` was not modified. Deploy remains Phase 5.

---

## Files created or changed

### Changed (application)

| Path | Change |
|------|--------|
| `index.html` | Added `<div id="error" class="edition-error" role="alert" hidden>` after masthead |
| `src/render/newspaper.js` | Added `showLoading`, `clearRegions`, `hideError`, `showError`, `setNewspaperBusy`; Phase 3 render functions unchanged |
| `src/main.js` | `loadEdition()` pipeline: `hideError` → `showLoading` → fetch → render or error; `stories.length !== 10` throws |
| `src/styles/newspaper.css` | `.edition-error`, `.edition-error[hidden]`, `.region-loading` |

### Changed (planning)

| Path | Change |
|------|--------|
| `DEV_PLAN.md` | Phase 4 status set to `DONE` |

### Unchanged (per PRD)

| Path | Note |
|------|------|
| `src/api/hn.js` | No changes |
| `vite.config.js`, `package.json` | No new dependencies |

---

## Technical decisions

| Decision | Rationale |
|----------|-----------|
| **`#error` below masthead** | PRD default; keeps edition date separate from error copy |
| **Text “Loading…” (not skeleton)** | PRD Option A default; simplest meet of DEV_PLAN |
| **Generic `ERROR_MSG` in UI** | PRD: no `err.message` shown to users; detail in `console.error` only |
| **`stories.length !== 10` → throw** | Replaces Phase 3 silent `return`; triggers same error path as fetch failure |
| **`clearRegions()` on error** | Regions must not show fake or partial success UI |
| **`loadEdition()` extracted** | Single async flow with `try` / `catch` / `finally` |
| **`showLoading()` before first `await`** | Reduces Phase 1 placeholder flash (PRD refinement) |
| **`setNewspaperBusy` + `aria-busy` on `.newspaper`** | PRD optional a11y enhancement |
| **`hideError()` at load start** | Error hidden on each reload attempt |
| **Success path: render `replaceChildren`** | Removes loading without separate “hide loading” call |
| **No retry button** | PRD: browser reload sufficient |

---

## Validation

### Automated (during implementation)

| Step | Result |
|------|--------|
| `npm run build` | Success (6 modules transformed) |
| `src/render/newspaper.js` grep for `fetch(` | No matches |

### Local (reporter-confirmed)

Reporter stated **local validation completed**, aligned with PRD manual validation:

| PRD step | Status |
|----------|--------|
| 1 `npm run dev` | Confirmed (local) |
| 2 Normal reload: loading → full paper; `#error` hidden | Confirmed (local) |
| 3 Slow 3G: loading in all 3 regions before content | Confirmed (local) |
| 4 Offline: one error message; no fake headlines | Confirmed (local) |
| 5 `console.error` on failure | Confirmed (local) |
| 6 Online reload after offline: full edition | Confirmed (local) |
| 7 Phase 3 regression (headline, sections, listing, links) | Confirmed (local) |
| 8 `npm run build` | Confirmed (implementation session) |

---

## PRD acceptance criteria

| Criterion | Met |
|-----------|-----|
| Loading visible in `#headline`, `#sections`, `#listing` on load start | Yes |
| Success: Phase 3 content; loading removed via render | Yes |
| Failure: one `#error` message | Yes |
| Failure: no fake/partial story UI | Yes (`clearRegions`) |
| `console.error` on failure; no empty `catch` | Yes |
| Slow 3G: loading before content | Yes (local) |
| Offline → error; reload → recovery | Yes (local) |
| Phase 3 regression on success | Yes (local) |
| `npm run build` OK; no new deps | Yes |
| No `fetch` in `newspaper.js` | Yes |
| `DEV_PLAN.md` Phase 4 → `DONE` | Yes |

**PRD optional / not done**

| Item | Note |
|------|------|
| CSS skeleton loading | Not implemented; text loading used per PRD default |
| Retry button | Out of scope |
| Technical error text in UI | Not shown (by design) |

**No mandatory PRD criterion left open.**

---

## Issues and resolutions

| Issue | Resolution |
|-------|------------|
| Phase 3 silent skip when `< 10` stories | Replaced with `throw` and user-visible error |
| Brief static HTML placeholder before JS | Mitigated by synchronous `showLoading()` at start of `loadEdition()` |

No blockers reported during local validation.

---

## Carryover for Phase 5 (GitHub Pages deploy)

### Ready

- Full app: fetch, render, loading, and error UX complete for static hosting
- `dist/` builds with bundled assets under `/newspaper-ia-coding/`
- `vite.config.js` `base` already set for project Pages

### Limitations / notes

- **Deploy tooling not chosen yet** — `gh-pages` branch vs GitHub Actions (DEV_PLAN Phase 5; pick one)
- **Dev `console.log`** still gated with `import.meta.env.DEV` in `main.js` (Phase 5 may remove entirely)
- **No live URL** until Phase 5 smoke-test
- **CORS** must work from `*.github.io` origin; no backend fallback per ROADMAP
- **Error copy is English only** — no i18n (out of roadmap)

---

## Next phase

**Phase 5 — GitHub Pages deploy** per [DEV_PLAN.md](../DEV_PLAN.md): `deploy` script or CI workflow, enable Pages, verify live URL and asset paths.

---

*Previous: [Phase 3 report](./phase-3-newspaper-layout-render-report.md)*
