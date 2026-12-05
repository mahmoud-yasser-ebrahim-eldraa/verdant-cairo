# QA checklist — Verdant

Run this before calling the project finished. Test from a local server
(`python tools/serve.py 5173` — gzip + production-like cache headers; plain
`python -m http.server 5173` still works but understates Lighthouse by ~20 points), in
Chrome/Edge, at 320, 360, 390, 412, 520, 720, 768, 900, 1024, 1280, 1440, 1600 and 1920 px —
**in English and in Arabic (RTL)**. Language persists in `localStorage["verdant.lang"]`;
clear site data or set it to `"en"` to reset between runs.

## 1. Shell & navigation

- [ ] Header renders on every page; active nav item matches the page.
- [ ] Announcement bar dismisses and stays dismissed for the session.
- [ ] Mobile menu opens/closes via button, scrim and Escape; focus is trapped.
- [ ] Account link points to `login.html` when signed out, `dashboard.html` when signed in.
- [ ] Cart badge shows the correct total quantity and hides at zero.
- [ ] Cart drawer opens from the header and from “Added to basket” toasts.
- [ ] Cart drawer updates after quantity changes/removal on any page.
- [ ] Footer newsletter validates email, confirms inline and via toast.
- [ ] Global search opens with the icon and Cmd/Ctrl+K; arrow keys + Enter work.
- [ ] Search returns meals, recipes and articles; no-results state is helpful.
- [ ] Scroll progress bar and back-to-top button behave.
- [ ] No broken internal links or 404s from same-site links.
- [ ] Language toggle present in header, mobile menu and footer on every page; label shows
      `ع` in English and `EN` in Arabic, with a correct `aria-label` ("Switch to Arabic" /
      Arabic equivalent) — see §13.
- [ ] Cart badge/account link still correct after a language switch + reload.

## 2. Home

- [ ] Hero WebP plate loads (preloaded, `fetchpriority="high"`) with no layout shift; LCP is
      the hero image, not the splash or a font.
- [ ] Featured meals render from data; add-to-cart and details work.
- [ ] Marquee pauses on hover and is still under reduced motion.
- [ ] Testimonials render and controls are keyboard accessible.
- [ ] Journal preview cards link to `journal.html#article-…`.
- [ ] Newsletter rejects invalid/duplicate emails gracefully.
- [ ] Arabic hero: `clamp(2.8rem, 4.8vw, 5.2rem)` with `line-height: 1.3`; no ascender/
      descender overlap at 1920 or 2560 px (3 lines / 324 px there), and the delivery chip sits
      above the price card at every width.

## 3. Menu

- [ ] 16 meals render; WebP images load.
- [ ] Search matches name/description/tags; debounce feels instant.
- [ ] Category and multi-diet filters combine; calorie range and sort work.
- [ ] Result count updates; “Clear all” resets everything (moved to the results meta line at
      ≤1024 px, back inside the bar above 1024).
- [ ] Filters write to the URL and restore on reload.
- [ ] Calorie slider spans its control: ~216 px at 360, ~246 px at 390, ~268 px at 412
      (Arabic); 44 px touch height at ≤720.
- [ ] Dragging the slider never re-renders mid-gesture and never moves the viewport; the grid
      updates on release/`change`, and an unavoidable clamp lands on the results heading.
- [ ] Chips: wrapped and all visible at ≤1024 px; at ≤720 px each row scrolls with 44 px
      previous/next buttons, an edge fade and a reachable last chip. Arabic 768–900 px wraps
      to the taller (≈310 px) bar by design.
- [ ] Meal modal shows complete nutrition, ingredients, allergens.
- [ ] Add to cart from card and modal updates badge/drawer.
- [ ] Favourite toggles and persists after reload.
- [ ] Empty state appears with no matches.

## 4. Planner

- [ ] 7 × 3 slots render; empty slots are obvious.
- [ ] Picker modal opens for the correct day/slot and can search/filter.
- [ ] Choosing a meal fills the slot; remove works.
- [ ] Totals and macro bars update after every change.
- [ ] Generate fills 21 slots, respects diet where possible, no duplicates per day.
- [ ] Save persists after reload; clear asks for confirmation.
- [ ] Print preview is clean (no nav/footer/controls).
- [ ] Targets from `nutrition.html` appear in the summary.

## 5. Nutrition

- [ ] Validation blocks empty/invalid inputs with inline messages.
- [ ] BMI, BMR, TDEE and goal calories are correct for test values:
  - male, 30, 180 cm, 80 kg, moderate → BMR 1,780; TDEE ≈ 2,759; maintain ≈ 2,760.
  - female, 25, 165 cm, 60 kg, light → BMR 1,342; TDEE ≈ 1,845; lose ≈ 1,570.
