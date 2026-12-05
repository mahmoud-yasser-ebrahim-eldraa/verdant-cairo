# Architecture & shared contracts

This document is the contract between the shared foundation and every page. **Do not change
the shared contract without updating this file and telling the supervisor.** Page agents must
reuse these primitives rather than inventing parallel ones.

---

## 1. Page shell

Every page has exactly this skeleton (page-specific content inside `<main>`). The `<head>`
link order and the deferred script order below are **binding** (verified against all 14
pages): fonts and the Market/RTL/i18n/motion layers must load in this sequence, and the i18n
scripts must run before `store.js`/`ui.js`/`layout.js`/page scripts so the Arabic data
overlay is already merged when they render. `404.html` omits the page script (it reuses
`story.css`); `privacy.html` and `terms.html` omit both the page stylesheet and page script,
and add `legal-i18n.js` after the dictionaries.

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Page title — Verdant</title>
  <meta name="description" content="…">
  <meta property="og:title" content="…">
  <meta property="og:description" content="…">
  <meta property="og:type" content="website">
  <meta property="og:url" content="https://verdant.example/PAGE.html">
  <meta property="og:image" content="https://verdant.example/assets/images/og-cover.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="…">
  <meta name="twitter:description" content="…">
  <meta name="twitter:image" content="https://verdant.example/assets/images/og-cover.jpg">
  <link rel="canonical" href="https://verdant.example/PAGE.html">
  <meta name="theme-color" content="#F26A1B">
  <link rel="manifest" href="manifest.webmanifest">
  <link rel="apple-touch-icon" sizes="180x180" href="assets/images/apple-touch-icon.png">
  <link rel="icon" href="assets/images/favicon.svg" type="image/svg+xml">
  <!-- index.html only: <link rel="preload" as="image"
       href="assets/images/food/meal-01.webp" type="image/webp" fetchpriority="high"> -->
  <link rel="preload" href="assets/fonts/clash-display-700.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="assets/fonts/satoshi-400.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="assets/fonts/satoshi-700.woff2" as="font" type="font/woff2" crossorigin>
  <!-- Shell bootstrap: runs before the stylesheets so a dismissed announcement is
       already reflected in the reserved shell height. Parser-blocking by design;
       it is the only inline script allowed and is not an event handler. -->
  <script>
    (function () {
      try {
        if (window.sessionStorage.getItem("verdant.announce") === "1") {
          document.documentElement.classList.add("shell-announcement-dismissed");
        }
      } catch (err) { /* storage blocked: keep the reserved bar */ }
    })();
  </script>
  <link rel="stylesheet" href="assets/css/fonts.css?v=8">
  <link rel="stylesheet" href="assets/css/base.css?v=8">
  <link rel="stylesheet" href="assets/css/layout.css?v=8">
  <link rel="stylesheet" href="assets/css/components.css?v=8">
  <link rel="stylesheet" href="assets/css/pages/PAGE.css?v=8">
  <link rel="stylesheet" href="assets/css/theme-market.css?v=8">
  <link rel="stylesheet" href="assets/css/rtl.css?v=8">
  <link rel="stylesheet" href="assets/css/i18n.css?v=8">
  <link rel="stylesheet" href="assets/css/motion.css?v=8">
</head>
<body data-page="PAGE">
  <a class="skip-link" href="#main">Skip to content</a>
  <div class="scroll-progress" aria-hidden="true"><span></span></div>
  <div id="site-header"></div><!-- layout.css reserves its height via #site-header:empty -->
  <main id="main">
    <!-- page content -->
  </main>
  <div id="site-footer"></div>
  <div id="cart-root"></div>
  <div id="search-root"></div>
  <div id="modal-root"></div>
  <div class="toast-root" id="toast-root" role="region" aria-label="Notifications" aria-live="polite"></div>
  <div id="mobile-root"></div>

  <script src="assets/js/data.js?v=8" defer></script>
  <script src="assets/js/data-ar.js?v=8" defer></script>
  <script src="assets/js/i18n-dictionary.js?v=8" defer></script>
  <script src="assets/js/i18n-dictionary-eg.js?v=8" defer></script>
  <!-- legal pages only: <script src="assets/js/legal-i18n.js?v=8" defer></script> -->
  <script src="assets/js/i18n.js?v=8" defer></script>
  <script src="assets/js/store.js?v=8" defer></script>
  <script src="assets/js/ui.js?v=8" defer></script>
  <script src="assets/js/layout.js?v=8" defer></script>
  <script src="assets/js/pages/PAGE.js?v=8" defer></script>
  <script src="assets/js/motion.js?v=8" defer></script>
  <script src="assets/js/pwa.js?v=8" defer></script>
</body>
</html>
```

Notes:

- All pages use the absolute `og-cover.jpg` for social previews. `index.html` additionally
  preloads its hero plate (`assets/images/food/meal-01.webp`) with `type="image/webp"` and
  `fetchpriority="high"`. No other page differs in head/script order.
- The `<head>` bootstrap is the one permitted inline script: it only adds
  `shell-announcement-dismissed` to `<html>` before the stylesheets paint. `layout.css`
  reserves the shell height with `#site-header:empty { min-height: calc(header + announcement) }`
  (header-only when the class is present), so the hero never jumps when the injected markup
  arrives.
- Markup is authored in English with `<html lang="en">`. At runtime `i18n.js` upgrades the
  root element to `lang="ar" dir="rtl" data-lang="ar"` (+ `.lang-ar`) when the stored
  language is Arabic — page authors must not hardcode `dir`.
- **All three families are self-hosted** `@font-face` rules in `fonts.css` (WOFF2 in
  `assets/fonts/`): Clash Display 400–700, Satoshi 400/500/700, and Alexandria 300–800 as a
  variable font with Arabic / Latin / Latin-ext subsets. There is no Google Fonts request and
  no third-party font preconnect anywhere.

The header, footer, cart drawer, global search, mobile menu and language toggles are injected
by `layout.js` into the placeholders above. Page scripts must **not** duplicate them.

`data-page` values: `home`, `menu`, `planner`, `nutrition`, `recipes`, `journal`, `about`,
`contact`, `cart`, `login`, `dashboard`, `error`, `privacy`, `terms`.

---

## 2. Design tokens (CSS custom properties)

Defined in `base.css` `:root`, then **remapped at `:root` by `theme-market.css`** (loaded
after every page stylesheet, so the Market values below win the cascade for the unchanged
token names). Page CSS must use these tokens, never raw hex values. v1 token names
(`--forest`, `--leaf`, `.section--forest`, `.badge--forest`, …) are retained as names only —
their values are now charcoal/orange, not green.

### Colour (effective v2 values, from `theme-market.css`)

