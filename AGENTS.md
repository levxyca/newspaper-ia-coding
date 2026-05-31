# Agent operations — newspaper-ia-coding

This file is the primary guide for AI agents working in this repository. **ROADMAP.md** is the source of truth for product scope, stack, file layout, development steps, and acceptance criteria. When in doubt, follow ROADMAP.md; do not expand scope here.

---

## 1. Project overview

**What this is:** **The Hacker News Daily** — a fully static news front page that runs entirely in the browser. On load, it fetches the current top 10 story IDs from the public [Hacker News Firebase API](https://hacker-news.firebaseio.com/v0/), loads each story’s metadata, and renders a newspaper-style layout: one headline (#1), a sections block (#2–#4), and a numbered listing (#5–#10).

**What it delivers:** A published site on GitHub Pages (`https://<user>.github.io/newspaper-ia-coding/`) with live HN data, readable typography, loading/error states, and external links to articles (or HN discussion when `url` is missing).

**End goal:** Meet every acceptance criterion in ROADMAP.md — 10 real stories, three layout tiers, no backend/database/auth, `npm run build` output deployed so assets resolve under `/newspaper-ia-coding/`.

---

## 2. Stack and constraints

### Use (from ROADMAP.md)

| Layer | Technology |
|-------|------------|
| Build | **Vite** (vanilla template) |
| UI | **HTML + CSS + Vanilla JS** (ES modules) |
| Hosting | **GitHub Pages** (static `dist/` output) |

- **Dev dependency:** `vite` only.
- **Runtime in browser:** zero npm packages; native `fetch` and DOM APIs.
- **API:** `https://hacker-news.firebaseio.com/v0/` — `topstories.json` and `item/{id}.json`.
- **Vite `base`:** `/newspaper-ia-coding/` (required for project Pages).

### Do not use

- **SPA frameworks:** React, Vue, Angular, Svelte as app frameworks, or similar.
- **Backend:** custom servers, serverless functions, API routes, or proxies for HN data.
- **Database** or persistent server-side storage.
- **Authentication** or user accounts.
- **Extra runtime dependencies** in the browser (no axios, lodash, etc., unless the user explicitly approves a change to ROADMAP.md).
- **Mock data in production** — the deployed site must load live HN stories.

If CORS blocks the HN API, fix UX in the client (clear error message). Do not add a backend as a workaround unless the user explicitly changes project scope.

---

## 3. File structure

Target layout when the project is complete (per ROADMAP.md):

```
newspaper-ia-coding/
├── index.html              # Shell: masthead, #headline, #sections, #listing (and optional #error)
├── public/
│   └── favicon.svg         # Optional
├── src/
│   ├── main.js             # Entry: fetch → render orchestration
│   ├── api/
│   │   └── hn.js           # fetchTopStoryIds(), fetchStory(), fetchStories()
│   ├── render/
│   │   └── newspaper.js    # renderHeadline(), renderSections(), renderListing()
│   └── styles/
│       └── newspaper.css   # Newspaper layout and typography
├── vite.config.js          # base: '/newspaper-ia-coding/'
├── package.json
├── .gitignore
├── ROADMAP.md
└── AGENTS.md
```

**Current state:** Only `ROADMAP.md` and `AGENTS.md` may exist until Step 1 (scaffold) is done. Do not invent paths outside this tree without user approval.

---

## 4. Main commands

**Status:** `package.json` and Vite are **not scaffolded yet**. After Step 1 in ROADMAP.md, these are the expected commands (standard Vite vanilla template):

| Command | Purpose |
|---------|---------|
| `npm install` | Install dependencies (dev: `vite`) |
| `npm run dev` | Local dev server with HMR |
| `npm run build` | Production build → `dist/` |
| `npm run preview` | Serve `dist/` locally to verify `base` paths |

**Deploy script:** Not defined until Step 5. ROADMAP.md allows either pushing `dist/` to a `gh-pages` branch or using GitHub Actions (`peaceiris/actions-gh-pages` or `actions/upload-pages-artifact`). Do not assume which option is chosen until implemented; read `package.json` scripts and any `.github/workflows/` files in the repo.

Until scaffold exists, agents should not claim `npm run dev` or `npm run build` work without creating the project first.

---

## 5. Code conventions

### Naming

- **Files:** lowercase, kebab-case for CSS (`newspaper.css`); camelCase for JS modules (`hn.js`, `newspaper.js` filenames as in ROADMAP).
- **Functions:** `fetchTopStoryIds`, `fetchStory`, `fetchStories`, `renderHeadline`, `renderSections`, `renderListing` — verb + domain, camelCase.
- **DOM IDs in HTML:** `#headline`, `#sections`, `#listing`, optional `#error` — match ROADMAP placeholders.
- **Constants:** `HN_API_BASE = 'https://hacker-news.firebaseio.com/v0'` in `api/hn.js` if needed.

### Module organization

- **`src/api/hn.js`:** Pure data layer. Only `fetch` and JSON parsing. **No DOM, no `document`.** Export functions used by `main.js`.
- **`src/render/newspaper.js`:** Pure presentation. Accept story objects; return or apply DOM updates. No `fetch` here.
- **`src/main.js`:** Orchestration only: call API → handle loading/error → call render functions. Keep thin.
- **Sort order:** Preserve **topstories.json** order (ranks 1–10), not sorted by `score`.

### Story link helper

- If `story.url` is present, use it for the title link.
- Otherwise use `https://news.ycombinator.com/item?id=${story.id}`.

### External links

- `target="_blank"` and `rel="noopener noreferrer"` on outbound links.

### Fetch error handling

- In `api/hn.js`: non-OK responses and network failures → **reject** `Promise` or **throw** with a clear `Error` message (include status or “network” context).
- In `main.js`: `try/catch` or `.catch()` around the load pipeline; show **one** user-visible error (masthead or `#error`), not a blank page.
- Show **loading** state in headline/sections/listing regions before data arrives.
- Do not swallow errors silently; avoid empty `catch` blocks.
- **Comment count:** use `descendants` when defined; show `0` or `—` when missing (per ROADMAP acceptance criteria).

### Fields to use from HN items

`id`, `title`, `url`, `score`, `by`, `time`, `descendants` — do not depend on other fields for core UI unless ROADMAP is updated.

---

## 6. Deploy process

**Hosting:** GitHub Pages, project site.

**Public URL:** `https://<user>.github.io/newspaper-ia-coding/`

**Build output:** `dist/` (Vite production build).

**Vite config:** `base: '/newspaper-ia-coding/'` — required so JS/CSS paths work on Pages.

**Deploy source (choose one when implementing Step 5; do not mix without user consent):**

1. **`gh-pages` branch** — contents of `dist/` at branch root; Pages source = that branch `/ (root)`.
2. **GitHub Actions** — workflow runs `npm run build`, uploads artifact or deploys via `peaceiris/actions-gh-pages`.

**Post-deploy checks (from ROADMAP.md):**

- No 404 on bundled JS/CSS under `/newspaper-ia-coding/`.
- Headline, sections, and listing populate from live API.
- Hard refresh still loads data (no reliance on server-side cache).

**HN API:** No API key; browser `fetch` from static origin is expected to work.

---

## 7. What NOT to do

- **Do not** add React, Vue, Angular, or any SPA framework.
- **Do not** add a backend, database, auth, or server-side rendering layer.
- **Do not** add features beyond ROADMAP scope (search, filters, pagination beyond top 10, user preferences, dark-mode toggles, analytics, PWA, i18n, etc.) unless the user explicitly requests them and ROADMAP is updated.
- **Do not** fetch more or fewer than **10** stories for the main edition.
- **Do not** re-sort stories by score for display; use topstories order.
- **Do not** use mock or hardcoded story data in production builds.
- **Do not** change `vite.config.js` `base` away from `/newspaper-ia-coding/` without user approval (breaks GitHub Pages asset URLs).
- **Do not** commit secrets, API keys, or `.env` files with credentials (HN API needs none).
- **Do not** create git commits, force-push, or open PRs unless the user asks (follow user rules).
- **Do not** contradict ROADMAP.md stack, file layout, or acceptance criteria.
- **Do not** assume deploy tooling (manual `gh-pages` vs Actions) is already chosen — read the repo before changing deploy setup.
- **Do not** add large dependencies or abstractions “for cleanliness” when vanilla JS suffices.

When scope, stack, or deploy strategy must change, **stop and align with the user**; update ROADMAP.md first, then reflect changes here.
