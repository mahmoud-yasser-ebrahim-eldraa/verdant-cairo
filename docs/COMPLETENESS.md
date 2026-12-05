# Verdant — Professional completeness checklist

> **V4 update — current state (2026-12-05).** This file is the historical pre-integration
> record; it is kept for context, not as a to-do list. Everything under “still to wire” was
> wired in v3 (see `docs/V3-REPORT.md`) and the remaining gaps were closed in v4 (see
> `docs/V4-REPORT.md`): the manifest/icons/theme-colour and OG/Twitter/canonical/JSON-LD heads
> are on all 14 pages, motion and `pwa.js` are linked, the footer links privacy/terms, and the
> service worker is registered after load + idle with cache `verdant-v8.0.0` (71 entries, 10 fonts,
> including Alexandria). There are no cross-origin font or image requests left: Clash Display,
> Satoshi and Alexandria are self-hosted WOFF2, and all meal, journal and team photos are local
> WebP. Treat the checklist below as history; use `docs/QA-CHECKLIST.md` for release gates.

> Added 5 December 2026 (historical). These assets were created as **new files only**, so a
> follow-up integration pass can wire them into the existing pages. The only
> existing file touched was `sitemap.xml` (two URLs appended). No existing
> HTML, CSS, JS, data, i18n or layout files were edited, the service worker is
> **not registered yet**, and the motion stylesheet/script are **not linked**
> from the new pages yet.

## What was added

| File | What it is |
| --- | --- |
| `privacy.html` | Static privacy policy (`data-page="privacy"`) in the shared shell (`.page-hero`, `.section`, `.container`, `.prose`; no page CSS/JS). Covers local-storage demo data, no server/payments, cookies & storage, sharing, retention/security, changes, contact `hello@verdant.eg`. “Last updated: 5 December 2026”. |
| `terms.html` | Static terms of service (`data-page="terms"`) in the same shell. Covers demo status, demo accounts, prices/nutrition, **allergens disclaimer**, no real orders/payments/delivery and therefore nothing to cancel/refund, acceptable use, your content, intellectual property, availability/links, liability, changes, contact. “Last updated: 5 December 2026”. |
| `manifest.webmanifest` | PWA manifest: name “Verdant — Eat well. Live rooted.”, `short_name` “Verdant”, description, `start_url: "/"`, `scope: "/"`, `display: "standalone"`, `background_color: #F6F3EE`, `theme_color: #F26A1B`, `lang: "en"`, `dir: "ltr"`, 192/512 PNG icons with `purpose: "any maskable"`. |
| `assets/images/icon-192.png` | 192×192 PNG icon (System.Drawing): full-bleed charcoal `#1D1D1D`, central orange `#F26A1B` disc, cream `#F6F3EE` geometric “V”. |
| `assets/images/icon-512.png` | 512×512 PNG icon, same artwork. |
| `assets/images/apple-touch-icon.png` | 180×180 PNG, same artwork (full-bleed; Apple applies its own mask). |
| `assets/images/og-cover.jpg` | 1200×630 JPEG, quality 85: centre cover-crop/resize of `docs/screenshots/home-en.png` with a subtle dark overlay (alpha 28), no text. |
| `vercel.json` | Static deploy: `cleanUrls: true`, `trailingSlash: false`, immutable 1-year cache for `/assets/(.*)`, security headers for `/(.*)` (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, `X-Frame-Options: SAMEORIGIN`). |
| `netlify.toml` | Same intent for Netlify: `publish = "."`, no build command, same cache + security headers. |
| `sw.js` | Service worker (v3 draft, since registered — current cache `verdant-v8.0.0`, see `docs/V4-REPORT.md`). Historical draft: versioned cache `verdant-v3-2026-12-05`; precaches core pages (incl. `/privacy.html`, `/terms.html`), shared/page CSS, shared/page JS, self-hosted WOFF2 fonts, manifest and brand images; network-first for navigations with cache → `/404.html` fallback; stale-while-revalidate for same-origin assets; `skipWaiting` + `clients.claim`; cross-origin requests are never intercepted or cached (the shipped site has none). |
| `sitemap.xml` *(edited)* | Appended `/privacy.html` and `/terms.html` (`priority 0.4`) under the existing `https://verdant.example` base; no entries removed. |
| `docs/COMPLETENESS.md` | This file. |

## Integration agent — still to wire

