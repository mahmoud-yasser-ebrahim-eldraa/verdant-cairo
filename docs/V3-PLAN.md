# V3 plan — Egyptian Arabic, motion, loading & professional finish

> **Historical document.** This was the v3 planning brief; it is kept for context and its
> page counts/version references are not current. See `docs/V4-REPORT.md` and `PLAN.md` §8
> Phase 5 for the shipped v4 state.

> Version 3 · 2026-12-05 · owner: supervisor, all implementation delegated to
> `opencode/tinsel-alpha-free#max` sub-agents.

This release makes the bilingual site feel like a real, finished product: Egyptian Arabic
copy, a sticky shell, a full motion system, splash/page transitions, skeletons, smooth
scroll, performance polish, PWA/SEO/legal completeness and final QA.

## 1. Goals

| Goal | Acceptance |
| --- | --- |
| Arabic reads Egyptian, not MSA | No `يُطهى/تُحضَّر/يمكنك/يرجى/اختر/موسمي/محلي/لدى` in visible Arabic; user examples rewritten |
| Sticky top bar | Header stays at `top: 0` on every page; menu filter bar sticks below it, no overlap |
| Motion system | Splash, page transitions, reveals, staggered cards, hover/press states, macro/BMI motion; reduced-motion safe |
| Loading states | Splash covers first paint; skeleton cards in grid containers; image shimmer; button loading states |
| Smooth scroll | Native CSS smooth scrolling + anchor offsets + scroll-linked reveals, no jank |
| Performance | Lighthouse performance ≥ 90 on home/menu; images/fonts preloaded/lazy-loaded; no CLS |
| Completeness | Privacy + Terms pages, PWA manifest/icons/offline, OG/Twitter/JSON-LD, deploy headers |
| Quality | EN/AR × 12 pages: 0 console, 0 overflow, Accessibility/SEO/Best Practices 100 |

## 2. Workstreams

### A — Egyptian Arabic copy (3 agents, parallel)

- **A1 `data-ar.js`** — rewrite every content string: meals, recipes, articles, testimonials,
  team, FAQs, values, timeline, stats, brand fields, promos. Natural dish names, not literal
  “بول الحصاد”. Follow `docs/ARABIC-STYLE.md`.
- **A2 `i18n-dictionary.js`** — rewrite Arabic values for UI chrome, long static copy,
  patterns and attributes. Keep keys/regex/placeholders unchanged.
- **A3 dynamic JS Arabic** — rewrite Arabic literals in `assets/js/pages/planner.js` and any
  other page JS; keep English branches and code intact.
- **A4 review** — a native-Egyptian review pass: scan MSA markers, read every long paragraph,
  check the user’s examples, ensure button labels fit at 360 px.

### B — Shell (1 agent)

- **B1 sticky header** — the current `.site-header` is `position: sticky` but its static
  `#site-header` wrapper is only 77 px tall, so it scrolls away. Fix the wrapper/containing
  block (e.g. `#site-header { display: contents; }`), keep the announcement static, make the
  header sticky at 0, and set the menu filter bar top to the real header height. Test every
  page at 0/300/1000 px, EN/AR, 1280/390.
- **B2 smooth anchors** — `html { scroll-behavior: smooth; }`, `scroll-padding-top`, and
  anchor handling in the motion layer; no wheel hijacking.

### C — Motion & loading (1 agent, global files)

- **C1 `motion.css` + `motion.js`**:
  - Splash screen: charcoal/orange brand panel, logo, animated line, “بنحضّر السفرة…”,
    fades after load (session-aware, max ~1.2s, skip on reduced motion).
  - Page transition: fade/wipe overlay on internal `.html` links; restore on back/forward.
  - Reveals: IntersectionObserver on sections, cards, headings, stats, macro bars, BMI marker,
    with stagger; no permanent hidden content without JS.
  - Hover/press micro-interactions: nav, cards, buttons, chips, gallery, footer.
  - Scroll progress + back-to-top polish.
  - Respect `prefers-reduced-motion`; animate transform/opacity only; use
    `animation-performance` rules.
- **C2 skeletons**: static skeleton cards inside empty grids (home/menu/recipes/journal/
  dashboard), image shimmer + fade-in, button loading states; no artificial long delays.
- **C3 smooth scroll**: native smooth scrolling + scroll-linked reveals; no heavy library.

### D — Professional finish (1 agent, after motion)

- **D1 legal** — `privacy.html`, `terms.html` bilingual via the dictionary; footer links.
- **D2 PWA** — `manifest.webmanifest`, 192/512 icons, `theme-color`, apple touch icon,
  `sw.js` cache of core pages/assets, offline fallback; registration guarded.
- **D3 SEO/social** — canonical, OG/Twitter with `assets/images/og-cover.jpg`, JSON-LD
  `Restaurant`/`LocalBusiness`, sitemap update, robots.
- **D4 deploy/perf** — `vercel.json` + `netlify.toml` headers/caching, `content-visibility`,
  `fetchpriority` on hero, preload fonts/hero, check CLS/LCP.
- **D5 performance skills** — install extra performance/web-vitals skills and apply their
  checklists.

### E — QA (supervisor + 1 agent)

- Bilingual 12 pages × 2 languages, 0 console/overflow, sticky header, splash/transitions,
  skeletons, smooth scroll, reduced motion, PWA install, forms, cart/checkout, planner,
  dashboard, privacy/terms, Lighthouse accessibility/SEO/best practices = 100 and
  performance ≥ 90.
- Update `PLAN.md`, `README.md`, `AGENTS.md`, `docs/QA-CHECKLIST.md`, screenshots.

## 3. File ownership

| Agent | Files |
| --- | --- |
| A1 content | `assets/js/data-ar.js` |
| A2 UI copy | `assets/js/i18n-dictionary.js` |
| A3 dynamic JS | `assets/js/pages/planner.js` (+ Arabic literals in page JS only) |
| B shell | `assets/css/layout.css`, `assets/css/pages/menu.css`, small `layout.js` if required |
| C motion | `assets/css/motion.css`, `assets/js/motion.js` (new); HTML links added by D |
| D finish | `privacy.html`, `terms.html`, `manifest.webmanifest`, `sw.js`, icons, `assets/images/og-cover.jpg`, `vercel.json`, `netlify.toml`, all HTML heads |
| E QA | any file, coordinated after the others |

## 4. Order

1. Write style guide + plan (this doc).
2. Spawn A1, A2, A3, B, C in parallel.
3. After C, spawn D (needs motion files) and the performance-skills install.
4. After A/B/C/D, spawn E final QA; supervisor reviews Lighthouse, screenshots, Arabic scan.
5. Update docs, commit, summarize.

## 5. Out of scope

- Real payments, real auth/backend, delivery routing, CMS.
- Full custom wheel-hijacking smooth-scroll library (native smooth scrolling is intentional:
  accessible, fast, no jank).
- Arabic URLs/hreflang paths (language remains a localStorage toggle).
