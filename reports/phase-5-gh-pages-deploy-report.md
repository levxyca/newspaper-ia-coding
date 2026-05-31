# Phase 5 Report — GitHub Pages deploy

| Field | Value |
|-------|--------|
| **Phase** | 5 — GitHub Pages deploy (final phase) |
| **PRD** | [docs/prd/phase-5-gh-pages-deploy.md](../docs/prd/phase-5-gh-pages-deploy.md) |
| **Status** | Complete in repo (local validation confirmed by reporter; live smoke test see below) |
| **Date** | 2026-05-31 |
| **Expected live URL** | `https://levxyca.github.io/newspaper-ia-coding/` (from `origin`: `github.com/levxyca/newspaper-ia-coding`) |

---

## Summary

Phase 5 added **GitHub Actions** deployment for the Vite production build. On push to `main` (or manual `workflow_dispatch`), CI runs `npm ci`, `npm run build`, uploads `dist/` as a Pages artifact, and deploys via `actions/deploy-pages@v4`. A `public/.nojekyll` file ensures GitHub Pages does not apply Jekyll processing.

`package.json` includes `"deploy": "npm run build"` (local build only; production deploy is CI-driven). Phase 2 debug `console.log` was removed from `src/main.js`. `vite.config.js` retains `base: '/newspaper-ia-coding/'`.

**Option B (`gh-pages` branch / `gh-pages` npm package) was not implemented** — single deploy path per PRD.

---

## Files created or changed

### Created

| Path | Role |
|------|------|
| `.github/workflows/deploy-pages.yml` | Build + deploy workflow (Node 20, `upload-pages-artifact@v3`, `deploy-pages@v4`) |
| `public/.nojekyll` | Empty file copied to `dist/` on build |

### Changed

| Path | Change |
|------|--------|
| `package.json` | Added `"deploy": "npm run build"` |
| `src/main.js` | Removed `import.meta.env.DEV` debug `console.log` block |
| `DEV_PLAN.md` | Phase 5 status set to `DONE` |

### Verified (unchanged)

| Path | Note |
|------|------|
| `vite.config.js` | `base: '/newspaper-ia-coding/'` |
| `src/api/hn.js`, `src/render/newspaper.js` | No product changes |

---

## Technical decisions

| Decision | Rationale |
|----------|-----------|
| **Option A — GitHub Actions** | PRD recommended default; no `dist/` on `main`, reproducible CI |
| **`upload-pages-artifact` + `deploy-pages`** | Official GitHub Pages flow (not `peaceiris/actions-gh-pages`) |
| **Triggers: `push` to `main` + `workflow_dispatch`** | Auto deploy on merge; manual re-run |
| **Permissions: `pages: write`, `id-token: write`** | Required for OIDC deploy |
| **`concurrency` group `pages`** | Avoid overlapping deploys |
| **`public/.nojekyll`** | PRD / Pages best practice |
| **`deploy` script = build only** | Documents local preflight; CI publishes on push |
| **Removed DEV `console.log`** | DEV_PLAN deliverable; production bundle has no debug log |
| **No README deploy section** | No README in repo; PRD optional |

---

## Validation

### Automated / local (during implementation)

| Step | Result |
|------|--------|
| `npm run build` | Success |
| `dist/.nojekyll` | Present after build |
| `dist/index.html` asset paths | `/newspaper-ia-coding/assets/...` |
| `package.json` | `vite` only in `devDependencies`; no SPA frameworks |

### Local (reporter-confirmed)

Reporter stated **local validation completed** (aligned with PRD local preflight):

| PRD step | Status |
|----------|--------|
| `npm run build` exit 0 | Confirmed (local) |
| `npm run preview` — stories load, assets OK | Confirmed (local) |
| `package.json` — no React/Vue/Angular | Confirmed (code inspection) |

### Live / CI (not recorded in this report)

These require push to `origin`, **Settings → Pages → Source: GitHub Actions**, and a successful workflow run:

| PRD step | Status |
|----------|--------|
| GitHub Actions workflow green | **Not recorded** |
| Live URL — no 404 on `/newspaper-ia-coding/assets/*` | **Not recorded** |
| Live — 10 HN stories, three-tier layout | **Not recorded** |
| Live — hard refresh, external links | **Not recorded** |
| Live — loading/error on slow/offline | **Not recorded** |

Reporter should complete live smoke test at `https://levxyca.github.io/newspaper-ia-coding/` and tick **Project complete checklist** in `DEV_PLAN.md`.

---

## PRD acceptance criteria

### Deploy / build (repo + local)

| Criterion | Met |
|-----------|-----|
| `base: '/newspaper-ia-coding/'` in vite config | Yes |
| `npm run build` succeeds | Yes (implementation + local) |
| `npm run preview` works | Yes (local, reporter) |
| Exactly one deploy path (Actions) | Yes |
| `package.json` deploy script | Yes |
| No new browser runtime deps; no SPA | Yes |
| Debug log removed or absent in production | Yes (removed from source) |

### Live (ROADMAP project-complete)

| Criterion | Met in this report |
|-----------|-------------------|
| Live URL loads; asset paths correct | **Pending reporter live test** |
| 10 live HN stories on deployed site | **Pending reporter live test** |
| Headline / sections / listing layout | **Pending reporter live test** |
| Link fallback, metadata, loading/error | **Pending reporter live test** (implemented in Phases 3–4; live unverified here) |

**Repo-side Phase 5 work is complete.** **Project-complete** ROADMAP criteria depend on successful Pages deploy and live browser verification.

---

## Issues and resolutions

| Issue | Resolution |
|-------|------------|
| Plan mode blocked non-markdown edits initially | Switched to agent mode; files created |
| Live deploy requires user GitHub settings | Documented: enable Pages → GitHub Actions; push `main` |
| `deploy` script name vs CI-only deploy | `deploy` runs local build; push triggers workflow |

No functional blockers reported during local validation.

---

## Pendencies / post-project notes

There is **no Phase 6** in `DEV_PLAN.md`. After live smoke test passes:

1. Check all items in **Project complete checklist** (`DEV_PLAN.md` / `ROADMAP.md` acceptance criteria).
2. Optionally add a project-level note or tag release on GitHub.

**Remaining operational steps (if not done yet):**

- Commit and push workflow + config to `main`.
- Enable **GitHub Pages** with **GitHub Actions** as source.
- Confirm first workflow run succeeds and note final URL in this report or a short amend.

**Known limitations (by design):**

- No custom domain configuration.
- No backend if HN CORS fails on `github.io` (error UI only, per ROADMAP).
- English-only UI copy.
- Deploy tied to `main` branch pushes (or manual workflow dispatch).

---

## Project status

All five `DEV_PLAN.md` phases are marked **DONE** in the repository. **The Hacker News Daily** is ready for public hosting once GitHub Pages is enabled and the live smoke checklist passes.

---

*Previous: [Phase 4 report](./phase-4-loading-and-error-states-report.md)*
