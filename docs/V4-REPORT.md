# Verdant v4 — performance, local media & Arabic copy report

> 5 December 2026 · final release report. Documentation for the v4 build: every image and
> font is now served from this repository, the menu filter bar was rebuilt for small screens,
> the 26 Arabic copy-review recommendations were applied, the post-QA copy/touch patch landed,
> both accessibility blockers were fixed and re-tested, and the v8 pass fixed the Arabic home
> hero at 1920 px. Release **v4** ships with cache generation **v8**
> (`?v=8` / `verdant-v8.0.0`, 71 precache entries).
>
> **Settled client decision:** English copy stays exactly as published, including the tagline
> “Eat well. Live rooted.” and the “across Cairo” strings. Arabic keeps its new tagline,
> eyebrow and delivery-zone wording. The two languages are intentionally not literal mirrors;
> see §6.

## 1. Scope

| Workstream | What shipped |
| --- | --- |
| Performance & preview | Gzip preview server (`tools/serve.py`), mobile Lighthouse **92/91/91 → median 91** (verified, idle host), hero preload, service-worker precache moved off the critical path |
| Images | All 16 meal/recipe photos converted to WebP; 6 journal covers and 4 team portraits localised as WebP; JPEG masters left unreferenced |
| Fonts | Alexandria moved from Google Fonts to a self-hosted 300–800 variable WOFF2 (Arabic / Latin / Latin-ext subsets); **zero** third-party font requests |
| Responsive | Menu calorie slider rebuilt (216/246/268 px at 360/390/412), chips wrap ≤1024 and scroll with 44 px arrows + edge fade ≤720, no viewport jump while dragging; recipes diet chips wrap ≤720; Arabic hero type and delivery chip fixed |
| v8 Arabic hero | Arabic home H1 `clamp(2.8rem, 4.8vw, 5.2rem)` / `line-height: 1.3`; measured no overlap at 360–2560 px |
| Arabic copy | All 26 recommendations applied; 2,330 Arabic values, 0 unaccounted; six functional-copy blockers fixed in the v7 patch |
| Post-QA accessibility | Journal kicker 5.47:1 → journal EN/AR 100/100/100; footer sr-only `<h2>` → login EN/AR 100/100/100; no failing audit remains |
| Touch targets | Header search/cart/lang/menu 46×46 hit areas; menu clear, planner save, chips, password toggle and demo-fill 44 px high |
| Docs | README, AGENTS, PLAN, ARCHITECTURE, QA checklist, design pivot, completeness, page specs, QA reports, skills README and this report |

## 2. Before / after

### Weight

| Metric | Before (v3) | After (v4) |
| --- | --- | --- |
| Total referenced imagery | ~3.7 MB | **~1.93 MB** (about 48% smaller) |
| Meal/recipe photography | 16 × 900×675 JPEG, ~1.8 MB | 16 × 900×675 WebP, **~1.18 MB** |
| Journal / team photography | Remote Unsplash URLs | **6 + 4 local WebP**, ~0.66 MB |
| Third-party font requests | Google Fonts stylesheet + Alexandria font files | **0** (10 local WOFF2 files) |
| Third-party hosts on first paint | fonts.googleapis.com, fonts.gstatic.com | **none** |

### Performance

Measured on the home page through `python tools/serve.py 5173` (gzip + production-like
cache headers), Chrome Lighthouse mobile audit on an idle host, cache v7 build:

| Metric | Mobile | Desktop |
| --- | --- | --- |
| Lighthouse Performance | **92 / 91 / 91 → median 91** | **99** (QA preset) |
| First Contentful Paint | 1.4 s | — |
| Largest Contentful Paint | 3.3–3.4 s | — |
| Speed Index | 2.3–2.5 s | — |
| Total Blocking Time | 10–40 ms | — |
| Cumulative Layout Shift | 0 | — |

The **≥ 90 mobile gate is verified** (3 runs, median 91). These figures were recorded on the
v7 build; the v8 change only re-scales the Arabic home H1 in CSS and no new Lighthouse run was
made, so the published results are unchanged. An earlier host-contended attempt
(80 / 86 / 75, TBT 257–604 ms with several QA agents sharing the machine) is retained in
`docs/QA-LIGHTHOUSE-V4.md` as a rejected measurement, not an open gate.

The same build served by plain `python -m http.server 5173` scores **~69–73** mobile because
Python does not compress CSS/JS. That number is a measurement artefact, not a regression;
`AGENTS.md` and the QA checklist now require the gzip server for any performance claim.

