# Design pivot — "Market" direction

> **Status: Implemented (v2 — Market & bilingual, 2026-12-05).** This document now records
> the shipped surface, not a proposal. Where the original plan below differs from the code,
> the code wins: final fonts are **Clash Display + Satoshi** (self-hosted) with **Alexandria**
> for Arabic — also self-hosted since v4, not the Plus Jakarta Sans/Manrope pairing floated in
> §2 — and the palette table in §1 has been updated to the exact values in
> `assets/css/theme-market.css`.
> Implementation files: `assets/css/fonts.css`, `assets/css/theme-market.css`,
> `assets/css/rtl.css`, `assets/css/i18n.css`, `assets/css/motion.css`, `assets/js/i18n.js`,
> `assets/js/i18n-dictionary.js`, `assets/js/data-ar.js`, `assets/fonts/*.woff2`,
> `assets/images/food/meal-01…16.webp`. Load order on every page:
> `fonts.css` → `base/layout/components` → page CSS → `theme-market.css` → `rtl.css` →
> `i18n.css` → `motion.css`; scripts `data.js` → `data-ar.js` → `i18n-dictionary.js` →
> `i18n-dictionary-eg.js` → `(legal-i18n.js)` → `i18n.js` → `store.js` → `ui.js` → `layout.js`
> → page script → `motion.js` → `pwa.js`.
>
> **V4 update (2026-12-05):** every image is local WebP (meals, journal, team), every font is
> self-hosted WOFF2 (Alexandria included), and Lighthouse is **verified at a 91 mobile median**
> on an idle host, with journal/login accessibility re-tested at 100/100/100. The v8 pass
> re-scaled the Arabic home H1 to `clamp(2.8rem, 4.8vw, 5.2rem)` / `line-height: 1.3` so
> Alexandria no longer overlaps at 1920 px. See `docs/V4-REPORT.md`.

The client wanted the visual language to move from the quiet cream/forest editorial style to a
bold, modern food-commerce look closer to the two supplied references:

1. **foodbar** — white canvas, black logo, huge plate on a charcoal block, dark product cards
   with circular food photos, vertical side labels, red/orange accents.
2. **faco** — off-white rounded canvas, bold black + light sans headline, orange "Buy Now"
   pill, charcoal panel with a giant circular bowl, floating produce, amber info card,
   pastel/circular category chips.

The product remains Verdant. We are changing the **surface**, not the content or flows.

---

## 1. Palette

| Token | Shipped value (`theme-market.css`) | Use |
| --- | --- | --- |
| `--bone` | `#F6F3EE` | page canvas |
| `--cream` | `#FFFFFF` | alternate canvas (remapped to white) |
| `--paper` | `#FFFFFF` | cards |
| `--ink` | `#111111` | text |
| `--ink-soft` | `#3D3A35` | secondary text |
| `--muted` | `#716C63` | meta |
| `--forest` | `#1D1D1D` | charcoal dark blocks (was green) |
| `--forest-deep` | `#111111` | deepest dark |
| `--leaf` | `#F26A1B` | orange (remapped; was green) |
| `--sage` | `#C9C0B2` | warm gray |
| `--lime` | `#FFE9D2` | peach highlight |
| `--terracotta` | `#F26A1B` | primary orange |
| `--terracotta-dark` | `#C24E0A` | orange hover |
| `--sun` | `#FFC83D` | amber highlight |
| `--line` | `rgba(17,17,17,.14)` | borders |
| `--line-strong` | `rgba(17,17,17,.3)` | strong borders |

Market-owned extras: `--market-orange-bright #FF8A3D` (orange on dark),
`--market-peach #FFF1E2`, `--market-charcoal #1D1D1D`, `--market-amber #FFC83D`.

Green is no longer a brand surface. It may appear only in tiny success states.

## 2. Typography (final shipped fonts)

- Display: **Clash Display** 400–700 (self-hosted WOFF2 in `assets/fonts/`, loaded by
  `assets/css/fonts.css` with `font-display: swap`; the theme uses 700 for headlines),
  tight tracking (`-.03em` to `-.05em`).
- Body: **Satoshi** 400/500/700 (self-hosted WOFF2, same stylesheet).
- Arabic: **Alexandria** 300–800 variable, self-hosted WOFF2 (`alexandria-arabic`,
  `alexandria-latin`, `alexandria-latin-ext`) declared in `fonts.css` with `unicode-range`
  subsets; leads both token stacks under `html[lang="ar"]`; Arabic copy carries no Latin
  letter-spacing. No Google Fonts request.
- Headlines are bold, compact and high-contrast. Use lowercase or sentence case for hero
  statements; avoid long serif italics (the legacy `.serif-italic` class now renders bold
  Clash Display in orange, not an italic serif).
- Eyebrows: uppercase Satoshi 700, letter-spacing `.18em`, orange-dark (Latin only).
- Prices: Clash Display 700, orange or black depending on surface.

> Superseded proposal: Plus Jakarta Sans / Manrope were considered during the pivot and
> were **not** shipped.

## 3. Shell

- **Announcement bar:** near-black, white text, orange promo code.
- **Header:** white, black wordmark, black nav, orange active underline, orange "Order now"
  pill, orange cart badge, black icons.
