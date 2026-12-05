# Responsiveness check — menu filter bar (2026-12-05)

Focused fix pass for the three menu-page bugs reported by the client (Arabic first):

1. the "Max calories" range was 3–73 px wide on phones;
2. dragging it while scrolled re-rendered the grid on every step and moved the viewport;
3. filter chips sat inside silent horizontal scrollers, so the last categories/diets were invisible.

Scope: **menu page only**. Files changed — `assets/css/pages/menu.css`, `assets/js/pages/menu.js`.
No shared CSS/JS, dictionary, `data-ar.js`, `motion.*`, `layout.*`, or other pages were touched.
Test build: `python -m http.server 5173` + Chrome (`C:\Program Files\Google\Chrome\Application\chrome.exe`) via `playwright-core` 1.49, scripts in `%TEMP%\verdant-rwd`. These are layout/behaviour checks only (no performance claims); Lighthouse numbers must be measured through `python tools/serve.py 5173`.

---

## 1. What changed

### 1.1 Calorie range now spans its control (CSS only)

* `≤720 px`: `.menu-filter-top` becomes a two-column grid with **explicit areas** — search and sort share row 1, the calorie field spans row 2:
  ```css
  grid-template-columns: minmax(0, 1fr) minmax(150px, 46%);
  grid-template-areas: "search sort" "calories calories";
  ```
  `.menu-calories` keeps its `1fr auto` split (range + value pill), so the range now gets the whole bar width minus the ~81 px pill.
* The visible "Sort" label becomes screen-reader-only at `≤1024 px` (same `for`/`id` association, just clipped) so the select row stays 44 px tall.
* `#menu-max-calories` gets `min-height: 44px` at `≤720 px` (6 px track stays centred, thumb unchanged) — the slider is now a real touch target.
* `901–1100 px`: the calorie column floor was raised (`minmax(280px, 320px)`) so the 3-column tablet layout keeps a usable range instead of the old 163–177 px.
* `601–900 px` keeps the two-column top row (range 363–499 px).

### 1.2 No viewport movement while filtering (JS + CSS)

* `input` on the range now only paints the output and `aria-valuetext`.
* Rendering is **deferred**: `pointerdown` on the slider sets `rangeDragging`; while dragging nothing is queued. The grid re-renders on `pointerup`/`pointercancel`, on `change` (thumb release, keyboard commit) and on `blur` if something is pending. Outside a drag a 200 ms debounce (`scheduleCalorieRender`) coalesces rapid `input` events.
* `overflow-anchor: none` on `.menu-results`, `.menu-grid` and on `body[data-page="menu"]` — no scroll anchor is chosen inside or below the re-rendered grid, so the browser cannot "keep" a card/footer in place.
* If an explicit commit really does make the document shorter than the current scroll (unavoidable clamp), `settleResultsView()` moves the viewport once, to the results heading below the sticky bar, instead of leaving the reader at the page bottom. Never called during a drag.

### 1.3 Chips are discoverable

* **≤1024 px**: the category/diet rows **wrap** (`.menu-chip-row { flex-wrap: wrap; overflow: visible }`) and take the full row width (`.menu-chip-shell { flex: 1 1 100% }`). All chips are visible; the `Category`/`Diet` labels step aside and gap/padding tighten so the row only gains a second line when the words genuinely need it (Arabic at 1024 still fits one line).
* **≤720 px**: the rows scroll again, but with a visible affordance:
  * `menu.js` wraps each row in `.menu-chip-shell` and injects round 44×44 **previous/next buttons** (`#i-arrow-left` / `#i-arrow-right`, mirrored by `rtl.css`); only the direction that still has chips is shown (`has-overflow` / `at-start` / `at-end` classes).
  * A **directional edge fade** is applied with `mask-image` (26 px), only on the overflowing side, direction computed from `getComputedStyle(row).direction` — no `[dir="rtl"]` rules in page CSS, no gradient that breaks when the sticky bar turns white.
  * A trailing `::after` spacer (2.6 rem) keeps the **last chip clear of the button** at the end of the scroll.
  * The row itself becomes `tabindex="0"` while it overflows (labelled by its existing `aria-label="Filter by category/diet"`), so keyboard users can focus it and scroll with arrows, and screen readers get one labelled control instead of two duplicate buttons. The arrow buttons are pointer-only (`aria-hidden`, no tab stop) — **no new UI strings, no dictionary edits**.
  * State updates on `scroll` (rAF-throttled), `ResizeObserver` on the row and first chip, and `resize`.