### Responsive menu (Arabic, same viewport)

| Width | Slider before → after | Filter bar before → after |
| --- | --- | --- |
| 360 | 43 → **216 px** (5.0×) | 287 → **247 px** |
| 390 | 73 → **246 px** (3.4×) | 287 → **247 px** |
| 412 | 85 → **268 px** | 287 → **247 px** |
| 768 | — | 249 → 310 px (chips wrap; 257 px in English) |
| 1024 | — | 188 → 198 px |

Chip rows wrap at ≤1024 px (all chips visible) and scroll with 44 px previous/next buttons
plus a directional edge fade at ≤720 px; `overflow-anchor: none` plus deferred rendering stops
the viewport moving while the range is dragged. Full measurements and the remaining trade-offs
are in `docs/responsiveness-check-2026-12-05.md`.

### Arabic copy

| Check | Result |
| --- | --- |
| Recommendations applied | **26 / 26** |
| Arabic values in the decks | **2,330** (447 content, 1,781 UI, 102 legal) |
| Extractor coverage | `unaccounted Arabic strings = 0`; `missing (English, Arabic) pairs = 0` |
| Rejected/MSA phrases in a 14-page AR scan at 1280 | **0** |
| New tagline | «أكل حقيقي. معمول بعناية.» |
| New eyebrow | «مكونات الموسم · من مزارع محلية · بتحضير الشيف» |
| Harvest Bowl | «طبق الكينوا والبطاطا» |
| Public «ماكروز» usage | removed (replaced with «العناصر الغذائية الأساسية» / protein-carb-fat wording) |

## 3. What changed

### 3.1 Fonts

- `assets/css/fonts.css` declares ten self-hosted faces: Clash Display 400/500/600/700,
  Satoshi 400/500/700, and Alexandria 300–800 as one variable file per subset
  (`alexandria-arabic`, `alexandria-latin`, `alexandria-latin-ext`) with `unicode-range`.
- The Google Fonts `<link>` and both `fonts.googleapis.com` / `fonts.gstatic.com` preconnects
  were removed from all 14 page heads. Alexandria now resolves from `assets/fonts/`, so it
  works offline and on `file://`.
- English pages never request Alexandria; Arabic pages download the Arabic subset (~31 KB)
  and the Latin subset only where Latin runs render in Alexandria. All ten files are in the
  service-worker precache.

### 3.2 Images

- `assets/images/food/meal-01…16.webp` are the only meal/recipe images referenced by
  `data.js` and the pages; the 16 JPEG masters remain on disk, unreferenced.
- Journal and team photography is local WebP: `assets/images/journal/article-01…06.webp`
  and `assets/images/team/{nour,karim,salma,omar}.webp`. No `images.unsplash.com` request
  remains.
- `index.html` preloads `assets/images/food/meal-01.webp` with `type="image/webp"` and
  `fetchpriority="high"`; below-the-fold images are lazy with explicit dimensions.
- The social card is `assets/images/og-cover.jpg` (1200×630 JPEG) — the one intentional
  non-WebP image reference. The three brand hero/story JPEGs (`hero-foods.jpg`,
  `hero-foods-sm.jpg`, `story-foods.jpg`) also remain referenced on the about/contact pages.

### 3.3 Preview server & PWA

- `tools/serve.py` — dependency-free stdlib server: gzip for text assets, explicit MIME
  types (so Windows does not send `.js` as `text/plain`), immutable caching for `?v=` assets,
  `no-cache` for HTML and `sw.js`, 404 fallback to `404.html`.
- `assets/js/pwa.js` registers the worker only on `https:` / localhost, only after `load`,
  and then in the first idle slot (`requestIdleCallback`, 3 s timeout; 2 s fallback). The
  ~1.4 MB precache no longer competes with the hero/LCP.
- `sw.js` — cache `verdant-v8.0.0` (71 entries, 42 `?v=8` refs), 14 pages + CSS/JS + 10 fonts
  + icons + manifest + OG cover, network-first navigation with cache fallback,
  stale-while-revalidate assets stored query-free and matched with `ignoreSearch`. Release v4
  ships this v8 cache; the next content change would be `?v=9` / `verdant-v9.0.0`, never a
  re-bump to v7 or v8. The v8 static cache configuration is verified; a fresh runtime
  offline/PWA re-check is still pending.

### 3.4 Responsive

