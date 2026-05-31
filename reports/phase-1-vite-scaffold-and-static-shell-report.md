# Phase 1 Report — Vite scaffold & static shell

| Field | Value |
|-------|--------|
| **Phase** | 1 — Vite scaffold & static shell |
| **PRD** | [docs/prd/phase-1-vite-scaffold-and-static-shell.md](../docs/prd/phase-1-vite-scaffold-and-static-shell.md) |
| **Status** | Complete (local validation confirmed by implementer) |
| **Date** | 2026-05-31 |

---

## Summary

Phase 1 delivered a runnable **Vite 6 (vanilla)** project with a static **newspaper shell**: masthead (“The Hacker News Daily”), client-generated edition date (`en-US`), and three styled regions (`#headline`, `#sections`, `#listing`) with neutral placeholders. No Hacker News API calls, no `fetch`, and no `src/api/` or `src/render/` modules.

The project builds to `dist/` with asset paths prefixed for GitHub Pages (`/newspaper-ia-coding/`).

---

## Files created or changed

### Created (application)

| Path | Role |
|------|------|
| `package.json` | Scripts `dev`, `build`, `preview`; sole devDependency `vite` |
| `package-lock.json` | Lockfile from `npm install` |
| `vite.config.js` | `base: '/newspaper-ia-coding/'` |
| `.gitignore` | Excludes `node_modules`, `dist`, logs, editor files |
| `index.html` | Masthead, `#edition-date`, `#headline`, `#sections`, `#listing` |
| `src/main.js` | CSS import; edition date via `Intl.DateTimeFormat` |
| `src/styles/newspaper.css` | Layout, typography, region hierarchy |

### Created (build output, gitignored)

| Path | Role |
|------|------|
| `dist/` | Production build output (`npm run build`) |
| `node_modules/` | Installed dependencies |

### Changed (planning)

| Path | Change |
|------|--------|
| `DEV_PLAN.md` | Phase 1 status set to `DONE` (during implementation) |

### Not created (per PRD / scope)

- `public/favicon.svg` (optional; skipped)
- `src/api/hn.js`, `src/render/newspaper.js`
- `src/api/`, `src/render/` directories

### Preserved (unchanged content)

- `ROADMAP.md`, `AGENTS.md`, `docs/prd/phase-1-vite-scaffold-and-static-shell.md`

---

## Technical decisions

| Decision | Rationale |
|----------|-----------|
| **Manual scaffold** instead of `npm create vite@latest .` | Repo root already contained planning docs; manual files avoid overwrite prompts and match PRD deliverables without template demo cleanup. |
| **Vite `^6.3.5`** (resolved to 6.4.2 in lockfile) | Current major; ESM `vite.config.js` per PRD. |
| **`base: '/newspaper-ia-coding/'`** | Required for GitHub Pages project site per ROADMAP/AGENTS. |
| **Edition locale `en-US`** | PRD default when user preference unspecified. |
| **Neutral placeholders** | e.g. “Headline story will appear here”, section slots, listing bars — not “Loading…” (Phase 4) and not fake HN titles. |
| **`<time id="edition-date">`** | Display text + `datetime` in ISO `YYYY-MM-DD`. |
| **Flex column layout + CSS grid for sections** | Satisfies visible hierarchy on laptop; simple `@media` stack for narrow viewports. |
| **No favicon** | PRD open question default: skip. |

---

## Validation

### Automated (during implementation)

| Step | Result |
|------|--------|
| `npm install` | Success (15 packages audited, 0 vulnerabilities reported) |
| `npm run build` | Success; `dist/index.html` + hashed assets under `dist/assets/` |
| `dist/index.html` asset paths | Prefixed with `/newspaper-ia-coding/` (e.g. `/newspaper-ia-coding/assets/index-*.js`) |
| Source scan | No `fetch` or `hacker-news` references under `src/` |

### Local (reporter-confirmed)

Implementer reported **local validation completed** after implementation, consistent with PRD manual validation (dev server, masthead, edition date, three regions, no HN network traffic, console clean).

| PRD manual step | Status |
|-----------------|--------|
| 1 `npm install` | Confirmed (install + build session) |
| 2 `npm run dev` | Confirmed (local) |
| 3 Masthead title | Confirmed (local) |
| 4 Edition date (long `en-US`) | Confirmed (local) |
| 5 Visual regions styled | Confirmed (local) |
| 6 Network: zero HN Firebase requests | Confirmed (local) |
| 7 Console: no uncaught errors | Confirmed (local) |
| 8 `npm run build` | Confirmed (automated + expected local) |
| 9 `dist/index.html` base prefix | Confirmed (automated inspect) |
| 10 `npm run preview` (optional) | **Not recorded** in this report |

---

## PRD acceptance criteria

| Criterion | Met |
|-----------|-----|
| `package.json` with `dev`, `build`, `preview`; `vite` only as devDependency | Yes |
| `vite.config.js` → `base: '/newspaper-ia-coding/'` | Yes |
| `.gitignore` excludes `node_modules` and `dist` | Yes |
| `index.html` — masthead, `#edition-date`, `#headline`, `#sections`, `#listing` | Yes |
| `src/main.js` — CSS import + `Intl.DateTimeFormat`; no API code | Yes |
| `src/styles/newspaper.css` — visible hierarchy across three regions | Yes |
| `npm run dev` — loads without console errors | Yes (local) |
| `npm run build` — success; `dist/` with bundled assets | Yes |
| No requests to `hacker-news.firebaseio.com` on load | Yes (local) |
| No `src/api/hn.js` or `src/render/newspaper.js` | Yes |
| No SPA framework in `package.json` | Yes |
| `DEV_PLAN.md` Phase 1 → `DONE` | Yes (already updated) |

**PRD items not required / not done**

- Optional `public/favicon.svg` — intentionally omitted.
- Optional `npm run preview` — not documented as run in this phase report.

**No PRD mandatory criterion left open.**

---

## Issues and resolutions

| Issue | Resolution |
|-------|------------|
| PowerShell rejected `&&` between commands | Used `;` separators: `npm install; npm run build` |
| Non-empty repo root blocked unattended `npm create vite .` | Manual file set aligned with Vite vanilla + PRD instead of template generator |
| Dev URL must include `base` path | Documented: use URL printed by Vite (e.g. `http://localhost:5173/newspaper-ia-coding/`), not bare root |

---

## Carryover for Phase 2 (HN API client)

### Ready for next phase

- Stable DOM hooks: `#headline`, `#sections`, `#listing`, `#edition-date`
- `src/main.js` as orchestration entry point
- Build pipeline and GitHub Pages `base` configured

### Limitations / notes

- Regions contain **static placeholders only**; no story data or links.
- **No loading or error UI** — Phase 4; do not add “Loading…” when wiring fetch in Phase 2–3 unless following Phase 4 PRD.
- **CSS is structural**, not final newspaper polish (responsive/print refinements deferred to Phase 3–4 per ROADMAP).
- **`dist/` and `node_modules/`** should not be committed; ensure `.gitignore` is respected in version control.
- **Phase 2 scope:** add `src/api/hn.js` with `fetchTopStoryIds`, `fetchStory`, `fetchStories`; temporary `console.log` in `main.js` — still no DOM story rendering until Phase 3.
- **Deploy (Phase 5)** not started; production site not live yet.

---

## Next phase

**Phase 2 — HN API client** per [DEV_PLAN.md](../DEV_PLAN.md): implement pure fetch helpers in `src/api/hn.js` and verify top 10 stories in the browser console.
