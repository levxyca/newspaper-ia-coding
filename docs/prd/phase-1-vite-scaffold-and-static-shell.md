# PRD — Phase 1: Vite scaffold & static shell

| Field | Value |
|-------|--------|
| **Phase** | 1 of 5 (`DEV_PLAN.md`) |
| **Status** | Not started (repo has planning docs only; no `package.json`) |
| **Sources** | `DEV_PLAN.md` (Phase 1), `ROADMAP.md` (Step 1), `AGENTS.md` |
| **Implementation** | Not started — this document only |

## Phase size assessment

**Verdict: appropriately sized for one agent session.** Scope is limited to tooling bootstrap, HTML shell, base CSS, and edition date wiring—no API, no story render module, no deploy. If implementation drifts into HN `fetch`, mock headlines, or polished loading/error UX, the phase has grown beyond plan and should be split or deferred.

---

## Goal

Deliver a runnable **Vite (vanilla)** project that displays a **static newspaper shell** in the browser: masthead, client-generated edition date, and three visibly styled content regions (`#headline`, `#sections`, `#listing`) with **no network calls** to Hacker News or any other data API.

Success means a developer can run `npm run dev` and `npm run build`, see the layout, and hand off to Phase 2 (HN API client) without restructuring the repo.

---

## Scope

### In scope

1. **Project bootstrap**
   - `package.json` with scripts: `dev`, `build`, `preview`.
   - Single dev dependency: `vite` (no React/Vue/Angular).
   - `vite.config.js` with `base: '/newspaper-ia-coding/'` (required for GitHub Pages project site per `ROADMAP.md`).
   - `.gitignore` covering at least `node_modules/` and `dist/`.

2. **HTML shell (`index.html`)**
   - Document language: `en`.
   - Page `<title>` aligned with product name (see copy below).
   - **Masthead** containing:
     - Publication name: **The Hacker News Daily**
     - Edition date element (e.g. `<time id="edition-date">` or `<p id="edition-date">`)—empty in HTML; filled by JS.
   - Three **semantic regions** with stable IDs (required for later phases):
     - `#headline` — primary story slot (largest visual weight).
     - `#sections` — secondary block for stories #2–#4 (layout only; no story count enforcement in Phase 1).
     - `#listing` — tertiary block for stories #5–#10 (layout only).
   - Entry script: `<script type="module" src="/src/main.js">` (Vite convention).

3. **JavaScript entry (`src/main.js`)**
   - Import `./styles/newspaper.css`.
   - On `DOMContentLoaded` (or top-level after DOM if script is deferred at end of body): set edition date using `Intl.DateTimeFormat` (locale: `en-US` unless user specifies otherwise; include weekday, month, day, year—e.g. `Sunday, May 31, 2026`).
   - No `fetch`, no imports from `api/` or `render/`.

4. **Styles (`src/styles/newspaper.css`)**
   - Newspaper-like typography: serif for masthead/headline area; clear size hierarchy so `#headline` reads as most important, `#sections` as mid-tier, `#listing` as compact/list-like.
   - CSS layout (grid or flex) so all three regions are visible on a typical laptop viewport without horizontal scroll.
   - Minimal **region labels** inside each zone (static HTML or CSS `::before`) such as “Headline”, “Sections”, “More stories”—**not** “Loading…” (reserved for Phase 4) and **not** fake HN headlines.
   - Light visual treatment (borders, spacing, optional subtle background) so empty regions do not look like a broken blank page.

5. **Production build**
   - `npm run build` produces `dist/` with `index.html` and hashed assets.
   - `npm run preview` serves `dist/` for a quick sanity check (optional during validation, not a deliverable file).

6. **Cleanup if using `npm create vite`**
   - Remove default template demo assets (e.g. `counter.js`, default `style.css`, logo img) so the repo matches the target tree in `ROADMAP.md`—only files listed in deliverables plus planning docs.

### Deliverables checklist (files)

| Action | Path |
|--------|------|
| Create | `package.json` |
| Create | `vite.config.js` |
| Create | `.gitignore` |
| Create | `index.html` |
| Create | `src/main.js` |
| Create | `src/styles/newspaper.css` |
| Optional | `public/favicon.svg` |

**Do not create yet:** `src/api/hn.js`, `src/render/newspaper.js`, `src/api/`, `src/render/` directories (unless empty dirs are avoided—prefer omitting until Phase 2/3).

---

## Out of scope

