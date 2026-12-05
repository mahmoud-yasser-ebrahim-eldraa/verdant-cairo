# Verdant

**Eat well. Live rooted.**

Verdant is a complete, static front-end for a fictional Cairo healthy-food company. It
started life as a single-page “Healthy Food” demo and was rebuilt into a multi-page product
with a real menu, shopping basket, weekly meal planner, nutrition calculator, recipe library,
editorial journal and demo account area.

Version 2 shipped the **Market & bilingual** surface (off-white/white, charcoal blocks,
orange/amber accents, circular plate cards) with a full English/Arabic switch and RTL layout.
Version 3 added the motion system, the legal pages and the PWA/SEO shell. Version 4 is the
**performance, local-media & Arabic copy** pass: every food, journal and team photo is now
WebP served from this repository, every font (Alexandria included) is self-hosted, mobile
Lighthouse is **verified at a 91 median** on an idle host, all 26 Arabic copy-review
recommendations are applied, the post-QA copy/touch fixes landed, both accessibility
blockers are fixed and re-tested at 100/100/100, and the Arabic home hero was re-scaled so its
lines no longer collide at 1920 px.

No framework. No build step. No backend. No third-party fonts, images or JS libraries.
Open it and it works (the only external embed is the lazy OpenStreetMap iframe on the contact
page).

![Verdant home page](docs/screenshots/home-en.png)

## Highlights

- **14 pages** — home, menu, planner, nutrition, recipes, journal, about, contact, cart,
  login, dashboard, a custom 404, plus the privacy policy and terms of service.
- **Working menu** — 16 meals, live search, category/diet/calorie filters, sorting, meal
  detail modals, favourites and shareable filter URLs. The filter bar is usable at 320 px:
  a full-width calorie slider, wrapping chips on tablet, and scrollable chip rows with arrow
  buttons and an edge fade on phones.
- **Basket & checkout** — persistent cart, quantity controls, promo codes, free-delivery
  threshold, delivery slots and a simulated order flow that writes to order history.
- **Weekly meal planner** — 7 days × 3 meals, meal picker, live calorie/macro totals,
  one-click balanced plan generation, save and print.
- **Nutrition calculator** — BMI, BMR (Mifflin-St Jeor), TDEE, goal-adjusted calories and
  macro targets that can be sent straight to the planner.
- **Recipe library** — 10 recipes with filters, ingredient checklists, servings scaling,
  favourites and print-friendly recipe cards.
- **Editorial journal** — 6 long-form articles with a readable modal, categories and deep links.
- **Demo account** — sign up/sign in, profile editing, saved plan, favourites, order history.
- **Bilingual EN/AR** — header, mobile-menu and footer language toggle; remembered in
  `localStorage` (`verdant.lang`); `<html lang dir>` updates, RTL layout mirrors, and page
  titles/meta, chrome copy and data content render in Arabic. The Arabic copy has been
  reviewed line by line (2,330 values, 0 unaccounted), and the six functional QA copy blockers
  (meal modal, cart, nutrition, journal reader, placeholders) are fixed.
- **Design system** — Market theme (off-white/white canvas, charcoal blocks, orange/amber),
  self-hosted Clash Display headlines + Satoshi body + Alexandria for Arabic, custom icons,
  46×46 header hit areas and 44 px primary touch controls, responsive layout, reduced-motion
  support and accessible components.
- **Fully local media** — 16 meal/recipe photos, 6 journal covers and 4 team portraits, all
  WebP under `assets/images/`. Referenced imagery now weighs about 1.93 MB, down from ~3.7 MB
  (roughly 48% lighter); the JPEG masters stay on disk, unreferenced. The brand hero/story
  JPEGs (`hero-foods.jpg`, `hero-foods-sm.jpg`, `story-foods.jpg`) remain for the about and
  contact sections.
- **Self-hosted fonts** — Clash Display, Satoshi and Alexandria ship as WOFF2 in
  `assets/fonts/`. There is no Google Fonts request, no font CDN and no preconnect to any
  third party. English pages never request Alexandria; Arabic pages load the Alexandria
  subsets they need (Arabic first).
- **Zero dependencies** — plain HTML, CSS and JavaScript; works from `file://` too. The
  service worker (offline cache, `verdant-v8.0.0`, 71 entries; next bump v9) is registered only over `http(s)`, after
  the page has loaded and the browser is idle.

## Screenshots

Captured from a local server (`python tools/serve.py 5173`):
For the full case study, stack notes, problems/solutions and high-quality 2× screenshot set
(**no “Demo” images**), see [`skills/verdant-showcase/`](skills/verdant-showcase/README.md).

![Verdant home — English](docs/screenshots/home-en.png)

![Verdant home — Arabic (RTL)](docs/screenshots/home-ar.png)

![Verdant menu — Arabic (RTL)](docs/screenshots/menu-ar.png)

![Verdant dashboard — Arabic (RTL)](docs/screenshots/dashboard-ar.png)

## Quick start

```bash
# Python 3 — gzip + production-like cache headers (recommended)
python tools/serve.py 5173        # http://127.0.0.1:5173

# Plain fallback (no compression)
python -m http.server 5173

# or Node
npx serve .
```

Open <http://localhost:5173>. `tools/serve.py` is a dependency-free standard-library server
that gzips HTML/CSS/JS and sends production-like cache headers, because
`python -m http.server` serves everything uncompressed: mobile Lighthouse then reports
roughly 69–73 instead of the verified 91 median the same build reaches on an idle host when
compressed. Vercel and Netlify compress automatically.