- [ ] Macro grams × 4/4/9 approximately equal target kcal.
- [ ] “Use in planner” saves targets, toasts, and navigates.
- [ ] Result restores after reload (sessionStorage).
- [ ] Disclaimer is present.

## 6. Recipes

- [ ] 10 recipes render; filters/search work.
- [ ] Diet chips wrap at ≤720 px (no clipped last chip).
- [ ] Recipe modal opens/closes with mouse and keyboard.
- [ ] Servings stepper scales numeric ingredient quantities sensibly.
- [ ] Ingredient checkboxes and cook-mode step checkboxes work.
- [ ] Save recipe appears on dashboard; print view is clean.
- [ ] Empty state appears with no matches.

## 7. Journal

- [ ] 6 articles render; featured article is visually distinct.
- [ ] Category filter works; deep link `#article-a02` opens the reader.
- [ ] Article reader renders paragraphs, headings, quotes and lists.
- [ ] Related articles open correctly; Escape/back closes.
- [ ] Reading time/dates are plausible.

## 8. About / Contact / 404 / legal

- [ ] About timeline, values, team and sourcing render; WebP images load.
- [ ] Contact form validates name/email/message/consent.
- [ ] Successful submission shows a reference and clears the form.
- [ ] FAQ accordion is keyboard accessible; one open at a time.
- [ ] Map iframe has a title and a fallback link.
- [ ] 404 search redirects to `menu.html?q=…`; recovery links work.
- [ ] `privacy.html` and `terms.html` render in the shared shell, link from the footer, and
      translate fully in AR (`legal-i18n.js`).

## 9. Cart & checkout

- [ ] Empty state is intentional and links to menu/planner.
- [ ] Quantity steppers clamp 1–10; remove updates totals.
- [ ] Promo codes: ROOTED20 (−20%, min 200), WEEKLY10 (−10%), FREEDEL (free delivery).
- [ ] Invalid/expired promo shows a clear error.
- [ ] Delivery fee 35 EGP; free at 500+; progress bar accurate.
- [ ] Checkout validates name, phone (Egyptian), address, area.
- [ ] Place order creates `VRD-XXXXXX`, clears cart, shows success + ETA.
- [ ] Order appears on dashboard with correct total/status.

## 10. Auth & dashboard

- [ ] Demo account `demo@verdant.eg` / `verdant123` works.
- [ ] Sign-up validates name, email, password strength, confirmation, terms.
- [ ] Duplicate email is rejected; wrong password shows an error.
- [ ] Password reveal toggles and updates `aria-pressed`.
- [ ] `?next=` redirect works; already-signed-in state is handled.
- [ ] Dashboard guard shows a polished locked state when signed out.
- [ ] Greeting, stats, plan, favourites and orders render correctly.
- [ ] Profile edits persist; sign out clears session but keeps data.
- [ ] Empty states for plan/favourites/orders are helpful.

## 11. Accessibility

- [ ] Skip link visible on focus and jumps to `#main`.
- [ ] All interactive elements reachable by Tab; focus visible.
- [ ] No keyboard traps (except intentional modal/drawer traps with Escape).
- [ ] Modals/drawers labelled, `aria-modal`, focus restored.
- [ ] Form errors announced/associated with inputs.
- [ ] Colour contrast ≥ 4.5:1 for body text, ≥ 3:1 for large text/UI. Specifically: the
      journal kicker is `#A84306` on bone (5.47:1) on every journal surface, not the old
      `#C24E0A` (4.32:1).
- [ ] Heading order: the injected footer starts with an sr-only `<h2>` (“Footer” /
      «آخر الصفحة») before the h3 column headings on every page, including login, 404,
      privacy and terms — no h3 follows the page h1 without an intervening h2.
- [ ] Touch targets: header search/cart/lang/menu expose 46×46 hit areas (visual 38); menu
      clear, planner save, recipe/journal chips, password toggle and demo-fill are ≥44 px.
      Secondary below-44 controls are non-blocking: announcement close, footer language pill,
      meal-card favourite, login “forgot”, auth switch.
- [ ] Images have meaningful alt or `alt=""` when decorative.
- [ ] In Arabic: `<html lang="ar" dir="rtl">`; skip link, toggles, modals and forms operable
      right-to-left; focus order follows the visual (mirrored) order; toggle reachable and labelled.
