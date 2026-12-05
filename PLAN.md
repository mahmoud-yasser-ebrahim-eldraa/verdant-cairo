# Verdant — Project Plan

> From a single-page "Healthy Food" demo to a complete, portfolio-grade healthy-food platform.
> Version 4.0 — performance, local media & Arabic copy · 2026-12-05
> v1 shipped the 12-page site; v2 shipped the Market redesign and the EN/AR release
> (see §8, Phase 4); v3 wired motion, legal pages and the PWA shell; v4 made every image and
> font local, fixed the responsive filter bar and applied the Arabic copy review (§8, Phase 5).
> The v1 vision below is retained for context; §4/§6 describe current reality.

---

## 1. Vision

**Verdant** is a Cairo-based, chef-crafted healthy-food brand. The website should feel like a
real direct-to-consumer food company: bold and food-forward (Market theme), credible, and
effortless to use, in English and Arabic.

The original project was a three-file landing page with a hero image, three menu cards, a
login/logout flow, and duplicated copies of the same code. The rebuild turns it into a
purposeful multi-page product with real utility:

- A browsable, filterable menu with a working cart.
- A weekly meal planner with calorie and macro targets.
- A nutrition calculator that produces personalised targets.
- A recipe library, an editorial journal, and a complete brand story.
- A simulated account area with saved plans, favourites and order history.

**One-line promise:** _Real food, thoughtfully grown — delivered across Cairo._

**Demo scope:** this is a front-end showcase. There is no server, payment processor, or real
authentication. Accounts, orders and newsletter sign-ups are persisted in `localStorage` and
clearly presented as a demo.

---

## 2. Goals & success criteria

| Goal | Success criterion |
| --- | --- |
| Feel like a real brand | Consistent identity, photography, copy and interaction design across all pages |
| Be genuinely useful | Menu filtering, cart, planner and nutrition calculator all work end-to-end |
| Grow the surface area | 14 pages, 16 meals, 10 recipes, 6 journal articles, 4 personas |
| Stay maintainable | One shared design system, one data layer, one store, no duplicated page logic |
| Be accessible | Keyboard navigable, visible focus, AA contrast, reduced-motion support, semantic landmarks |
| Be fast | No framework, no build step, local WebP imagery, all fonts self-hosted with `font-display: swap`; mobile Lighthouse **verified at 91 median** on an idle host through `tools/serve.py` |
| Be local | Zero third-party font, image or CDN request; the site renders offline/`file://` |
| Be bilingual | EN/AR toggle on every page; Arabic data overlay, translated chrome, RTL layout, persisted choice |
| Be responsive | 320 px → 1920 px, no horizontal scroll, usable mobile navigation, filter bar and cards |
| Be portfolio-ready | README, plan, agent guide, QA checklist and clean project history |

---

## 3. Audience

1. **Busy professionals in Cairo** (25–40) who want to eat well without planning every meal.
2. **Health-conscious students** who need transparent calories and affordable options.
3. **Families** ordering weekly meal bundles and looking for kid-friendly, balanced food.
4. **New clients** evaluating the brand through story, sourcing and social proof.

---

## 4. Brand direction

### Identity

- **Name:** Verdant
- **Wordmark:** lowercase `verdant` in Clash Display (bold sans), with a small leaf glyph.
- **Tagline:** _Eat well. Live rooted._
- **Personality:** grounded, generous, quietly confident, a little playful.
- **Voice:** short sentences, concrete nouns, no diet-culture shame, no exclamation marks.
  English (British/Egyptian) and Arabic; the same restraint applies in both languages.

### Visual language (v2 — Market)

- **Palette:** off-white/white canvas (`#F6F3EE`/`#FFFFFF`), charcoal/black blocks
  (`#1D1D1D`/`#111111`), vivid orange (`#F26A1B`) and amber (`#FFC83D`) accents. Green
  survives only in tiny success states. Token names from v1 (`--forest`, `--leaf`, …) are
  remapped in `theme-market.css`, so page CSS did not need renaming.
- **Type:** `Clash Display` (self-hosted, headlines/prices) and `Satoshi` (self-hosted,
  body/UI), with `Alexandria` (self-hosted 300–800 variable) for Arabic. No Fraunces,
  Instrument Sans or Google Fonts request.
- **Texture:** charcoal panels, circular plate photography, pill buttons/chips, thin 1 px
  rules; the v1 grain overlay is retained only at very low opacity.