You can also open `index.html` directly, though a local server is recommended for clean URLs
and the browser’s storage APIs. The service worker is intentionally skipped on `file://`.

## Demo account

```
email:    demo@verdant.eg
password: verdant123
```

Or create a new account from `login.html`. Authentication, orders, planner data and newsletter
sign-ups are simulated with `localStorage`; no data leaves the browser. The EN/AR language
choice is stored separately under `verdant.lang` and survives reloads and page changes.

## Project structure

```text
.
├── index.html … terms.html   # 14 pages (incl. privacy.html, terms.html, 404.html)
├── assets/
│   ├── css/          # fonts, base, layout, components, pages, theme-market, rtl, i18n, motion
│   ├── fonts/        # self-hosted Clash Display + Satoshi + Alexandria (WOFF2)
│   ├── images/       # brand imagery, food/ (16 WebP), journal/ (6 WebP), team/ (4 WebP), icons
│   └── js/           # data, data-ar, dictionaries, i18n, store, UI, layout, motion, PWA, pages
├── docs/             # architecture, page specs, QA checklist, design pivot, reports, screenshots
├── skills/           # 35 curated open-source agent skills + verdant-brand (project-owned)
├── tools/            # serve.py — gzip preview server for performance QA
├── AGENTS.md         # guide for AI contributors
└── PLAN.md           # product plan and delivery phases
```

## Design & engineering notes

- **Content-first.** All menu, recipe and article content lives in `assets/js/data.js`, so
  the UI stays consistent and easy to update.
- **One state layer.** `assets/js/store.js` owns cart, favourites, planner, targets, auth and
  orders; pages listen to `verdant:*` events.
- **One shell.** `assets/js/layout.js` injects the header, footer, cart drawer, search
  palette and mobile menu on every page — including the language toggle in the header,
  mobile menu and footer. The `<head>` reserves the shell height (`#site-header:empty`) and a
  tiny inline bootstrap applies the dismissed-announcement state before first paint, so the
  hero never jumps when the markup arrives.
- **Bilingual runtime.** `assets/js/i18n.js` + the dictionaries translate static and
  dynamically added DOM copy (exact strings, patterns, attributes, a `MutationObserver` for
  late-rendered nodes) and merge the Arabic data overlay (`assets/js/data-ar.js`) into
  `VERDANT_DATA` before any page script runs. Switching language saves `verdant.lang`,
  updates `<html lang dir>`, and reloads so every script re-renders in that language.
- **Fonts.** Clash Display 400–700, Satoshi 400/500/700 and Alexandria 300–800 are all
  self-hosted WOFF2 (`assets/css/fonts.css` → `assets/fonts/`), with `font-display: swap` and
  `unicode-range` subsets for Alexandria. Nothing is fetched from Google Fonts.
- **Images.** Every food, journal and team photo is local WebP:
  `assets/images/food/meal-01…16.webp` for meals and recipes,
  `assets/images/journal/article-01…06.webp`, `assets/images/team/*.webp`. The brand
  hero/story JPEGs remain for the about/contact sections.
  `index.html` preloads the hero plate with `fetchpriority="high"`; everything below the fold
  is lazy.
- **Performance.** Mobile Lighthouse **92 / 91 / 91 → median 91** on an idle host through
  `tools/serve.py` (gate verified): FCP 1.4 s, LCP 3.3–3.4 s, Speed Index 2.3–2.5 s, TBT
  10–40 ms, CLS 0; desktop 99 (QA preset). CSS is split per page, scripts are deferred, and
  service-worker precaching is deferred to idle so it never races the hero.
- **Accessibility.** Semantic landmarks, keyboard-operable overlays, visible focus,
  `aria-live` toasts, labelled forms and reduced-motion fallbacks — in both languages,
  with RTL mirroring owned by `assets/css/rtl.css`. The two post-QA audit findings (journal
  kicker contrast, footer heading order) are fixed; journal and login score 100/100/100.

Read [`AGENTS.md`](AGENTS.md) and [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) before
changing shared code. The v4 pass is recorded in [`docs/V4-REPORT.md`](docs/V4-REPORT.md).

## Credits

- Fonts: [Clash Display](https://www.fontshare.com/fonts/clash-display) and
  [Satoshi](https://www.fontshare.com/fonts/satoshi) via Fontshare, self-hosted as WOFF2 in
  `assets/fonts/`; [Alexandria](https://fonts.google.com/specimen/Alexandria) (SIL OFL),
  also self-hosted in `assets/fonts/` as a 300–800 variable font with Arabic, Latin and
  Latin-ext subsets. No font is loaded from a third-party host at runtime.
- Meal and recipe photography: the local WebP set in `assets/images/food/` (16 images; the
  JPEG masters remain alongside, unreferenced by the site). Journal article and team
  portraits: local WebP copies of Unsplash photos in `assets/images/journal/` and
  `assets/images/team/`, credited to [Unsplash](https://unsplash.com) contributors. No
  remote Unsplash URL is requested by the site.
- Agent skills: 35 curated open-source skills in [`skills/`](skills/README.md), with upstream
  sources and licenses recorded in [`skills/SOURCES.md`](skills/SOURCES.md). The
  project-owned [`skills/verdant-brand/`](skills/verdant-brand/SKILL.md) brand and Arabic
  copy brief sits beside them and is not part of that count.
- Original “Healthy Food” concept: the starting project in this workspace.

## License

Code: MIT. Imagery: local food, journal and team files (Unsplash License). Fonts under their
Fontshare / SIL OFL licenses. Skill files retain their upstream licenses.
This is a portfolio/demo project; the brand, people, addresses and claims are fictional.
