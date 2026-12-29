# SEO Audit — Lay Mankad Portfolio (Re-audit)

**Site:** https://www.laymankad.in/
**Audit date:** 29 Dec 2026
**Scope:** Current repository code, production build (`dist/`), and Neon database content. The live site was not redeployed at audit time, so live checks below are marked pending deploy.
**Audit method:** seo-audit skill workflow: crawlability/indexation, technical foundations, on-page, content quality, authority/links.
**Overall SEO score: 71 / 100** (up from 39 / 100)

---

## Executive Summary

The critical blockers from the first audit are fixed in code and in the production build. `robots.txt` and `sitemap.xml` now exist as valid files. Every public route has a self-referencing canonical, `og:url`, a unique keyword title and description, and prerendered HTML with real content. The home page now has one `h1`. The Person schema points to the site, not LinkedIn. The live database has the corrected city, role, education and social profiles.

The score cannot be higher yet because several items need a deploy or owner action outside the code: deploy and verify the live files, update the eChai and LinkedIn profile links, fill certificate metadata, write project case studies, and compress images. A few technical items (Core Web Vitals, Search Console, Bing) are still not measured.

**Top remaining issues**

1. Deploy the build, then verify live `robots.txt` (`text/plain`), `sitemap.xml`, canonical tags, prerendered routes and the `vercel.app` redirect. (Critical — pending deploy)
2. eChai and LinkedIn still link to `myportfolio-six-smoky-12.vercel.app`. Update them to `https://www.laymankad.in/`. (High for name search)
3. Certificate `issuer`, `issueDate`, `credentialId`, `verifyUrl` are null for all 18 certificates. (Medium — E-E-A-T)
4. Projects lack full case studies (problem, features, approach, repo links are mostly empty). (Medium)
5. Images are still `.jfif`/large PNG, mostly without `width`/`height`. Framer Motion (125 KB) is still in the first load. (Medium — Core Web Vitals)

---

## Score Breakdown

| Category | Weight | Before | After | Main reason |
|---|---|---|---|---|
| Crawlability & Indexation | 25% | 30 | 85 | Valid robots/sitemap, canonicals, prerender done; soft 404s remain, deploy pending |
| Technical Foundations | 20% | 60 | 68 | 2.9 MB PNG removed; images/JS still heavy; CWV not measured |
| On-Page Optimization | 20% | 38 | 82 | Titles, descriptions, one H1, social tags, footer links done; meta descriptions short |
| Content Quality | 20% | 35 | 60 | About/Services + DB hygiene done; case studies and certificate metadata missing |
| Authority & Links | 15% | 30 | 50 | Schema enriched; external profiles/GBP/backlinks still owner actions |
| **Overall** | 100% | **39** | **71** | |

---

## What Is Fixed (verified in code and `dist/`)

### Crawlability & Indexation
- `public/robots.txt` exists and is copied to `dist/robots.txt`. It allows public pages, blocks `/admin`, and references `https://www.laymankad.in/sitemap.xml`.
- `public/sitemap.xml` exists and is copied to `dist/sitemap.xml`. It lists the 7 canonical public routes with valid XML.
- `scripts/prerender.mjs` runs after `vite build` (in `npm run build`). It writes static HTML with title, meta, canonical and readable content for `/`, `/skills`, `/projects`, `/experience`, `/extracurricular`, `/certificates`, `/contact`. Build verified all 7 routes.
- Per-route canonical and `og:url` added in `src/App.tsx`; static canonical on `/` in `index.html`.
- `vercel.json` has a permanent host redirect from `myportfolio-six-smoky-12.vercel.app` to `https://www.laymankad.in`.