- **Photography:** local top-down food set (`assets/images/food/meal-01…16.webp`, 900×675
  WebP, ~1.18 MB total) for all meals and recipes; journal and team imagery is stored
  locally under `assets/images/journal/` and `assets/images/team/` as WebP too. Referenced
  imagery totals ~1.93 MB, down from ~3.7 MB (~48% smaller); JPEG masters stay unreferenced.
- **Layout:** generous spacing, 12-column grid, asymmetric editorial compositions,
  oversized numerals, sticky navigation, dark meal cards with circular images.
- **Motion:** 200–500 ms ease-out, staggered reveals, gentle image scale on hover,
  respect `prefers-reduced-motion`.

### Reused brand asset

The original `ui.jpg` (14,616 × 10,469) was resized and cropped into:

- `assets/images/hero-foods.jpg` (1920 px)
- `assets/images/hero-foods-sm.jpg` (960 px)
- `assets/images/story-foods.jpg` (crop for the story section)

The 35 MB original and all duplicate copies were removed.

In v2 those hero assets became fallbacks: meal and recipe cards now use the local
`assets/images/food/meal-01.webp` … `meal-16.webp` set (recipes reuse meal photos), and the
home hero uses the circular plate composition from that set. Article and team photos in
`data.js` are local WebP files under `assets/images/journal/` and `assets/images/team/`.

---

## 5. Information architecture

| # | Page | Purpose | Key interaction |
| --- | --- | --- | --- |
| 1 | `index.html` | Brand landing page | Hero, featured meals, social proof, newsletter |
| 2 | `menu.html` | Full menu | Search, category/diet/calorie filters, sort, detail modal, add to cart |
| 3 | `planner.html` | Weekly meal planner | Pick meals per slot, live totals, auto-generate, save, print |
| 4 | `nutrition.html` | Nutrition calculator | BMI, BMR, TDEE, goal calories, macro targets, save to planner |
| 5 | `recipes.html` | Recipe library | Search/filter, recipe modal, favourite, print |
| 6 | `journal.html` | Editorial | Category filter, featured story, article reader modal |
| 7 | `about.html` | Brand story | Manifesto, values, timeline, team, sourcing |
| 8 | `contact.html` | Contact & FAQ | Validated form, FAQ accordion, locations, map |
| 9 | `cart.html` | Cart & checkout | Quantity, promo code, delivery slot, simulated order |
| 10 | `login.html` | Sign in / sign up | Validated demo auth, redirect, password reveal |
| 11 | `dashboard.html` | Account area | Plan summary, favourites, orders, profile, settings |
| 12 | `404.html` | Error page | Friendly recovery links |
| 13 | `privacy.html` | Privacy policy | Static legal page in the shared shell, fully translated |
| 14 | `terms.html` | Terms of service | Static legal page in the shared shell, fully translated |

Shared navigation: Menu · Meal planner · Nutrition · Recipes · Journal.
Account, cart, search and the EN/AR language toggle live in the header (toggle also in the
mobile menu and footer). About/Contact live in the footer and mobile menu.

---

## 6. Technical architecture

### Stack

- **No framework, no build step.** Plain HTML5, CSS (custom properties, layers), and classic
  JavaScript (IIFEs) so the site also works when opened from `file://`.
- **Data:** `assets/js/data.js` exposes `window.VERDANT_DATA` (English source of truth).
- **Arabic data:** `assets/js/data-ar.js` exposes `window.VERDANT_DATA_AR`, an overlay merged
  onto the English data by id/index before store/UI/layout/page scripts run.
- **i18n runtime:** `assets/js/i18n-dictionary.js` (`window.VERDANT_I18N_DICT`: strings,
  patterns, attributes, skip selectors) + `assets/js/i18n.js` (`window.VerdantI18n`) translate
  static and dynamic DOM copy, own the language toggle behaviour, persist `verdant.lang`,
  set `<html lang dir>`, and reload on switch so all scripts re-render in the chosen language.
- **State:** `assets/js/store.js` exposes `window.VerdantStore` (localStorage-backed).
- **UI primitives:** `assets/js/ui.js` exposes `window.VerdantUI` (toasts, modals, icons,
  formatting, reveal animations, card factories).
- **Shell:** `assets/js/layout.js` injects header, footer, cart drawer, search palette,
  mobile menu and the language toggles into every page, then marks itself ready.
