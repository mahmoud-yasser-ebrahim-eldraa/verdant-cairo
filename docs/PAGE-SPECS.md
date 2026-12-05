# Page specifications

> **V4 update (2026-12-05).** The binding shell is now `docs/ARCHITECTURE.md` §1 — this file
> keeps the page-by-page intent, not the full head/script contract. Current state: **14
> pages** (the 12 below plus `privacy.html` and `terms.html`, which use the same shell with
> `data-page="privacy"` / `"terms"` and no page script); food, journal and team photography is
> local WebP; fonts (Clash Display, Satoshi, Alexandria) are self-hosted; CSS adds
> `theme-market.css` →
> `rtl.css` → `i18n.css` → `motion.css` after the page stylesheet; scripts run `data.js` →
> `data-ar.js` → `i18n-dictionary.js` → `i18n-dictionary-eg.js` → `(legal-i18n.js)` →
> `i18n.js` → `store.js` → `ui.js` → `layout.js` → page script → `motion.js` → `pwa.js`, all
> with `?v=8` (next bump v9). Measure performance through `python tools/serve.py 5173`, not plain
> `http.server`. See `docs/V4-REPORT.md` for the release evidence.

Every page uses the shared shell and design system. Read `AGENTS.md` and
`docs/ARCHITECTURE.md` first. The agent that owns a page may create only the files listed
under "Owns". Do not edit shared files.

Common requirements for every page:

- `<body data-page="…">` matching the page key.
- Shared shell placeholders exactly as documented in `ARCHITECTURE.md`.
- One `<h1>`; semantic `<main id="main">`, sections with headings.
- `<meta name="description">`, Open Graph title/description, canonical path.
- `<link rel="stylesheet" href="assets/css/fonts.css?v=8">`, `base.css`, `layout.css`,
  `components.css`, then the page stylesheet, then `theme-market.css`, `rtl.css`,
  `i18n.css`, `motion.css`.
- Script order at the end of `<body>`: `data.js`, `data-ar.js`, `i18n-dictionary.js`,
  `i18n-dictionary-eg.js`, `i18n.js`, `store.js`, `ui.js`, `layout.js`, page script,
  `motion.js`, `pwa.js` (all `?v=8`).
- All internal links use relative paths (`menu.html`, not `/menu.html`).
- All images have `alt`, `width`, `height`; below-the-fold images add `loading="lazy"` +
  `decoding="async"`, the hero/above-fold brand image is eager with `fetchpriority="high"`.
  Food, journal and team photos point at a local WebP file under `assets/images/`; the brand
  hero/story JPEGs are the only photographic exceptions.
- Use `VerdantUI.icon("name")` for icons, `VerdantStore` for state, `VerdantUI.toast` for feedback.
- Empty states must be designed, not blank.
- Escape user strings before injecting HTML.

---

## 1. Home — `index.html`

**Owns:** `index.html`, `assets/css/pages/home.css`, `assets/js/pages/home.js`

### Sections
1. **Hero** — split editorial layout.
   - Eyebrow: “Seasonal · Local · Chef-crafted”.
   - H1: “Eat well. **Live rooted.**” (italic serif accent on the second phrase).
   - Copy: one short paragraph about chef-crafted meals and Cairo delivery.
   - Primary CTA → `planner.html` (“Build my week”), secondary → `menu.html` (“Explore the menu”).
   - Hero visual: shipped as the circular plate `assets/images/food/meal-01.webp` inside the
     charcoal panel (preloaded, `fetchpriority="high"`); `hero-foods.jpg` /
     `hero-foods-sm.jpg` remain brand assets for the story/contact pages.
   - Trust row: 12,000+ meals served · 4.9/5 average rating · 100% recyclable packaging.
2. **Value marquee** — repeating strip: Seasonal produce · Balanced macros · Local farms ·
   Zero-waste packaging · Chef-crafted · Delivered daily. Pause on hover, reduced-motion safe.
3. **Featured menu** — “This week’s favourites”, 4 meal cards (2×2 or 4-up) from
   `VERDANT_DATA.meals.filter(m => m.featured)`. Each card supports add-to-cart and details.
   “View full menu” link.
4. **Why Verdant** — 4 numbered value cards with icons (Sourced close, Balanced by design,
   Ready when you are, Better packaging).
5. **How it works** — 3 steps: “Tell us your goals” → “Pick your meals” → “We cook, you live.”
   Each with oversized numeral and a link/CTA.