| Token | Value | Use |
| --- | --- | --- |
| `--bone` | `#F6F3EE` | page canvas (off-white) |
| `--cream` | `#FFFFFF` | alternate canvas (remapped to white) |
| `--paper` | `#FFFFFF` | cards, surfaces |
| `--ink` | `#111111` | primary text, dark sections |
| `--ink-soft` | `#3D3A35` | secondary text |
| `--muted` | `#716C63` | meta text |
| `--forest` | `#1D1D1D` | charcoal dark blocks (was green) |
| `--forest-deep` | `#111111` | near-black dark blocks |
| `--leaf` | `#F26A1B` | vivid orange (was green) |
| `--sage` | `#C9C0B2` | warm grey |
| `--lime` | `#FFE9D2` | peach highlight |
| `--terracotta` | `#F26A1B` | primary orange accent / price / alerts |
| `--terracotta-dark` | `#C24E0A` | orange hover |
| `--sun` | `#FFC83D` | amber ratings, badges |
| `--line` | `rgba(17,17,17,.14)` | borders |
| `--line-strong` | `rgba(17,17,17,.3)` | strong borders |
| `--danger` | `#B42318` | errors |
| `--success` | `#2E7D4F` | success (the only surviving green) |

### Market-owned tokens (`theme-market.css` only)

| Token | Value | Use |
| --- | --- | --- |
| `--market-orange` | `#F26A1B` | primary CTA, focus, active states |
| `--market-orange-bright` | `#FF8A3D` | orange on dark surfaces |
| `--market-orange-dark` | `#C24E0A` | orange text/hover on light |
| `--market-amber` | `#FFC83D` | badges, selection, dark-surface highlights |
| `--market-charcoal` | `#1D1D1D` | meal cards, footer, summaries |
| `--market-black` | `#111111` | announcement bar, footer, headings |
| `--market-peach` | `#FFF1E2` | soft orange surfaces, form notes |
| `--market-warm` | `#F6F3EE` | page background |
| `--market-on-dark` | `rgba(255,255,255,.78)` | secondary text on charcoal |
| `--market-on-dark-soft` | `rgba(255,255,255,.64)` | muted text on charcoal |
| `--focus-ring` / `--ring` | `#F26A1B` / white+orange double ring | `:focus-visible` |

### Type, space, shape

| Token | Value |
| --- | --- |
| `--font-display` | `"Clash Display", "Alexandria", "Segoe UI", sans-serif` |
| `--font-body` | `"Satoshi", "Alexandria", "Segoe UI", sans-serif` |
| `--container` | `1200px` |
| `--gutter` | `clamp(20px, 4vw, 56px)` |
| `--section` | `clamp(64px, 9vw, 128px)` |
| `--radius-xs/sm/md/lg/xl/pill` | `8/14/20/28/40/999px` (theme raises md/lg/xl to `20/28/36px`) |
| `--shadow-sm`, `--shadow-md`, `--shadow-lg` | soft layered shadows (theme values) |
| `--ease` | `cubic-bezier(.22,1,.36,1)` |
| `--dur` | `350ms` |
| `--header-h` | `76px` |

Under `html[lang="ar"]` both font stacks lead with `"Alexandria"` instead (declared in
`theme-market.css` and reinforced for form controls in `rtl.css`/`i18n.css`).

### Fonts (`assets/css/fonts.css` + page `<link>`)

- **Clash Display** — self-hosted WOFF2 (`assets/fonts/clash-display-400/500/600/700.woff2`),
  `font-display: swap`; headlines, prices, brand wordmark. Theme caps display weight at 700.
- **Satoshi** — self-hosted WOFF2 (`assets/fonts/satoshi-400/500/700.woff2`), `swap`; body/UI.
- **Alexandria** — self-hosted WOFF2 variable font, weight range 300–800
  (`assets/fonts/alexandria-arabic.woff2`, `alexandria-latin.woff2`,
  `alexandria-latin-ext.woff2`), one file per subset via `unicode-range`, `swap`; Arabic only
  in practice, and it must never carry Latin letter-spacing (see §7 RTL rules).
- **No third-party font request.** There is no Google Fonts stylesheet, no preconnect to
  `fonts.googleapis.com`/`fonts.gstatic.com`, and no font CDN in the shell. English pages
  fetch only Clash Display/Satoshi; Arabic pages add the Alexandria subsets they need (the
  Arabic subset is ~31 KB).
  All ten font files are in the service-worker precache (§12).

### Typography scale

- `.display-1` → `clamp(3.1rem, 7.8vw, 6.3rem)` (theme), line-height `.94`, tracking `-.04em`.
- `.display-2` → `clamp(2.35rem, 5.2vw, 4.3rem)`, line-height `.98`.
- `h1` → `clamp(2.6rem, 5.5vw, 4.6rem)`; `h2` → `clamp(2rem, 4vw, 3.3rem)`; `h3` →
  `clamp(1.3rem, 2vw, 1.75rem)` (theme tightens tracking on all three; Arabic tracking is 0).
- Body 16–18 px, line-height 1.65 (1.8 in Arabic).
- Arabic home H1 (`html[lang="ar"] … .home-hero__title`) uses
  `clamp(2.8rem, 4.8vw, 5.2rem)` with `line-height: 1.3`; the old 1.12 collided with
  Alexandria ascenders/descenders at 1920 px.
- `.eyebrow` → 12 px, uppercase (Latin), tracking `.18em`, orange-dark (`.14em`+ in base;
  Arabic tracking is forced to 0 in `rtl.css`).
- `.lede` → 18–22 px, muted, max 62ch.
- `.serif-italic` → legacy class name retained; the theme renders it as non-italic bold
  Clash Display in orange (accent words), and Alexandria bold in Arabic. Do not reintroduce
  a serif for it.

---

## 3. Shared components (class contract)

### Layout / utilities

`.container`, `.container--wide`, `.section`, `.section--tight`, `.section--cream`,
`.section--forest`, `.grid`, `.grid--2`, `.grid--3`, `.grid--4`, `.stack`, `.cluster`,
`.split`, `.eyebrow`, `.lede`, `.muted`, `.text-center`, `.text-balance`, `.divider`,
`.sr-only`, `.skip-link`, `.no-scroll`, `.grain`, `.torn-edge`, `.reveal`, `.reveal.is-visible`,
`.badge`, `.badge--terracotta`, `.badge--forest`, `.badge--sun`, `.chip`, `.chip.is-active`,
`.price`, `.rating`, `.link-arrow`, `.empty-state`.
Shell reservation: `#site-header:empty` (height reserved before `layout.js` injects the
header) and `html.shell-announcement-dismissed` (set by the inline `<head>` bootstrap when the
announcement was dismissed this session).

### Buttons