### On-Page Optimization
- Unique titles with name + role + Bengaluru/India keywords for all 7 routes (shared `src/data/seo.json`). Lengths 29–52 characters.
- Unique meta descriptions for all 7 routes (lengths 95–140 characters).
- One `h1` per page: home has one `h1` (name + role), sub-pages use their section title as `h1`; `Section` renders `h2` on home.
- Absolute `og:image`, `twitter:image`, `og:url`, `og:site_name`, `og:locale`, `og:image:alt` added.
- Footer internal links with descriptive anchors added in `MainLayout`.

### Content
- About tab has honest Bengaluru base, Ahmedabad BCA, Chennai MSc and India-wide services copy.
- Database updated: `location` = "Bengaluru, Karnataka", headline spaces removed, intro rewritten with role/city/stack, MSc institution = "SRM University, Chennai" (location Chennai), GitHub and eChai added to `socialLinks`, Portfolio project link changed to `https://www.laymankad.in/`, empty project overviews filled from their descriptions.
- Fallback data in `src/hooks/usePortfolio.ts`, `src/data/profile.ts`, `src/data/socialLinks.ts` aligned with the live data.

### Authority
- `index.html` JSON-LD now has Person (`url` = site, image, jobTitle, Bengaluru address, `alumniOf` SRM and GLS, `knowsAbout`) and WebSite schema. `sameAs` lists LinkedIn, eChai and GitHub.

### Security check (no regressions)
- No CSP change. No new inline scripts. Prerender escapes all database text before writing HTML. Admin routes, admin API and auth code are unchanged. `/admin` is excluded in robots.txt. Build and lint pass with 0 errors.

---

## Remaining Issues

### Technical SEO Findings

#### 1. Changes are not live yet — deploy and verify
- **Impact:** High (until deployed, the live site still serves the old HTML for robots, sitemap and pages).
- **Evidence:** At audit time, live `/robots.txt` still returned HTTP 200 without valid plain text; no production deploy happened in this session.
- **Fix:** Deploy. Then confirm: `/robots.txt` = `text/plain`, `/sitemap.xml` = `application/xml`, `/skills` etc. return prerendered HTML with canonical, and `myportfolio-six-smoky-12.vercel.app` returns 308 to `https://www.laymankad.in`.
- **Priority:** Critical (deploy), then verify.

#### 2. Soft 404s
- **Impact:** Low.
- **Evidence:** Unknown paths still go through `*` route redirect to `/` in the SPA; `/admin` returns 200.
- **Fix:** Optional for a small site. Add a real `404.html` with status 404 for unmatched paths if you want clean statuses.
- **Priority:** Low.

#### 3. Prerender heading skip on `/skills`
- **Impact:** Low.
- **Evidence:** `dist/skills/index.html` has `h1` then `h3` (no `h2`) because the shared skill helper uses `h3` for categories.
- **Fix:** In `scripts/prerender.mjs`, make the `/skills` route render category headings as `h2` (and skills as `h3`), then rebuild.
- **Priority:** Low (quick win).

#### 4. Image weight, formats, dimensions
- **Impact:** Medium (LCP/CLS, image search).
- **Evidence:** Only the unused 2.9 MB PNG was removed from `public/`. Remaining `.jfif`/`.jpg` files up to ~219 KB, project screenshots in the DB up to ~1.2 MB PNG, no WebP, and most `<img>` tags still lack `width`/`height`.
- **Fix:** Convert cover and project images to WebP, add `width`/`height` to image tags, use descriptive file names for new uploads.
- **Priority:** Medium.

#### 5. JavaScript on first load
- **Impact:** Medium (INP/LCP).
- **Evidence:** Framer Motion (~125 KB) is still in the initial bundle; total initial JS ~470 KB.
- **Fix:** Lazy-load Framer Motion / tour, or replace simple enter animations with CSS. Measure with PageSpeed Insights before and after.
- **Priority:** Medium.

### On-Page Findings

