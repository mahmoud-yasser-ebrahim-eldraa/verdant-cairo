# Verdant — screenshots

High-quality presentation captures of the current v4 build (cache v8). All images are PNG,
**2× device scale**, captured in reduced-motion mode so no splash, transition or reveal
artifacts appear. **No screenshot contains the word “Demo”.**

## Desktop — 1440×900 (2880×1800 output)

| File | Page / state | What it shows |
| --- | --- | --- |
| `desktop-01-home-ar.png` | Home, Arabic | Hero, reviewed tagline and eyebrow, circular plate, price card, delivery chip, trust row |
| `desktop-02-home-en.png` | Home, English | The same hero in the English source language |
| `desktop-03-menu-ar.png` | Menu, Arabic | Sticky filter bar (search, calorie range, category/diet chips) + meal cards |
| `desktop-04-planner-ar.png` | Planner, Arabic, generated | A full seven-day plan (21 meals) with per-slot calories/protein and swap/remove controls |
| `desktop-05-nutrition-ar.png` | Nutrition, Arabic, results | Daily target, BMR/TDEE, BMI band, macro split, water and fibre targets |
| `desktop-06-recipes-ar.png` | Recipes, Arabic | Recipe library with category/diet filters and cards |
| `desktop-07-journal-ar.png` | Journal, Arabic | Featured essay, category filters, “6 قصص” count and reading grid |
| `desktop-08-about-ar.png` | About, Arabic | Story hero, brand line, local stats and kitchen note |

## Phone — 390×844 (780×1688 output)

| File | Page / state | What it shows |
| --- | --- | --- |
| `mobile-01-home-ar.png` | Home, Arabic | Mobile hero with wrapped delivery chip above the price card |
| `mobile-02-menu-ar.png` | Menu, Arabic | Sticky filter bar, full-width calorie slider, chip arrow affordance and stacked cards |
| `mobile-03-planner-ar.png` | Planner, Arabic | Generated week in the phone day-card layout |

## Tablet — 834×1112 (1668×2224 output)

| File | Page / state | What it shows |
| --- | --- | --- |
| `tablet-01-home-ar.png` | Home, Arabic | Tablet hero split and the price/delivery composition |
| `tablet-02-menu-ar.png` | Menu, Arabic | Wrapped filter chips (all visible) and the two-column card grid |

## What is intentionally not captured

The login, dashboard, checkout, contact and legal pages all contain explicit **demo** notices.
They are part of the real product but are excluded from this presentation set to satisfy the
“no Demo screenshot” requirement. The same applies to the “Demo” labels in the account area.

## Capture recipe

```text
Browser: Chrome (Playwright)
Server:  python tools/serve.py 5173
Mode:    reducedMotion = reduce, locale ar-EG / en-GB
Scale:   deviceScaleFactor = 2
Wait:    network idle + 0.5 s; toasts allowed to expire on generated/result screens
Code:    /tmp script (not shipped) — the source pages are the single source of truth
```