- **Page logic:** one script per page in `assets/js/pages/`.
- **Styling:** `fonts.css` → `base.css` → `layout.css` → `components.css` →
  `pages/<page>.css` → `theme-market.css` → `rtl.css` → `i18n.css` → `motion.css`. The Market
  theme is an override layer (it remaps the v1 tokens at `:root`); `rtl.css` owns all
  `[dir="rtl"]` mirroring, `i18n.css` owns the language-switch presentation, and `motion.css`
  owns splash/transitions/reveals.
- **Local preview:** `tools/serve.py`, a standard-library server with gzip and
  production-like cache headers. Plain `python -m http.server` serves uncompressed and
  understates mobile Lighthouse by ~20 points.
- **PWA:** `sw.js` precaches 14 pages, CSS/JS, 10 WOFF2 fonts and brand images (~1.4 MB) in
  cache `verdant-v8.0.0` (71 entries); `pwa.js` registers it after `load` + idle so the precache never
  races the hero/LCP.

### File tree

```text
/
├── index.html
├── menu.html
├── planner.html
├── nutrition.html
├── recipes.html
├── journal.html
├── about.html
├── contact.html
├── cart.html
├── login.html
├── dashboard.html
├── 404.html
├── assets/
│   ├── css/
│   │   ├── fonts.css             # self-hosted Clash Display + Satoshi + Alexandria (@font-face)
│   │   ├── base.css
│   │   ├── layout.css
│   │   ├── components.css
│   │   ├── theme-market.css      # v2 Market override layer (palette/type remap)
│   │   ├── rtl.css               # [dir="rtl"] mirroring + Arabic typography
│   │   ├── i18n.css              # .lang-switch + Arabic header fit
│   │   ├── motion.css            # splash, transitions, reveals
│   │   └── pages/*.css
│   ├── fonts/*.woff2             # Clash Display 400–700, Satoshi 400/500/700,
│   │                             # Alexandria 300–800 variable (ar/latin/latin-ext)
│   ├── images/
│   │   ├── hero-foods.jpg
│   │   ├── hero-foods-sm.jpg
│   │   ├── story-foods.jpg
│   │   ├── food/meal-01…16.webp  # local meal/recipe photography (~1.18 MB; JPEG masters kept)
│   │   ├── journal/article-01…06.webp
│   │   └── team/*.webp
│   └── js/
│       ├── data.js
│       ├── data-ar.js            # Arabic VERDANT_DATA overlay
│       ├── i18n-dictionary.js    # VERDANT_I18N_DICT
│       ├── i18n-dictionary-eg.js # Egyptian overrides
│       ├── legal-i18n.js         # privacy/terms Arabic strings
│       ├── i18n.js               # VerdantI18n runtime
│       ├── store.js
│       ├── ui.js
│       ├── layout.js
│       ├── motion.js
│       ├── pwa.js
│       └── pages/*.js
├── tools/serve.py          # gzip preview server for local QA
├── skills/                 # 35 curated agent skills + verdant-brand (see skills/README.md)
├── docs/
│   ├── ARCHITECTURE.md
│   ├── DESIGN-PIVOT.md     # Market direction — implemented in v2
│   ├── PAGE-SPECS.md
│   ├── QA-CHECKLIST.md
│   ├── QA-LIGHTHOUSE-V4.md # final Lighthouse/PWA QA (v8 cache; v7 results/history)
│   ├── FUNCTIONAL-QA-V4.md # functional/copy/touch QA (v8 hero note; v7 history)
│   ├── V4-REPORT.md        # current release report
│   ├── V3-REPORT.md        # historical v3 report
│   └── screenshots/        # home-en/home-ar/menu-ar/dashboard-ar + arabic-copy-review/
├── AGENTS.md
├── PLAN.md
├── README.md
└── .gitignore
```

### Data model (abridged)

```js
meal     = { id, name, category, diets[], image, price, kcal, protein, carbs, fat,
             time, description, ingredients[], allergens[], badge?, featured? }
recipe   = { id, name, category, tags[], image, time, servings, kcal, protein, carbs,
             fat, description, ingredients[{ qty, item }], steps[], tip }
article  = { id, title, category, excerpt, readTime, date, image, author, body[{ h, p }] }
```

### Shared state contract