Do not consider the items below done until each is verified in a browser, in
both English and Arabic (see `docs/QA-CHECKLIST.md` §13).

### 1. Manifest, icons and theme colour (every page `<head>`)

- [ ] Add `<link rel="manifest" href="manifest.webmanifest">`.
- [ ] Add `<meta name="theme-color" content="#F26A1B">`.
- [ ] Add `<link rel="apple-touch-icon" sizes="180x180" href="assets/images/apple-touch-icon.png">`.
- [ ] Add PNG icon links for `icon-192.png` / `icon-512.png` (keep the existing SVG favicon).
- [ ] Decide the deploy base path first: `start_url`, `scope` and icon `src`s are root-absolute (`/`). If the site is ever served from a sub-path, make them relative instead.
- [ ] Check the 512 icon in an Android maskable preview / Lighthouse (artwork is centred in the safe zone).

### 2. Open Graph, canonical and JSON-LD (every page `<head>`)

- [ ] Point `og:image` at `assets/images/og-cover.jpg` (add `og:image:width`/`og:image:height` 1200×630, and `og:url`) instead of the current per-page meal image, once the production domain is known — OG URLs must be absolute.
- [ ] Add `<link rel="canonical">` (and matching `og:url`) per page with the real domain; replace the `verdant.example` placeholder in `sitemap.xml` and `robots.txt` at the same time.
- [ ] Consider `twitter:card` (`summary_large_image`) tags for the same image.
- [ ] Add JSON-LD (`Organization`/`WebSite` site-wide, `WebPage` where useful) referencing the 512 icon as `logo` and `hello@verdant.eg`; validate with the Rich Results test. None is present yet.

### 3. Motion links (all pages, incl. the two new ones)

- [ ] Link `assets/css/motion.css` and `assets/js/motion.js` in the order used by the other pages (the files already exist, and `sw.js` already precaches both — keep paths in sync if they move).
- [ ] Re-test `prefers-reduced-motion` behaviour with the legal pages included.

### 4. Footer legal links

- [ ] Add “Privacy policy” → `privacy.html` and “Terms of service” → `terms.html` to the footer (rendered by `assets/js/layout.js`) on every page.
- [ ] Optionally link the terms from checkout/account forms where agreement is implied.

### 5. Service-worker registration

- [ ] Register from a shared script (e.g. `layout.js`) after load, guarded so it only runs on `http(s):` (never `file://`), e.g. `if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("/sw.js")`.
- [ ] Serve `/sw.js` with `Cache-Control: no-cache` (both deploy configs currently only give long cache life to `/assets/*`, so check the deployed header for `sw.js` explicitly).
- [ ] On any precached-content change, bump `CACHE_NAME` in `sw.js` (currently `verdant-v8.0.0`, 71 entries) and the `?v=` query on the pages together — next generation is `?v=9` / `verdant-v9.0.0`; old `verdant-*` caches are deleted on activate.
- [ ] Test install/update/offline flows (DevTools → Application), including first-visit-online then reload-offline on `privacy.html`/`terms.html`.

### 6. Arabic (i18n dictionary)

- [ ] Add every new legal string from `privacy.html`/`terms.html` (headings, paragraphs, list items, aside text, buttons, breadcrumb) to `assets/js/i18n-dictionary.js` (`strings`/`patterns`/`attributes`), or route them through `VerdantI18n.t()`/data. Until then Arabic mode will show English body copy on these two pages (expected interim state).
- [ ] Re-test both pages in AR: shell, titles/meta, modals, toasts, search, drawer, 360 px no horizontal scroll, no Latin `letter-spacing` on Arabic. Keep `hello@verdant.eg`, `verdant` wordmark and file names untranslated.

### 7. Final checks

- [ ] `node --check sw.js`; JSON-parse `manifest.webmanifest` and `vercel.json`; confirm icon dimensions (192/512/180) and `og-cover.jpg` is 1200×630.
- [ ] Serve over HTTP (`python tools/serve.py 5173`) and open `/privacy.html` and `/terms.html`: shared header/footer render, no console errors, nav/search/cart still work.
- [ ] Confirm deployed headers on Vercel/Netlify (cache + security) and that Netlify needs no clean-URL redirects decision (Vercel config sets `cleanUrls`; Netlify config deliberately adds none).
- [ ] Run Lighthouse (installability/PWA, SEO, accessibility) on home + one legal page and fix any findings before release.
