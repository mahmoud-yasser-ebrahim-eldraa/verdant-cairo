# AGENTS.md — Verdant

> Operator guide for AI agents and humans working on this repository.
> Read this file first, then `PLAN.md`, then the relevant document in `docs/`.

## What this project is

**Verdant** is a static, multi-page website for a fictional Cairo healthy-food company.
It is a bilingual (EN/AR, RTL) front-end showcase: no backend, no build step, no framework.
Accounts, orders, favourites, the meal planner and newsletter sign-ups are persisted in
`localStorage` (clearly labelled as a demo), and the language choice in
`localStorage["verdant.lang"]`.

The site must:

- feel like a real, premium food brand;
- be genuinely usable (menu → cart → checkout, planner, nutrition calculator);
- work from both a local HTTP server and `file://`;
- stay dependency-free, fully local (no third-party font/image/CDN request) and fast;
- be accessible and responsive from 320 px to 1920 px, with 360–1600 px as the design target.

## Quick start

```powershell
# from the project root
python tools/serve.py 5173        # gzip + production-like cache headers
# then open http://127.0.0.1:5173
```

`tools/serve.py` is a standard-library preview server: it gzips HTML/CSS/JS and sets
production-like cache headers so local Lighthouse matches the deployed site. Plain
`python -m http.server 5173` still works but sends everything uncompressed, which makes
mobile performance read ~69–73 instead of the verified **91 median** the same build reaches on
an idle host when compressed. Never use these numbers to judge a code change unless the page
was served through `tools/serve.py`.

There is no `npm install` and no build step. Do not add a bundler, framework, or runtime
dependency unless the plan is explicitly changed.

## Repository map

```text
/
├── index.html … terms.html      # 14 pages, one h1 each
├── assets/
│   ├── css/
│   │   ├── fonts.css              # self-hosted Clash Display + Satoshi + Alexandria @font-face
│   │   ├── base.css               # tokens, reset, type, buttons, forms, utilities (shared)
│   │   ├── layout.css             # shell, header, footer, drawer, search, modal, toasts (shared)
│   │   ├── components.css         # cards, filters, planner, auth, dashboard primitives (shared)
│   │   ├── theme-market.css       # v2 Market override layer: palette/type remap (shared)
│   │   ├── rtl.css                # [dir="rtl"] mirroring + Arabic typography (shared)
│   │   ├── i18n.css               # .lang-switch + Arabic header-fit rules (shared)
│   │   ├── motion.css             # splash, page transitions, reveals (shared, loads last)
│   │   └── pages/<page>.css       # page-owned refinements only
│   ├── fonts/                     # Clash Display 400–700, Satoshi 400/500/700,
│   │                              # Alexandria 300–800 variable (ar/latin/latin-ext WOFF2)
│   ├── images/                    # brand imagery, favicon, PWA icons, og-cover,
│   │                              # food/meal-01…16.webp, journal/*.webp, team/*.webp
│   └── js/
│       ├── data.js                # window.VERDANT_DATA — English content (shared)
│       ├── data-ar.js             # window.VERDANT_DATA_AR — Arabic overlay (shared)
│       ├── i18n-dictionary.js     # window.VERDANT_I18N_DICT — strings/patterns/attributes
│       ├── i18n-dictionary-eg.js  # Egyptian overrides layered on the base dictionary
│       ├── legal-i18n.js          # privacy/terms Arabic strings (legal pages only)
│       ├── i18n.js                # window.VerdantI18n — toggle, merge, DOM translation
│       ├── store.js               # window.VerdantStore — localStorage state (shared)
│       ├── ui.js                  # window.VerdantUI — icons, cards, modals, toasts (shared)
│       ├── layout.js              # window.VerdantLayout — header/footer/drawer/search/toggles
│       ├── motion.js              # window.VerdantMotion — splash, transitions, reveals
│       ├── pwa.js                 # guarded, idle-time service-worker registration
│       └── pages/<page>.js        # page-owned logic only
├── tools/serve.py                 # gzip preview server (local QA + screenshots)
├── skills/                        # 35 curated open-source skills + verdant-brand (project-owned)
├── .agents/skills/                # responsive-design + responsiveness-check (session skills)
├── docs/
│   ├── ARCHITECTURE.md          # BINDING contracts: tokens, classes, APIs, data, i18n/RTL
│   ├── DESIGN-PIVOT.md          # Market direction (implemented in v2)
│   ├── PAGE-SPECS.md            # page-by-page requirements
│   ├── QA-CHECKLIST.md          # release checks (incl. bilingual/RTL)
│   ├── QA-LIGHTHOUSE-V4.md      # final Lighthouse/PWA QA (v8 cache; v7 results/history)
│   ├── FUNCTIONAL-QA-V4.md      # functional/copy/touch QA (v8 hero note; v7 history)
│   ├── V4-REPORT.md             # current release report: performance, images, fonts, copy
│   └── V3-REPORT.md             # historical v3 report (motion/legal/PWA wiring)
├── PLAN.md                      # vision, scope, phases, acceptance criteria
├── README.md                    # public project readme
└── AGENTS.md                    # this file
```