| Item | Deferred to |
|------|-------------|
| HN API (`topstories.json`, `item/{id}.json`) | Phase 2 |
| `src/api/hn.js` | Phase 2 |
| Story render functions | Phase 3 |
| `src/render/newspaper.js` | Phase 3 |
| Loading skeletons, “Loading…” copy, spinners tied to fetch | Phase 4 |
| `#error` region and error messaging | Phase 4 |
| Mock or real story titles, scores, links | Phase 2–3 |
| GitHub Pages deploy, `gh-pages`, CI workflows | Phase 5 |
| `npm run deploy` script | Phase 5 |
| Responsive polish, `@media print`, mobile breakpoints beyond basic readability | Phase 3–4 (`ROADMAP.md` Step 4) |
| Dark mode, search, i18n, analytics, PWA | Not in roadmap |
| Extra npm dependencies (axios, UI libraries, TypeScript unless later approved) | — |
| Changing `base` away from `/newspaper-ia-coding/` | User approval only |

---

## User flow

Phase 1 has no end-user “data” journey—only a **developer/visitor viewing the static shell**.

```text
1. Developer runs `npm install` (once).
2. Developer runs `npm run dev`.
3. Browser opens Vite dev URL (e.g. http://localhost:5173/newspaper-ia-coding/).
4. User sees:
   a. Masthead: "The Hacker News Daily" + today's date (from Intl).
   b. Three labeled/styled regions with no external links to articles.
5. User opens DevTools → Network → reload:
   - Expect assets (HTML, JS, CSS) from dev server only.
   - Expect zero requests to hacker-news.firebaseio.com.
6. Developer runs `npm run build` → `dist/` generated.
7. (Optional) `npm run preview` → same visual shell from production build.
```

There is no click path, navigation, or refresh behavior beyond standard page reload.

---

## UI states

Phase 1 defines **one** intentional UI state only.

| State | ID | Description | Visible content |
|-------|-----|-------------|-----------------|
| **Static shell** | `static-shell` | Default and only state | Masthead + edition date + three empty layout regions with structural labels/placeholders |

**Explicitly not implemented in Phase 1:**

| State | Phase |
|-------|--------|
| Loading | 4 |
| Loaded (stories) | 3 |
| Error | 4 |

**Placeholder policy (refinement):** Use neutral structural copy (e.g. “Headline story will appear here”, section area dividers)—**not** “Loading…” and **not** sample HN titles, to avoid confusion with Phase 4 loading UX and Phase 3 live data.

---

## Technical notes

### Bootstrap approach

Prefer **`npm create vite@latest . -- --template vanilla`** in the repo root (existing `ROADMAP.md`, `AGENTS.md`, `DEV_PLAN.md` remain; Vite may prompt to overwrite—merge carefully, do not delete planning docs).

Acceptable alternative: equivalent **manual** file set matching [Vite vanilla template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-vanilla) structure, if non-interactive scaffold is required.

### `vite.config.js`

```js
export default {
  base: '/newspaper-ia-coding/',
};
```

Use ESM (`export default`) consistent with Vite 5+ vanilla template. Wrong or missing `base` breaks future GitHub Pages asset URLs—verify in Phase 1 via built `dist/index.html` script/link paths if needed.

### `index.html` structure (reference)

```html
<body>
  <header class="masthead">
    <h1>The Hacker News Daily</h1>
    <p class="edition-date">Edition: <time id="edition-date" datetime=""></time></p>
  </header>
  <main class="newspaper">
    <section id="headline" aria-label="Headline">…</section>
    <section id="sections" aria-label="Sections">…</section>
    <section id="listing" aria-label="Story listing">…</section>
  </main>
  <script type="module" src="/src/main.js"></script>
</body>
```

Exact class names are implementation choice; **IDs must match** `AGENTS.md` (`#headline`, `#sections`, `#listing`).

### Edition date (`src/main.js`)

- Target element: `#edition-date`.
- Set `textContent` for display and `dateTime` attribute in ISO 8601 (`YYYY-MM-DD`) on `<time>` if used.
- Example formatter:

```js
new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
}).format(new Date());
```

### CSS direction (minimum bar)

- **Masthead:** centered or full-width bar; publication name largest text in header.
- **`#headline`:** min-height or padding so area feels like a front-page lead; font-size larger than body.
- **`#sections`:** multi-column or stacked cards placeholder (3 “slots” optional as empty boxes—visual hint only, not required content).
- **`#listing`:** list-style placeholder rows (e.g. 3–6 gray bars or numbered empty rows)—decorative only, not implying live data.

### `package.json` scripts (expected)

| Script | Command |
|--------|---------|
| `dev` | `vite` |
| `build` | `vite build` |
| `preview` | `vite preview` |