| Key | Shape | Owner |
| --- | --- | --- |
| `verdant.v1.cart` | `[{ id, qty }]` | `store.js` |
| `verdant.v1.favorites` | `["mealId", "recipeId"]` | `store.js` |
| `verdant.v1.planner` | `{ [day]: { breakfast, lunch, dinner } }` | `store.js` |
| `verdant.v1.targets` | `{ kcal, protein, carbs, fat, goal, activity }` | `store.js` |
| `verdant.v1.user` | `{ name, email, joined, diet, phone }` | `store.js` |
| `verdant.v1.orders` | `[{ id, date, items[], total, status }]` | `store.js` |
| `verdant.v1.recipes` | `["recipeId"]` | `store.js` |
| `verdant.v1.subscribers` | `["email"]` | `store.js` |
| `verdant.lang` | `"en" \| "ar"` | `i18n.js` (`VerdantI18n`, not the store) |

---

## 7. Feature matrix

| Feature | Pages | Priority |
| --- | --- | --- |
| Responsive shell + mobile menu | All | P0 |
| Cart drawer + badge | All | P0 |
| Global search palette | All | P1 |
| Menu filters + sort + detail modal | Menu | P0 |
| Add to cart / quantity / remove | Menu, cart | P0 |
| Promo codes + delivery slot | Cart | P1 |
| Simulated checkout + order history | Cart, dashboard | P1 |
| Weekly planner + auto-generate | Planner | P0 |
| Macro totals vs targets | Planner | P0 |
| BMI / BMR / TDEE calculator | Nutrition | P0 |
| Save targets to planner | Nutrition → planner | P1 |
| Recipe filters + modal + favourites | Recipes | P1 |
| Journal filter + article reader | Journal | P1 |
| Contact form validation | Contact | P1 |
| FAQ accordion | Contact | P1 |
| Demo auth + guard | Login, dashboard | P1 |
| Profile editing | Dashboard | P2 |
| Newsletter capture | Home, footer | P2 |
| Print planner / recipe | Planner, recipes | P2 |
| Market theme (charcoal/orange, Clash Display + Satoshi) | All | P0 (v2) |
| EN/AR toggle + persistence + reload switch | All | P0 (v2) |
| Arabic data overlay + DOM translation engine | All | P0 (v2) |
| RTL layout + Arabic typography | All | P0 (v2) |
| Local food imagery (`images/food/`) | Home, menu, planner, recipes, cart | P1 (v2) |
| Fully local media: WebP food/journal/team + self-hosted Alexandria | All | P0 (v4) |
| Responsive menu filter bar (slider, chips, no drag jump) | Menu | P0 (v4) |
| Arabic copy review applied + extractor coverage | All | P0 (v4) |
| Offline shell with idle service-worker registration | All | P1 (v3/v4) |

---

## 8. Delivery phases & agent assignments

All feature work is delegated to sub-agents running `opencode/tinsel-alpha-free#max`.
The supervisor owns scope, architecture, shared contracts, integration and final QA.

### Phase 0 — Discovery, cleanup, foundation (supervisor)

- [x] Audit all files and understand the original site.
- [x] Consolidate the most complete version; remove `1111/`, `final healthy website/`,
      the RAR and the 35 MB duplicate image.
- [x] Optimise the hero asset into three web sizes.
- [x] Install curated skills (35 total; 32 at v1, 3 performance skills added later): design,
      clean code, code review, animation, accessibility, performance, SEO, testing, copywriting,
      and agent orchestration.
- [x] Write `PLAN.md`, `AGENTS.md`, `docs/ARCHITECTURE.md`, `docs/PAGE-SPECS.md`.
- [x] Build shared design system (`base.css`, `layout.css`, `components.css`).
- [x] Build data, store, UI and layout layers.
- [x] Smoke-test the shell on a local server.
- [x] Page phase: 10 Tinsel Max agents building the 12 v1 pages in parallel.
- [ ] Integration QA + polish pass (v1 shipped; re-run the v2 checks in `docs/QA-CHECKLIST.md`,
      including EN/AR, before the next tagged release).

### Phase 1 — Experience pages (sub-agents, parallel)