- Menu: two-column top filter row at ≤720 with a full-width calorie field; 44 px slider
  touch height; wrapped chips ≤1024; scrolling chip rows with pointer arrow buttons and a
  bidirectional edge fade ≤720; count/Clear all moved to a results meta line ≤1024; sticky bar
  disabled on short landscape. Render is deferred to `pointerup`/`change`/`blur` so dragging
  never re-renders the grid or scrolls the page.
- Recipes: diet chips wrap at ≤720.
- Arabic home: dedicated fluid headline size/line-height and the delivery chip above the
  price card at every width.
- Arabic filter bar at 768–900 px wraps to a taller (~310 px) bar by design — showing every
  chip was prioritised over bar height.

### 3.5 Arabic copy review

All 26 items in `skills/verdant-brand/VERDANT-ARABIC-COPY-REVIEW.md` were applied to the real
sources (`data-ar.js`, `i18n-dictionary.js`, `i18n-dictionary-eg.js`, `legal-i18n.js`, page
scripts) — not just to the review file. Highlights: the new tagline and eyebrow, dish names,
reworked testimonials/about/menu/planner/nutrition prose, removal of public «ماكروز», the
journal H1 «مجلة فيردانت», «14 مزرعة · 4 مناطق», and Arabic plural forms («6 قصص»).

### 3.6 Post-QA accessibility fixes (re-tested)

Two issues found by the first Lighthouse QA pass, both fixed and re-tested on the final cache:

1. **Journal kicker contrast.** The kicker colour changed from `#C24E0A` (4.32:1 on the
   `#F6F3EE` bone canvas — below AA for small text) to `#A84306` (**5.47:1**). Journal EN and
   AR now score **100/100/100**; the computed colour is `rgb(168, 67, 6)` on
   `rgb(246, 243, 238)`.
2. **Footer heading order.** `layout.js` injects `<h2 class="sr-only">Footer</h2>`
   («آخر الصفحة» in Arabic) as the first heading inside the footer, so the footer’s `h3`
   column headings follow an `h2` on pages that have no other `h2` before them — login, 404,
   privacy and terms. Login EN and AR now score **100/100/100** with `heading-order` passing.

The other 26 page/localisation rows already scored 100/100/100. Final status: **26 already
100 + the 2 fixed pages re-tested 100; no failing accessibility audit remains.** This is not a
claim of 28 fresh post-fix runs.

### 3.7 Post-QA copy & touch fixes (v7)

The functional QA pass found six Arabic-copy blockers and a set of sub-44 px touch targets; all
were fixed in the v7 patch and verified at 390/1440 in AR:

1. Meal modal: «جاهز في حوالي 25 دقيقة.» (no “minutes”).
2. Cart free delivery: «فاضل 315 ج.م على التوصيل المجاني» (no “Add”).
3. Checkout and contact placeholders are Arabic.
4. Nutrition results: «راجل، 30 سنة · نشاط متوسط · هدفك تثبت وزنك.»; macros
   «≈ 828 سعرة في اليوم»; water/fibre fully Arabic; BMI `aria-label` Arabic.
5. Journal reader: «كتبها / بقلم / اقرا كمان / ارجع للمجلة».
6. Extra `mg` → «مجم» and the textarea placeholder engine exception.

Copy coverage remains **0 unaccounted**.

Touch targets: header search/cart/lang/menu now expose **46×46 hit areas** (visual 38), and
menu clear, planner save, recipe/journal chips, password toggle and demo-fill are **44 px**
high. No document overflow at 360. Secondary controls still below 44 px are listed as
non-blocking in §7.

### 3.8 v8 Arabic hero fix

The Arabic home H1 overlapped at 1920 px: Alexandria’s tall ascenders/descenders collided at
`line-height: 1.12` with a 5.8 rem max size. `assets/css/theme-market.css` now uses:

```css
font-size: clamp(2.8rem, 4.8vw, 5.2rem); /* was 2.9rem / 5.3vw / 5.8rem */
line-height: 1.3;                        /* was 1.12 */
```

Measured after the fix (Arabic, line count / block height):

| Width | Lines | Height |
| --- | --- | --- |
| 360 | 3 | 175 px |
| 768 | 3 | 175 px |
| 1024 | 2 | 128 px |
| 1280 | 2 | 160 px |
| 1440 | 2 | 180 px |
| 1920 / 2560 | 3 | 324 px |