6. **Planner feature** — split section with a miniature week grid (static preview from
   `VerdantStore.planner.get()` or a sample), calorie ring, and CTA to `planner.html`.
7. **Nutrition teaser** — “Numbers you can trust” with 3 macro stats and CTA to
   `nutrition.html`. Optional mini slider that previews a calorie target.
8. **Testimonials** — 3-card carousel/grid from `VERDANT_DATA.testimonials`; include rating,
   quote, name, area. Controls must work with keyboard and reduced motion.
9. **Journal preview** — latest 3 articles from `VERDANT_DATA.articles`, linking to
   `journal.html#article-id`.
10. **Newsletter** — email field with validation; `VerdantStore.subscribe(email)`; success
    message and toast; no page reload.

### Behaviour
- Add-to-cart buttons use `data-add-to-cart="<mealId>"` and `VerdantStore.cart.add`.
- Details buttons open the shared meal modal from `VerdantUI.openMeal`.
- Newsletter rejects invalid emails and duplicates with a friendly message.
- Reveal-on-scroll for sections using `.reveal` + `VerdantUI.observeReveals()`.

---

## 2. Menu — `menu.html`

**Owns:** `menu.html`, `assets/css/pages/menu.css`, `assets/js/pages/menu.js`

### Structure
1. Compact page hero: eyebrow “The menu”, H1 “Good food, made easy.”, season note
   (“Winter menu · updated weekly”), and two stats (16 dishes · 7 dietary paths).
2. Sticky filter bar (below header) containing:
   - Search input with icon and clear button.
   - Category chips: All, Breakfast, Bowls, Mains, Salads, Soups, Wraps, Snacks, Drinks.
   - Diet chips/select: Vegan, Vegetarian, High protein, Gluten-free, Low carb, Dairy-free.
   - Max calories range (250–700, step 10) with live value.
   - Sort select: Recommended, Price: low to high, Price: high to low, Calories: low to high,
     Protein: high to low.
   - “Clear all” button and live result count.
3. Responsive meal grid (1 / 2 / 3 / 4 columns). Cards include image, badge, favourite heart,
   name, description, kcal · protein · time, price in EGP, “Add” and “Details”.
4. Empty state with illustration/icon, message, and clear-filters button.
5. “Can’t decide?” CTA band linking to planner.
6. Meal detail modal content is rendered by `menu.js` inside `VerdantUI.openModal`:
   image, tags, description, full nutrition grid (kcal, protein, carbs, fat, fibre, sodium),
   ingredients, allergens, quantity stepper, add-to-cart, “Add to planner” (uses
   `VerdantStore.planner.addMeal(id)` or opens day/slot picker), and a note about delivery.
7. Read URL query `?category=bowls&diet=vegan&q=…` on load and update the URL when filters
   change (`history.replaceState`). This makes filters shareable.

### Behaviour
- Debounce search by 150 ms.
- Filters combine with AND; diet chips are multi-select (a meal must include every selected tag).
- Favourites toggle via `VerdantStore.favorites.toggle(id)` and persist.
- Cart badge updates through a `verdant:cart-change` custom event dispatched by the store.
- Modal closes on Escape, backdrop click and close button; focus returns to the trigger.

---

## 3. Planner — `planner.html`

**Owns:** `planner.html`, `assets/css/pages/planner.css`, `assets/js/pages/planner.js`

### Structure
1. Page hero: eyebrow “Meal planner”, H1 “Your week, planned.”, copy, and saved-state note.
2. Control panel:
   - Daily calorie target number input (default 2,000, range 1,200–3,600).
   - Diet select (Balanced, Vegetarian, Vegan, High protein, Gluten-free).
   - “Generate my week” primary button, “Clear week” ghost button, “Print” icon button.
   - Target summary: kcal/protein/carbs/fat from `VerdantStore.targets.get()` or defaults.
3. Week grid: 7 day cards (Mon–Sun) × 3 slots (Breakfast, Lunch, Dinner).
   - Empty slot: dashed surface with plus icon and “Add breakfast”.
   - Filled slot: thumbnail, name, kcal, remove button. Clicking opens picker for that day/slot.
   - Day footer: daily kcal total and a tiny progress bar.
4. Weekly summary rail/card:
   - Total kcal, average/day, protein/carbs/fat totals.
   - Macro bars vs targets with percentage labels.
   - “Saved” indicator; “Save plan” button; “Reset” button.
   - A note: “Plans are saved to this browser.”