* Result count + "Clear all" move out of the sticky bar into a `.menu-results-meta` line above the grid at `≤1024 px` (returned to the diet row above 1024). This is what keeps the phone bar at 247 px instead of ~293 px.
* Short landscape (`max-height: 560px` and `≤900 px`): the bar stops being sticky so it cannot cover half a 390×500 viewport.

---

## 2. Measurements (menu, Arabic and English)

Viewport 844 px tall unless noted. `slider` = rendered width of `#menu-max-calories`; `bar` = sticky filter bar height; `overflow` = `documentElement.scrollWidth − innerWidth`.

| Width | Slider AR / EN | Bar AR / EN | Doc overflow AR/EN | Cat chips AR (visible/scroll) | Diet chips AR | Chip height | Buttons / row focus |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 320 | 176 / 190 | 247 / 247 | 0 / 0 | 280 / 972 (scroll) | 280 / 709 | 44 | next shown, row focusable |
| 360 | **216 / 230** | 247 / 247 | 0 / 0 | 320 / 972 (scroll) | 320 / 709 | 44 | next shown, row focusable |
| 390 | **246 / 260** | 247 / 247 | 0 / 0 | 350 / 972 (scroll) | 350 / 709 | 44 | next shown, row focusable |
| 412 | 268 / 282 | 247 / 247 | 0 / 0 | 372 / 972 (scroll) | 372 / 709 | 44 | next shown, row focusable |
| 768 | 363 / 378 | 310 / 257 | 0 / 0 | 707 / 707 wrap (AR 2 lines) | 707 / 707 | 44 | no overflow → no buttons |
| 1024 | 213 / 227 | 198 / 196 | 0 / 0 | 942 / 942 wrap (1 line) | 942 / 942 | 44 | no overflow → no buttons |
| 1440 | 203 / 217 | 203 / 200 | 0 / 0 | 1243 / 1243 | 981 / 981 | 38* | no overflow → no buttons |

\* Above 1024 px the desktop chip sizing (38 px) is unchanged. At every tested width the last chip is reachable: either all chips are wrapped into view, or the row scrolls to `scrollWidth − clientWidth` with the button (verified: AR 0 → −224/−256/−280/−298; EN 0 → 224/256/280/298, with `prev` appearing and `next` disappearing at the end).

Old vs new (Arabic, same viewport):

| Width | Slider before → after | Bar before → after |
| --- | --- | --- |
| 360 | 43 → **216 px** (5.0×) | 287 → 247 px |
| 390 | 73 → **246 px** (3.4×) | 287 → 247 px |
| 786 | 380 → 380 px | 249 → 310 px (chips now wrap and are all visible) |
| 1024 | 213 → 213 px | 188 → 198 px |

Bar height note: **≤190 px is not reachable** at 390 px while keeping 44 px touch targets. The irreducible stack is search 44 + range block 65 (label 17 + 4 + 44) + category row 52 + diet row 52 + bar padding 22 ≈ 235 px, before the count/clear line (46 px, now moved to the results heading) and the sort select. 247 px is 29 % of a 844 px viewport (was 34 %); in landscape the bar is non-sticky.

---

## 3. Slider / scroll behaviour

Dragging the thumb from 700 → 450 kcal at 390×844 (mouse and CDP touch), AR and EN:

| Scroll target | scrollY during drag (4 samples) | scrollY after commit | Result |
| --- | --- | --- | --- |
| 1000 | 1000 / 1000 / 1000 / 1000 | 1000 | unchanged |
| 2500 | 2500 / 2500 / 2500 / 2500 | 2500 | unchanged |
| 4000 | 4000 / 4000 / 4000 / 4000 | 4000 | unchanged (doc still 6823 px AR / 6629 px EN) |

The grid does **not** re-render mid-drag (card count stays 16 during the gesture, drops to 9 only after release). Keyboard: `ArrowLeft` commits each step immediately (700 → 690 → 680 → 670 → 660 with the count updating). Touch: `touchstart/move` paints only the output, `touchend` commits (`?max=450`).

When the commit genuinely shortens the document past the current scroll (e.g. 768×1024 at scrollY 4000: document 3997 px), the clamp is unavoidable; `settleResultsView()` then places the results heading below the bar (measured final scrollY 630, EN 603) — documented behaviour, only on explicit commit.

