# Verdant v3 — integration report (workstream D wiring)

> **Historical document.** This records the v3 pass (motion/legal/PWA wiring, `?v=3`,
> `verdant-v3.0.0`). Version and cache references below are deliberately left as they were.
> For the current build see `docs/V4-REPORT.md` (`?v=8`, `verdant-v8.0.0`, all-local WebP and
> fonts, responsive fixes, Arabic copy review).

> 5 December 2026 · integration engineer pass. Wires the already-created
> motion layer, legal pages, PWA assets and deploy configs into the site.
> No Arabic content/data/dictionary files and no page-specific CSS/JS were
> edited by this pass (see "Files changed").

## What was wired

### 1. Motion (all 14 pages)

- `<link rel="stylesheet" href="assets/css/motion.css?v=3">` after `i18n.css`.
- `<script src="assets/js/motion.js?v=3" defer></script>` after the page
  script (after `layout.js` on `404.html`, `privacy.html`, `terms.html`,
  which have no page script), followed immediately by `pwa.js`.
- Verified in a browser: splash shows once per session and removes itself
  (also re-triggerable via `VerdantMotion.splash()`), footer-link page
  transition navigates, scroll reveals fire, and with
  `prefers-reduced-motion: reduce` emulated there is no splash, nothing is
  left pending, and navigation is direct.

### 2. PWA / SEO heads (all 14 pages)

- `theme-color #F26A1B`, manifest link, apple-touch-icon
  (`assets/images/apple-touch-icon.png`, exists — 180×180), canonical
  (`https://verdant.example/`, index at `/`), OG/Twitter block
  (`summary_large_image`, `og-cover.jpg` 1200×630, per-page title/description
  reused from the existing OG tags). Pre-existing relative `og:image` tags
  (index meal photo, legal pages) were replaced by the single absolute one.
- Font preloads (Clash Display 700, Satoshi 400/700) and preconnects
  (`images.unsplash.com` added; `fonts.gstatic.com` crossorigin already
  present).
- JSON-LD `Restaurant`/`LocalBusiness` on `index.html`, `about.html`,
  `contact.html` (name Verdant, Egyptian/Healthy, 14 Road 9 Maadi Cairo,
  +20 100 123 4567, hello@verdant.eg, priceRange EGP, sameAs — see gaps).
- `index.html`: hero `meal-01.jpg` preload and `fetchpriority="high"` were
  already present; verified and left unchanged.

### 3. Cache busting

- `?v=3` added to every local CSS/JS reference in all 14 pages (shared,
  dictionary, `data-ar`, store/ui/layout and page scripts). Images/fonts
  untouched. Wiring is idempotent (re-running the script is byte-identical).

### 4. Service worker

- New `assets/js/pwa.js`: registers `sw.js` on window load only for
  `https:` or `localhost`/`127.0.0.1`, errors swallowed silently. Included
  on all 14 pages after `motion.js`.
- `sw.js`: cache renamed `verdant-v3.0.0`; precache verified to include the
  14 pages, core CSS/JS (now also `legal-i18n.js`, `pwa.js` and
  `i18n-dictionary-eg.js`), fonts and both PNG icons; navigation is
  network-first, assets stale-while-revalidate, cross-origin skipped.
  Responses are stored under query-free URLs and matched with
  `ignoreSearch`, so `?v=3` variants never create separate cache entries.

### 5. Legal pages

- New `assets/js/legal-i18n.js`: `window.VERDANT_I18N_LEGAL` with 104
  English→Arabic strings — every visible text node of `privacy.html` and
  `terms.html` (keys are the exact whitespace-normalised node strings, so
  inline `<strong>`/`<a>`/`<time>` splits still match), plus both `<title>`s
  and meta descriptions. Loaded after `i18n-dictionary.js` (and after
  `i18n-dictionary-eg.js`) and before `i18n.js`, on the two legal pages
  only. It merges into `VERDANT_I18N_DICT` without overwriting existing
  entries. `<code>` contents, the `hello@verdant.eg` address and pure
  punctuation are intentionally absent (the engine skips them).
- `layout.js` footer bottom now links `privacy.html` ("Privacy") and
  `terms.html` ("Terms") instead of `contact.html`. Labels unchanged.
- `sitemap.xml` already contained `/privacy.html` and `/terms.html`; no
  change needed.

## Files changed