5. Meal picker modal:
   - Title “Pick a breakfast for Monday”.
   - Search, category filter appropriate to slot, list/grid of meals with kcal/protein and
     “Choose” buttons. Show selected state. Empty state.
6. Footer CTA band: “Need a hand?” link to nutrition calculator.

### Behaviour
- `VerdantStore.planner.get()` returns `{ monday: { breakfast, lunch, dinner }, … }`.
- `setSlot(day, slot, mealId)`, `removeSlot`, `clear`, `save`, `totals`.
- Auto-generate:
  - Choose meals matching the selected diet (fallback to all if insufficient).
  - Fill 21 slots with variety; avoid repeating the same meal twice in a day.
  - Aim for target ±10%; it is acceptable to prioritise realistic slots over exact calories.
  - Show a toast summarizing the plan (“21 meals · 1,980 kcal/day”).
- Print: `window.print()`; print CSS hides nav, controls, footer and drawer, and lays out
  the week as a clean 7-column grid.
- Guard against empty data gracefully.

---

## 4. Nutrition — `nutrition.html`

**Owns:** `nutrition.html`, `assets/css/pages/nutrition.css`, `assets/js/pages/nutrition.js`

### Structure
1. Hero: “Know your numbers. Not your guilt.” + short explanation.
2. Calculator card (two columns):
   - Inputs: sex (radio cards), age, height (cm), weight (kg), activity level (select with
     descriptions), goal (Lose / Maintain / Gain radio cards).
   - Unit toggle Metric/Imperial (optional; metric is required).
   - “Calculate my targets” primary button. Reset link.
   - Validation messages inline; no alert().
3. Results panel (hidden until calculated):
   - BMI number, category, horizontal scale with marker.
   - BMR, TDEE, target kcal (goal-adjusted: lose −15%, maintain 0%, gain +10%).
   - Macro cards: protein 30%, carbs 40%, fat 30% (grams + kcal).
   - Water target (35 ml/kg) and fibre target (14 g per 1,000 kcal).
   - “Use these targets in my planner” → save via `VerdantStore.targets.set(...)`, toast,
     then `window.location.href = "planner.html"`.
   - Disclaimer: educational, not medical advice.
4. “How we calculate” accordion (Mifflin-St Jeor BMR, activity multipliers, macro split).
5. “What balance looks like” — 3 cards (protein, fibre, fats) with practical tips.
6. CTA band to menu/planner.

### Behaviour
- Formulas:
  - BMR (male) = 10w + 6.25h − 5a + 5
  - BMR (female) = 10w + 6.25h − 5a − 161
  - Activity multipliers: sedentary 1.2, light 1.375, moderate 1.55, active 1.725, athlete 1.9.
  - BMI = kg / (m²); categories: <18.5 under, 18.5–24.9 healthy, 25–29.9 over, ≥30 obese.
- Round calories to nearest 10, macros to nearest gram.
- Persist the last result in `sessionStorage` and restore on reload.
- Results animate in (respect reduced motion); numbers count up optionally.

---

## 5. Recipes — `recipes.html`

**Owns:** `recipes.html`, `assets/css/pages/recipes.css`, `assets/js/pages/recipes.js`

### Structure
1. Hero: “Cook it yourself.” + count of recipes + note about 30-minute weeknight recipes.
2. Filter bar: search, category chips (All, Breakfast, Bowls, Mains, Salads, Soups, Wraps,
   Snacks), tag chips (Vegan, High protein, Gluten-free), max time select (15/30/45 min).
3. Recipe grid with image, time, servings, kcal, tags, save button, “View recipe”.
4. Featured recipe banner (first recipe), editorial layout.
5. Empty state + clear filters.
6. Recipe modal:
   - Hero image, title, description, time, servings, nutrition.
   - Ingredient list with checkboxes; “servings” stepper (1–4) that scales numeric quantities
     where possible (e.g., “1 cup” ×2 → “2 cups”; keep non-numeric items unchanged).
   - Steps as ordered list with numbers; “cook mode” checkbox strikethrough.
   - “Save recipe” and “Print recipe” buttons.
7. CTA band to menu (“Rather have us cook?”).

### Behaviour
- Favourites via `VerdantStore.favorites.toggle(recipe.id)`; saved recipes appear in dashboard.
- Search matches name, description, tags and ingredients.
- Modal scroll lock, focus trap, Escape close.
- Print CSS shows only the recipe being printed.

---

## 6. Journal — `journal.html`

