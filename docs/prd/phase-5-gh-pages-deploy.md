# PRD — Phase 5: GitHub Pages deploy

| Field | Value |
|-------|--------|
| **Phase** | 5 of 5 (`DEV_PLAN.md`) |
| **Status** | Not started |
| **Prerequisites** | Phases 1–4 `DONE` ([phase-4 report](../../reports/phase-4-loading-and-error-states-report.md)) |
| **Sources** | `DEV_PLAN.md` (Phase 5), `ROADMAP.md` (Step 5, project acceptance criteria), `AGENTS.md` |
| **Implementation** | Not started — this document only |

## Phase size assessment

**Verdict: appropriately sized for one agent session**, assuming the GitHub repository exists and the implementer can enable Pages in repo settings (or document manual steps). Work is mostly configuration: one deploy path, `package.json` script, optional workflow file, smoke-test checklist.

If implementation adds custom domains, staging environments, or multiple deploy targets, scope has expanded.

**Blocking external step:** Publishing requires push access and GitHub Pages enabled on the remote—cannot be fully verified without the user’s GitHub account.

---

## Goal

Ship the production **`dist/`** build to **GitHub Pages** so the public project site at `https://<github-user>.github.io/newspaper-ia-coding/` serves the full newspaper: correct asset paths, live HN data, loading/error UX, and no 404s on bundled JS/CSS.

Completing this phase satisfies the **project-complete** acceptance criteria in `ROADMAP.md`.

---

## Scope

### In scope

1. **Confirm build configuration**
   - [vite.config.js](vite.config.js) keeps `base: '/newspaper-ia-coding/'` (already set in Phase 1—verify, do not change).
   - `npm run build` produces `dist/` with asset references prefixed `/newspaper-ia-coding/`.

2. **Choose exactly one deploy mechanism** (refinement — pick during implementation; document in report/README if needed)

   **Option A — GitHub Actions (recommended default)**

   - Create `.github/workflows/deploy-pages.yml` (name illustrative).
   - Triggers: `push` to `main` (or default branch) and/or `workflow_dispatch`.
   - Steps: `checkout` → `setup-node` → `npm ci` → `npm run build` → deploy `dist/` via official Pages actions:
     - `actions/upload-pages-artifact` + `actions/deploy-pages`, **or**
     - `peaceiris/actions-gh-pages@v3` with `publish_dir: ./dist`.
   - Repo Settings → Pages → Source: **GitHub Actions**.
   - No commit of `dist/` to `main`.

   **Option B — `gh-pages` branch (manual / script)**

   - Add devDependency `gh-pages` (optional) or document manual push of `dist/` contents to `gh-pages` branch root.
   - `package.json` script, e.g. `"deploy": "npm run build && gh-pages -d dist"` (exact flags per tool docs).
   - Repo Settings → Pages → Source: **`gh-pages` branch** `/ (root)`.
   - Add `gh-pages` to `.gitignore`? **No** — branch holds deploy output; do not merge `dist/` into `main`.

   **Rule:** Implement **one** option only; do not commit both unless user explicitly requests migration path.

3. **`package.json` (alter)**

   - Add `"deploy"` script aligned with chosen option, **or** document that deploy is CI-only (`"deploy": "npm run build"` + note “push to main to deploy”).
   - Keep existing `dev`, `build`, `preview`.
   - No React/Vue/Angular; no new **runtime** browser dependencies.

4. **`src/main.js` (alter — optional cleanup)**

   - DEV_PLAN: remove Phase 2 debug `console.log` if still present.
   - **Current state:** log is gated with `import.meta.env.DEV` (stripped/disabled in production build)—**optional removal** for cleanliness; not required if production bundle has no user-visible log.

5. **Local preflight (before / after first deploy)**

   - `npm run build` → exit 0.
   - `npm run preview` → open preview URL; confirm stories load, loading/error behavior sane, Network shows HN requests.

6. **Live smoke test** (after deploy propagates)

   - Open `https://<user>.github.io/newspaper-ia-coding/`.
   - Verify ROADMAP project acceptance criteria (see checklist below).