`.btn` base; modifiers `.btn--primary`, `.btn--secondary`, `.btn--ghost`, `.btn--dark`,
`.btn--light`, `.btn--terracotta`, `.btn--sm`, `.btn--lg`, `.btn--block`, `.btn--icon`.
Disabled via `[disabled]` or `.is-disabled`. All buttons must have a visible `:focus-visible`
ring (`outline: 3px solid color-mix(...)`).

### Forms

`.field`, `.field__label`, `.field__help`, `.field__error`, `.input`, `.select`, `.textarea`,
`.input-wrap` (with icon), `.checkbox`, `.radio-group`, `.radio-card` (input + label content),
`.form-grid`, `.form-grid--2`, `.form-note`, `.is-invalid`.

### Shell

Header: `.announcement`, `.announcement__inner`, `.announcement__close`, `.site-header`,
`.site-header.is-scrolled`, `.header-inner`, `.brand`, `.brand__mark`, `.brand__word`,
`.brand__tag`, `.primary-nav`, `.primary-nav a`, `.primary-nav a.is-active`,
`.header-actions`, `.icon-btn`, `.icon-btn__badge`, `.account-link`, `.nav-toggle`,
`.mobile-menu`, `.mobile-menu.is-open`, `.mobile-menu__panel`, `.mobile-menu__nav`,
`.mobile-menu__foot`, `.nav-scrim`.
Language switch (defined in `i18n.css`, rendered by `layout.js`):
`.lang-switch` (header pill, 44 px target), `.lang-switch--mobile` (full-width menu row),
`.lang-switch--footer` (footer-bottom variant). All carry `[data-lang-toggle]` and are
skipped by the DOM translator; `layout.js` sets their label/aria text from the current language.
Legacy names `.section--forest`, `.badge--forest`, `.testimonial-card--forest` are retained;
the Market theme renders them charcoal/black, not green.

Footer: `.site-footer`, `.footer-grid`, `.footer-brand`, `.footer-brand__word`,
`.footer-col`, `.footer-col h4`, `.footer-links`, `.footer-contact`, `.footer-bottom`,
`.footer-social`, `.footer-wordmark`, `.footer-note`.

Cart drawer: `.drawer`, `.drawer.is-open`, `.drawer__scrim`, `.drawer__panel`, `.drawer__head`,
`.drawer__body`, `.drawer__foot`, `.cart-line`, `.cart-line__media`, `.cart-line__body`,
`.cart-line__actions`, `.cart-empty`, `.drawer-close`.

Quantity: `.qty`, `.qty__btn`, `.qty__value`.

Search: `.search-overlay`, `.search-overlay.is-open`, `.search-panel`, `.search-field`,
`.search-results`, `.search-group`, `.search-result`, `.search-result__thumb`,
`.search-empty`, `.kbd`.

Modal: `.modal`, `.modal__backdrop`, `.modal__panel`, `.modal__head`, `.modal__title`,
`.modal__close`, `.modal__body`, `.modal__foot`, `.modal--wide`, `.modal--sheet`.
Body gets `.no-scroll` while open.

Toasts: `.toast-root`, `.toast`, `.toast--success`, `.toast--error`, `.toast--info`,
`.toast__icon`, `.toast__msg`, `.toast.is-leaving`.

Page hero: `.page-hero`, `.page-hero__inner`, `.page-hero__content`, `.page-hero__aside`,
`.breadcrumbs`.

### Cards & content

Meal card: `.meal-card`, `.meal-card__media`, `.meal-card__img`, `.meal-card__badge`,
`.meal-card__fav`, `.meal-card__body`, `.meal-card__meta`, `.meal-card__title`,
`.meal-card__desc`, `.meal-card__tags`, `.meal-card__footer`, `.meal-card__price`.

Recipe card: `.recipe-card`, `.recipe-card__media`, `.recipe-card__body`, `.recipe-card__meta`,
`.recipe-card__title`, `.recipe-card__tags`, `.recipe-card__footer`.

Article card: `.article-card`, `.article-card__media`, `.article-card__body`,
`.article-card__meta`, `.article-card__title`, `.article-card__excerpt`, `.article-card__link`.

Value card: `.value-card`, `.value-card__num`, `.value-card__icon`, `.value-card__title`,
`.value-card__text`.

Testimonial: `.testimonial-card`, `.testimonial-card__quote`, `.testimonial-card__author`,
`.testimonial-card__stars`, `.testimonial-card__avatar`.

Stat: `.stat`, `.stat__value`, `.stat__label`.
Step: `.step`, `.step__num`, `.step__title`, `.step__text`.

Panel / summary: `.panel`, `.panel__head`, `.panel__body`, `.panel__foot`, `.summary-card`,
`.summary-row`, `.summary-row--total`, `.summary-note`.

Table: `.table`, `.table th`, `.table td`, `.status`, `.status--confirmed`, `.status--delivered`.

Tabs: `.tabs`, `.tab`, `.tab.is-active`, `.tab-panel`, `.tab-panel.is-active`.

Accordion: `.accordion`, `.accordion__item`, `.accordion__trigger`, `.accordion__panel`,
`.accordion__panel-inner`, `[aria-expanded="true"]`.

Filter bar: `.filter-bar`, `.filter-bar.is-stuck`, `.filter-row`, `.filter-search`,
`.filter-count`, `.filter-clear`, `.range`, `.range__value`.

Planner: `.planner-layout`, `.planner-grid`, `.day-card`, `.day-card__head`, `.day-card__slots`,
`.slot`, `.slot.is-filled`, `.slot__empty`, `.slot__meal`, `.slot__img`, `.slot__meta`,
`.slot__remove`, `.day-card__total`, `.planner-summary`, `.macro-bar`, `.macro-bar__track`,
`.macro-bar__fill`.

Nutrition: `.calc-card`, `.calc-grid`, `.result-panel`, `.bmi-scale`, `.bmi-marker`,
`.macro-card`, `.macro-ring` (conic gradient), `.formula-list`.

Auth: `.auth-layout`, `.auth-visual`, `.auth-card`, `.auth-tabs`, `.auth-form`,
`.auth-switch`, `.password-toggle`, `.strength`, `.strength__bar`, `.auth-note`.

Dashboard: `.dash-layout`, `.dash-sidebar`, `.dash-main`, `.dash-profile`, `.dash-nav`,
`.dash-stat`, `.dash-grid`, `.locked-state`.

Cart page: `.cart-layout`, `.cart-items`, `.checkout-form`, `.success-panel`, `.order-number`,
`.free-ship`, `.delivery-slots`.

> The CSS foundation agent owns the visual implementation. Page agents should use these
> classes and may add page-scoped classes prefixed with the page name (e.g., `.home-hero`).

---

## 4. `window.VERDANT_DATA` (+ Arabic overlay)