- [ ] `prefers-reduced-motion` removes non-essential motion (in both languages).
- [ ] Zoom 200% does not break layout.

## 12. Performance & quality

- [ ] No console errors/warnings on any page (in either language).
- [ ] No 404s for local assets or fonts.
- [ ] Font loading: all ten self-hosted files in `assets/fonts/` return 200 with
      `font-display: swap` — Clash Display 400–700, Satoshi 400/500/700, Alexandria 300–800
      (variable, three subsets). **No request to `fonts.googleapis.com`, `fonts.gstatic.com`
      or any font CDN**, and no font preconnect in any `<head>`. English pages never request
      Alexandria; Arabic pages request the Arabic subset (plus Latin only where Latin runs
      render in Alexandria).
- [ ] Images: all food, journal and team photography is local WebP (16 food + 6 journal + 4
      team); no `images.unsplash.com` request and no reference to the JPEG masters; below-the-fold
      images lazy, hero eager/preloaded.
- [ ] No duplicated libraries or accidental bloat in JS/CSS (unminified source files — there is
      no build/minify step — so judge by file count and obvious duplication, not raw bytes).
- [ ] No layout shift from images/fonts (in AR either: Arabic line-height/tracking changes
      must not reflow the header, hero or cards).
- [ ] Lighthouse through `python tools/serve.py 5173`: Performance **92/91/91 → median 91**
      mobile on an idle host (gate verified) / 99 desktop (FCP 1.4 s, LCP 3.3–3.4 s,
      Speed Index 2.3–2.5 s, TBT 10–40 ms, CLS 0), Accessibility ≥ 95 (journal/login
      100/100/100), Best Practices ≥ 95, SEO ≥ 90. Do not record scores from plain
      `python -m http.server`.
- [ ] Service worker: after `load` + idle the registration appears (Application → Service
      Workers), cache is `verdant-v8.0.0` with **71 entries** (42 `?v=8` refs) and 10 fonts
      incl. Alexandria; no `?v=7` / `?v=6` / `?v=5` requests; a reload while offline serves
      the shell; `sw.js` is served `no-cache`; only one `verdant-*` cache remains after an
      update.
- [ ] No third-party JS or font CSS. The only external embed is the lazy OpenStreetMap
      iframe on `contact.html`, which has a title and a fallback link.
- [ ] HTML has no duplicate IDs, unclosed tags or stray text.
- [ ] All dates/prices/calories consistent.
- [ ] No lorem ipsum, TODO, “undefined” or “NaN” visible.
- [ ] `file://` smoke test: home, menu and planner still render (no CORS errors, no service
      worker registered).

## 13. Bilingual (EN/AR), RTL & fonts

- [ ] Toggle (header, mobile menu, footer) switches EN → AR and AR → EN on every page;
      the page reloads, `<html>` becomes `lang="ar" dir="rtl"` (or back to `en`/`ltr`),
      and the toggle label/aria-label update to match.
- [ ] Persistence: choice survives reload and navigation between pages (`verdant.lang`);
      a fresh browser profile defaults to English. Cart, favourites, planner, targets,
      auth/orders are intact after switching languages mid-session.
- [ ] Arabic chrome: announcement, nav, search (incl. empty state), cart drawer, mobile
      menu, footer, newsletter, modals, toasts and form errors are Arabic; header account
      link still points correctly for sign-in state.
- [ ] Arabic data: meal/recipe/article names, descriptions, ingredients, badges, team,
      FAQs, values, timeline and stats render from `data-ar.js` in cards, detail modals,
      planner picker/slots, search results and dashboard — not just translated chrome.
- [ ] Arabic titles/meta: `<title>` and meta description are Arabic on all 14 pages;
      prices read number-first with `ج.م`, kcal/grams use the compact Arabic units, and
      Western digits are kept (no `NaN`, no missing currency).
- [ ] Translation leftovers: scan every page in AR (home scroll, menu filters, planner,
      nutrition results, recipe modal + servings scaling, journal reader, contact FAQ,
      cart/checkout, login, dashboard, 404, privacy, terms) for untranslated English. Allowed
      exceptions only: the `verdant` wordmark, promo codes (`ROOTED20`, `WEEKLY10`, `FREEDEL`),
      emails, phone numbers, URLs, order/message references, and person names.
- [ ] Copy-review coverage: `node skills/verdant-brand/scripts/extract-copy.mjs` reports
      `unaccounted Arabic strings = 0` (2,330 Arabic values: 447 content, 1,781 UI, 102
      legal), and no rejected/MSA phrase from
      `skills/verdant-brand/VERDANT-ARABIC-COPY-REVIEW.md` appears in a 14-page AR scan.