7. **Documentation in repo (minimal)**

   - Optional: short **Deploy** section in README (if README exists) or rely on Phase 5 report—only if README already present or user requests; **not required** by DEV_PLAN unless added explicitly.

### Deliverables checklist

| Action | Path |
|--------|------|
| Verify | `vite.config.js` (`base`) |
| Alter | `package.json` (`deploy` script and/or CI note) |
| Create (Option A) | `.github/workflows/deploy-pages.yml` |
| Create (Option B) | `gh-pages` deploy via script + branch (no workflow) |
| Alter (optional) | `src/main.js` — remove DEV `console.log` block |
| Verify | Live GitHub Pages URL |

**Do not alter:** `src/api/hn.js`, render logic, or product features.

---

## Out of scope

| Item | Note |
|------|------|
| Backend, CORS proxy, API keys | ROADMAP |
| Custom domain / HTTPS cert setup | User/GitHub settings |
| Changes to ROADMAP product features | — |
| Unit/E2E test CI | Not in DEV_PLAN |
| Committing `dist/` to `main` | Anti-pattern when using Actions |
| Both gh-pages branch **and** Actions deploy | Pick one |
| Environment secrets (HN needs none) | — |

---

## User flow

### Developer

```text
1. Implement deploy (workflow or gh-pages script).
2. Push to GitHub (main or trigger workflow).
3. Wait for Pages deployment (Actions log or branch update).
4. Open live URL and run smoke checklist.
```

### Site visitor (live)

```text
1. Navigate to https://<user>.github.io/newspaper-ia-coding/
2. See loading in three regions (Phase 4).
3. See live HN edition (Phase 3) or error banner if API fails (Phase 4).
4. Click story links (external or HN item fallback).
5. Hard refresh → same behavior (client-side fetch, no server cache assumption).
```

No new visitor-facing flows beyond Phases 3–4.

---

## UI states

Deploy does not add UI states. **Live site** must exhibit Phase 4 states:

| State | Live site behavior |
|-------|-------------------|
| Loading | “Loading…” in three regions during fetch |
| Loaded | Headline + sections + listing with live HN data |
| Error | `#error` visible; regions cleared |

**Misconfiguration symptom:** blank page or unstyled HTML → usually wrong `base` or 404 on `/newspaper-ia-coding/assets/*` (deploy/path bug, not missing UI state).

---

## Technical notes

### URL and paths

| Item | Value |
|------|--------|
| Repository name | `newspaper-ia-coding` |
| Project site URL | `https://<github-user>.github.io/newspaper-ia-coding/` |
| Vite `base` | `/newspaper-ia-coding/` |
| Publish directory | `dist/` contents at site root |

### Verify `dist/index.html` after build

Script and link tags must use `/newspaper-ia-coding/assets/...` paths. If paths are `/assets/...` only, `base` is misconfigured.

### CORS

HN Firebase API is called from the browser on the Pages origin. If live site fails with error UI but local `npm run preview` works, investigate CORS/network blocking—**do not add a backend** (ROADMAP). Document in report if observed.

### GitHub Actions permissions (Option A)

Workflow may need:

```yaml
permissions:
  contents: read
  pages: write
  id-token: write
```

Exact snippet depends on chosen action (`deploy-pages` vs `peaceiris`).

### `package.json` deploy script examples

**CI-only (Option A):**

```json
"deploy": "npm run build"
```

With README note: push to `main` to deploy via Actions.

**gh-pages (Option B):**

```json
"deploy": "npm run build && gh-pages -d dist -t true"
```

(`-t` adds `.nojekyll` if needed—confirm per gh-pages docs.)

### `.nojekyll`

If GitHub Pages ignores assets, add empty `.nojekyll` to `dist/` (Vite `public/.nojekyll` copies into build) or let deploy action create it.

### Secrets

None required for HN public API.

---

## Acceptance criteria

### Deploy / build

