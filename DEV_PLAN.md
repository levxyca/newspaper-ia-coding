# DEV_PLAN — newspaper-ia-coding

Atomic development phases for **The Hacker News Daily**. Source of truth: **ROADMAP.md** and **AGENTS.md**. Mark each phase `DONE` when all acceptance checks pass.

**Stack (fixed):** Vite (vanilla) · HTML/CSS · ES modules · GitHub Pages · `base: '/newspaper-ia-coding/'`

---

## Phase 1 — Vite scaffold & static shell

**Status:** `DONE`

**Objective:** Bootstrap the Vite vanilla project and show an empty newspaper layout in the browser with no API calls.

**Deliverables**

| Action | Path |
|--------|------|
| Create | `package.json` (scripts: `dev`, `build`, `preview`; devDependency: `vite`) |
| Create | `vite.config.js` with `base: '/newspaper-ia-coding/'` |
| Create | `.gitignore` (e.g. `node_modules`, `dist`) |
| Create | `index.html` — masthead, edition date placeholder, `#headline`, `#sections`, `#listing` |
| Create | `src/main.js` — imports CSS only (or sets edition date via `Intl.DateTimeFormat`) |
| Create | `src/styles/newspaper.css` — grid/layout, serif headlines, visible empty regions |
| Optional | `public/favicon.svg` |

**Manual acceptance (browser)**

1. Run `npm install` then `npm run dev`; open the local URL.
2. Masthead title and an edition date (or placeholder) are visible.
3. Three regions exist and are styled: headline (prominent), sections (block), listing (rows area)—may show static placeholder text like “Loading…” only if hardcoded in HTML/CSS, not from HN.
4. Run `npm run build`; `dist/` folder is created with `index.html` and assets.
5. No `fetch` to `hacker-news.firebaseio.com` in network tab on load.

**Out of scope for this phase:** `src/api/hn.js`, `src/render/newspaper.js`, live story data.

---

## Phase 2 — HN API client

**Status:** `DONE`

**Objective:** Fetch the top 10 story IDs and full item JSON in parallel, exposed as pure JS functions with no DOM.

**Deliverables**

| Action | Path |
|--------|------|
| Create | `src/api/hn.js` — `fetchTopStoryIds(limit = 10)`, `fetchStory(id)`, `fetchStories(ids)` |
| Alter | `src/main.js` — temporary: on load, call API and `console.log` each story’s `title`, `score`, `by` (remove or gate logs before Phase 5 deploy is fine) |

**API contract (must match ROADMAP)**

- `GET https://hacker-news.firebaseio.com/v0/topstories.json` → slice first 10 IDs.
- `GET https://hacker-news.firebaseio.com/v0/item/{id}.json` per ID via `Promise.all`.
- Use fields: `id`, `title`, `url`, `score`, `by`, `time`, `descendants`.
- Non-OK HTTP or network failure → rejected promise / thrown `Error` with a clear message.
- **No** `document`, **no** rendering in `hn.js`.

**Manual acceptance (browser)**