## Non-negotiable conventions

### HTML
- Use the shell in `docs/ARCHITECTURE.md` exactly, including script order and placeholders.
- One `<h1>` per page; semantic `<main id="main">`, `<section>`, `<nav>`, `<footer>`.
- Every image: `alt`, `width`, `height`; `loading="lazy"` + `decoding="async"` below the
  fold, eager + `fetchpriority="high"` only for the hero/above-fold brand image.
- Internal links are relative (`menu.html`, `assets/…`), never root-absolute.
- No inline event handlers (`onclick`, `onchange`, …).
- User-facing strings come from `VERDANT_DATA` where possible, not from scattered literals.

### CSS
- Only tokens from `base.css` (remapped at `:root` by `theme-market.css` for the Market
  palette); no raw hex in page CSS or components outside the token/theme files.
- Shared classes belong to the shared files. Page CSS may only add page-scoped classes
  (`body[data-page="menu"] .menu-grid`, `.home-hero`, …).
- Load order is fixed: `fonts.css` → `base/layout/components` → page CSS →
  `theme-market.css` → `rtl.css` → `i18n.css` → `motion.css`. Never reorder it, and never put
  RTL mirroring in page CSS — that belongs to `rtl.css` only.
- Mobile-first, max four breakpoints: 1100, 900, 720, 520 px. Test down to 320 px and up to
  1920 px, not just the 360/768/1280 trio.
- Prefer logical properties (`margin-inline-*`, `inset-inline-*`, `text-align: start`);
  they mirror for free. Physical `left/right` in new shared/page CSS needs an `rtl.css` rule.
- Preserve `:focus-visible`; never remove an outline without a replacement.
- Respect `prefers-reduced-motion` for every transition/animation.
- No `!important` except reduced-motion and print.

### JavaScript
- Classic scripts, IIFE + `"use strict"`, ES2015+ syntax. No ES modules, no `fetch` of local
  data (must work on `file://`).
- Use `const`/`let`; never `var`.
- No globals except the documented namespaces:
  `VERDANT_DATA`, `VERDANT_DATA_AR`, `VERDANT_I18N_DICT`, `VERDANT_I18N_LEGAL` (legal pages
  only), `VerdantStore`, `VerdantUI`, `VerdantLayout`, `VerdantI18n`, `VerdantMotion` (plus
  optional `VerdantPage` for debugging).
- The one allowed inline script is the `<head>` shell bootstrap that applies the
  dismissed-announcement class before the stylesheets load. It is parser-blocking by design
  and is not an event handler; do not add other inline scripts.
- Escape any dynamic string inserted into HTML with `VerdantUI.escapeHtml`.
- Use event delegation for repeated controls.
- No `alert` / `confirm` / `prompt`; use `VerdantUI.toast` and `VerdantUI.confirm`.
- No `console.log` in shipped code.
- Guard `localStorage` failures; never assume it exists.
- Keep functions small and named; add JSDoc for public APIs.

### State
- `VerdantStore` is the single source of truth for cart, favourites, planner, targets, auth,
  orders, messages and newsletter.