- [ ] Copy decisions (client, 2026-12-05): English keeps “Eat well. Live rooted.” and the
      “across Cairo” strings exactly as published; Arabic keeps «أكل حقيقي. معمول بعناية.» and
      the four delivery zones. Do not flag this divergence as a defect or align the languages.
- [ ] Functional Arabic copy: meal modal «جاهز في حوالي 25 دقيقة.», cart free delivery
      «فاضل 315 ج.م على التوصيل المجاني», nutrition «≈ 828 سعرة في اليوم» with Arabic BMI
      `aria-label`, journal chrome «كتبها / بقلم / اقرا كمان / ارجع للمجلة», and Arabic
      checkout/contact placeholders.
- [ ] Dynamic content: open a meal/recipe modal, add to cart (toast + drawer), toggle a
      favourite, run search, pick a planner meal, submit a form error and a success —
      late-rendered nodes must arrive in Arabic with no English flash left behind
      (`MutationObserver` pass).
- [ ] RTL layout: drawer and mobile menu slide from the left; breadcrumb separator, table
      alignment, select carets, input/password icons, planner remove buttons, BMI gauge
      (mirrored, labels readable), home marquee and testimonial carousel all read
      right-to-left correctly; back-to-top/toasts sit bottom-left.
- [ ] Arabic typography: Alexandria renders headings and body; no Latin letter-spacing on
      Arabic (`letter-spacing: 0`), line-height is readable, and words are never split at
      joins — especially eyebrows, badges, nav, meal-card titles and prices.
- [ ] Font loading: Network tab shows Clash Display/Satoshi **and** Alexandria from
      `assets/fonts/*.woff2` (200, `font-display: swap`); no request to Google Fonts or any
      font CDN; Latin pages never request Alexandria; no Fraunces/Instrument Sans requests on
      any page. Offline/`file://`, Arabic falls back to the system sans stack without breaking
      layout.
- [ ] Viewport checks in **both** languages at 320, 360, 390, 412, 768, 900, 1024, 1280, 1440
      and 1920 px: header fits brand + toggle + search + account + cart + CTA with no
      wrap/overflow (AR nav is one line at 1280, incl. the tightened 901–1100 px band);
      meal-card badge/favourite stay on-card; no horizontal scroll at 320 px in AR (cart line
      actions included); mobile-menu toggle row is full-width and tappable; the menu filter
      bar keeps its slider/chip affordances at every width (see §3).
- [ ] Print in Arabic: planner week and recipe cards print cleanly RTL (no nav/footer/
      controls, summary readable, BMI gauge consistent if printed from nutrition).
- [ ] `file://` smoke test in Arabic: home, menu and planner still render and translate
      (all fonts are local now; layout must not break).

## 14. Release

- [ ] `README.md` feature list and setup instructions are accurate (14 pages, self-hosted
      fonts, WebP imagery, `tools/serve.py`, verified 91 mobile median).
- [ ] `PLAN.md` checkboxes updated (Phase 4 v2, Phase 5 v4).
- [ ] Docs match v4 shipped reality: Market fonts/palette, EN/AR + RTL, all-local WebP images,
      self-hosted Alexandria, `verdant.lang` persistence — no Fraunces/Instrument Sans,
      Google Fonts, remote Unsplash or cream/forest claims left in operational docs.
- [ ] `docs/V4-REPORT.md` lists the current numbers and the settled copy decisions (English
      frozen as published; Arabic reviewed wording); `docs/V3-REPORT.md` is still labelled
      historical.
- [ ] Cache version is consistent: `?v=8` on every local CSS/JS reference and
      `verdant-v8.0.0` in `sw.js` (71 entries, 42 refs); no `?v=7` / `?v=6` / `?v=5`
      remains. (Release is v4; cache v8 is final; next bump is v9.)
- [ ] Final QA reports closed for a11y/functional: `docs/QA-LIGHTHOUSE-V4.md` shows the
      100/100/100 a11y re-test and median 91, and `docs/FUNCTIONAL-QA-V4.md` shows 74/74 with
      copy/touch fixes verified. The v8 PWA runtime check passed (71 entries, 0 `?v=7`,
      offline `/menu.html` 16/16 images).
- [ ] `skills/SOURCES.md` has current commit hashes.
- [ ] `.gitignore` excludes OS/editor junk.
- [ ] Git commit created with a clear message.
- [ ] Optional: deployed and smoke-tested on the live URL.

---

_Log bugs with page, viewport, steps, expected vs actual, and a screenshot._