Empty state / reset: `?q=zzzz` → 0 cards, empty panel with "مفيش أطباق ماشية مع الفلاتر دي", count "0 of 16"; "Clear filters" restores 16 cards, 700 kcal, empty query, focus moved to the search input, no overflow.

---

## 4. Transitions

| Behaviour | Up to 720 | 721–1024 | 1025+ |
| --- | --- | --- | --- |
| Chip rows | single line, scroll + arrow buttons + edge fade | wrapped, all chips visible | single line, no overflow (1100 AR tightens gap/padding so it still fits) |
| Top filter row | search + sort on row 1, range full width on row 2 | search full width, range + sort below | search + range + sort in one 3-column row (2 columns ≤900) |
| Sort label | visually hidden (sr-only) | visually hidden (sr-only) | visible |
| Count / Clear all | results meta line | results meta line | inside the filter bar |
| Bar height | 247 | 257 (EN) / 310 (AR, chips wrap) | 200–203 |

The 721/1024 boundary was verified at 720, 721, 768, 786, 834, 900, 1024, 1025, 1100: no clipped chip, no document overflow at any of them.

---

## 5. Screenshots

Directory: `C:\Users\MSI\AppData\Local\Temp\verdant-rwd\shots\` (test artefacts, not committed).

Before / after, Arabic, filter bar:
- 360: `menu-filter-before-360-ar.png` / `menu-filter-after-360-ar.png`
- 390: `menu-filter-before-390-ar.png` / `menu-filter-after-390-ar.png`
- 786: `menu-filter-before-786-ar.png` / `menu-filter-after-786-ar.png`
- 1024: `menu-filter-before-1024-ar.png` / `menu-filter-after-1024-ar.png`

Sticky/scrolled state and top row:
- `menu-filter-sticky-390-ar.png`, `menu-filter-sticky-390-en.png` (both arrows + fade while stuck)
- `menu-filter-top-360-en.png`, `menu-filter-top-390-en.png`

"Before" shots are produced by injecting a revert stylesheet + moving the count back into the bar, so they reproduce the shipped layout rather than a hand-made mock.

Other widths were verified numerically by `final.js` (`final-matrix.json`), not screenshotted.

---

## 6. Remaining issues / risks

1. **Phone bar is 247 px, not ≤190 px.** As shown above, the target is arithmetically impossible with 44 px filter targets and both chip rows visible; the count/clear line was moved to the results heading to get as close as possible. On 844 px-tall phones this is 29 %; on short landscape the bar is not sticky.
2. **Arabic at 768–900 px** wraps the category row to a second line (bar 310 px) because the Arabic category labels need ~972 px. English fits on one line (257 px). Showing every chip was prioritised over bar height in that band; if a shorter bar is required there, the alternative is the scroll affordance, which re-hides chips.
3. **Count / "Clear all" move out of the bar at ≤1024 px** (results meta line). Intentional design change; `aria-live` announcement and keyboard order are preserved. Above 1024 they are back in the bar.
4. **Arrow buttons are pointer-only.** They are `aria-hidden` with no tab stop; the row is a labelled focusable scroll region, so keyboard/screen-reader users scroll natively. Chosen to avoid untranslated labels (dictionary files were out of scope).
5. **320 px**: search field is ~120 px wide (placeholder truncated) and the Arabic range is 176 px (target ≥180 was specified for 360). 360–430 px meet or exceed the targets.
6. **>1024 px chips stay 38 px tall** (desktop sizing); the 44 px rule applies to the tablet/phone layout.
7. **Pre-existing, untouched**: the sticky bar stops sticking near the very end of `<main>` (e.g. 1024×768 at scrollY 4000 the bar starts sliding under the header as `main` ends). It predates this change and is unrelated to filtering.
8. `overflow-anchor: none` is applied only to `body[data-page="menu"]`; other pages keep default anchoring.
9. **Breakpoints.** This fix adds two boundaries beyond the shared 1100/900/720/520 ladder — `1024 px` (chips wrap in the tablet band, count/clear move to the results heading) and `max-height: 560px` (bar not sticky in short landscape). Both are scoped to `body[data-page="menu"]` and were required by the 721–1024 wrapping behaviour; they do not affect other pages.

Cross-page regression was sampled earlier in this pass (14 pages × 390/768/1024/1440 × AR/EN: 112 loads, zero console errors, one `h1` each, no horizontal overflow). The two final sort-select tweaks only affect `menu.css` at ≤520 px; the menu page was re-verified after them. Final cross-device QA is delegated to the QA pass as requested.