- Pages read/write through the store; never touch `localStorage` directly. The one exception
  is language: `verdant.lang` is owned by `VerdantI18n` (see Bilingual rules), not the store.
- Listen to `verdant:*` events (`cart-change`, `favorites-change`, `planner-change`,
  `targets-change`, `auth-change`, `orders-change`) instead of polling.

### Bilingual rules (EN/AR)

- English is the source language in markup and `data.js`; Arabic is an overlay, never a
  forked page. There are no `ar/` copies of pages.
- The toggle (`[data-lang-toggle]`, rendered by `layout.js` in the header, mobile menu and
  footer; behaviour owned by `assets/js/i18n.js`) saves `localStorage["verdant.lang"]`,
  sets `<html lang dir>`, and reloads. Cart, favourites, planner and auth survive the reload
  because they live in the store.
- Content data (meals, recipes, articles, testimonials, team, FAQs, values, timeline, stats,
  brand fields, promo labels) gets its Arabic counterpart in `assets/js/data-ar.js`
  (`VERDANT_DATA_AR`), merged by id/index onto the pristine English data before store/UI/
  layout/page scripts run. To translate new data content, add an overlay entry — do not
  create a second data file or branch page code on language.
- Static and dynamic UI copy is translated by the DOM engine in `i18n.js` from
  `assets/js/i18n-dictionary.js` (`VERDANT_I18N_DICT`): exact `strings`, ordered `patterns`,
  and an `attributes` map for `placeholder`/`aria-label`/`title`/`alt`. **No hardcoded English
  in new UI**: if a new string is not in the dictionary (or generated through
  `VerdantI18n.t()` / data), add the dictionary/overlay entry in the same change, or Arabic
  will show English leftovers. Late-rendered nodes are covered by the engine's
  `MutationObserver`, but only for strings the dictionary knows.
- Never translate: the `verdant` wordmark (`.brand__word`, `.footer-wordmark`), promo codes
  (`ROOTED20`…), emails, phone numbers, URLs, order/message references. Mark any other
  do-not-translate subtree `[data-no-i18n]` instead of special-casing the engine.
- RTL is owned by `assets/css/rtl.css` (layout mirroring keyed to `[dir="rtl"]`, Arabic
  typography keyed to `html[lang="ar"]`) plus `.lang-switch` sizing in `i18n.css`. Use
  logical CSS properties in new work; do not add `[dir="rtl"]` rules to page CSS.
- Fonts: Clash Display + Satoshi + Alexandria are **all** self-hosted in `assets/fonts/`
  (`assets/css/fonts.css`); there is no Google Fonts or third-party font host anywhere.
  Alexandria is a 300–800 variable font split into Arabic / Latin / Latin-ext subsets and
  leads both token stacks under `html[lang="ar"]`; English pages never download it. Arabic
  must never inherit Latin `letter-spacing` — joins would break. Keep Western digits;
  currency reads `ج.م` (number first) in Arabic.
- Copy review: Arabic is not a translation of the English. Follow
  `skills/verdant-brand/SKILL.md`, the reviewed deck in
  `skills/verdant-brand/VERDANT-ARABIC-COPY-REVIEW.md` / `COPY-AR.md`, and run
  `node skills/verdant-brand/scripts/extract-copy.mjs` after touching copy — it must print
  `unaccounted Arabic strings = 0`. Rejected phrasings (MSA news-bulletin tone, literal
  translations, «عيش بجذور», «بول الحصاد») must not return.
- Test every change in **both** languages before calling it done, including modals, toasts,
  search, drawer and empty states — see `docs/QA-CHECKLIST.md` §13.

### Content & brand
- Brand: **Verdant** — lowercase wordmark, leaf mark. English tagline “Eat well. Live rooted.”
  and Arabic tagline «أكل حقيقي. معمول بعناية.» are both **client-approved**; the two languages
  are intentionally not literal translations of each other. Do not change either without a new
  client decision.
- Voice: warm, specific, calm, quietly confident. No diet-culture shame, no hype, no
  exclamation marks. British/Egyptian English and Arabic (no exclamation marks in Arabic either).
