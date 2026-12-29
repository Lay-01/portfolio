# SEO Audit — Lay Mankad Portfolio (Re-audit after SEO completion)

**Site:** https://www.laymankad.in/
**Audit date:** 29 Dec 2026
**Scope:** Live site (verified after deploy), repository code, production build (`dist/`), and Neon database content.
**Audit method:** seo-audit skill workflow: crawlability/indexation, technical foundations, on-page, content quality, authority/links.
**Overall SEO score: 75 / 100** (39 before fixes, 72 before this pass)

---

## Executive Summary

All code-side SEO fixes are deployed and verified on the live domain. The site now returns a real 404 for unknown paths, hidden prerendered text no longer flashes on load, meta descriptions are 150–160 characters, `/skills` prerender headings are correct, and the GitHub Pages mirror is `noindex`. The main domain is the single indexable copy.

The remaining gap is content and off-site work that needs real data or actions outside the repo: Search Console verification and sitemap submission, external profile links, certificate metadata, project case studies, image compression and Core Web Vitals measurement.

**Top remaining issues**

1. Verify `https://www.laymankad.in/` in Google Search Console and Bing Webmaster Tools, then submit `https://www.laymankad.in/sitemap.xml`. (Critical for analytics/index monitoring)
2. Update eChai and LinkedIn website links to `https://www.laymankad.in/`. (High for name search)
3. Certificate `issuer`, `issueDate`, `credentialId`, `verifyUrl` are null for all 18 certificates. (Medium — E-E-A-T)
4. Projects lack full case studies (problem, features, approach, repo links are mostly empty). (Medium)
5. Images are still `.jfif`/large PNG, mostly without `width`/`height`. Framer Motion (125 KB) is still in the first load. (Medium — Core Web Vitals)

---

## Live Verification (29 Dec 2026, after latest deploy)

| Check | Result |
|---|---|
| `robots.txt` | 200, `text/plain; charset=utf-8`, lists sitemap, blocks `/admin` |
| `sitemap.xml` | 200, `application/xml`, 7 canonical URLs |
| `/`, `/skills`, `/projects`, `/experience`, `/extracurricular`, `/certificates`, `/contact` | All 200, prerendered HTML, unique titles, canonicals and `og:url` |
| Unknown path `/does-not-exist` | 404 (soft 404 fixed) |
| `/admin` | 200 (hidden admin route, disallowed in robots.txt) |
| `myportfolio-six-smoky-12.vercel.app` | 308 redirect to `https://www.laymankad.in/` |
| GitHub Pages mirror `lay-01.github.io/portfolio/` | 200, `robots: noindex, follow`, canonical to main site |
| Prerender flash | Fixed: built CSS hides `[data-prerender]` until React mounts |
| Meta descriptions | 150–160 characters on all 7 routes |
| `/skills` headings | `h1` then `h2` categories |
| JSON-LD | Person + WebSite schema in page HTML |
| Security headers | CSP, HSTS, X-Frame-Options DENY, Referrer-Policy, Permissions-Policy present |
| Images | `/laymp.jpg` and `/images/profile-cover.jpg` return 200 `image/jpeg` |

---

## Score Breakdown

| Category | Weight | Start | Now | Main reason |
|---|---|---|---|---|
| Crawlability & Indexation | 25% | 30 | 94 | Robots, sitemap, canonicals, prerender, 404s, redirect and noindex mirror live; GSC submission pending |
| Technical Foundations | 20% | 60 | 68 | 2.9 MB PNG removed; images/JS still heavy; CWV not measured |
| On-Page Optimization | 20% | 38 | 90 | Titles, 150–160 char descriptions, one H1, headings, social tags, footer links live |
| Content Quality | 20% | 35 | 60 | About/Services + DB hygiene live; case studies and certificate metadata missing |
| Authority & Links | 15% | 30 | 50 | Schema enriched; external profiles/GBP/backlinks still owner actions |
| **Overall** | 100% | **39** | **75** | |

---

## Fixed in This Pass

- Meta descriptions lengthened to 150–160 characters (`src/data/seo.json`, `index.html`).
- `/skills` prerender now uses `h2` for category headings.
- Removed Vercel catch-all rewrite; unknown paths return 404. `/admin` and `/admin/*` still serve the app.
- Added `[data-prerender] { display: none; }` so plain prerendered text does not flash on first load. Crawlers still get the HTML; React replaces it on mount.
- GitHub Pages build now injects `noindex, follow`; main domain stays canonical.
- GitHub workflow API base updated to `https://www.laymankad.in/api` (no extra redirect).
- Optional Search Console verification hook: set `GOOGLE_SITE_VERIFICATION` at build time (for example in Vercel env vars) and the meta tag is added to all routes. Alternatively paste the Google meta tag into `index.html`.

---

## Remaining Issues

### Setup (not code) — Search Console and indexing
- **Issue:** No Google Search Console or Bing Webmaster Tools property is set up yet; index status is not measured.
- **Impact:** High (needed to monitor indexing and queries).
- **Steps:**
  1. Open Google Search Console → Add property → URL prefix `https://www.laymankad.in/`.
  2. Verify with the HTML tag option: copy the `content` value and send it, or add `GOOGLE_SITE_VERIFICATION=<value>` in Vercel environment variables and redeploy, or paste the full meta tag into `index.html`.
  3. Submit `https://www.laymankad.in/sitemap.xml` under Sitemaps.
  4. Use URL Inspection → Request indexing for `/` and `/projects`.
  5. Do the same in Bing Webmaster Tools (import from Google Search Console works).

### Content and off-site (owner data needed)
- **Certificate metadata:** fill real issuer, date, credential ID and verify URL in the admin panel. All 18 are still null. Do not invent values.
- **Project case studies:** add problem, features, approach, result and GitHub repo links in the admin panel. Overviews are already filled from descriptions.
- **External links:** change eChai and LinkedIn website fields to `https://www.laymankad.in/`.
- **Google Business Profile:** create one for Bengaluru if you take freelance work. Add backlinks from GitHub profile README, dev communities and client footers.
- **Trust proof:** add real testimonials/outcomes when available.

### Technical (medium)
- **Images:** convert cover/project images to WebP, add `width`/`height`, use descriptive names for new uploads. Existing file names were kept to avoid breaking DB paths.
- **JavaScript:** lazy-load Framer Motion (~125 KB) or replace simple animations with CSS. Measure with PageSpeed Insights before and after.

---

## Prioritized Action Plan

1. Verify Search Console + Bing, submit the sitemap, request indexing for the 7 URLs.
2. Update eChai and LinkedIn links.
3. Fill certificate metadata and write project case studies (admin panel).
4. Compress images to WebP and add dimensions.
5. Lazy-load Framer Motion and measure Core Web Vitals.
6. Create a Google Business Profile and build backlinks.

---

## Not Measured (not a pass)

- Live Lighthouse / PageSpeed Insights and Core Web Vitals field data.
- Google Search Console and Bing index status, queries, coverage (property not verified yet).
- Rich Results Test / Schema Markup Validator run in a browser.
- Live rendering by Googlebot.
- Backlink counts and competitor positions.
- Back-button hijacking check on live pages.
