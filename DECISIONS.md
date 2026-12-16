# Project Decisions & Changes — Lay Mankad Portfolio

This file records every important decision and change made during the **PHP → React + Node migration** (completed September 28, 2026). Read this before touching the project so the same reasoning isn't re-litigated or accidentally reversed.

---

## 1. The Big Decisions

### 1.1 Full PHP removal — no compatibility layer
**Decision:** Every `.php` file, `includes/`, `admin/*.php`, and `schema.sql` was deleted. No PHP runtime is needed or referenced anywhere anymore.

**Why:** The React app had already replaced all frontend pages. Keeping PHP meant maintaining two backends for the same data. The Node server covers 100% of what `admin/api.php` + `includes/data.php` did.

**Deleted:**
- `index.php`, `cert.php`, `extrac.php`, `itskill.php`, `projects.php`, `config.php`
- `admin/` (api.php, index.php, login.php, logout.php, admin.css)
- `includes/` (data.php, db.php), `schema.sql`
- Legacy static pages: `pfolio.html`, `cert.html`, `extrac.html`, `itskill.html`, `projects.html`
- Legacy CSS/JS: `pfolioo.css`, `cert.css`, `extrac.css`, `itskill.css`, `projects.css`, `shared.css`, `main.js`
- `images/` and `laymp.jpg` at root (duplicates of `public/images/` + `public/laymp.jpg` — verified identical with `diff -rq` / `cmp` before deletion)

### 1.2 Full restructure — React app IS the project root
**Decision:** `pfolio-react/` contents were moved to the repo root. The project is now a single app, not "a legacy site plus a React folder".

**Why (chosen by owner):** Avoids confusion about where the real app lives, simplifies scripts, and makes deployment a single `npm install && npm run build`.

**Consequence:** All paths, imports, and scripts assume root. `data.json` also lives at root now (moved out of `public/` — see §2.2).

### 1.3 Data store: JSON file (MySQL deferred)
**Decision:** The backend stores portfolio data in **`data.json`** at the project root, exactly mirroring the PHP behavior.

**Why (chosen by owner):** The owner explicitly deferred the database decision ("I will tell about db later"). The JSON store keeps the app fully functional with zero setup, and the API layer is written so a DB can slot in behind `readData()`/`writeData()` later without touching routes.

**When DB is chosen:** Replace the bodies of `readData()`/`writeData()` in `server/index.js` and add a driver (mysql2/mongoose/etc). Route handlers and the frontend will not change. `schema.sql` was deleted because it was never used by the PHP code either (it had `USE_DATABASE = false`).

### 1.4 Node stack: Express 5 + Multer (already installed)
**Decision:** `server/index.js` uses **express@5**, **multer** for uploads, **cors** — all three were already in `package.json`, so nothing new was introduced.

**Why:** Zero new dependencies for the core migration; matches the "finish in Node" requirement. If auth hardening or a DB arrives later, add only what's needed then.

---

## 2. Backend Design (`server/index.js`)

### 2.1 API surface — same as the React context expected
| Method | Route | Auth | Purpose |
|---|---|---|---|
| GET | `/api/data` | public | Full portfolio JSON (home, skills, projects, extracurricular, certificates) |
| POST | `/api/admin/login` | public | Returns `{ token }` (24h, in-memory) |
| POST | `/api/update-home` | Bearer | Update home hero text, profile image, stats array |
| POST | `/api/save-skill` / `delete-skill` | Bearer | Skills CRUD |
| POST | `/api/save-project` / `delete-project` | Bearer | Projects CRUD |
| POST | `/api/save-extracurricular` / `delete-extracurricular` | Bearer | Activities CRUD |
| POST | `/api/save-certificate` / `delete-certificate` | Bearer | Certificates CRUD |

**Notes:**
- Route names use kebab-case (`save-skill`) because `PortfolioContext.jsx` was already written against those URLs.
- Mutations accept `multipart/form-data` (multer `.any()`) — same shape the PHP API accepted, so the existing form payloads worked unchanged. Text-only endpoints (login, projects) also accept JSON.
- Uploads: images only (jpg/jpeg/png/gif/webp/jfif), max 8 MB, saved to `uploads/up_<ts>_<rand>.<ext>` — mirroring PHP's `handle_image_upload()`. Served at `/uploads/*` with 1-day cache.
- `requireAuth` checks `Authorization: Bearer <token>`. Tokens are random 32-byte hex, expire after 24h, and are purged hourly.
- Unknown `/api/*` returns JSON 404 (never the SPA HTML).
- If `dist/` exists, the server also serves the built SPA with a history fallback (`GET /anything` → `index.html`), so `npm start` alone can host production.