`assets/js/data.js` defines a frozen English source object (the pristine snapshot `i18n.js`
keeps before overlaying). When the stored language is Arabic, `i18n.js` replaces
`window.VERDANT_DATA` with a merged clone **before** `store.js`/`ui.js`/`layout.js`/page
scripts execute, so cards, modals, planner, search and dashboard all render Arabic content
through the same code paths. Merge rules (implemented in `i18n.js` `buildMergedData`):

- `meals` / `recipes` / `articles`: merged **by `id`** — Arabic fields (`name`, `description`,
  `ingredients`, `allergens`, `badge`, steps, body, …) replace the English ones; ids, prices,
  nutrition numbers and image paths stay English-sourced.
- `testimonials` / `team` / `faqs` / `values` / `timeline` / `stats`: merged **by index**.
- `brand`: shallow object merge (Arabic `tagline`, `hours`, `address`, `deliveryZones`;
  name/contact/socials stay English). `promos`: only `label` is overlaid per code.
  `meta`: never overlaid.
- Arabic-only top-level keys are kept; English-only keys fall back to the English clone.

The overlay itself is `window.VERDANT_DATA_AR` from `assets/js/data-ar.js` — to localise new
content, add fields there; never fork `data.js`. Shape (English):

```js
window.VERDANT_DATA = {
  brand: {
    name: "Verdant",
    tagline: "Eat well. Live rooted.",
    email: "hello@verdant.eg",
    phone: "+20 100 123 4567",
    whatsapp: "+20 100 123 4567",
    address: "14 Road 9, Maadi, Cairo, Egypt",
    hours: "Sun–Thu 8:00–22:00 · Fri–Sat 9:00–23:00",
    deliveryZones: ["Maadi", "Zamalek", "New Cairo", "Sheikh Zayed"],
    social: { instagram: "#", facebook: "#", tiktok: "#" }
  },
  meals: [ /* 16 */ ],
  recipes: [ /* 10 */ ],
  articles: [ /* 6 */ ],
  testimonials: [ /* 4 */ ],
  team: [ /* 4 */ ],
  faqs: [ /* 8 */ ],
  values: [ /* 4 */ ],
  timeline: [ /* 5 */ ],
  stats: [ /* 4 */ ],
  promos: {
    ROOTED20: { type: "percent", value: 20, min: 200, label: "20% off your first order" },
    WEEKLY10: { type: "percent", value: 10, min: 0, label: "10% off weekly orders" },
    FREEDEL:  { type: "delivery", value: 100, min: 0, label: "Free delivery" }
  }
};
```

### Meal schema

```js
{
  id: "m01",
  name: "Harvest Bowl",
  category: "bowls",              // breakfast | bowls | mains | salads | soups | wraps | snacks | drinks
  diets: ["vegan", "gluten-free"],// vegan | vegetarian | high-protein | gluten-free | low-carb | dairy-free
  image: "assets/images/food/meal-01.webp", // local set, see below
  price: 185,                     // EGP
  kcal: 520, protein: 18, carbs: 62, fat: 22,
  fibre: 11, sodium: 480,          // mg
  time: 25,                       // minutes
  description: "Roasted sweet potato, quinoa…",
  ingredients: ["Quinoa", "Roasted sweet potato", "…"],
  allergens: ["sesame"],
  badge: "Bestseller",            // optional
  featured: true                  // optional
}
```

### Recipe schema

```js
{
  id: "r01",
  name: "Harissa Honey Salmon",
  category: "mains",              // breakfast | bowls | mains | salads | soups | wraps | snacks
  tags: ["high-protein", "gluten-free"],
  image: "assets/images/food/meal-03.webp", // recipes reuse the local food set
  time: 25,
  servings: 2,
  kcal: 480, protein: 38, carbs: 28, fat: 24,
  description: "…",
  ingredients: [{ qty: "2", item: "salmon fillets (150 g each)" }, …],
  steps: ["…", "…"],
  tip: "…"
}
```

### Article schema

```js
{
  id: "a01",
  title: "The plate is a pattern, not a rule",
  category: "Nutrition",         // Nutrition | Habits | Sustainability | Kitchen
  excerpt: "…",
  readTime: 6,
  date: "2026-11-18",
  image: "assets/images/journal/article-01.webp",
  author: "Mariam El-Sayed",
  featured: true,
  body: [
    { type: "p", text: "…" },
    { type: "h", text: "Start with the plate" },
    { type: "quote", text: "…", cite: "…" },
    { type: "list", items: ["…"] }
  ]
}
```

Other arrays: `testimonials` (`{quote, name, area, rating}`), `team`
(`{name, role, bio, image}`), `faqs` (`{q, a}`), `values` (`{icon, title, text}`), `timeline`
(`{year, title, text}`), `stats` (`{value, label}`).

**Imagery rule (v4):** every food, journal and team photo is a local WebP file.

- Meals and recipes: `assets/images/food/meal-01.webp` … `meal-16.webp` (16 distinct 900×675
  WebP files, ~1.18 MB in total; recipes reuse meal photos).
- Journal articles: `assets/images/journal/article-01…06.webp` (6 files).
- Team portraits: `assets/images/team/nour|karim|salma|omar.webp` (4 files).
- Total referenced imagery is ~1.93 MB, down from ~3.7 MB before the WebP conversion (about
  48%). The JPEG masters remain in `assets/images/food/` unreferenced — never point data,
  pages or CSS at them.
- New photography goes in `assets/images/` as WebP and is referenced by relative path. Do not
  add remote image URLs; there are no `images.unsplash.com` requests in the shipped site.
- The three brand JPEGs (`hero-foods.jpg`, `hero-foods-sm.jpg`, `story-foods.jpg`) are the
  only photographic JPEGs still referenced, on the about/contact pages; `og-cover.jpg` is the
  social card. Everything else is WebP.

---

## 5. `window.VerdantStore`

IIFE, strict mode. Storage prefix `verdant.v1.`. Every read/write is wrapped in
`try/catch`; if `localStorage` is unavailable, fall back to an in-memory map. All mutating
methods dispatch a `CustomEvent` on `document` and return the new value where useful.

### Storage keys

`cart`, `favorites`, `savedRecipes`, `planner`, `targets`, `user`, `accounts`, `orders`,
`messages`, `subscribers`, `lastOrder`.

### API

#### Generic

- `VerdantStore.get(key, fallback)` / `set(key, value)` / `remove(key)`.
- `VerdantStore.on(eventName, handler)` — `eventName` without the `verdant:` prefix
  (`cart-change`, `favorites-change`, `planner-change`, `targets-change`, `auth-change`,
  `orders-change`).
- `VerdantStore.emit(eventName, detail)`.

#### Cart

