# ROADMAP — newspaper-ia-coding

## Product summary

**The Hacker News Daily** is a static news front page that loads the current top 10 Hacker News stories in the browser, fetches each story’s metadata from the public HN Firebase API, and presents them as a newspaper: one headline story, a secondary “sections” block, and a numbered listing. There is no server, database, or login—only HTML, CSS, and client-side JavaScript published on GitHub Pages.

## Stack

| Layer | Choice |
|-------|--------|
| Build | **Vite** (vanilla template) |
| UI | **HTML + CSS + Vanilla JS** (ES modules) |
| Hosting | **GitHub Pages** (static `dist/` output) |

**Why this stack:** Vite gives fast local dev and a single `npm run build` that emits a `dist/` folder with hashed assets and correct base paths for project Pages (`/newspaper-ia-coding/`). No React/Vue/Angular—only the APIs and DOM needed for fetch + render. One dev dependency (`vite`); runtime has zero npm packages in the browser.

## Core features

1. **Fetch top story IDs** — `GET https://hacker-news.firebaseio.com/v0/topstories.json`, take the first 10 numeric IDs.
2. **Fetch story details** — For each ID, `GET https://hacker-news.firebaseio.com/v0/item/{id}.json`; use fields `id`, `title`, `url`, `score`, `by`, `time`, `descendants` (ignore missing `url` for Ask HN / text posts—link to `https://news.ycombinator.com/item?id={id}` when absent).
3. **Render newspaper layout** — Map results to: **headline** (rank #1, largest typography), **sections** (ranks #2–#4, card or column block), **listing** (ranks #5–#10, compact rows with rank, title, score, author, comment count).

## Target file structure

```
newspaper-ia-coding/
├── index.html              # Shell: masthead, regions for headline / sections / listing
├── public/
│   └── favicon.svg         # Optional site icon
├── src/
│   ├── main.js             # Entry: orchestrate load → render
│   ├── api/
│   │   └── hn.js           # fetchTopStoryIds(), fetchStory(id)
│   ├── render/
│   │   └── newspaper.js    # DOM builders for headline, sections, listing
│   └── styles/
│       └── newspaper.css   # Typography, grid, print-like newspaper look
├── vite.config.js          # base: '/newspaper-ia-coding/' for GitHub Pages
├── package.json
├── .gitignore
└── ROADMAP.md
```

## Development sequence

### Step 1 — Scaffold and static shell

- Initialize repo with `npm create vite@latest . -- --template vanilla` (or equivalent manual files).
- Set `vite.config.js` `base` to `/newspaper-ia-coding/`.
- Build `index.html` with placeholder regions: `#headline`, `#sections`, `#listing`, plus masthead title and “edition date” (client-generated `Intl.DateTimeFormat`).
- Add `newspaper.css` with layout grid and newspaper typography (serif headlines, clear hierarchy)—no API yet.

**Done when:** `npm run dev` shows the empty newspaper layout; `npm run build` produces `dist/`.

### Step 2 — HN API module

- Implement `fetchTopStoryIds(limit = 10)` in `src/api/hn.js`.
- Implement `fetchStory(id)` and `fetchStories(ids)` using `Promise.all` (parallel requests for 10 items).
- Export pure functions; no DOM in this file.
- Handle network errors and non-200 responses with thrown errors or rejected promises.

**Done when:** From browser console (temporary `console.log` in `main.js`), top 10 stories log with `title`, `score`, `by`.

### Step 3 — Wire data to the page

- In `main.js`: on load, fetch IDs → fetch details → pass array to render functions.
- Show loading state in each region; on failure, show a single user-visible error message in the masthead or a dedicated `#error` node.
- Sort stories by API order (topstories order), not by score.

**Done when:** All three regions show real HN titles and links after refresh.

### Step 4 — Newspaper render and polish

- `renderHeadline(story)`, `renderSections(stories)`, `renderListing(stories)` in `src/render/newspaper.js`.
- Headline: title (link), score, author, relative time, comment count (`descendants`).
- Sections: ranks 2–4 with shorter summaries.
- Listing: ranks 5–10 as numbered rows.
- External links: `target="_blank"` and `rel="noopener noreferrer"`.
- Responsive CSS: readable on mobile; optional `@media print` tweaks.

**Done when:** Layout matches the three-tier newspaper model and matches acceptance criteria below.

### Step 5 — GitHub Pages deploy

- Add `deploy` script (e.g. `vite build` then push `dist` to `gh-pages` branch, or use `peaceiris/actions-gh-pages` / `actions/upload-pages-artifact` in CI).
- Enable Pages: source = `gh-pages` branch `/ (root)` or GitHub Actions “Deploy static content”.
- Verify live URL loads assets under `/newspaper-ia-coding/` (no 404 on JS/CSS).

**Done when:** Public URL serves the live edition with working fetches (see deploy note).

## Acceptance criteria (project complete)

- [ ] Opening the deployed site triggers a client-side fetch of exactly **10** stories from HN’s public API—no mock data in production.
- [ ] **Headline** shows story #1; **sections** show #2–#4; **listing** shows #5–#10 with visible rank numbers.
- [ ] Each story title links to `url` when present, otherwise to `https://news.ycombinator.com/item?id={id}`.
- [ ] Each story displays at least: **title**, **score**, **author** (`by`), and **comment count** when `descendants` is defined (show `0` or “—” when missing).
- [ ] Loading and error states are visible; a failed API does not leave a blank white page.
- [ ] No backend, database, or authentication; all logic runs in static assets served from GitHub Pages.
- [ ] `npm run build` succeeds; built site works when opened via the GitHub Pages URL (correct `base` path).
- [ ] Dependencies limited to Vite (dev); no React, Vue, Angular, or other SPA framework.

## GitHub Pages deploy note

- **Repository name:** `newspaper-ia-coding` → project site URL: `https://<user>.github.io/newspaper-ia-coding/`.
- Set Vite `base: '/newspaper-ia-coding/'` so asset paths resolve on Pages.
- HN API allows browser `fetch` from static origins (no API key). If CORS ever blocks a request, the fix stays client-side only (e.g. document the failure in UI)—do not add a custom backend.
- After deploy, smoke-test: headline loads, sections/listing populate, links open, hard refresh still works (no server-side cache assumptions).