### 2.2 data.json moved out of public/
**Decision:** `data.json` lives at the **project root**, not in `public/`.

**Why:** Anything in `public/` is copied verbatim into the build. Serving the raw data file statically would (a) duplicate the data, and (b) leak it as a static file the server no longer controls. The API at `/api/data` is the single source.

### 2.3 Admin credentials
**Decision:** `admin` / `admin123` default, overridable via `ADMIN_USER` / `ADMIN_PASS` env vars.

**Why:** Same defaults as the old `config.php`, so nothing "breaks" for the owner — but now 12-factor style. ⚠️ **The old PHP password was plaintext in config; change these env vars before any real deployment.**

### 2.4 Known limitation: in-memory tokens
Tokens live in a `Map` — restarting the server logs everyone out, and multiple instances won't share sessions. Fine for a single-process portfolio; revisit if it's ever clustered. (Flagged for the future DB/auth work.)

---

## 3. Frontend Decisions & Fixes

### 3.1 App.jsx: killed the Vite template, real routing
`src/App.jsx` was still the create-vite counter demo. It is now:
- `PortfolioProvider` wraps everything (data fetched once, shared).
- `SiteLayout` (Header + `<Outlet/>`) wraps the five public pages: `/`, `/projects`, `/skills`, `/extracurricular`, `/certificates`.
- `/admin/login` and `/admin` are outside that layout (admin has its own full-page chrome).
- `*` redirects to `/`.

### 3.2 Scroll-reveal bug fix (site was invisible)
**Bug:** The CSS has `.reveal { opacity: 0; ... }` and content only becomes visible when `.reveal.visible` is set. `useScrollReveal` only observed elements passed a **ref**, and `useStaggeredReveal` only set transition **delays** — nothing ever added `.visible` to list items, skills, projects, certificates, etc. Most of every page would have stayed at opacity 0.

**Fix:** New `useRevealAll(deps)` hook in `src/hooks/useScrollReveal.js` — an IntersectionObserver over `.reveal:not(.visible)`, re-run on route change and data load (`App.jsx` passes `[location.pathname, data]`).

### 3.3 Wrong icon package (brand icons imported a solid icon)
`Skills.jsx` and `Projects.jsx` imported `faArrowRight` from **`free-brands-svg-icons`**, where it doesn't exist (`undefined` → blank icon at runtime). Moved to `free-solid-svg-icons`.