- Currency: **EGP**. Prices are integers. Calories/protein are realistic.
- Location: Maadi, Cairo. Delivery zones: Maadi, Zamalek, New Cairo, Sheikh Zayed. English
  copy keeps the client-approved broad “delivered across Cairo” promise; Arabic names the four
  zones. Both are settled — do not align one to the other.
- No lorem ipsum. No placeholder names like “John Doe”. No fake medical claims.

### Media & performance
- **Images are local WebP.** Meals/recipes use `assets/images/food/meal-01…16.webp`; journal
  and team photos live in `assets/images/journal/` and `assets/images/team/`. Never add a
  remote image URL, and do not reference the unreferenced JPEG masters in `assets/images/food/`.
- **Fonts are local WOFF2** in `assets/fonts/`; no `<link>` to Google Fonts, no
  `fonts.gstatic.com` preconnect, no font CDN. New font work means a new `@font-face` in
  `fonts.css` plus the WOFF2 file (and an `sw.js` precache entry).
- **Serve compressed when measuring.** Use `python tools/serve.py 5173` for Lighthouse and
  screenshots; plain `http.server` understates performance. Current baseline: mobile
  Performance **92/91/91 → median 91** on an idle host (gate verified), desktop 99,
  Accessibility/Best Practices/SEO 100 on the audited pages, CLS 0.
- **Keep the critical path small.** Hero image preloaded with `fetchpriority="high"`, fonts
  preloaded, below-fold images lazy, CSS split per page (no inlined critical CSS beyond the
  tiny shell bootstrap), all scripts deferred. Service-worker precache (~1.4 MB) is registered
  only after `load` + idle, never before first paint.
- **Post-QA closure (v7 copy/touch, v8 hero):** the six Arabic copy blockers, the primary touch
  targets (46×46 header hit areas; 44 px menu clear / planner save / chips / password toggle /
  demo-fill) and both accessibility findings are resolved. The v8 pass fixed the Arabic home
  hero at 1920 px: `clamp(2.8rem, 4.8vw, 5.2rem)` with `line-height: 1.3` (was 1.12). Only
  secondary <44 px controls, the 247 px phone filter bar and the 320 px search width remain as
  non-blocking polish.
- When precached content changes, bump `?v=8` → `?v=9` in the pages and `CACHE_NAME`
  (`verdant-v8.0.0` → `verdant-v9.0.0`) in `sw.js` together; versioned URLs are stored
  query-free and matched with `ignoreSearch`. The current release is **v4** with cache
  generation **v8** (71 entries); don’t bump again until the content changes, and never go
  back to v7/v8.

## Shared API cheat sheet

```js
// Content
VERDANT_DATA.meals / recipes / articles / testimonials / team / faqs / promos / brand

// State
VerdantStore.cart.add(mealId, qty)
VerdantStore.cart.totals(promoCode)
VerdantStore.favorites.toggle(id)
VerdantStore.planner.generate(2000, "balanced")
VerdantStore.planner.save()
VerdantStore.targets.get() / set({ kcal, protein, carbs, fat })
VerdantStore.auth.signIn({ email, password })
VerdantStore.auth.signUp({ name, email, password, diet })
VerdantStore.orders.add(order)
VerdantStore.newsletter.subscribe(email)
VerdantStore.on("cart-change", handler)

// UI
VerdantUI.icon("leaf")
VerdantUI.formatEGP(185)                 // "EGP 185"
VerdantUI.toast("Saved", "success")
VerdantUI.openModal({ title, content })  // { close, el }
VerdantUI.openMeal(mealId)
VerdantUI.openRecipe(recipeId)
VerdantUI.mealCard(meal, { index: 0 })
VerdantUI.recipeCard(recipe)
VerdantUI.articleCard(article)
VerdantUI.emptyState({ icon, title, text, actionLabel, actionHref })
VerdantUI.observeReveals()

// i18n (EN source; Arabic via data-ar overlay + VERDANT_I18N_DICT)
VerdantI18n.lang()                       // "en" | "ar"
VerdantI18n.isRTL()                      // boolean
VerdantI18n.t("Add to basket")           // translated string, {var} support
VerdantI18n.translate(text)              // text-node translation
VerdantI18n.refresh(root)                // re-translate a subtree (AR only)
VerdantI18n.toggle()                     // switch + persist + reload
VerdantI18n.onChange(handler)            // notified before reload on toggle
```

