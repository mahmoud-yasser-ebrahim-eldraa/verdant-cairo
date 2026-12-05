---
name: verdant-showcase
description: "Use when presenting, documenting or onboarding someone to the Verdant project: the idea, target audience, technology, what was built, the real problems found during QA and how they were solved, plus the high-quality screenshot set. Not for editing the live site."
---

# Verdant — project showcase skill

This folder is the **case study / visual portfolio** for Verdant. It does not change the
running site. Use it to explain the project, prepare a portfolio entry, or give a new agent
the full context before touching the code.

Read the deeper narrative in [`CASE-STUDY-AR.md`](CASE-STUDY-AR.md) (Arabic) and the
screenshot index in [`SCREENSHOTS.md`](SCREENSHOTS.md).

## Project in one line

A bilingual (EN/AR, RTL) static site for a fictional Cairo healthy-food company: menu,
cart/checkout, weekly meal planner, nutrition calculator, recipes, journal, brand story,
account demo and legal pages — built with no framework, no bundler and no backend.

## Idea

Verdant is a chef-crafted, nutritionist-balanced food brand with a kitchen in Maadi and
delivery to Maadi, Zamalek, New Cairo and Sheikh Zayed. The site should make a first-time
visitor trust the food and order or plan a week in minutes. It is a front-end showcase:
accounts, orders, plans and newsletter sign-ups live in `localStorage` and are clearly
labelled as a demo.

## Audience

- Busy Cairo professionals, 25–40, who want to eat well without planning every meal.
- Health-conscious students who want transparent calories, macros and prices.
- Families ordering weekly bundles.
- New clients evaluating the brand through story, sourcing and social proof.

Jobs to be done: “eat well without thinking every day”, “know the calories and protein
before ordering”, “get a week plan I can edit”, “trust that the food is real and fresh”.

## Stack

| Layer | Choice |
| --- | --- |
| Front-end | HTML + CSS + classic JavaScript (IIFE), no framework, no bundler |
| Build | None — the files are the product |
| Content | `data.js` (English) + `data-ar.js` (Arabic overlay by id/index) |
| State | `store.js` over `localStorage` (cart, favourites, planner, targets, auth, orders, newsletter) |
| i18n | `i18n.js` + dictionary strings/patterns/attributes + MutationObserver |
| Design | Market theme: off-white/charcoal/orange/amber, circular food photography |
| Fonts | Clash Display + Satoshi + Alexandria variable, all self-hosted WOFF2 |
| Images | Local WebP: 16 meals, 6 journal covers, 4 team portraits |
| PWA | `sw.js` + manifest; registration after load + idle; cache v8 |
| Preview | `tools/serve.py` — stdlib gzip server with production-like headers |
| QA | Playwright, Lighthouse, deterministic Arabic copy extractor |

## What was built

- 14 pages: home, menu, cart, planner, nutrition, recipes, journal, about, contact,
  login, dashboard, 404, privacy, terms.
- 16 meals, 10 recipes, 6 articles, 8 FAQs, 4 team members, 4 testimonials.
- Menu search/filter/sort, meal modal, favourites, basket; demo checkout with promo codes,
  delivery slots and order history.
- 7-day × 3-meal planner with auto-generation, swapping, totals, save and print.
- BMI/BMR/TDEE nutrition calculator with macro, water and fibre targets.
- Recipe library, article reader, brand story, contact form, FAQ, demo auth/dashboard.
- Full EN/AR parity, RTL, self-hosted fonts, local images, offline PWA.

## Problems found and how they were solved

| Problem | Solution | Result |
| --- | --- | --- |
| Google Fonts was render-blocking | Alexandria variable self-hosted; all third-party font links removed | Zero external font requests |
| Header injected after first paint shifted the hero 113px | `#site-header:empty` reserves height + tiny head bootstrap for dismissed announcement | CLS 0.137 → **0** |
| Splash delayed the page reveal | 650ms splash; page-enter/hero start underneath; LCP image never faded | Faster SI, hero fully opaque at reveal |
| Service-worker precache raced the hero image | Register on `load` + `requestIdleCallback` (2s fallback) | 1.4MB precache off the critical path |
| 3.7MB of remote/JPEG imagery | Local WebP for meals, journal and team | **1.93MB** (~48% smaller) |
| Mobile Lighthouse 65–73 on uncompressed Python | `tools/serve.py` gzip + critical-path fixes | **92/91/91 → median 91**, desktop 99 |
| Arabic hero overlapped at 1920px | `line-height: 1.3`, max font `5.2rem`, fluid clamp | 2 lines at 1280/1440, 3 at 1920, no overlap |
| Menu calorie slider only 43–85px wide | Calorie field spans the filter row; 44px hit area | 216px at 360, 246 at 390, 268 at 412 |
| Page jumped while dragging the slider | Render deferred to release/change; `overflow-anchor: none` | scrollY stable during drag |
| Filter chips hidden in silent scrollers | Wrap ≤1024; arrow buttons + directional fade ≤720; results meta line | Every chip reachable |
| Primary touch targets 38–40px | Header 46px hit areas; 44px for clear/save/chips/password/demo | No primary target below 44px |
| English leaked into Arabic in nutrition results, journal reader, cart | `VerdantI18n.t()` templates, patterns, attributes, textarea exception | 0 English leftovers in the tested flows |
| Journal kicker 4.32:1; login heading order skipped h2 | `#A84306` = 5.47:1; injected `<h2 class="sr-only">Footer</h2>` | Accessibility 100/100/100 |
| Stale CSS during review | Cache v8 + hard-refresh/unregister instructions | Current version consistent |

## Results

- Mobile Lighthouse: **92 / 91 / 91 → median 91** (FCP 1.4s, LCP 3.3–3.4s, SI 2.3–2.5s,
  TBT 10–40ms, **CLS 0**). Desktop **99**.
- Accessibility / Best Practices / SEO: **100** on audited pages; journal and login
  re-tested at 100/100/100 after the fixes.
- Functional QA: **74/74** flows, 0 console errors, 0 overflow, 0 broken images.
- Arabic scan: 14 pages, 0 MSA/rejected phrases; copy deck 2,330 values, 0 unaccounted.
- Responsive sweep: 14 pages × 10 widths (320–1920) × EN/AR, 0 horizontal overflow.

## Screenshots

High-quality 2× captures in [`screenshots/`](screenshots/), indexed in
[`SCREENSHOTS.md`](SCREENSHOTS.md). **No screenshot contains the word “Demo”**; login,
dashboard, checkout and legal pages are intentionally excluded because they carry demo
notices.

## Run / repo

```powershell
cd E:\Verdant-Cairo
python tools/serve.py 5173
# http://127.0.0.1:5173
```

- Public repo: <https://github.com/mahmoud-yasser-ebrahim-eldraa/verdant-cairo>
- Deeper reports: `docs/V4-REPORT.md`, `docs/QA-LIGHTHOUSE-V4.md`,
  `docs/FUNCTIONAL-QA-V4.md`, `docs/responsiveness-check-2026-12-05.md`.
- Brand and copy guide: `skills/verdant-brand/`.
- Operator guide: `AGENTS.md`.

## Boundaries

- This folder is documentation/skill material, not part of the deployed site.
- Do not rewrite project history or claim metrics that are not in the QA reports.
- The English copy is frozen as published; the Arabic copy is the reviewed Egyptian
  version. They are intentionally not literal mirrors.
- The site is a demo; keep the demo disclosures in the actual pages even though the
  presentation screenshots avoid the word.