- [ ] `vite.config.js` has `base: '/newspaper-ia-coding/'`.
- [ ] `npm run build` succeeds.
- [ ] `npm run preview` serves working app (stories load, assets 200).
- [ ] Exactly **one** deploy path implemented (Actions **or** `gh-pages` branch).
- [ ] `package.json` documents deploy (`deploy` script and/or CI workflow).
- [ ] No new runtime npm dependencies in browser.
- [ ] No SPA framework added.

### Live site (ROADMAP project-complete)

- [ ] Live URL loads without 404 on JS/CSS under `/newspaper-ia-coding/`.
- [ ] **10** live HN stories fetched client-side (not mocks).
- [ ] Headline #1; sections #2–#4; listing #5–#10 with rank labels.
- [ ] Title links: `url` or `item?id=` fallback.
- [ ] Each story: title, score, author, comment count (`0` when missing).
- [ ] Loading visible on slow load; error UI on failure (not blank page).
- [ ] Hard refresh still works; external links open correctly.

### Code hygiene (DEV_PLAN)

- [ ] Debug `console.log` removed from `main.js` **or** confirmed absent in production via `import.meta.env.DEV` gate.

---

## Manual validation

### Local

| # | Step | Expected |
|---|------|----------|
| 1 | `npm run build` | Exit 0; `dist/` exists |
| 2 | Inspect `dist/index.html` | Asset paths include `/newspaper-ia-coding/` |
| 3 | `npm run preview` | Full edition loads; HN network requests |
| 4 | `package.json` | No React/Vue/Angular |

### Deploy

| # | Step | Expected |
|---|------|----------|
| 5 | Push / run workflow | Deploy succeeds in Actions log or `gh-pages` updates |
| 6 | GitHub → Settings → Pages | Shows deployed URL |

### Live smoke test

| # | Step | Expected |
|---|------|----------|
| 7 | Open `https://<user>.github.io/newspaper-ia-coding/` | Page loads styled |
| 8 | DevTools → Network | No 404 on `/newspaper-ia-coding/assets/*`; 1+10 HN requests |
| 9 | Content | Headline + 3 sections + 6 listing rows (live titles) |
| 10 | Hard refresh | Data loads again |
| 11 | Click story link | Opens in new tab |

---

## Risks / open questions

| Risk / question | Impact | Recommendation |
|-----------------|--------|----------------|
| Deploy method not chosen | Blocks implementation | Default **GitHub Actions**; confirm with user if they prefer `gh-pages` branch |
| Pages not enabled on repo | Deploy succeeds nowhere | Document manual Settings step in report |
| Wrong `base` | 404 assets, broken site | Verify `dist/index.html` before first live test |
| HN CORS on `github.io` | Error UI only | No backend; document if seen |
| User/org Pages URL differs | Wrong smoke URL | Replace `<user>` with actual GitHub username |
| `dist` committed to `main` | Repo bloat | Avoid; use Actions artifact or `gh-pages` branch only |

**Open questions (resolve at implementation start):**

1. **Option A (Actions) vs Option B (`gh-pages` branch)?** Default: **Option A** unless user prefers local `npm run deploy` without CI.
2. **Default branch name** `main` vs `master` — match repo.
3. **Add README deploy section?** Default: **no** unless README exists or user asks.

---

## Traceability

| PRD section | `DEV_PLAN.md` | `ROADMAP.md` |
|-------------|---------------|--------------|
| Live URL smoke test | Phase 5 manual acceptance | Step 5 “Done when” |
| `base` path | Phase 5 verify | Pages note |
| One deploy path | Deploy reference | AGENTS.md §6 |
| Project complete | Project checklist | Acceptance criteria §91–100 |
| Optional log removal | Phase 5 deliverable | — |

---

## Post-implementation

When complete:

1. Set `DEV_PLAN.md` Phase 5 status to `DONE`.
2. Confirm **Project complete checklist** in `DEV_PLAN.md` / `ROADMAP.md`.
3. Add `reports/phase-5-gh-pages-deploy-report.md` with **live URL** and deploy option chosen.

**Project status:** All five phases complete — **The Hacker News Daily** is live on GitHub Pages.

---

*Previous: [Phase 4 PRD](./phase-4-loading-and-error-states.md)*