#### 6. Meta descriptions are shorter than recommended
- **Impact:** Low–Medium (click-through, not indexing).
- **Evidence:** Descriptions are 95–140 characters; the target is 150–160.
- **Fix:** Expand descriptions in `src/data/seo.json` and `index.html` to 150–160 characters with a clear action phrase. Keep the same keywords.
- **Priority:** Low–Medium.

#### 7. Image alt text and names
- **Impact:** Low.
- **Evidence:** Project/certificate/activity images have alt text, but decorative/logo images use empty alt (fine), and old file names remain non-descriptive (`elocution.jfif`, `nimcj1.jfif`).
- **Fix:** Use descriptive names for new uploads; keep existing names to avoid broken links.
- **Priority:** Low.

### Content Findings

#### 8. Certificate metadata is empty
- **Impact:** Medium (E-E-A-T trust signal).
- **Evidence:** `issuer`, `issueDate`, `credentialId`, `verifyUrl` are null for all 18 certificates in the live database.
- **Fix:** Fill real issuer, date and verify URL in the admin panel. Do not invent values.
- **Priority:** Medium.

#### 9. Projects need case studies
- **Impact:** Medium (strongest content for "web developer" and "full stack developer" queries).
- **Evidence:** Live projects now have `overview` from their descriptions, but `problem`, `approach`, `features` and `sourceCode` are mostly empty. No GitHub repo links.
- **Fix:** Add 3–6 sentence case studies (problem, what you built, stack, result, live demo and repo link) in the admin panel.
- **Priority:** Medium.

#### 10. Certificate/date trust and author proof
- **Impact:** Low–Medium.
- **Evidence:** No testimonials, client names or visible project outcomes yet.
- **Fix:** Add real testimonials/outcomes when available; keep claims truthful.
- **Priority:** Low (long-term).

### Authority & Links Findings

#### 11. External profiles still point to the old URL
- **Impact:** High for name search.
- **Evidence:** eChai founder page links to `myportfolio-six-smoky-12.vercel.app`; audit noted LinkedIn website field also needs updating.
- **Fix:** Change eChai and LinkedIn website fields to `https://www.laymankad.in/`. (Owner action — not code.)
- **Priority:** High.

#### 12. No Google Business Profile; backlinks still thin
- **Impact:** Medium for "web developer near me / Bengaluru" searches.
- **Evidence:** No GBP; sameAs covers LinkedIn, eChai, GitHub only (Instagram was not added because no profile URL was confirmed).
- **Fix:** Create a service-area Business Profile in Bengaluru if you take freelance work. Build links from GitHub profile README, dev communities and client footers.
- **Priority:** Medium (long-term).

---

## Prioritized Action Plan

### 1. Critical (do first)
1. Deploy the current build.
2. Verify live `robots.txt` (`text/plain`), `sitemap.xml` (`application/xml`), all 7 prerendered routes, canonicals, and the `vercel.app` → `www.laymankad.in` redirect.
3. Submit the sitemap in Google Search Console and Bing Webmaster Tools.

### 2. High-impact
4. Update eChai and LinkedIn website links to `https://www.laymankad.in/`.
5. Fill real certificate issuer, date and verify URL in the admin panel.
6. Write project case studies and add live/repo links.
7. Compress images to WebP and add `width`/`height`.

### 3. Quick wins
8. Expand meta descriptions to 150–160 characters.
9. Fix `/skills` prerender heading level (`h2` for categories).
10. Optional: real 404 status page.

### 4. Long-term
11. Lazy-load Framer Motion and measure Core Web Vitals.
12. Create a Google Business Profile if you take freelance work.
13. Earn backlinks: GitHub profile README, dev community profiles, client project footers.
14. Track Search Console queries, PageSpeed Insights field data and rankings.

---

## Not Measured (not a pass)

- Live Lighthouse / PageSpeed Insights and Core Web Vitals field data.
- Google Search Console and Bing index status, queries, coverage.
- Live rendering by Googlebot after deploy.
- Backlink counts and competitor positions.
- Back-button hijacking check on live pages.