Pin `vite` to a current major (e.g. `^6.x` or `^5.x` at implementation time); lockfile committed after `npm install`.

### Repository coexistence

Root already contains `ROADMAP.md`, `AGENTS.md`, `DEV_PLAN.md`. Implementation must **preserve** them. Add `docs/prd/` as documentation; no need to move planning files.

### Post-implementation doc update

When Phase 1 is complete, set `DEV_PLAN.md` Phase 1 **Status** to `DONE` (separate task from this PRD).

---

## Acceptance criteria

All must pass before Phase 1 is marked complete.

- [ ] `package.json` exists with `dev`, `build`, `preview` scripts and `vite` as devDependency only.
- [ ] `vite.config.js` sets `base: '/newspaper-ia-coding/'`.
- [ ] `.gitignore` excludes `node_modules` and `dist`.
- [ ] `index.html` includes masthead, `#edition-date` (or equivalent), `#headline`, `#sections`, `#listing`.
- [ ] `src/main.js` imports CSS and sets edition date via `Intl.DateTimeFormat`; no API code.
- [ ] `src/styles/newspaper.css` establishes visible hierarchy across the three regions.
- [ ] `npm install` && `npm run dev` — page loads without console errors.
- [ ] `npm run build` — exits 0; `dist/` contains `index.html` and bundled assets.
- [ ] Network tab on dev load: **no** requests to `hacker-news.firebaseio.com`.
- [ ] No files `src/api/hn.js` or `src/render/newspaper.js`.
- [ ] No SPA framework dependencies in `package.json`.

---

## Manual validation

Run in order; record pass/fail in PR or session notes.

| # | Step | Expected result |
|---|------|-----------------|
| 1 | `npm install` | Completes without error; `node_modules/` present. |
| 2 | `npm run dev` | Server starts; terminal shows local URL. |
| 3 | Open dev URL in browser | Masthead shows **The Hacker News Daily**. |
| 4 | Check edition date | Shows current local calendar date in long English format. |
| 5 | Visual scan | `#headline`, `#sections`, `#listing` are distinct and styled; page is not a blank white screen. |
| 6 | DevTools → Network → hard reload | Only local/vite assets; **zero** HN Firebase requests. |
| 7 | DevTools → Console | No uncaught errors on load. |
| 8 | `npm run build` | Success; `dist/` folder exists. |
| 9 | Inspect `dist/index.html` | Script/CSS references use `/newspaper-ia-coding/` prefix. |
| 10 | `npm run preview` (optional) | Shell renders; still no HN network calls. |

---

## Risks / open questions

| Risk / question | Impact | Recommendation |
|-----------------|--------|----------------|
| `npm create vite` in non-empty root may conflict with existing files | Medium | Use `.` carefully; keep planning docs; remove only template boilerplate. |
| Dev server URL path includes `base` prefix | Low | Open URL Vite prints; do not assume `http://localhost:5173/` without base path. |
| Default Vite template leaves `counter.js` / demo CSS | Low | Delete in Phase 1 to avoid confusion. |
| “Loading…” placeholder in HTML | Medium | **Avoid** in Phase 1; use neutral labels (see UI states). |
| Optional `public/favicon.svg` | Low | Skip unless trivial; not required for acceptance. |
| Edition date locale | Low | Default `en-US`; change only if user requests. |
| `#error` in HTML early | Low | Omit until Phase 4 unless user wants hook reserved—out of scope here. |
| Phase 1 CSS vs Phase 3 polish | Low | Phase 1 sets structure/hierarchy; expect Phase 3 to extend same `newspaper.css`. |
| TypeScript | None planned | Stay `.js` per roadmap unless user changes stack. |

**Open questions for user (non-blocking unless answered before implement):**

1. **Favicon:** add minimal SVG in Phase 1 or skip?
2. **Edition date locale:** keep `en-US` or use visitor locale (`undefined`)?

If unanswered, implement: no favicon; `en-US` edition date.

---

## Traceability

| PRD section | `DEV_PLAN.md` | `ROADMAP.md` |
|-------------|---------------|--------------|
| Goal | Phase 1 objective | Step 1 “Done when” |
| No HN fetch | Manual acceptance #5 | Step 1 “no API yet” |
| `base` path | Deliverable `vite.config.js` | Stack + Pages note |
| Region IDs | Deliverable `index.html` | Target file structure |
| Edition date | `main.js` note | Step 1 `Intl.DateTimeFormat` |

---

*Next phase after this PRD is implemented and validated: **Phase 2 — HN API client** (`docs/prd/` TBD).*