- **Language toggle:** pill (`ع` in EN / `EN` in AR) in the header actions, mobile menu
  and footer bottom — persisted in `localStorage["verdant.lang"]`, switching reloads the
  page into Arabic with full RTL mirroring (`rtl.css`) and Arabic typography (Alexandria).
- **Footer:** near-black, white text, orange column headings, outlined giant wordmark.
- **Buttons:** pill radius. Primary orange with white text and soft orange glow; secondary
  white with black border; dark black pill for contrast.
- **Inputs:** white, 1–1.5px black border, orange focus ring.
- **Chips:** white with black border; active orange with black text.

## 4. Hero (home)

Asymmetric split, reference 2 energy:

- Left: eyebrow, huge bold headline ("Eat well. **Live rooted.**"), short lede, orange
  "Order now" + black/white secondary, proof row (meals, rating, packaging).
- Right: charcoal rounded panel (#1C1C1C), a huge **circular** plate image overflowing the
  panel, floating amber chips, an orange price/rating card, and a couple of floating produce
  shapes.
- Add a thin vertical side label ("fresh · local · daily") on desktop, like reference 1.
- The plate should be a top-down bowl photo with a dark/neutral background. Use
  `assets/images/food/meal-01.webp` (salad on black plate) or `meal-03.webp` (salmon).

## 5. Product cards

The signature component:

```text
┌──────────────────────┐
│      ( ● plate )     │  ← circular image overlaps card top
│  BADGE          ♡    │
│                      │
│   Harvest Bowl       │
│   520 kcal · 18g     │
│   EGP 185      [Add] │
└──────────────────────┘
```

- Card: charcoal `#232323`, radius 28px, no border, white text.
- Image: 160–180px circle, white 6px border, shadow, positioned above the card top.
- Title: white, 800, centered.
- Meta/desc: warm gray `#C9C4BC`.
- Price: amber/orange, 800.
- Add: orange pill with white text.
- Favourite: white circle with black heart; active heart orange.
- Grid rows need ~64–80px top margin for the overlapping circles.

Recipe/article cards stay light for readability: white, black title, orange category chip,
warm-gray meta, 3/2 or round image.

## 6. Page accents

- **Menu:** off-white page, sticky filter bar white, dark food cards, orange active chips.
- **Planner:** white day cards, off-white empty slots, orange add/remove, dark summary panel.
- **Nutrition:** white calculator, charcoal result panel, orange macro rings.
- **Recipes:** light editorial, orange tags, white recipe cards; featured recipe on a charcoal
  block.
- **Journal:** light paper, bold black titles, orange category chips, dark featured card.
- **About/Contact:** white/off-white sections, charcoal stats/CTA bands, orange accents.
- **Cart:** white line items, charcoal summary card with amber total, orange checkout.
- **Login:** charcoal visual panel + white form card, orange tabs/buttons.
- **Dashboard:** charcoal sidebar, orange active state, white stat cards, white content.
- **404:** oversized black/orange numerals on off-white.

## 7. Imagery (as shipped)

- Prefer top-down plates on dark or neutral surfaces; circular crops should read as plates.
- The local set shipped under `assets/images/food/` (`meal-01.webp` … `meal-16.webp`,
  900×675 WebP, ~1.18 MB total) is used for every meal and recipe image in `data.js`
  (recipes reuse meal photos). No remote meal/recipe images.
- Journal article (6) and team (4) images are local WebP too:
  `assets/images/journal/article-01…06.webp` and `assets/images/team/*.webp`. There is no
  remote Unsplash request anywhere on the site.
- The JPEG masters remain in `assets/images/food/` unreferenced; total referenced imagery is
  ~1.93 MB, down from ~3.7 MB before the WebP conversion (~48% smaller).
- `assets/images/hero-foods.jpg` / `hero-foods-sm.jpg` remain brand assets (used on the
  story/contact pages); the home hero uses the circular plate from the local WebP set.
- AI image generation was unavailable (billing) at pivot time, so licensed Unsplash imagery
  was localised and converted instead. The client can supply owned brand photography later
  and we swap paths in `data.js` — the `assets/images/` filenames are the contract.

## 8. Acceptance criteria (met in v2)

- [x] Every page loads the shipped fonts (`fonts.css`: Clash Display + Satoshi + Alexandria,
      all self-hosted) + `theme-market.css` after its page CSS, then `rtl.css`, `i18n.css`
      and `motion.css`, in that order.
- [x] Header is white with black nav and orange CTA; footer is charcoal.
- [x] Home hero is the asymmetric dark-panel + circular plate composition.
- [x] Meal cards are dark with circular image, white title, orange price/CTA.
- [x] Bilingual release shipped with the pivot: EN/AR toggle + persistence, Arabic data
      overlay and DOM translation, RTL mirroring, Arabic titles/meta (see
      `docs/ARCHITECTURE.md` §7 and `docs/QA-CHECKLIST.md` §13).
- [x] No horizontal overflow at 320px (verified in EN and AR during the v4 QA sweep, 320–1920).
- [x] Contrast AA, focus-visible orange, reduced motion preserved.
- [x] No console errors; all pages 200.
- [x] The overall first impression matches the references: bold, warm, high-contrast,
      food-forward, not a quiet editorial site.