Full contracts: `docs/ARCHITECTURE.md`.

## Design principles (from the installed skills)

1. **One idea per screen.** Every section has a clear job; remove anything that does not
   support it.
2. **Type does the work.** Clash Display headlines (tight tracking), calm Satoshi body,
   Alexandria for Arabic; tight tracking on large Latin sizes only — never on Arabic.
3. **Market surface.** Off-white/white canvas, charcoal blocks, orange/amber accents,
   1 px rules, circular plate photography. (v1 cream/forest editorial is retired; see
   `docs/DESIGN-PIVOT.md`.)
4. **Photography first.** Let food images breathe; avoid heavy overlays and drop shadows.
5. **Motion with manners.** 200–500 ms ease-out, small distances, no parallax marathons.
6. **Details compound.** Hover, focus, empty, loading, error and success states are designed.
7. **Accessible by default.** Contrast, labels, focus, keyboard, reduced motion, alt text.
8. **No template smell.** No generic hero + three cards + gradient blob. Use editorial
   composition, asymmetric grids, real copy, and brand-specific details.

When in doubt, consult the relevant skill (full catalogue in `skills/README.md`):

**Design & taste**
- `skills/impeccable/SKILL.md` — design critique, polish, audit, motion, adaptation.
- `skills/frontend-design/SKILL.md` — typography, layout, visual direction.
- `skills/design-taste-frontend/SKILL.md` — taste calibration, high-end visual decisions.
- `skills/web-design-guidelines/SKILL.md` — web interface rules and review checklist.
- `skills/emil-design-eng/SKILL.md` — interaction craft and animation principles.

**Clean code & review**
- `skills/clean-code/` — naming, functions, boundaries, refactoring.
- `skills/code-simplification/` — reduce complexity without losing behaviour.
- `skills/code-review/` + `skills/code-review-and-quality/` — review standards and checklists.
- `skills/codebase-design/` — module boundaries and deep interfaces.
- `skills/frontend-ui-engineering/` — component and UI engineering craft.
- `skills/documentation-and-adrs/` — docs and decision records.
- `skills/security-and-hardening/` — client-side security and hardening.
- `skills/git-workflow-and-versioning/` — commits, branches, release hygiene.

**Animation & motion**
- `skills/improve-animations/` — find and fix weak motion.
- `skills/review-animations/` — motion review rubric.
- `skills/animation-performance/` — keep motion on the compositor.
- `skills/animation-vocabulary/` — precise motion language.

**Web quality**
- `skills/accessibility/`, `skills/performance/`, `skills/seo/`,
  `skills/best-practices/`, `skills/core-web-vitals/`, `skills/web-quality-audit/`.

**Testing & reliability**
- `skills/webapp-testing/` — browser-based verification.
- `skills/verification-before-completion/` — prove the work before reporting done.
- `skills/systematic-debugging/` — diagnose instead of guessing.

**Agent orchestration**
- `skills/subagent-driven-development/` — plan, delegate, integrate.
- `skills/dispatching-parallel-agents/` — split work safely across agents.

**Content**
- `skills/copywriting/` — landing-page and product copy.
- `skills/brand-guidelines/` — brand consistency.
- `skills/verdant-brand/SKILL.md` — **project-owned** Verdant voice, Arabic copy rules,
  rejected phrasings and the review workflow (not part of the curated set).

**Responsive & verification (session skills)**
- `.agents/skills/responsive-design/` — container queries, fluid type, grid and breakpoints.
- `.agents/skills/responsiveness-check/` — viewport sweep with screenshots and layout
  transition detection. These live in `.agents/skills/`, separate from the curated 35.

**Discovery**
- `skills/find-skills/SKILL.md` — how to discover more skills via skills.sh.

Do not copy skill text into the site. Use them as guidance.

## Agent workflow