- `cart.get()` → `[{ id, qty }]`
- `cart.add(id, qty = 1)` — clamps 1..10, ignores unknown meal ids.
- `cart.remove(id)`, `cart.setQty(id, qty)`, `cart.clear()`
- `cart.count()` → total quantity
- `cart.detailed()` → `[{ ...meal, qty, lineTotal }]`
- `cart.subtotal()` → number
- `cart.totals(code)` → `{ subtotal, delivery, discount, total, promo, freeThreshold: 500, remainingForFree }`
  - delivery 35 EGP, free at subtotal ≥ 500 or with `FREEDEL`.
  - promo applied only if subtotal ≥ promo.min.
- `cart.validatePromo(code, subtotal)` → `{ ok, promo, error }`

#### Favourites

- `favorites.get()` → `["m01", "r02"]`
- `favorites.has(id)`, `favorites.toggle(id)` → boolean (new state), `favorites.count()`
- `favorites.meals()` / `favorites.recipes()` → detailed arrays.

#### Planner

- `planner.DAYS = ["monday","tuesday","wednesday","thursday","friday","saturday","sunday"]`
- `planner.SLOTS = ["breakfast","lunch","dinner"]`
- `planner.get()` → `{ monday: { breakfast: "m01", lunch: null, dinner: "m05" }, … }`
- `planner.save(plan)`, `planner.clear()`
- `planner.setSlot(day, slot, mealId)`, `planner.removeSlot(day, slot)`
- `planner.addMeal(mealId, day?, slot?)` — if day/slot omitted, find the first empty slot.
- `planner.count()` → number of filled slots
- `planner.totals(plan?)` → `{ kcal, protein, carbs, fat, days, meals }`
- `planner.byDay(day, plan?)` → `{ breakfast: meal|null, lunch: meal|null, dinner: meal|null, totals }`
- `planner.generate(targetKcal = 2000, diet = "balanced")` → new plan object; fills all slots,
  matches diet when possible, avoids duplicates within a day, aims for target ±12%.
- `planner.save()` persists the current plan; `planner.get()` returns a deep copy.

#### Targets

- `targets.get()` → `{ kcal: 2000, protein: 150, carbs: 200, fat: 67, goal: "maintain",
  activity: "moderate", bmi: null, updated: null }`
- `targets.set(patch)` merges and dispatches `targets-change`.

#### Auth (demo)

- `auth.user()` → `{ name, email, joined, diet, phone } | null`
- `auth.isLoggedIn()` → boolean
- `auth.signUp({ name, email, password, diet })` → `{ ok, user?, error? }`
- `auth.signIn({ email, password })` → `{ ok, user?, error? }`
- `auth.update(patch)` → user
- `auth.signOut()`
- A demo account is seeded on first use: `demo@verdant.eg` / `verdant123`.
- Passwords are stored as a non-cryptographic demo hash. The login page must disclose that
  auth is simulated.

#### Orders / messages / newsletter

- `orders.list()` → newest first, `orders.add(order)` → saved order with generated
  `VRD-XXXXXX` id, `orders.get(id)`, `orders.clear()`.
- `messages.list()`, `messages.add({name,email,topic,message})` → saved with `ref`.
- `newsletter.subscribe(email)` → `{ ok, error? }`, `newsletter.list()`.

#### Promos

`VerdantStore.promos` exposes `VERDANT_DATA.promos`.
`VerdantStore.validatePromo(code, subtotal)` is an alias for `cart.validatePromo`.

---

## 6. `window.VerdantUI`

IIFE, strict mode. DOM helpers and shared markup factories.

### Core

- `icon(name, className = "")` → `<svg class="icon …"><use href="#i-name"/></svg>`.
- `escapeHtml(value)` → string.
- `formatEGP(number, { compact = false } = {})` → `"EGP 185"` (no decimals).
- `formatNumber(number)` → localised string with thousands separators.
- `debounce(fn, wait)`.
- `getParam(name)`, `setParam(name, value, { replace = true })` — query string helpers.
- `clamp(value, min, max)`.
- `copy(text)` → Promise<boolean>.
- `scrollLock(on)`.
- `onReady(fn)` — runs immediately if DOM is ready, else on `DOMContentLoaded`.

### Feedback

- `toast(message, type = "success", { duration = 3800 } = {})` — type `success|error|info`.
- `openModal({ title, content, className = "", onClose = null })` → `{ close, el }`.
  - Injected into `#modal-root`.
  - Handles backdrop click, Escape, focus trap, scroll lock, focus restore.
  - `content` may be an HTML string or a Node.
- `closeModal()`.
- `confirm({ title, message, confirmLabel = "Confirm", cancelLabel = "Cancel", danger = false })`
  → `Promise<boolean>`.
- `openMeal(mealId, { onAdd } = {})` — shared meal detail modal with nutrition, ingredients,
  allergens, quantity stepper, add-to-cart, add-to-planner. Returns the modal controller.
- `openDrawer()` / `closeDrawer()` (delegates to layout), `openSearch()` / `closeSearch()`.

### Markup factories

- `mealCard(meal, opts = {})` → HTML string. `opts`: `compact` (bool), `favorite` (bool),
  `add` (bool), `details` (bool), `index` (number for stagger), `className`.
  Markup must use the class contract and `data-*` hooks:
  `data-add-to-cart`, `data-open-meal`, `data-favorite`.
- `recipeCard(recipe, opts = {})` → HTML string with `data-open-recipe`, `data-favorite`.
- `articleCard(article, opts = {})` → HTML string with link to `journal.html#article-{id}`.
- `stars(rating)` → HTML string of 5 star icons with accessible label.
- `emptyState({ icon, title, text, action })` → HTML string.
- `skeletonCard()` — optional loading placeholder.
- `imageFallback(img)` — sets a branded gradient placeholder on error.

### Motion

- `observeReveals(root = document)` — IntersectionObserver adds `.is-visible` to `.reveal`.
  Automatically respects `prefers-reduced-motion`.
- `init()` — binds image fallbacks, scroll progress, reveal observer, and delegates
  `data-add-to-cart`, `data-favorite`, `data-open-meal`, `data-open-recipe` if layout.js has
  not already done so. (Layout.js should be the single owner of global delegation; UI exposes
  the functions.)

### Events

All store mutations emit:
`verdant:cart-change`, `verdant:favorites-change`, `verdant:planner-change`,
`verdant:targets-change`, `verdant:auth-change`, `verdant:orders-change`.
Detail payloads are documented in `store.js` comments.

---

## 7. `window.VerdantI18n` (i18n runtime)

IIFE, strict mode, loaded from `assets/js/i18n.js` in the order `data.js` → `data-ar.js` →
`i18n-dictionary.js` → `i18n-dictionary-eg.js` → `legal-i18n.js` (legal pages only) →
`i18n.js` → `store.js` → `ui.js` → `layout.js` → page script. It runs synchronously on load
so the Arabic overlay is in place before any other Verdant script sees `VERDANT_DATA`. No
`fetch`, no modules — works from `file://`.