Zero overlap and no document overflow at every width. The home flow is otherwise unchanged.

## 4. QA evidence

- **Page-load sweep:** 280 loads — 14 pages × 10 widths (320, 360, 390, 412, 768, 1024,
  1280, 1440, 1600, 1920) × EN/AR. Result: 0 console errors, 0 document horizontal overflow,
  exactly one `h1` per page, correct `<html lang dir>` in both languages.
- **Arabic scan:** 14 pages at 1280 in AR: 0 rejected phrases, 0 MSA phrases flagged.
  Artefacts: `docs/screenshots/arabic-copy-review/final-qa-scan.json` and
  `copy-review-fixes-final.json`.
- **Menu slider/chips:** measured at 320–1440 in both languages; drag test at scrollY
  1000/2500/4000 shows no viewport movement; keyboard arrow steps commit immediately; empty
  state and Clear all verified. See `docs/responsiveness-check-2026-12-05.md`.
- **Lighthouse:** mobile **92 / 91 / 91 → median 91** on an idle host, desktop **99** (QA
  preset), gzip preview, home page. The ≥ 90 mobile gate is verified; see
  `docs/QA-LIGHTHOUSE-V4.md`.
- **Accessibility:** journal and login score **100/100/100** in EN and AR after the fixes; the
  other 26 rows were already 100. Journal kicker `#A84306` on bone = **5.47:1**; footer starts
  with sr-only `<h2>Footer</h2>` / «آخر الصفحة» before the h3 columns on login, 404, privacy
  and terms. 26 + 2 re-tested 100; no failing audit remains.
- **Functional & copy:** 74/74 flow runs pass, 0 console/overflow/broken images; the six Arabic
  copy blockers and the touch-target blockers are resolved (see §3.7 and
  `docs/FUNCTIONAL-QA-V4.md`).
- **PWA (v8 runtime):** `sw.js` is `CACHE_NAME = "verdant-v8.0.0"` with 42 `?v=8` refs and
  71 entries (10 fonts, 15 pages); every page carries `?v=8` and no `?v=7`/`?v=6`/`?v=5`.
  A fresh v8 profile showed only `verdant-v8.0.0` (71 entries), made **0 `?v=7` requests**,
  and an offline `/menu.html` reload rendered 16/16 images with 0 console errors.
- **v8 hero geometry:** Arabic home H1 measured at 360/768 (3 lines/175 px), 1024 (2/128),
  1280 (2/160), 1440 (2/180), 1920/2560 (3/324), zero overlap, no document overflow.
- **Copy screenshots:** `docs/screenshots/arabic-copy-review/` (home, menu, about, journal,
  dashboard at 360/390/1024/1440, plus QA captures of cart, contact, login, nutrition,
  planner, recipes).
- **Extractor:** `node skills/verdant-brand/scripts/extract-copy.mjs` → coverage 100%,
  `unaccounted Arabic strings = 0`.

## 5. Files touched

Grouped by area; see the repository tree for the complete list.

| Area | Files |
| --- | --- |
| Preview / performance | `tools/serve.py` (new), `assets/js/pwa.js`, `sw.js` |
| Fonts | `assets/css/fonts.css`, `assets/fonts/alexandria-{arabic,latin,latin-ext}.woff2`, font `<link>`/preconnect removal in all 14 `*.html` heads, `sw.js` precache |
| Images | `assets/images/food/meal-01…16.webp`, `assets/images/journal/article-01…06.webp`, `assets/images/team/*.webp`, `assets/js/data.js` image paths, `index.html` hero preload, `sw.js` cache version |
| Cache busting | all 14 `*.html` (`?v=8`), `sw.js` (`verdant-v8.0.0`, 42 refs, 71 entries) |
| v8 Arabic hero | `assets/css/theme-market.css` — `clamp(2.8rem, 4.8vw, 5.2rem)`, `line-height: 1.3` |
| Accessibility | `assets/css/theme-market.css` (kicker `#A84306`), `assets/js/layout.js` (footer sr-only `<h2>`), `assets/js/i18n-dictionary.js` + `i18n-dictionary-eg.js` («آخر الصفحة») |
| Copy / touch patch | `assets/js/ui.js`, `assets/js/pages/{cart,nutrition,journal}.js`, `cart.html`, `contact.html`, dictionary/pattern entries, `assets/css/{layout,i18n,components}.css` + page CSS for 44–46 px hit areas |
| Responsive | `assets/css/pages/menu.css`, `assets/js/pages/menu.js`, `assets/css/pages/recipes.css`, `assets/css/pages/home.css`, `assets/css/theme-market.css`, `assets/css/rtl.css` |
| Arabic copy | `assets/js/data-ar.js`, `assets/js/i18n-dictionary.js`, `assets/js/i18n-dictionary-eg.js`, `assets/js/legal-i18n.js`, `assets/js/pages/planner.js`, `assets/js/layout.js`, `assets/js/motion.js`, `skills/verdant-brand/*` |
| Documentation | `README.md`, `AGENTS.md`, `PLAN.md`, `docs/ARCHITECTURE.md`, `docs/QA-CHECKLIST.md`, `docs/QA-LIGHTHOUSE-V4.md`, `docs/FUNCTIONAL-QA-V4.md`, `docs/DESIGN-PIVOT.md`, `docs/COMPLETENESS.md`, `docs/PAGE-SPECS.md`, `docs/V3-REPORT.md` + `docs/V3-PLAN.md` (historical labels), `skills/README.md`, `skills/verdant-brand/SKILL.md`, `docs/V4-REPORT.md` |