| File | Change |
| --- | --- |
| `index.html`, `about.html`, `contact.html` | Motion/PWA/SEO head block, font preloads, Unsplash preconnect, JSON-LD, `?v=3` on all CSS/JS, `motion.js` + `pwa.js` scripts |
| `menu.html`, `planner.html`, `nutrition.html`, `recipes.html`, `journal.html`, `cart.html`, `login.html`, `dashboard.html`, `404.html` | Same head/script wiring, no JSON-LD |
| `privacy.html`, `terms.html` | Same wiring, plus `legal-i18n.js` after the dictionaries |
| `assets/js/legal-i18n.js` | **New** — legal-page Arabic dictionary + merge |
| `assets/js/pwa.js` | **New** — guarded SW registration |
| `assets/js/layout.js` | Footer Privacy/Terms hrefs → `privacy.html` / `terms.html` |
| `sw.js` | Cache `verdant-v3.0.0`, precache additions, query-free cache keys, header comment |
| `docs/V3-REPORT.md` | **New** — this file |

Not changed: `sitemap.xml` (already correct), `manifest.webmanifest`,
`vercel.json`, `netlify.toml`, all Arabic data/dictionary files, all
page-specific CSS/JS.

## Verification performed

- Static audit of all 14 pages: exactly one each of theme-color, manifest,
  apple-touch-icon, canonical, og:image (+width/height), twitter tags, font
  preloads, preconnects, `motion.css`, `motion.js`, `pwa.js`; `motion.css`
  after `i18n.css`; `motion.js`/`pwa.js` are the last two scripts; every
  local CSS/JS reference carries `?v=3`; no duplicate scripts; JSON-LD
  parses and carries the required fields; legal-i18n only on the two legal
  pages, between dictionary and `i18n.js`.
- `node --check` on `sw.js`, `pwa.js`, `legal-i18n.js`, `layout.js` (and the
  concurrently-created `i18n-dictionary-eg.js`); JSON-parse of
  `manifest.webmanifest` and `vercel.json`.
- Local HTTP (`python -m http.server 5173`): all 14 pages and every wired
  asset (manifest, sw.js, motion.css/js, pwa.js, legal-i18n.js, icons,
  og-cover, preloaded fonts, hero image) return 200.
- Headless Chrome (CDP, fresh profile): zero console/page errors and zero
  same-origin ≥400 responses across EN/AR home, menu, privacy, terms;
  splash lifecycle, internal page transition and reveals work; reduced
  motion is safe; `navigator.serviceWorker.ready` resolves active on
  localhost with cache `verdant-v3.0.0`; footer legal links work; Arabic
  legal pages fully translate (prose scan: no English leftovers except the
  untranslatable email, the `<code>` storage key, `Alexandria` and `IP`);
  no horizontal overflow and sticky header at 1280px and 390px in both
  languages on home/menu/privacy/terms.

## Remaining gaps / notes for the supervisor

1. **`i18n-dictionary-eg.js` timing** — it did not exist at the first wiring
   pass (script detected and skipped it, per instructions). It appeared
   concurrently during this pass (A2 workstream, load order: after
   `i18n-dictionary.js`, before `i18n.js` — exactly as wired), so a re-run
   added `assets/js/i18n-dictionary-eg.js?v=3` after the base dictionary on
   all 14 pages (before `legal-i18n.js` on legal pages) and to the SW
   precache. It is now fully wired; no follow-up needed unless A2 revises
   its expected position.
2. **JSON-LD `sameAs`** — `data.js` socials are still `"#"` placeholders, so
   no real profile URLs exist yet. `sameAs` uses the conventional handle
   URLs (`instagram.com/verdant.eg`, `facebook.com/verdant.eg`,
   `tiktok.com/@verdant.eg`). Replace with the real profiles at launch.
3. **Production domain** — all absolute URLs use the mandated
   `https://verdant.example` placeholder (canonical, OG, JSON-LD, sitemap,
   robots). Swap once at deploy; manifest `start_url`/`scope`/icons are
   root-absolute as previously created.
4. **Lighthouse** (performance ≥90, installability, a11y/SEO 100) was not
   run in this pass — it belongs to the QA workstream (E). SW behaviour was
   verified functionally via CDP instead.
5. `docs/COMPLETENESS.md` was left as the pre-integration record; this file
   supersedes its "still to wire" list. Tick/close it during final QA if
   desired.