**Owns:** `journal.html`, `assets/css/pages/journal.css`, `assets/js/pages/journal.js`

### Structure
1. Editorial masthead: “The Verdant journal” + intro + category chips
   (All, Nutrition, Habits, Sustainability, Kitchen).
2. Featured article: large split card with image, category, title, excerpt, read time, author.
3. Article grid (remaining articles), 2–3 columns.
4. Article reader modal: title, meta, hero image, body sections with headings, pull quote,
   author card, related articles (2).
5. Newsletter CTA.
6. Deep link support: `journal.html#article-a02` opens that article on load.

### Behaviour
- Category filter + search (optional but recommended).
- Article body is rendered from `VERDANT_DATA.articles[].body` which is an array of
  `{ h, p }`; support `quote` and `list` blocks if present.
- “Back to journal” closes the modal without leaving the page.
- Reading time and dates come from data.

---

## 7. About — `about.html`

**Owns:** `about.html`, `assets/css/pages/about.css`, `assets/js/pages/about.js` (light)

### Sections
1. Hero: “Food with roots.” + story copy; `story-foods.jpg` with torn edge.
2. Manifesto: large editorial statement + two paragraphs + signature (“The Verdant kitchen”).
3. Stats band: 12k meals, 14 local farms, 92% plant-forward menu, 0 single-use plastic.
4. Values: 4 cards (Seasonal first, Radical transparency, Fair to farmers, Waste nothing).
5. Timeline: 2019 idea → 2021 first kitchen → 2023 5,000 meals → 2025 zero-waste packaging →
   2026 14 farms and 4 delivery zones.
6. Team: 4 portraits or initial avatars with name, role, one-line bio.
7. Sourcing: list of partner farms/categories and a short note; certification badges (demo).
8. CTA: “Taste the difference” → menu; “Come say hello” → contact.

### Behaviour
- Light reveal animations; no complex logic.
- All content lives in `VERDANT_DATA.team` / `site` where appropriate; static copy is fine.

---

## 8. Contact — `contact.html`

**Owns:** `contact.html`, `assets/css/pages/contact.css`, `assets/js/pages/contact.js`

### Structure
1. Hero: “Say hello.” + response-time promise.
2. Contact cards: email, phone/WhatsApp, studio address (Maadi, Cairo), opening hours.
3. Form: name, email, topic (select: Order help, Meal plans, Corporate, Press, Other),
   message, consent checkbox, submit. Inline validation; success panel with reference number.
4. FAQ accordion from `VERDANT_DATA.faqs` (8 items). Keyboard accessible.
5. Map: embedded OpenStreetMap iframe for Maadi, Cairo with accessible title and fallback
   link. Style the container to match the brand; do not autoplay or track.
6. Corporate/events CTA band.

### Behaviour
- Store messages in `localStorage` via `VerdantStore.addMessage` (if implemented) or a local
  array; demo only. Validate email, minimum message length (20 chars), consent.
- Never post to a third party. Show a friendly confirmation with a generated reference.
- FAQ uses `<button aria-expanded>` + panel; only one open at a time.

---

## 9. Cart — `cart.html`

**Owns:** `cart.html`, `assets/css/pages/cart.css`, `assets/js/pages/cart.js`

### Structure
1. Page hero: “Your basket” + item count.
2. Two-column layout:
   - Left: line items (image, name, unit price, qty stepper, line total, remove), promo code
     form, delivery slot select (today/tomorrow, 12–3, 3–6, 6–9), delivery note textarea.
   - Right: sticky summary card — subtotal, delivery (35 EGP, free over 500), discount,
     total, “Continue to checkout”, trust notes.
3. Empty state: illustration, copy, buttons to menu and planner.
4. Checkout (modal or inline step):
   - Contact details: full name, phone (Egyptian format), email.
   - Address: street, building, apartment, area select (Maadi, Zamalek, New Cairo,
     Sheikh Zayed), notes.
   - Payment: Cash on delivery / Card (demo, disabled card form with note).
   - Order summary + place order.
   - Validation; success screen with order number (e.g., `VRD-XXXX`), ETA, and links to
     dashboard/menu. Clears cart and stores order via `VerdantStore.orders.add`.
5. Promo codes: `ROOTED20` → 20% off subtotal (min 200 EGP), `WEEKLY10` → 10% off,
   `FREEDEL` → delivery free. Invalid code shows an error.