### Language state

- Current language: `localStorage["verdant.lang"]`, `"en"` (default) or `"ar"`; read/written
  in `try/catch`, falling back to `"en"` when storage is unavailable. This key is owned by
  `VerdantI18n` only — `VerdantStore` knows nothing about it.
- `applyHtmlLang()` sets `<html lang="en|ar" dir="ltr|rtl" data-lang="en|ar">` and toggles
  the `.lang-ar` class. Markup is always authored as English/`lang="en"`.
- There is **no live re-translation back to English**. `setLang(next, { reload = true })`
  saves the choice, updates `<html>`, notifies `onChange` listeners, then reloads the page;
  every script re-renders from the correct data. Cart, favourites, planner, targets and auth
  persist in the store across the reload. With `{ reload: false }` and target `"ar"` it
  applies the overlay and refreshes the DOM in place instead (used by tests/tooling).

### API

- `VerdantI18n.lang()` → `"en" | "ar"`; `isRTL()` → boolean (`lang() === "ar"`).
- `setLang(next, options?)` → normalised `"en" | "ar"` (see reload behaviour above);
  `toggle()` → `setLang(lang() === "ar" ? "en" : "ar")`.
- `onChange(handler)` / `offChange(handler)` — handlers receive the new language; listener
  errors are swallowed so a bad listener cannot break the switch.
- `t(text, vars?)` — translate, then replace `{name}` placeholders from `vars`.
- `translate(text)` / `translateAttribute(text)` — text-node mode / attribute mode
  (`placeholder`, `aria-label`, `title`, `alt`, submit/button `value`); both no-op unless AR.
- `refresh(root)` — translate a subtree now (also runs on DOM ready and `window.load` in AR);
  guarded against re-entrancy, and one bad subtree never breaks the page.
- `data()` → active `VERDANT_DATA` (merged clone in AR, pristine English in EN);
  `applyData()` — force the overlay merge for the current language.
- `pageTitle()` — translated `<title>` in AR (exact dictionary hit for the stored English
  title, else the pattern engine); `refresh()` also translates
  `<meta name="description">` content. `og:*` meta is not rewritten.

The toggle click itself is delegated by `i18n.js` on `[data-lang-toggle]` (document-level
listener). `layout.js` only *renders* the toggles and keeps their label/accessible name
correct on first paint and across `auth-change`-style refreshes: English shows `ع` /
“Switch to Arabic”, Arabic shows `EN` / «التبديل إلى الإنجليزية».

### Data overlay merge

See §4. Summary: pristine English snapshot taken at load; in AR, `buildMergedData()` clones
it and overlays `VERDANT_DATA_AR` (by id for `meals`/`recipes`/`articles`, by index for
`testimonials`/`team`/`faqs`/`values`/`timeline`/`stats`, `label`-only for `promos`, shallow
merge for `brand`, `meta` untouched), assigning the result to `window.VERDANT_DATA` before
store/UI/layout/page scripts run. Switching back to EN (via reload) restores the pristine
object. If `VERDANT_DATA_AR` or the dictionary is missing, `warnOnce` logs one console
warning and the page continues in English — the site must never hard-fail on i18n setup.

### Translation engine (`VERDANT_I18N_DICT` + DOM walk)

Dictionary shape (`assets/js/i18n-dictionary.js`): `{ strings, patterns, attributes,
skipSelectors }`, where `patterns` is an ordered array of `{ re: RegExp, replace: string }`.

Per text node / attribute, in order:

1. **Exact match** on whitespace-normalised text in `strings` (attributes consult the
   `attributes` map first), including curly/straight apostrophe and quote variants.
2. **Anchored patterns** (`^…$` whole-string patterns, in dictionary order). When one fires,
   the trailing unanchored block still runs inside the result: weekday/month single words
   and the general EGP/kcal fallbacks (e.g. “Today · Sat 5 Dec”, `185 EGP` → `185 ج.م`).
3. **Longest-prefix segmentation**: long prose whose dictionary entries are wrapped-line
   fragments is assembled fragment-by-fragment (boundary-checked), with pattern translation
   per remaining segment and the trailing patterns applied at the end.
4. **Brandify post-process**: `Verdant`/`VERDANT` inside prose becomes `فيردانت` in Arabic
   output. The standalone wordmark never reaches the engine (skip selectors below).

Skippable values are returned untouched: empty/no-Latin strings, the bare word
`Verdant`/`verdant`, email addresses, phone-like numbers, URLs, bare domains, and
ALL-CAPS code/reference tokens (promo codes, `VRD-…`). Western digits are kept in Arabic.

DOM application: `refresh()` walks text nodes via `TreeWalker` plus elements matching
`[placeholder],[aria-label],[title],[alt],input[type=submit|button],button[value]`. Subtrees
matching the engine skip list are never touched — `script`, `style`, `code`, `pre`,
`textarea`, `.brand__word`, `.footer-wordmark`, `[data-no-i18n]`, `[data-lang-toggle]` —
plus any `skipSelectors` added by the dictionary. A `MutationObserver` (childList,
characterData, and the five attributes above) re-translates dynamically added/changed nodes
on a 40 ms debounce, which is how modals, toasts, drawer lines, picker cards and search
results rendered after load arrive in Arabic. Known limit: only strings the dictionary
recognises are translated — new UI copy **must** add dictionary/overlay entries (see
`AGENTS.md` Bilingual rules) or it will leak English into the AR UI.

### RTL ownership

Direction has exactly three owners; page CSS has none of them:

- **`assets/css/rtl.css`** (loads after `theme-market.css`): all `[dir="rtl"]` layout
  mirroring (drawer/mobile menu slide from the left, toast/back-to-top corner, breadcrumb
  separator, badge/favourite corners, select caret, input icons, planner remove button,
  BMI gauge mirrored as a unit with counter-flipped labels, home marquee/testimonial-track
  direction handling) and all Arabic typography keyed to `html[lang="ar"]` (Alexandria,
  `letter-spacing: 0` everywhere it would sever joins, line-height 1.8 body / 1.15–1.25
  headings). Specificity repeats the `body[data-page="…"]` prefix of the rules it overrides.
- **`assets/css/i18n.css`** (loads last): `.lang-switch` presentation, the Arabic desktop
  header fit (one-line nowrap nav at ≥901 px, tightened again at 901–1100 px), the ≤520 px
  header budget, and the ≤520 px RTL cart-actions fix. English (`dir="ltr"`) is untouched.
- **`theme-market.css`**: the `[lang="ar"]` font-token stacks only (Alexandria leads).

Everything already written with logical properties (`margin-inline-*`, `padding-inline-*`,
`inset-inline-*`, flex/grid direction) mirrors with no rule at all — new code must use them.
Print inherits direction from `dir` alone (planner week reads right-to-left; the two
physical leftovers are handled in `rtl.css` `@media print`).