| Agent | Owns | Deliverable |
| --- | --- | --- |
| **Home agent** | `index.html`, `pages/home.css`, `pages/home.js` | Editorial landing page with featured meals, story, testimonials, journal and newsletter |
| **Menu agent** | `menu.html`, `pages/menu.css`, `pages/menu.js` | Full catalogue with search/filters/sort, detail modal, cart integration |
| **Cart agent** | `cart.html`, `pages/cart.css`, `pages/cart.js` | Cart, promo, delivery slot, simulated checkout, success state |
| **Planner agent** | `planner.html`, `pages/planner.css`, `pages/planner.js` | 7-day planner, picker, totals, auto-generate, save, print |
| **Nutrition agent** | `nutrition.html`, `pages/nutrition.css`, `pages/nutrition.js` | BMI/BMR/TDEE calculator, macro targets, save-to-planner |
| **Recipes agent** | `recipes.html`, `pages/recipes.css`, `pages/recipes.js` | Recipe library, filters, modal, favourites, print |
| **Journal agent** | `journal.html`, `pages/journal.css`, `pages/journal.js` | Editorial index with featured story and reader |
| **Story agent** | `about.html`, `contact.html`, `404.html`, shared page CSS | Brand story, values, timeline, team, contact form, FAQ, error page |
| **Account agent** | `login.html`, `dashboard.html`, `pages/auth.css`, `pages/dashboard.css`, JS | Demo auth, account dashboard, plan/favourites/orders, profile edit |

**Rules:** each agent edits only its owned files, reuses the shared design system, reads
`AGENTS.md` + `docs/PAGE-SPECS.md`, and reports files changed + verification performed.

### Phase 2 — Integration & QA (supervisor + QA agent)

- [ ] Link audit: every internal link resolves.
- [ ] Console audit: zero errors on every page.
- [ ] Responsive audit at 320, 360, 390, 412, 768, 1024, 1280, 1440 and 1920 px, in English
      and Arabic (RTL). (Delivered in v4: 14 pages × 10 widths, 0 overflow.)
- [ ] Keyboard + focus audit; modal focus trap; Escape closes overlays.
- [ ] Data audit: all images load, all prices/calories consistent.
- [ ] Lighthouse-style audit: performance, accessibility, best practices, SEO.
- [ ] Copy edit: no lorem ipsum, no inconsistent brand voice.
- [ ] Final screenshots and README gallery.

### Phase 3 — Polish & release

- [ ] 404 page, favicon, social meta tags, `sitemap.xml`, `robots.txt`.
- [ ] Print styles for planner and recipes.
- [x] README with setup, features, screenshots and credits.
- [ ] Git initialise and commit the finished project.
- [ ] Optional deploy to Vercel/Netlify (static, no build step).

### Phase 4 — v2 Market & bilingual (shipped)

- [x] Market redesign: `theme-market.css` override layer — off-white/white canvas, charcoal
      blocks, orange/amber accents; dark meal cards with circular plate images; white header,
      charcoal footer. Direction recorded in `docs/DESIGN-PIVOT.md` (now marked implemented).
- [x] Typography: self-hosted Clash Display (headlines) + Satoshi (body) via `fonts.css` /
      `assets/fonts/*.woff2`; Alexandria self-hosted since v4 (it was Google Fonts in v2).
      Fraunces/Instrument Sans and the cream/forest-green surface are retired.
- [x] Local food imagery: `assets/images/food/meal-01…16.webp` (900×675 WebP, ~1.18 MB) for
      all meals and recipes, with the JPEG masters kept unreferenced; article/team photos are
      local WebP copies under `assets/images/journal/` and `assets/images/team/`.
- [x] EN/AR toggle in header, mobile menu and footer (`layout.js` renders `[data-lang-toggle]`;
      `VerdantI18n` owns the switch), persisted in `localStorage["verdant.lang"]`, with
      `<html lang dir>` and a reload on switch so cart/planner/auth state carries over.
- [x] Arabic data overlay (`data-ar.js`): meals, recipes, articles, testimonials, team, FAQs,
      values, timeline, stats, brand fields and promo labels merged onto the pristine English
      `VERDANT_DATA` before page scripts run.
- [x] DOM translation engine (`i18n-dictionary.js` + `i18n.js`): exact strings, ordered
      patterns, placeholder/aria/title/alt attributes, longest-prefix segmentation for long
      copy, a `MutationObserver` for dynamically added nodes, and Arabic page
      titles/meta descriptions.
- [x] RTL layout (`rtl.css`) and Arabic typography (Alexandria, zero Latin letter-spacing,
      opened line-height); language-switch presentation and Arabic header fit in `i18n.css`.
- [x] Documentation updated to match v2: `README.md`, `PLAN.md`, `AGENTS.md`,
      `docs/ARCHITECTURE.md`, `docs/QA-CHECKLIST.md`, `docs/DESIGN-PIVOT.md`.