1. `npm run dev`; open DevTools → Console.
2. After load, exactly **10** log lines (or one array of 10) with real HN `title`, `score`, `by`.
3. Network tab shows 1 request to `topstories.json` and **10** requests to `item/{id}.json` (parallel is OK).
4. Order of logged stories matches topstories order (rank #1 first), not sorted by score.
5. Page layout unchanged from Phase 1 (regions may still be empty placeholders).

**Out of scope for this phase:** newspaper layout render, loading skeletons, deploy.

---

## Phase 3 — Newspaper layout render

**Status:** `DONE`

**Objective:** Render live HN data into the three-tier newspaper UI (headline, sections, listing) with correct links and metadata.

**Deliverables**

| Action | Path |
|--------|------|
| Create | `src/render/newspaper.js` — `renderHeadline(story)`, `renderSections(stories)`, `renderListing(stories)` |
| Alter | `src/main.js` — fetch IDs → `fetchStories` → call render functions; preserve topstories order |
| Alter | `src/styles/newspaper.css` — hierarchy for #1, cards/columns for #2–#4, compact numbered rows for #5–#10; basic responsive rules |
| Alter | `index.html` only if markup hooks are missing (prefer rendering into existing `#headline`, `#sections`, `#listing`) |

**Render rules (ROADMAP)**

| Region | Stories | Content |
|--------|---------|---------|
| Headline | #1 | Title (link), score, author, relative time, comment count |
| Sections | #2–#4 | Shorter presentation; same metadata essentials |
| Listing | #5–#10 | Visible rank number, title, score, author, comment count |

- Title `href`: `story.url` if set, else `https://news.ycombinator.com/item?id={id}`.
- External links: `target="_blank"`, `rel="noopener noreferrer"`.
- Comment count: `descendants` when defined; show `0` or `—` when missing.

**Manual acceptance (browser)**

1. `npm run dev`; hard refresh.
2. **Headline** shows the current #1 top story title (real HN data).
3. **Sections** show exactly **3** items (#2–#4).
4. **Listing** shows exactly **6** rows (#5–#10) with visible ranks 5–10.
5. Each visible story shows **title**, **score**, and **author**; comment count appears (number or `0`/`—`).
6. Click a story with `url` → opens article in new tab; for a text/Ask-style item without `url`, link goes to `news.ycombinator.com/item?id=…`.
7. No mock/hardcoded story titles in source used for display.

**Out of scope for this phase:** polished loading skeletons, dedicated error UI, GitHub Pages deploy. Brief blank-then-content flash is acceptable until Phase 4.

---

## Phase 4 — Loading & error states

**Status:** `DONE`

**Objective:** Make fetch lifecycle visible so users never see a blank page on slow or failed loads.

**Deliverables**

| Action | Path |
|--------|------|
| Alter | `src/main.js` — set loading state before fetch; clear on success; catch errors and show one message |
| Alter | `index.html` — optional dedicated `#error` (or document using masthead for errors per AGENTS.md) |
| Alter | `src/styles/newspaper.css` — loading/skeleton styles for `#headline`, `#sections`, `#listing`; error message styling |
| Alter | `src/render/newspaper.js` — helpers only if needed (e.g. `clearRegions`, `showLoading`); keep fetch out of this file |

**Behavior**

- On start: all three content regions show a loading indicator (skeleton, “Loading…”, or equivalent)—not empty white blocks.
- On success: loading removed; Phase 3 layout appears.
- On failure (offline, blocked network, or API error): one clear user-visible error in `#error` or masthead; regions must not look “successfully loaded” with fake data.
- Do not swallow errors in empty `catch` blocks.

**Manual acceptance (browser)**

1. **Happy path:** Throttle network (DevTools → Slow 3G); reload → loading visible in all three regions, then stories appear.
2. **Error path:** DevTools → Network → Offline (or block `hacker-news.firebaseio.com`); reload → single readable error message; no fake headlines.
3. **Recovery:** Back online; reload → full newspaper loads again.
4. Phase 3 acceptance checks still pass on successful load.

**Out of scope for this phase:** deploy, new features (search, filters, >10 stories).

---

## Phase 5 — GitHub Pages deploy

**Status:** `TODO`

**Objective:** Ship the production `dist/` build to GitHub Pages so the live URL loads assets and live HN data.

**Deliverables**

| Action | Path |
|--------|------|
| Alter | `package.json` — `deploy` script and/or document chosen approach in commit message |
| Create (one approach) | Deploy via `gh-pages` branch **or** `.github/workflows/*.yml` (Actions: `npm run build` + Pages artifact / `peaceiris/actions-gh-pages`) |
| Verify | `vite.config.js` still has `base: '/newspaper-ia-coding/'` |
| Alter | `src/main.js` — remove debug `console.log` from Phase 2 if still present |

**Deploy reference**

- **Output folder:** `dist/` (from `npm run build`).
- **Live URL:** `https://<user>.github.io/newspaper-ia-coding/`
- **Pages source:** `gh-pages` branch root **or** GitHub Actions “Deploy static content” (pick one; do not mix without user approval).

**Manual acceptance (browser)**

1. Local: `npm run build` exits 0; `npm run preview` — site works at preview URL (stories load, assets 200).
2. Live: open `https://<user>.github.io/newspaper-ia-coding/` — no 404 for JS/CSS bundles under `/newspaper-ia-coding/`.
3. Live: headline + 3 sections + 6 listing rows populate from HN (not mocks).
4. Live: hard refresh still loads data; external story links work.
5. Inspect `package.json`: no React/Vue/Angular; runtime deps remain zero in browser.

**Out of scope for this phase:** backend, CORS proxy, scope changes to ROADMAP acceptance criteria.

---

## Phase dependency map

```text
Phase 1 (scaffold)
    → Phase 2 (API)
        → Phase 3 (render)
            → Phase 4 (loading/error)
                → Phase 5 (deploy)
```

Each phase is independently verifiable; do not skip ahead without meeting the prior phase’s manual checks.

---

## Project complete checklist

When Phase 5 is `DONE`, confirm all items in **ROADMAP.md → Acceptance criteria**:

- [ ] 10 live HN stories on deployed site  
- [ ] Headline #1; sections #2–#4; listing #5–#10 with ranks  
- [ ] Correct link fallback when `url` is missing  
- [ ] title, score, author, comment count on each story  
- [ ] Loading and error states; no blank failure page  
- [ ] Static only; `npm run build` + GitHub Pages URL works  
- [ ] Vite-only dev tooling; no SPA framework  

Update phase **Status** lines (`TODO` → `DONE`) in this file as work completes.