1. Read `PLAN.md`, `docs/ARCHITECTURE.md`, `docs/PAGE-SPECS.md`, and your page section.
2. Claim **only** the files assigned to you. Shared files are frozen during page work.
3. Build the page with the shared shell, tokens, components and APIs.
4. Self-review against the acceptance criteria and `docs/QA-CHECKLIST.md`.
5. Run `node --check` on your JS and verify no broken links in your page.
6. Report: files changed, features, verification performed, known issues, screenshots if possible.

### File ownership (page phase)

| Owner | Files |
| --- | --- |
| Home | `index.html`, `assets/css/pages/home.css`, `assets/js/pages/home.js` |
| Menu | `menu.html`, `assets/css/pages/menu.css`, `assets/js/pages/menu.js` |
| Cart | `cart.html`, `assets/css/pages/cart.css`, `assets/js/pages/cart.js` |
| Planner | `planner.html`, `assets/css/pages/planner.css`, `assets/js/pages/planner.js` |
| Nutrition | `nutrition.html`, `assets/css/pages/nutrition.css`, `assets/js/pages/nutrition.js` |
| Recipes | `recipes.html`, `assets/css/pages/recipes.css`, `assets/js/pages/recipes.js` |
| Journal | `journal.html`, `assets/css/pages/journal.css`, `assets/js/pages/journal.js` |
| Story | `about.html`, `contact.html`, `404.html`, `assets/css/pages/story.css` |
| Account | `login.html`, `dashboard.html`, `assets/css/pages/auth.css`, `assets/css/pages/dashboard.css`, `assets/js/pages/auth.js`, `assets/js/pages/dashboard.js` |
| Legal | `privacy.html`, `terms.html`, `assets/js/legal-i18n.js` |

QA changes may touch any page **after** the page phase, coordinated by the supervisor.
Shared i18n/theme files (`data-ar.js`, `i18n-dictionary.js`, `i18n-dictionary-eg.js`,
`legal-i18n.js`, `i18n.js`, `theme-market.css`, `rtl.css`, `i18n.css`, `motion.css`,
`fonts.css`, `pwa.js`, `sw.js`) are frozen during ordinary page work in the same way —
request changes through the supervisor, and always test both languages after touching them.

## Definition of done

- [ ] Shared shell renders on the page; nav active state is correct.
- [ ] Page has one `h1`, a description meta tag, and a sensible title.
- [ ] All interactive controls work with mouse, keyboard and touch.
- [ ] Empty / error / success states are designed.
- [ ] No console errors or warnings.
- [ ] No horizontal scroll at 320 px — in English **and** Arabic (RTL).
- [ ] Tested in both languages: toggle, titles/meta, modals, toasts, search, drawer; no
      English leftovers in AR except brand wordmark, promo codes, emails and references.
- [ ] Fonts load from `assets/fonts/` with no 404s and no third-party font request; no Latin
      letter-spacing on Arabic.
- [ ] Images are local WebP; no remote photo URL and no reference to the JPEG masters.
- [ ] Reduced-motion mode is usable.
- [ ] `node --check` passes for page JS.
- [ ] All links on the page resolve.
- [ ] Copy is final (no lorem, no “TODO”); `node skills/verdant-brand/scripts/extract-copy.mjs`
      reports 0 unaccounted Arabic strings.
- [ ] The page looks like it belongs to Verdant, not a generic template.
- [ ] Lighthouse through `python tools/serve.py 5173`: Performance **92/91/91 → median 91**
      mobile on an idle host (gate verified), desktop 99, Accessibility + Best Practices + SEO
      ≥ 95 (journal and login are 100/100/100), CLS 0. Re-check the two a11y fixes if touching
      journal or footer styles.

## Release

1. Complete `docs/QA-CHECKLIST.md`.
2. Update `README.md` feature list and screenshots, and write the release note
   (`docs/V4-REPORT.md` has the current shape).
3. Cache version is **v8** (`?v=8` in the pages, `verdant-v8.0.0` in `sw.js`, 71 entries).
   Only bump it for the next content change — `?v=9` / `verdant-v9.0.0` — never back to v7 or v8.
4. `git init` (if needed), commit the finished project.
5. Optional static deploy: Vercel/Netlify with no build command, output directory `.`.

---

_Last updated: 2026-12-05._