### Phase 5 — v4 performance, local media & Arabic copy (shipped)

- [x] Images: all 16 meal/recipe photos converted to local WebP (plus 6 journal and 4 team
      WebP files); referenced weight ~1.93 MB vs ~3.7 MB (~48% saved); JPEG masters left
      unreferenced; hero preloaded with `fetchpriority="high"`.
- [x] Fonts: Alexandria moved from Google Fonts to a self-hosted 300–800 variable WOFF2
      (Arabic/Latin/Latin-ext subsets). No third-party font request anywhere; English pages
      make zero Alexandria requests.
- [x] Preview/perf: `tools/serve.py` (stdlib gzip + production-like cache headers); mobile
      Lighthouse **92/91/91 → median 91** on an idle host (gate verified), desktop 99; plain
      `http.server` ~69–73.
- [x] Accessibility post-QA: journal kicker contrast raised to `#A84306` on bone (5.47:1, was
      `#C24E0A` at 4.32:1); footer gets an injected sr-only `<h2>Footer</h2>` / «آخر الصفحة»
      so the h3 columns follow an h2 on login/404/legal pages. Re-tested: journal EN/AR and
      login EN/AR are 100/100/100; 26 other rows were already 100.
- [x] PWA: registration delayed to `load` + `requestIdleCallback` so the ~1.4 MB precache
      does not race the hero; cache `verdant-v8.0.0` (71 entries), `?v=8` cache busting; next
      bump is v9.
- [x] v8 Arabic hero: `theme-market.css` uses `clamp(2.8rem, 4.8vw, 5.2rem)` and
      `line-height: 1.3` (was 1.12) for the Arabic home H1. Measured 360/768: 3 lines/175 px;
      1024: 2/128; 1280: 2/160; 1440: 2/180; 1920/2560: 3/324; zero overlap, no overflow.
- [x] Copy/touch post-QA: six Arabic copy blockers fixed (meal modal prep time, cart free
      delivery, checkout/contact placeholders, nutrition results/macros/BMI, journal reader
      chrome, `mg`→«مجم»); header hit areas 46×46 and primary controls 44 px. Functional QA
      re-test 74/74.
- [x] Responsive fixes: menu calorie slider 216 px at 360 (was 43), wrapped chips ≤1024,
      scrolling chips with 44 px arrows and edge fade ≤720, no viewport jump while dragging;
      recipes diet chips wrap ≤720; Arabic 768–900 filter bar wraps by design.
- [x] Arabic copy review: all 26 recommendations applied (new tagline, eyebrow, dish names,
      testimonials/about/menu/planner/nutrition copy, «ماكروز» removed from public copy,
      journal H1 and plurals); 2,330 values, 0 unaccounted, 0 rejected/MSA phrases.
- [x] QA evidence: 280 page loads (14 pages × 10 widths × EN/AR) with 0 console errors,
      0 document overflow, one `h1` each; AR 14-page scan at 1280 with 0 rejected phrases.
- [x] Client copy decision (2026-12-05): English stays exactly as published — tagline “Eat well.
      Live rooted.” and the “across Cairo” strings unchanged. Arabic keeps its reviewed tagline,
      eyebrow and delivery-zone wording. The two languages are intentionally not literal
      mirrors; recorded in `docs/V4-REPORT.md` §6.

---

## 9. Page-level acceptance criteria

### Home
- Hero uses the optimised local WebP plate; mobile LCP 1.7–3.4 s through `tools/serve.py`.
- At least 4 featured meals rendered from data; add-to-cart works.
- Testimonial section, journal preview and newsletter form are functional.
- No horizontal overflow at 320 px.

### Menu
- 16 meals render from `VERDANT_DATA.meals`.
- Search matches name, description and tags; filters combine; result count updates.
- “Clear all” resets filters; empty state appears for no matches.
- Detail modal opens with full nutrition, ingredients, allergens and add-to-cart.
- Cart badge updates immediately.

### Planner
- 7 days × 3 slots; clicking a slot opens a meal picker.
- Totals (kcal, protein, carbs, fat) update after every change.
- Auto-generate fills all 21 slots according to diet and calorie target.
- Save persists across reloads; clear asks for confirmation; print layout is clean.

### Nutrition
- BMI, BMR and TDEE calculations are correct for metric inputs.
- Goal adjustment (lose −15%, maintain 0%, gain +10%) is applied.
- Macro split totals equal target calories (within rounding).
- “Use in planner” stores targets and links to `planner.html`.