### 3.4 Admin panel: completed + made controlled
- **AdminLayout** is now a controlled shell: `activeTab`/`onTabChange` props (lifted to the `Admin` page), token guard redirecting to `/admin/login`, working logout. Removed dead `NavLink`/drawer code and unused imports.
- **Admin.jsx (new):** the missing dashboard page; composes layout + all five tab panels; passes `active` so hidden panels use `display:none` via the existing `.admin-panel` CSS.
- **AdminSkillsForm** was **truncated mid-JSX** (file ended inside the form, no closing tags — it couldn't even parse). Fully rewritten: form + "Existing Skills" grid, edit scrolls to top, cancel button, saving state.
- **AdminProjectsForm / AdminExtracurricularForm / AdminCertificatesForm (new):** ported 1:1 from the deleted PHP admin modals — same fields (`badge`, `badge_icon`, tags comma-separated, `media_type` image/icon switch, category tech/awards) and same edit-in-place workflow, adapted to React state.
- **AdminHomeForm:** takes `active` prop now (was hardcoded `className="admin-panel active"` — it would have shown on every tab).

### 3.5 Auth token wiring
`PortfolioContext.apiCall` now sends `Authorization: Bearer <admin_token>` from localStorage, and handles 401 by clearing the token with a clear message. `AdminLogin.jsx` already stored the token — the missing half was the send-side.

### 3.6 Data fix: `projects.php` link
`data.json`'s Projects social link pointed at `projects.php` — updated to `/projects` (React route).

### 3.7 Hardened fetch paths
`apiCall` catches network errors and JSON parse errors, returning `{ success:false, message }` instead of throwing unhandled rejections in form submit handlers.

### 3.9 Header.jsx crash — blank page (found via headless-browser debugging)
`Header.jsx` used `aria-current={isActive ? 'page' : undefined}` but `isActive` only exists **inside** the `className` callback scope → `ReferenceError: isActive is not defined` at first render → React unmounted the entire tree → **empty white page on every route**. Static analysis (oxlint) and `vite build` could not catch this; it only surfaced at runtime. Fix: removed the prop (NavLink sets `aria-current="page"` automatically). Verified all 6 routes now render with content.

**Debug tooling added:** `scripts/console-log.js` — a dependency-free CDP (Chrome DevTools Protocol) client that launches headless Chrome, captures console messages/exceptions/failed requests for any URL, and dumps the live DOM.Run: `node scripts/console-log.js <url> [seconds]`. Use it whenever a page misbehaves — it shows the exact runtime error.

### 3.8 Broken page imports (pages never compiled before)
The public pages were scaffolded with **unresolvable relative imports** — e.g. `Home.jsx` imported `../../context/PortfolioContext` (from `src/pages/` that's outside `src/`) and `../home/Hero` (components live in `src/components/home/`). They never failed before because the old template `App.jsx` never imported any page, so nothing ever compiled them. All page imports were normalized (`../context/…`, `../components/<domain>/…`, `../hooks/…`) — surfaced by the first real `vite build`.

---

## 4. Tooling & Cleanup

### 4.1 Scripts
```json
"dev":        "node scripts/dev.js",   // starts API (3001) + Vite together
"dev:client": "vite",
"dev:server": "node server/index.js",
"build":      "vite build",
"start":      "node server/index.js",  // production: serves dist/ + API
"lint":       "oxlint",
"preview":    "vite preview"
```
`scripts/dev.js` runs both processes with inherited stdio and tears both down when either exits or on Ctrl+C.

### 4.2 Vite proxy
`vite.config.js` proxies `/api` and `/uploads` to `http://localhost:3001` in dev, so the frontend can use relative URLs with no CORS pain (dev), while production serves both from one origin.

### 4.3 Dependency placement
`express`, `cors`, `multer` were under `devDependencies` — **moved to `dependencies`** (they run in production, not just build time).

### 4.4 Deleted Vite template artifacts
`src/App.css`, `src/index.css`, `src/assets/` (hero.png, react.svg, vite.svg), `public/icons.svg`, `public/data.json` (moved to root, see §2.2). Verified no imports reference them.

### 4.5 index.html title
`pfolio-react` → `Lay Mankad — Portfolio`.

### 4.6 CSS additions (missing classes the React UI references)
- `admin.css`: `.admin-alert(-success/-error)`, `.admin-loading`, `.admin-form`, `.admin-form-actions`, `.admin-login-page/card/header/error`, `.admin-input-wrapper/icon`, `.admin-btn-block` — the React login/admin forms used class names that never existed in the PHP-era stylesheet.
- `shared.css`: `.loading` (page-level loading text).

### 4.7 .gitignore
Added `uploads/` (user-generated content shouldn't be committed).

---

## 5. Environment & Runbook

```
PORT=3001            # API/server port
ADMIN_USER=admin     # admin login
ADMIN_PASS=admin123  # change before deploying!
```

**Dev:** `npm install` → `npm run dev` → site at http://localhost:5173, API at http://localhost:3001.
**Prod:** `npm run build` → `npm start` → everything on one port (3001).

Admin panel: http://localhost:5173/admin (dev) — login with the env credentials.

---

## 6. Verification (all passing)
- `npm run lint` → 0 errors (16 pre-existing style warnings).
- `npm run build` → builds clean (62 modules).
- API smoke test: public `/api/data` ✓, bad login rejected ✓, good login returns token ✓, mutation without token → 401 ✓, authed save + delete of a skill ✓ (count 5 → 6 → 5), SPA fallback `/skills` → index.html ✓, unknown `/api/*` → JSON 404 ✓.
- `npm run dev`: Vite on 5173 ✓, `/api/data` via proxy ✓, static images ✓.

## 7. Outstanding / Deferred

1. **Database:** owner will decide later (§1.3). Swap point is `readData()`/`writeData()` in `server/index.js`.
2. **Auth hardening:** bcrypt password hashing, refresh tokens or signed JWTs, rate limiting on login. Current auth is deliberately minimal (parity with PHP).
3. **Delete-restore safety:** deletes are immediate; add soft-delete/undo if needed.
4. **Socials editing:** the admin UI edits home stats but not `home.socials` (parity with PHP — it didn't either). Add a tab section if wanted.
5. **Tests:** none exist yet (repo had 0 test files). API routes are pure request→JSON transformations, so they're easy to test with supertest once a test runner is chosen.