### Behaviour
- All totals computed by `VerdantStore.cart.totals(code)`; never hard-code.
- Quantity minimum 1, maximum 10; removing the last item shows the empty state.
- “Free delivery over EGP 500” progress bar in the summary.
- Checkout requires a logged-in user? No — guest checkout allowed; prefill from user if present.

---

## 10. Login — `login.html`

**Owns:** `login.html`, `assets/css/pages/auth.css`, `assets/js/pages/auth.js`

### Structure
- Split layout: left brand panel with `story-foods.jpg` or `hero-foods.jpg`, quote and 3 proof
  points; right form card.
- Tabs: “Sign in” / “Create account”. Both in one page, toggled without reload.
- Sign in: email, password, show/hide, remember me, submit, “Forgot password?” (demo toast).
- Create account: full name, email, password, confirm password, diet preference select,
  terms checkbox, submit.
- Social button “Continue with Google” → demo toast. Divider.
- Link back home; demo note explaining localStorage.
- Support `?next=dashboard.html` redirect after auth.

### Behaviour
- Sign up validates: name ≥ 3, valid email, password ≥ 8 with a letter and a number,
  matching confirmation, terms checked. Show a 4-segment strength meter.
- Sign in: if a stored account exists, match email/password (hash not required for demo, but
  never log the password); otherwise accept any valid demo credentials and create a session.
- On success: `VerdantStore.auth.signIn/signUp`, toast, redirect to `next` or dashboard.
- If already signed in, show a “You’re already signed in” state with links.
- Password visibility toggle updates `aria-pressed`.

---

## 11. Dashboard — `dashboard.html`

**Owns:** `dashboard.html`, `assets/css/pages/dashboard.css`, `assets/js/pages/dashboard.js`

### Structure
- Guard: if signed out, show a polished locked state with sign-in/sign-up CTA and feature
  preview. Do not redirect abruptly.
- Greeting: “Good morning, {first name}.” + date + member since.
- Stat cards: current daily target, meals in this week’s plan, saved recipes, orders.
- Tabs or sidebar sections:
  1. **Overview** — today’s plan (3 slots from planner), target progress ring, quick actions.
  2. **My plan** — 7-day compact plan with edit link to planner.
  3. **Favourites** — saved meals and recipes grid; remove favourite.
  4. **Orders** — order history table/cards with status chips and totals; empty state.
  5. **Profile** — edit name, phone, diet preference, calorie target; save to store; sign out.
- Sidebar with avatar initials, name, email, nav, “Sign out”.
- Empty states for plan/favourites/orders with links.

### Behaviour
- Use `VerdantStore.auth.user()`, `orders.list()`, `favorites.listDetailed()`,
  `planner.get()`, `targets.get()`.
- Update UI when `verdant:cart-change`/`verdant:favorites-change` events fire.
- Sign out clears session but keeps orders/favourites; toast and locked state.
- Profile form validates and persists; greeting updates immediately.

---

## 12. 404 — `404.html`

**Owns:** `404.html` (may share `about.css` or use a small inline style block)

- Big “404” display, friendly copy (“This plate came back empty.”).
- Search input that redirects to `menu.html?q=…`.
- Links: home, menu, planner, contact.
- Same shell and footer.

---

## Shared modal anatomy

```html
<div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
  <div class="modal__backdrop" data-close></div>
  <div class="modal__panel">
    <button class="modal__close" data-close aria-label="Close">…</button>
    <div class="modal__body">…</div>
  </div>
</div>
```

- Focus trap: Tab cycles inside; Escape closes; body scroll locked; focus restored.
- `VerdantUI.openModal({ title, content, className })` handles this and returns a close function.
- Use `VerdantUI.escapeHtml` for any user/query-derived string.

## Shared card anatomy

```html
<article class="meal-card" data-meal-id="m01">
  <a class="meal-card__media" href="menu.html?meal=m01">
    <img src="…" alt="…" width="640" height="480" loading="lazy" decoding="async">
  </a>
  <div class="meal-card__body">
    <div class="meal-card__meta"><span>520 kcal</span><span>18 g protein</span></div>
    <h3 class="meal-card__title">Harvest Bowl</h3>
    <p class="meal-card__desc">…</p>
    <div class="meal-card__footer">
      <span class="price">EGP 185</span>
      <button class="btn btn-primary btn-sm" data-add-to-cart="m01">Add</button>
    </div>
  </div>
</article>
```

Agents are encouraged to use `VerdantUI.mealCard(meal)` and override markup only when the
page needs a different composition.