---

## 8. `layout.js` responsibilities

Runs after `ui.js` (and therefore after `i18n.js`, so `VERDANT_DATA` is already merged for
the active language). Injects:

1. **Announcement bar** — dismissible, stored in `sessionStorage` under `verdant.announce`.
2. **Header** — brand, primary nav, search button, account link, cart button with badge,
   “Order now” CTA, mobile toggle. Active link via `body[data-page]`.
3. **Language toggles** — `[data-lang-toggle]` buttons in the header actions, the mobile
   menu (`.lang-switch--mobile`, with visible “Switch to Arabic” text) and the footer bottom
   (`.lang-switch--footer`). `layout.js` renders them and derives label + `aria-label` from
   `VerdantI18n.lang()` (falling back to `verdant.lang` / `<html lang>`); the click is handled
   by `i18n.js` (with a `layout.js` fallback that only runs if the API is unavailable, so one
   click can never toggle twice). Toggle subtrees are on the translator's skip list.
4. **Mobile menu** — full nav, account/cart links, contact block, close on Escape/scrim.
5. **Footer** — brand, newsletter mini form, link columns, contact, socials, legal.
6. **Cart drawer** — lines from `VerdantStore.cart.detailed()`, quantity steppers, remove,
   subtotal, free-delivery progress, “View basket” + “Checkout” links, empty state.
7. **Search overlay** — searches meals, recipes and articles from `VERDANT_DATA`; keyboard
   navigation (↑/↓/Enter), `Cmd/Ctrl+K` shortcut, Escape close. Results link to the right page.
8. **Scroll progress bar** and **back-to-top** button.
9. **Global delegated events**:
   - `[data-add-to-cart]` → add + toast + open cart drawer (unless `data-no-drawer`).
   - `[data-favorite]` → toggle + update `aria-pressed`/class + toast.
   - `[data-open-meal]` → `VerdantUI.openMeal(id)`.
   - `[data-open-recipe]` → `VerdantUI.openRecipe(id)` (implemented in ui.js).
   - `[data-open-cart]`, `[data-open-search]`, `[data-close-drawer]`, `[data-close-search]`.
   - Newsletter forms with `[data-newsletter]`.
10. Updates cart badge, account link label, active nav and language-toggle labels on
    `cart-change` / `auth-change`.
11. Adds `.is-scrolled` to header after 24 px.

### Header markup contract

```html
<div class="announcement" id="announcement">
  <div class="container announcement__inner">
    <p>Free delivery on your first order in Cairo · code <strong>ROOTED20</strong></p>
    <button class="announcement__close" data-close-announce aria-label="Dismiss announcement">…</button>
  </div>
</div>
<header class="site-header" id="siteHeader">
  <div class="container header-inner">
    <a class="brand" href="index.html" aria-label="Verdant home">
      <span class="brand__mark">[leaf svg]</span>
      <span class="brand__word">verdant</span>
    </a>
    <nav class="primary-nav" aria-label="Primary">
      <a href="menu.html" data-nav="menu">Menu</a>
      <a href="planner.html" data-nav="planner">Meal planner</a>
      <a href="nutrition.html" data-nav="nutrition">Nutrition</a>
      <a href="recipes.html" data-nav="recipes">Recipes</a>
      <a href="journal.html" data-nav="journal">Journal</a>
    </nav>
    <div class="header-actions">
      <button type="button" class="btn btn--ghost btn--sm lang-switch" data-lang-toggle aria-label="Switch to Arabic"><span data-lang-toggle-label aria-hidden="true">ع</span></button>
      <button class="icon-btn" data-open-search aria-label="Search">…</button>
      <a class="icon-btn account-link" href="dashboard.html" data-account-link aria-label="Account">…</a>
      <button class="icon-btn" data-open-cart aria-label="Open cart">…<span class="icon-btn__badge" data-cart-count>0</span></button>
      <a class="btn btn--primary btn--sm header-cta" href="menu.html">Order now</a>
      <button class="nav-toggle" data-toggle-menu aria-label="Open menu" aria-expanded="false">…</button>
    </div>
  </div>
</header>
```

`layout.js` may adjust the markup internally but must expose the same hooks.

### Footer markup contract

```html
<footer class="site-footer">
  <div class="container footer-grid">
    <div class="footer-brand">…brand + blurb + newsletter form…</div>
    <div class="footer-col">Explore (Menu, Planner, Nutrition, Recipes, Journal)</div>
    <div class="footer-col">Company (About, Contact, Careers, Press)</div>
    <div class="footer-col">Visit (address, hours, phone, email)</div>
  </div>
  <div class="container footer-bottom">© 2026 Verdant · Privacy · Terms · socials</div>
  <div class="footer-wordmark" aria-hidden="true">verdant</div>
</footer>
```

---

## 9. Page authoring rules

1. Use the shell exactly (including the fonts/theme/rtl/i18n/motion link order and the
   `data → data-ar → i18n-dictionary → i18n-dictionary-eg → (legal-i18n) → i18n → store →
   ui → layout → page → motion → pwa` script order). Only own the files assigned to you.
2. Do not edit `base.css`, `layout.css`, `components.css`, `theme-market.css`, `rtl.css`,
   `i18n.css`, `motion.css`, `fonts.css`, `data.js`, `data-ar.js`, `i18n-dictionary.js`,
   `i18n-dictionary-eg.js`, `legal-i18n.js`, `i18n.js`, `store.js`, `ui.js`, `layout.js`,
   `motion.js`, `pwa.js`, `sw.js` — request a change from the supervisor instead.
3. Page CSS starts with a comment header and scopes overrides under
   `.page-<name>` or `body[data-page="<name>"]`. Avoid styling bare element selectors.
   Never add `[dir="rtl"]` rules or raw hex to page CSS — mirroring lives in `rtl.css`,
   colours come from the tokens in §2.
4. Page JS is an IIFE with `"use strict";`, uses `VerdantUI.onReady`, no globals.
5. Use `const`/`let`, template literals, event delegation, and `textContent` for user input.
6. Escape any string interpolated into `innerHTML` with `VerdantUI.escapeHtml`.
7. All user-facing actions need feedback: toast, inline message, or state change.
8. No `alert`, `confirm`, `prompt`, inline `onclick`, `console.log` in production.
9. Every image needs `alt`, `width`, `height`; use `loading="lazy"` + `decoding="async"`
   below the fold, and eager + `fetchpriority="high"` only for the hero/above-fold brand image.
   Meal/recipe images come from `assets/images/food/*.webp`; journal/team images from
   `assets/images/journal/` and `assets/images/team/`. No remote image URLs.