## 6. Settled copy decisions (client, 2026-12-05)

1. **English copy is frozen as published.** The English tagline stays “Eat well. Live rooted.”
   and the English “across Cairo” strings stay unchanged. This is a client decision, not a
   pending item or a mismatch.
2. **Arabic keeps the reviewed wording.** Tagline «أكل حقيقي. معمول بعناية.», eyebrow
   «مكونات الموسم · من مزارع محلية · بتحضير الشيف», and the four named delivery zones (Maadi,
   Zamalek, New Cairo, Sheikh Zayed) are the approved Arabic copy.
3. **Neither language is a literal mirror.** Do not “fix” the English tagline or “across
   Cairo” to match Arabic, and do not revert the Arabic wording to match English. Any change
   needs a new client decision.

## 7. Open items

1. **Secondary touch targets below 44 px** (non-blocking): announcement close 32, footer
   language pill 38, meal-card favourite 40/42, login “forgot” 29, auth switch 26. Primary
   controls are 44–46 px; this is a polish follow-up, not a release blocker.
2. **Phone filter bar is 247 px, not ≤190 px.** Arithmetically impossible with 44 px targets
   and both chip rows visible; the count/Clear line was moved out to get there, and the bar is
   non-sticky in short landscape. Documented in the responsiveness report.
3. **320 px search field is ~120 px wide** (placeholder truncates); 360–430 px meet the
   touch/size targets.
4. **Carried from v3:** production domain is the `https://verdant.example` placeholder
   (canonical/OG/JSON-LD/sitemap), and JSON-LD `sameAs` uses conventional handle URLs until
   real profiles exist.
5. **`assets/images/food/*.jpg` masters** stay in the repo unreferenced; delete them only if
   the client does not want the originals kept.

## 8. How to reproduce

```powershell
# 0. Cache generation for release v4 is ?v=8 / verdant-v8.0.0 (71 entries).
#    A later content change bumps to ?v=9 / verdant-v9.0.0 — never back to v7 or v8.

# 1. Serve with compression and production-like caching
python tools/serve.py 5173
# open http://127.0.0.1:5173

# 2. Lighthouse (Chrome DevTools → Lighthouse → Mobile, Performance/A11y/BP/SEO)
#    Last measured on v7: 92/91/91 → median 91 on an idle host; desktop 99.
#    v8 is a CSS-only Arabic-hero fix — no new Lighthouse run was made.
#    Plain http.server will read ~69–73.

# 3. Arabic copy coverage
node skills/verdant-brand/scripts/extract-copy.mjs
#    Expect: unaccounted Arabic strings = 0, missing (English, Arabic) pairs = 0

# 4. Responsive evidence
#    docs/responsiveness-check-2026-12-05.md (measurements + before/after)
#    docs/screenshots/arabic-copy-review/final-qa-scan.json (14-page AR scan)
```

For the full release gate, run `docs/QA-CHECKLIST.md` in both languages; §3 covers the menu
slider/chips, §12 the gzip/Lighthouse and service-worker checks, §13 the bilingual/font
checks.

---

_See also: `docs/V3-REPORT.md` (historical v3 wiring), `docs/COMPLETENESS.md` (historical
pre-integration record), `docs/DESIGN-PIVOT.md` (Market surface), `PLAN.md` §8 Phase 5._