### Recipes / Journal
- Category filters + search work; modals open/close with keyboard.
- Favourites persist and appear on dashboard.
- Article reader renders all sections with readable line lengths.

### Cart / Checkout
- Quantities, remove and promo codes recalculate instantly.
- Empty cart state is intentional, with links to menu and planner.
- Checkout validates name, phone and address; success creates an order and clears cart.

### Auth / Dashboard
- Sign-up validates name, email, password strength and terms.
- Sign-in accepts the stored demo account; wrong credentials show an error.
- Dashboard is guarded; signed-out users see a clear sign-in prompt.
- Plan, favourites and orders render from shared state.

### Story / Contact / 404
- About page has a timeline, values, team and sourcing sections.
- Contact form validates and confirms without reloading; FAQ accordion is keyboard-friendly.
- 404 page offers home, menu and search recovery.

### Bilingual / RTL (v2)
- Toggle (header, mobile menu, footer) switches EN ↔ AR on every page, persists across
  reloads/navigation, and survives with cart, planner, favourites and auth intact.
- Arabic renders data content, chrome, modals, toasts, search and drawer; page `<title>` and
  meta description are Arabic; `<html lang="ar" dir="rtl">` is set.
- No untranslated English leftovers except the brand wordmark, promo codes, emails, order
  references and URLs/phone numbers, which are deliberately never translated.
- RTL has no horizontal overflow at 320 px; header fits toggle + account + cart + CTA.

---

## 10. Quality bar

- **HTML:** semantic landmarks, one `h1` per page, descriptive `alt`, labelled controls.
- **CSS:** tokens only, no magic colours, mobile-first media queries, no `!important` unless
  documented, focus-visible styles preserved.
- **JS:** strict mode, IIFEs, event delegation, no inline handlers, no `var`, no console noise.
- **Content:** British/Egyptian English and Arabic, EGP prices (ج.م in Arabic), realistic
  nutrition numbers, no lorem. New UI copy must be translatable (see `AGENTS.md` bilingual rules).
- **Performance:** lazy images below the fold, width/height attributes, `loading="eager"` only
  for the hero, no blocking third-party scripts; Clash Display, Satoshi and Alexandria all
  self-hosted with `font-display: swap`, hero image preloaded, service worker deferred to idle.
  Measure with `python tools/serve.py 5173` (gzip), never plain `http.server`.
- **Security:** escape all user-generated strings rendered with `innerHTML`, never trust URL
  params, no secrets, no external form posts.

---

## 11. Out of scope (future roadmap)

- Real backend (Node/Supabase), Stripe/Paymob payments, transactional email.
- Real authentication, password reset, OAuth.
- Order tracking, delivery routing, admin dashboard.
- Push notifications, background sync and a fully offline-first content strategy (the service
  worker only provides an offline shell/precache).
- CMS for journal and menu content.

Arabic localisation and RTL layout shipped in v2 (Phase 4) and are no longer future work.
A third language would need a new data overlay, dictionary and font coverage review.

These are intentionally excluded to keep the deliverable a fast, dependency-free static site.

---

## 12. Risks & mitigations

| Risk | Mitigation |
| --- | --- |
| Nine parallel agents diverge visually | Shared tokens/components + page specs + supervisor review |
| Agents edit shared files and conflict | Explicit file ownership; shared files frozen after Phase 0 |
| Remote images fail | No remote imagery is used: meals/recipes, journal and team photos are all local WebP under `assets/images/`, with an `onerror` fallback to a gradient placeholder |
| Third-party font/CDN outage | All three families are self-hosted WOFF2 in `assets/fonts/` and precached by `sw.js`; there is no remote font request to fail |
| Arabic strings missed by the dictionary | Exact + pattern + segmentation + `MutationObserver` passes; the v4 copy review covers 2,330 values with the extractor at 0 unaccounted; QA scans 14 AR pages for rejected/MSA phrases before release |
| RTL overflow at small widths | Logical CSS properties first; all physical mirroring centralised in `rtl.css`; 320–1920 px sweep in QA |
| localStorage unavailable | Store wraps reads/writes in try/catch and falls back to memory |
| Scope creep | Feature matrix and page acceptance criteria freeze the scope |
| Model output quality varies | QA agent + supervisor run functional and visual checks, then fix |

---

_This plan is the source of truth. Update the checkboxes as work lands._