10. **Bilingual:** author in English only, but every new user-facing string needs an Arabic
    path in the same change — a `data-ar.js` overlay entry for data content, or
    `strings`/`patterns`/`attributes` entries in `i18n-dictionary.js` for UI copy (or render
    through `VerdantI18n.t()`). Mark do-not-translate subtrees `[data-no-i18n]`; never
    translate the wordmark, promo codes, emails or references. Use logical CSS properties
    (`margin-inline-*`, `inset-inline-*`, `text-align: start`) so RTL mirrors for free.
11. Test at 320, 360, 390, 412, 768, 1024, 1280, 1440, 1600 and 1920 px, **in both
    languages (EN + AR/RTL)**, with keyboard only, and with reduced motion enabled.

---

## 10. Icon names

Available in `ui.js` sprite:

`leaf`, `arrow-right`, `arrow-left`, `arrow-up-right`, `chevron-down`, `chevron-right`,
`search`, `cart`, `user`, `menu`, `close`, `heart`, `plus`, `minus`, `check`, `clock`,
`flame`, `star`, `trash`, `calendar`, `sparkles`, `map-pin`, `mail`, `phone`, `whatsapp`,
`instagram`, `facebook`, `shield`, `recycle`, `truck`, `chef`, `printer`, `sliders`,
`google`, `quote`, `info`, `alert`, `bowl`, `apple`, `dumbbell`, `wheat`, `milk`, `fish`,
`sun`, `wallet`, `package`, `log-out`, `settings`, `edit`, `external`, `lock`, `eye`,
`eye-off`, `grid`, `list`.

---

## 11. Local development

```powershell
# from the project root
python tools/serve.py 5173
# open http://127.0.0.1:5173
```

`tools/serve.py` is a dependency-free standard-library server: it serves the repository root,
gzips HTML/CSS/JS/JSON/SVG/XML when the browser accepts it, sets production-like cache headers
(immutable for `?v=` assets, `no-cache` for HTML and `sw.js`) and explicit MIME types so
Windows does not mislabel `.js`/`.webmanifest`. Use it for Lighthouse, screenshots and any
performance claim. `python -m http.server 5173` still works but sends everything
uncompressed, which understates mobile performance by roughly 20 points (69–73 instead of
the verified 91 median on an idle host). No build step, no npm install. The site must also
work when opened directly from
`file://` (classic scripts, no `fetch` of local JSON, no ES modules); the service worker is
skipped there by design.

Language is stored in `localStorage["verdant.lang"]`; to force English in a test, set it to
`"en"` (or clear site data) and reload — the toggle reloads the page on every switch, and
cart/planner/auth state in `verdant.v1.*` is unaffected by language changes. All fonts now
resolve locally, so both Latin and Arabic type work offline/`file://`; without network the
page still uses the self-hosted WOFF2 files.

## 12. Service worker & offline (v8)

- **`sw.js`** — cache name `verdant-v8.0.0` (71 entries, 42 `?v=8` references); precaches the
  14 pages, the shared and per-page CSS/JS, all 10 WOFF2 font files (Clash Display 4,
  Satoshi 3, Alexandria 3), the manifest, favicon, PWA icons and `og-cover.jpg` (~1.4 MB).
  Navigation is network-first with a cache fallback and `/404.html`; same-origin assets are
  stale-while-revalidate, stored under query-free URLs and matched with `ignoreSearch` so
  `?v=8` never multiplies cache entries. Cross-origin requests are never intercepted.
  `skipWaiting` + `clients.claim`; old `verdant-*` caches are deleted on activate.
- **`assets/js/pwa.js`** — registers the worker only on `https:` or
  `localhost`/`127.0.0.1`, only after `load`, and then only in the first idle slot
  (`requestIdleCallback`, 3 s timeout; 2 s `setTimeout` fallback). The delay is deliberate:
  the ~1.4 MB precache used to race the hero/LCP resources on a first mobile visit.
- **Versioning** — this is release v4 with cache generation **v8** (`?v=8` in the pages,
  `CACHE_NAME = "verdant-v8.0.0"`, 71 entries). For the next content change bump to `?v=9` /
  `verdant-v9.0.0` in the same commit; never re-bump to v7 or v8. A stale version reference
  would serve the old file from an immutable cache.

## 13. Performance notes

- **Compression first.** The deployed hosts (Vercel/Netlify) gzip/brotli automatically; the
  local equivalent is `tools/serve.py`. Never certify performance from plain `http.server`.
- **Images.** All references are WebP; the home hero is preloaded with `fetchpriority="high"`;
  below-the-fold images use `loading="lazy"` + `decoding="async"` and explicit dimensions.
- **Fonts.** Self-hosted, preloaded (Clash Display 700, Satoshi 400/700), `font-display: swap`,
  subset `unicode-range` for Alexandria. No render-blocking third-party stylesheet.
- **CSS/JS.** Per-page CSS split, all scripts deferred, one shell bootstrap (parser-blocking,
  ~200 bytes) in `<head>`, no framework and no polyfill bundle.
- **Measured budget** (mobile, gzip preview, home, idle host): Performance **92/91/91 →
  median 91**, FCP 1.4 s, LCP 3.3–3.4 s, Speed Index 2.3–2.5 s, TBT 10–40 ms, CLS 0.
  Desktop 99 (QA preset). The mobile ≥ 90 gate is verified; journal/login accessibility was
  re-tested at 100/100/100 after the two fixes.
- **Regression guard.** The 14 pages × 10 widths (320–1920) × EN/AR sweep must stay at 0
  console errors, 0 horizontal overflow and one `h1` per page.

## 14. Definition of done

- HTML validates structurally (no unclosed tags, no duplicate IDs).
- Zero console errors/warnings (except the single guarded i18n missing-dictionary warning,
  which must never fire on a shipped page).
- No horizontal scroll at 320 px, in English or Arabic (sweep 320–1920).
- Keyboard: skip link, nav, filters, modals, drawer, forms, tabs, accordions, language toggle.
- All links resolve; no `href="#"` except documented demo links.
- `prefers-reduced-motion` respected in both languages.
- Bilingual: `<html lang dir>` correct per language; Arabic titles/meta, chrome, data-driven
  cards/modals/search/drawer and dynamic toasts translated; no English leftovers except
  wordmark, promo codes, emails, phones, URLs and order references; self-hosted fonts and
  Alexandria load from `assets/fonts/` with no 404s and no third-party request.
- Lighthouse through `python tools/serve.py 5173`: Performance **92/91/91 → median 91** mobile
  on an idle host (gate verified), desktop 99, Accessibility ≥ 95 (journal/login 100/100/100),
  Best Practices ≥ 95, SEO ≥ 90, CLS 0. Re-check the two post-QA a11y fixes: journal kicker
  contrast (≥ 4.5:1) and the sr-only footer `<h2>` preceding the footer h3 columns.
