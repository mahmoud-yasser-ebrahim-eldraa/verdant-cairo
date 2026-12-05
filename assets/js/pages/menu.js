/**
 * Verdant menu page — filtering, sorting, URL sync and deep links.
 *
 * Cards are rendered with VerdantUI.mealCard; favourites, basket and the
 * meal detail modal are handled by the global delegation in layout.js
 * (data-add-to-cart / data-favorite / data-open-meal) and VerdantStore.
 * This script owns only the filter state and the grid it feeds.
 */
(function () {
  "use strict";

  const CATEGORIES = ["all", "breakfast", "bowls", "mains", "salads", "soups", "wraps", "snacks", "drinks"];
  const DIETS = [
    { value: "vegan", label: "Vegan" },
    { value: "vegetarian", label: "Vegetarian" },
    { value: "high-protein", label: "High protein" },
    { value: "gluten-free", label: "Gluten-free" },
    { value: "low-carb", label: "Low carb" },
    { value: "dairy-free", label: "Dairy-free" }
  ];
  const DIET_VALUES = DIETS.map(function (diet) { return diet.value; });
  const SORTS = ["recommended", "price-asc", "price-desc", "calories-asc", "protein-desc"];
  const DEFAULT_MAX_KCAL = 700;
  const MIN_MAX_KCAL = 250;
  const MAX_MAX_KCAL = 700;
  const SEARCH_DEBOUNCE_MS = 150;
  const CALORIE_RENDER_DELAY_MS = 200;
  const CHIP_SCROLL_RATIO = 0.8;
  const CHIP_FADE_PX = 26;

  const state = {
    q: "",
    category: "all",
    diets: [],
    maxKcal: DEFAULT_MAX_KCAL,
    sort: "recommended"
  };

  const els = {};
  let initialized = false;
  let lastOpenedMealId = null;
  let debouncedSearch = null;
  let calorieTimer = null;
  let caloriePending = false;
  let rangeDragging = false;
  let committedKcal = null;

  /* ------------------------------------------------------------------ */
  /* Small helpers                                                       */
  /* ------------------------------------------------------------------ */

  /**
   * @returns {Object|null} window.VerdantUI, or null when unavailable.
   */
  function ui() {
    return (typeof window !== "undefined" && window.VerdantUI) || null;
  }

  /**
   * @returns {Object|null} window.VerdantStore, or null when unavailable.
   */
  function store() {
    return (typeof window !== "undefined" && window.VerdantStore) || null;
  }

  /**
   * @returns {Array} All meals from VERDANT_DATA (never null).
   */
  function meals() {
    const data = (typeof window !== "undefined" && window.VERDANT_DATA) || null;
    return data && Array.isArray(data.meals) ? data.meals : [];
  }

  /**
   * Render an icon through the shared sprite.
   * @param {string} name - Icon name from the sprite list.
   * @returns {string} Inline SVG markup.
   */
  function iconHtml(name) {
    const helper = ui();
    if (helper && typeof helper.icon === "function") return helper.icon(name);
    return '<svg class="icon" aria-hidden="true" focusable="false"><use href="#i-' + name + '"></use></svg>';
  }

  /**
   * Escape a value for safe interpolation into HTML text or attributes.
   * @param {*} value - Any value; null/undefined become "".
   * @returns {string} HTML-escaped string.
   */
  function esc(value) {
    const helper = ui();
    if (helper && typeof helper.escapeHtml === "function") return helper.escapeHtml(value);
    const text = value === null || value === undefined ? "" : String(value);
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * Normalise a diet token to a data `diets` value, or null when unknown.
   * @param {*} value - Candidate diet (label or value, any case/spacing).
   * @returns {string|null} Canonical diet value.
   */
  function normalizeDiet(value) {
    if (value === null || value === undefined) return null;
    let text = String(value).trim().toLowerCase().replace(/[\s_]+/g, "-").replace(/-{2,}/g, "-");
    if (text === "highprotein") text = "high-protein";
    else if (text === "glutenfree") text = "gluten-free";
    else if (text === "dairyfree") text = "dairy-free";
    else if (text === "lowcarb") text = "low-carb";
    return DIET_VALUES.indexOf(text) !== -1 ? text : null;
  }

  /**
   * Normalise a category token to a known category value ("all" default).
   * @param {*} value - Candidate category.
   * @returns {string} Canonical category value.
   */
  function normalizeCategory(value) {
    if (value === null || value === undefined) return "all";
    const text = String(value).trim().toLowerCase();
    return CATEGORIES.indexOf(text) !== -1 ? text : "all";
  }

  /**
   * Normalise a sort token, accepting the common alias spellings.
   * @param {*} value - Candidate sort value.
   * @returns {string} Canonical sort value.
   */
  function normalizeSort(value) {
    if (value === null || value === undefined) return "recommended";
    const text = String(value).trim().toLowerCase().replace(/[\s:]+/g, "-").replace(/-{2,}/g, "-");
    if (SORTS.indexOf(text) !== -1) return text;
    if (text === "price-asc" || text === "price-low" || text === "price-low-to-high" || text === "low-high" || text === "price") return "price-asc";
    if (text === "price-desc" || text === "price-high" || text === "price-high-to-low" || text === "high-low") return "price-desc";
    if (text === "calories-asc" || text === "kcal-asc" || text === "calories-low-to-high" || text === "kcal" || text === "calories") return "calories-asc";
    if (text === "protein-desc" || text === "protein-high" || text === "protein-high-to-low" || text === "protein") return "protein-desc";
    return "recommended";
  }

  /**
   * Clamp a max-calorie value to the slider range, snapped to step 10.
   * @param {*} value - Candidate value.
   * @returns {number} Value between 250 and 700.
   */
  function normalizeMaxKcal(value) {
    const helper = ui();
    if (value === null || value === undefined || value === "") return DEFAULT_MAX_KCAL;
    let n = Number(value);
    if (!Number.isFinite(n)) n = DEFAULT_MAX_KCAL;
    if (helper && typeof helper.clamp === "function") n = helper.clamp(n, MIN_MAX_KCAL, MAX_MAX_KCAL);
    else n = Math.min(MAX_MAX_KCAL, Math.max(MIN_MAX_KCAL, n));
    return Math.round(n / 10) * 10;
  }

  /**
   * @param {string} id - Meal id.
   * @returns {boolean} True when a meal with this id exists.
   */
  function mealExists(id) {
    if (!id) return false;
    return meals().some(function (meal) { return meal && meal.id === id; });
  }

  /**
   * Favourite state from the store (cards are rendered with it pinned so
   * the heart is correct before any global sync runs).
   * @param {string} id - Meal id.
   * @returns {boolean} True when favourited.
   */
  function isFavorite(id) {
    const s = store();
    try {
      return Boolean(s && s.favorites && typeof s.favorites.has === "function" && s.favorites.has(id));
    } catch (err) {
      return false;
    }
  }

  /* ------------------------------------------------------------------ */
  /* URL state                                                           */
  /* ------------------------------------------------------------------ */

  /**
   * Read filter state (and the ?meal= deep link) from the query string.
   * Diet accepts repeated params and comma-separated values, e.g.
   * ?diet=vegan&diet=gluten-free or ?diet=vegan,gluten-free.
   * @returns {{q: string, category: string, diets: Array, maxKcal: number, sort: string, mealId: string|null}}
   */
  function readStateFromURL() {
    let params = null;
    try {
      params = new URLSearchParams(window.location.search);
    } catch (err) {
      params = null;
    }
    if (!params) {
      return { q: "", category: "all", diets: [], maxKcal: DEFAULT_MAX_KCAL, sort: "recommended", mealId: null };
    }

    const diets = [];
    ["diet", "diets"].forEach(function (key) {
      params.getAll(key).forEach(function (raw) {
        String(raw).split(",").forEach(function (part) {
          const diet = normalizeDiet(part);
          if (diet && diets.indexOf(diet) === -1) diets.push(diet);
        });
      });
    });
    diets.sort(function (a, b) { return DIET_VALUES.indexOf(a) - DIET_VALUES.indexOf(b); });

    const maxRaw = params.get("max");
    const maxAlt = params.get("maxKcal") !== null ? params.get("maxKcal") : params.get("maxCalories");
    const maxGiven = maxRaw !== null ? maxRaw : maxAlt;
    const maxKcal = maxGiven !== null ? normalizeMaxKcal(maxGiven) : DEFAULT_MAX_KCAL;

    return {
      q: params.get("q") || "",
      category: normalizeCategory(params.get("category")),
      diets: diets,
      maxKcal: maxKcal,
      sort: normalizeSort(params.get("sort")),
      mealId: params.get("meal")
    };
  }

  /**
   * Copy parsed URL state into the live filter state.
   * @param {Object} parsed - Result of readStateFromURL().
   */
  function assignState(parsed) {
    state.q = parsed.q || "";
    state.category = parsed.category || "all";
    state.diets = Array.isArray(parsed.diets) ? parsed.diets.slice() : [];
    state.maxKcal = normalizeMaxKcal(parsed.maxKcal);
    state.sort = normalizeSort(parsed.sort);
  }

  /**
   * Build the shareable query string for the current filter state.
   * Defaults are omitted; an existing ?meal= deep link is preserved.
   * @returns {string} Query string without a leading "?".
   */
  function buildQueryString() {
    const params = new URLSearchParams();
    if (state.category !== "all") params.set("category", state.category);
    if (state.diets.length) params.set("diet", state.diets.join(","));
    const q = state.q.trim();
    if (q) params.set("q", q);
    if (state.sort !== "recommended") params.set("sort", state.sort);
    if (state.maxKcal !== DEFAULT_MAX_KCAL) params.set("max", String(state.maxKcal));

    let mealId = null;
    try {
      mealId = new URLSearchParams(window.location.search).get("meal");
    } catch (err) {
      mealId = null;
    }
    if (mealId) params.set("meal", mealId);
    return params.toString();
  }

  /**
   * Reflect the current filter state in the URL without a navigation.
   */
  function syncURL() {
    try {
      const query = buildQueryString();
      const url = window.location.pathname + (query ? "?" + query : "") + window.location.hash;
      window.history.replaceState(window.history.state, "", url);
    } catch (err) {
      /* history unavailable (some file:// contexts); filtering still works */
    }
  }

  /* ------------------------------------------------------------------ */
  /* Filtering & sorting                                                 */
  /* ------------------------------------------------------------------ */

  /**
   * Lower-case search haystack for a meal: name, description, category,
   * diet tags, badge and ingredients.
   * @param {Object} meal - Meal record.
   * @returns {string} Space-joined lower-case text.
   */
  function haystack(meal) {
    const parts = [];
    function push(value) {
      if (value === null || value === undefined) return;
      if (Array.isArray(value)) value.forEach(push);
      else parts.push(String(value));
    }
    push(meal.name);
    push(meal.description);
    push(meal.category);
    push(meal.diets);
    push(meal.badge);
    push(meal.ingredients);
    return parts.join(" ").toLowerCase();
  }

  /**
   * Whether a meal passes every active filter (AND semantics; every
   * selected diet tag must be present on the meal).
   * @param {Object} meal - Meal record.
   * @returns {boolean} True when the meal should be shown.
   */
  function matchesFilters(meal) {
    if (!meal) return false;

    if (state.category !== "all") {
      if (String(meal.category || "").toLowerCase() !== state.category) return false;
    }

    const mealDiets = Array.isArray(meal.diets)
      ? meal.diets.map(function (diet) { return String(diet).toLowerCase(); })
      : [];
    const hasEveryDiet = state.diets.every(function (diet) { return mealDiets.indexOf(diet) !== -1; });
    if (!hasEveryDiet) return false;

    const kcal = Number(meal.kcal);
    if (Number.isFinite(kcal) && kcal > state.maxKcal) return false;

    const q = state.q.trim().toLowerCase();
    if (q) {
      const hay = haystack(meal);
      const everyToken = q.split(/\s+/).filter(Boolean).every(function (token) {
        return hay.indexOf(token) !== -1;
      });
      if (!everyToken) return false;
    }

    return true;
  }

  /**
   * Sort a copy of the filtered meals. "Recommended" keeps the editorial
   * order of VERDANT_DATA.meals; ties always fall back to that order.
   * @param {Array} list - Filtered meals.
   * @returns {Array} Sorted copy.
   */
  function sortMeals(list) {
    const decorated = list.map(function (meal, index) { return { meal: meal, index: index }; });
    if (state.sort === "recommended") {
      return decorated.map(function (entry) { return entry.meal; });
    }
    decorated.sort(function (a, b) {
      let diff = 0;
      if (state.sort === "price-asc") diff = (Number(a.meal.price) || 0) - (Number(b.meal.price) || 0);
      else if (state.sort === "price-desc") diff = (Number(b.meal.price) || 0) - (Number(a.meal.price) || 0);
      else if (state.sort === "calories-asc") diff = (Number(a.meal.kcal) || 0) - (Number(b.meal.kcal) || 0);
      else if (state.sort === "protein-desc") diff = (Number(b.meal.protein) || 0) - (Number(a.meal.protein) || 0);
      return diff !== 0 ? diff : a.index - b.index;
    });
    return decorated.map(function (entry) { return entry.meal; });
  }

  /**
   * @returns {Array} Meals matching the active filters, in display order.
   */
  function filteredMeals() {
    return sortMeals(meals().filter(matchesFilters));
  }

  /* ------------------------------------------------------------------ */
  /* Rendering                                                           */
  /* ------------------------------------------------------------------ */

  /**
   * @returns {string} Empty-state markup with a clear-filters button.
   */
  function emptyMarkup() {
    return '<div class="empty-state menu-empty-state">' +
      '<span class="empty-state__icon" aria-hidden="true">' + iconHtml("search") + "</span>" +
      '<h3 class="empty-state__title">No dishes match those filters</h3>' +
      '<p class="empty-state__text">Try a wider calorie range, fewer dietary filters, or a different search.</p>' +
      '<button type="button" class="btn btn--primary" data-clear-filters>Clear filters</button>' +
      "</div>";
  }

  /**
   * Update the live result count.
   * @param {number} shown - Number of visible dishes.
   * @param {number} total - Total dishes in the catalogue.
   */
  function renderCount(shown, total) {
    if (!els.count) return;
    els.count.textContent = "Showing " + shown + " of " + total + (total === 1 ? " dish" : " dishes");
  }

  /**
   * Render the dish grid (or the empty state) from the current filters.
   * Add / favourite / details clicks are delegated globally by layout.js
   * via the data-* hooks emitted by VerdantUI.mealCard.
   */
  function render() {
    if (!els.grid || !els.empty) return;
    const helper = ui();
    const list = filteredMeals();
    const total = meals().length;

    renderCount(list.length, total);

    if (!list.length) {
      els.grid.hidden = true;
      els.grid.innerHTML = "";
      els.empty.hidden = false;
      els.empty.innerHTML = emptyMarkup();
      return;
    }

    els.empty.hidden = true;
    els.empty.innerHTML = "";
    els.grid.hidden = false;

    if (helper && typeof helper.mealCard === "function") {
      els.grid.innerHTML = list.map(function (meal, index) {
        return window.VerdantUI.mealCard(meal, { index: index, favorite: isFavorite(meal.id) });
      }).join("");
    } else {
      els.grid.innerHTML = "";
      els.empty.hidden = false;
      els.empty.innerHTML = emptyMarkup();
    }
  }

  /**
   * Show or hide the search clear button.
   * @param {string} value - Current search input value.
   */
  function toggleSearchClear(value) {
    if (!els.searchClear) return;
    els.searchClear.hidden = !value;
  }

  /**
   * Reflect chip state (is-active class + aria-pressed) from filter state.
   */
  function syncChips() {
    if (els.categoryChips) {
      els.categoryChips.querySelectorAll("[data-category]").forEach(function (btn) {
        const active = btn.getAttribute("data-category") === state.category;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });
    }
    if (els.dietChips) {
      els.dietChips.querySelectorAll("[data-diet]").forEach(function (btn) {
        const active = state.diets.indexOf(btn.getAttribute("data-diet")) !== -1;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });
    }
  }

  /**
   * Push filter state into every control (used on load, clear and popstate).
   */
  function syncControls() {
    if (els.search && els.search.value !== state.q) els.search.value = state.q;
    if (els.search) toggleSearchClear(els.search.value);

    if (els.range) {
      els.range.value = String(state.maxKcal);
      paintCalorieValue();
    }
    if (els.sort) els.sort.value = state.sort;

    syncChips();
  }

  /**
   * Paint the live calorie readout (visible output + aria-valuetext from
   * the input's `aria-describedby`) without touching the grid. Safe to run
   * on every `input` tick of a drag.
   */
  function paintCalorieValue() {
    const text = state.maxKcal + " kcal";
    if (els.range) els.range.setAttribute("aria-valuetext", text);
    if (els.rangeValue) els.rangeValue.textContent = text;
  }

  /**
   * Apply the calorie filter now: render the grid and sync the URL.
   * The debounce is cancelled so a release never re-renders twice.
   */
  function commitCalorieRender() {
    const wasPending = caloriePending;
    if (calorieTimer) {
      clearTimeout(calorieTimer);
      calorieTimer = null;
    }
    caloriePending = false;
    if (!wasPending && committedKcal === state.maxKcal) return;
    committedKcal = state.maxKcal;
    const beforeY = window.scrollY;
    render();
    settleResultsView(beforeY);
    syncURL();
  }

  /**
   * Keep the filtered results in view when a commit makes the document
   * shorter than the current scroll position. The browser can only clamp
   * to the new maximum (the page bottom), which would leave the reader
   * looking at the footer, so an explicit commit — never a drag — moves
   * the viewport to the results heading, just below the sticky bar.
   * @param {number} beforeY - window.scrollY captured before the render.
   */
  function settleResultsView(beforeY) {
    if (!els.results || !els.filterBar) return;
    const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    if (beforeY <= maxY + 1) return;
    const barHeight = els.filterBar.offsetHeight || 0;
    const top = els.results.getBoundingClientRect().top + window.scrollY - barHeight - 12;
    const target = Math.max(0, Math.min(top, maxY));
    const root = document.documentElement;
    const previous = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, target);
    root.style.scrollBehavior = previous;
  }

  /**
   * Queue a calorie render after the thumb settles. During a pointer drag
   * nothing is scheduled at all: the grid only re-flows once, on release,
   * so the page cannot collapse under the finger and shift the viewport.
   */
  function scheduleCalorieRender() {
    caloriePending = true;
    if (calorieTimer) clearTimeout(calorieTimer);
    calorieTimer = setTimeout(function () {
      calorieTimer = null;
      if (rangeDragging) return;
      caloriePending = false;
      committedKcal = state.maxKcal;
      const beforeY = window.scrollY;
      render();
      settleResultsView(beforeY);
      syncURL();
    }, CALORIE_RENDER_DELAY_MS);
  }

  /**
   * Finish a pointer drag: commit whatever the thumb last reported.
   */
  function endRangeDrag() {
    if (!rangeDragging) return;
    rangeDragging = false;
    if (caloriePending) commitCalorieRender();
  }

  /**
   * Keep favourite buttons in the grid in step with the store without a
   * re-render (layout.js also syncs these globally).
   */
  function syncFavoriteButtons() {
    if (!els.grid) return;
    els.grid.querySelectorAll("[data-favorite]").forEach(function (btn) {
      const fav = isFavorite(btn.getAttribute("data-favorite"));
      btn.setAttribute("aria-pressed", fav ? "true" : "false");
      btn.classList.toggle("is-active", fav);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Filter-bar affordances: chip scrollers and the phone results meta   */
  /* ------------------------------------------------------------------ */

  /**
   * @returns {boolean} True when the user asked for reduced motion.
   */
  function prefersReducedMotion() {
    try {
      return Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    } catch (err) {
      return false;
    }
  }

  /**
   * Measure a chip row's scroll position. `scrollLeft` is negative in
   * right-to-left scrollers, so distances always use the absolute value.
   * @param {HTMLElement} row - The .menu-chip-row element.
   * @returns {{max: number, offset: number, atStart: boolean, atEnd: boolean, overflowing: boolean}}
   */
  function chipScrollState(row) {
    const max = Math.max(0, row.scrollWidth - row.clientWidth);
    const offset = Math.min(max, Math.abs(row.scrollLeft));
    return {
      max: max,
      offset: offset,
      atStart: offset <= 2,
      atEnd: max - offset <= 2,
      overflowing: max > 2
    };
  }

  /**
   * Fade only the edge that still hides chips, on the correct physical side
   * for the writing direction. Masking (rather than overlaying a gradient)
   * keeps working when the sticky bar swaps its background between
   * transparent-bone and solid-white.
   * @param {HTMLElement} row - The .menu-chip-row element.
   * @param {Object} st - Result of chipScrollState(row).
   */
  function paintChipFade(row, st) {
    let mask = "";
    if (st.overflowing && !(st.atStart && st.atEnd)) {
      const axis = window.getComputedStyle(row).direction === "rtl" ? "to left" : "to right";
      if (st.atStart) {
        mask = "linear-gradient(" + axis + ", #000 calc(100% - " + CHIP_FADE_PX + "px), transparent 100%)";
      } else if (st.atEnd) {
        mask = "linear-gradient(" + axis + ", transparent 0, #000 " + CHIP_FADE_PX + "px)";
      } else {
        mask = "linear-gradient(" + axis + ", transparent 0, #000 " + CHIP_FADE_PX + "px, #000 calc(100% - " +
          CHIP_FADE_PX + "px), transparent 100%)";
      }
    }
    row.style.maskImage = mask;
    row.style.webkitMaskImage = mask;
  }

  /**
   * Build a previous/next button for a chip row.
   *
   * The buttons are a pointer affordance only (`aria-hidden`, no tab stop):
   * the row itself is the accessible control — a labelled group that gains
   * `tabindex="0"` while it overflows, so keyboard and screen-reader users
   * scroll it natively and no duplicate, untranslated control is exposed.
   * `#i-arrow-left`/`#i-arrow-right` are mirrored by rtl.css.
   * @param {number} direction - -1 for previous, 1 for next.
   * @returns {HTMLButtonElement} The button element.
   */
  function chipNavButton(direction) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "menu-chip-nav menu-chip-nav--" + (direction < 0 ? "prev" : "next");
    btn.setAttribute("data-chip-nav", String(direction));
    btn.setAttribute("aria-hidden", "true");
    btn.tabIndex = -1;
    btn.innerHTML = iconHtml(direction < 0 ? "arrow-left" : "arrow-right");
    return btn;
  }

  /**
   * Turn a chip row into a self-explanatory scroller: edge fade + previous/
   * next buttons, both driven by live scroll measurement. Rows that wrap
   * (tablet layout) never overflow, so they never show the affordance.
   * @param {HTMLElement|null} row - The .menu-chip-row to enhance.
   */
  function enhanceChipRow(row) {
    if (!row || !row.parentElement) return;
    if (row.parentElement.classList.contains("menu-chip-shell")) return;

    const shell = document.createElement("div");
    shell.className = "menu-chip-shell" +
      (row.classList.contains("menu-chip-row--diets") ? " menu-chip-shell--diets" : "");
    row.parentNode.insertBefore(shell, row);
    shell.appendChild(row);

    const prev = chipNavButton(-1);
    const next = chipNavButton(1);
    shell.appendChild(prev);
    shell.appendChild(next);

    let frame = 0;

    function paint() {
      frame = 0;
      const st = chipScrollState(row);
      shell.classList.toggle("has-overflow", st.overflowing);
      shell.classList.toggle("at-start", st.atStart);
      shell.classList.toggle("at-end", st.atEnd);
      if (st.overflowing && !row.hasAttribute("tabindex")) row.setAttribute("tabindex", "0");
      else if (!st.overflowing && row.hasAttribute("tabindex")) row.removeAttribute("tabindex");
      paintChipFade(row, st);
    }

    function schedulePaint() {
      if (frame) return;
      frame = window.requestAnimationFrame(paint);
    }

    function step(direction) {
      const st = chipScrollState(row);
      if (direction < 0 ? st.atStart : st.atEnd) return;
      const distance = Math.max(140, Math.round(row.clientWidth * CHIP_SCROLL_RATIO));
      const rtl = window.getComputedStyle(row).direction === "rtl";
      const delta = distance * direction * (rtl ? -1 : 1);
      try {
        row.scrollBy({ left: delta, behavior: prefersReducedMotion() ? "auto" : "smooth" });
      } catch (err) {
        row.scrollLeft += delta;
      }
      schedulePaint();
    }

    prev.addEventListener("click", function () { step(-1); });
    next.addEventListener("click", function () { step(1); });
    row.addEventListener("scroll", schedulePaint, { passive: true });
    window.addEventListener("resize", schedulePaint, { passive: true });

    if (typeof window.ResizeObserver === "function") {
      const observer = new window.ResizeObserver(schedulePaint);
      observer.observe(row);
      if (row.firstElementChild) observer.observe(row.firstElementChild);
    }

    paint();
  }

  /**
   * At phone widths the result count and "Clear all" move from the sticky
   * bar to the results heading: the bar then only carries the controls
   * (search, range, chips) and stays well under a third of the viewport.
   * Above 720 px both nodes go back to their original place in the diet row.
   */
  function setupResultsMeta() {
    const dietRow = els.dietChips ? els.dietChips.closest(".menu-filter-diet-row") : null;
    const heading = document.getElementById("menu-results-heading");
    if (!dietRow || !heading || !els.count || !els.clearAll) return;

    const meta = document.createElement("div");
    meta.className = "menu-results-meta";
    meta.hidden = true;
    heading.insertAdjacentElement("afterend", meta);

    const query = window.matchMedia ? window.matchMedia("(max-width: 1024px)") : null;

    function apply() {
      const phone = !query || query.matches;
      meta.hidden = !phone;
      if (phone) {
        meta.appendChild(els.count);
        meta.appendChild(els.clearAll);
      } else {
        dietRow.appendChild(els.count);
        dietRow.appendChild(els.clearAll);
      }
    }

    if (query) {
      if (typeof query.addEventListener === "function") query.addEventListener("change", apply);
      else if (typeof query.addListener === "function") query.addListener(apply);
    }
    apply();
  }

  /* ------------------------------------------------------------------ */
  /* State changes                                                       */
  /* ------------------------------------------------------------------ */

  /**
   * Apply a debounced search value to state, grid and URL.
   * @param {string} value - Search input value.
   */
  function applySearch(value) {
    state.q = value === null || value === undefined ? "" : String(value);
    render();
    syncURL();
  }

  /**
   * @returns {Function} Debounced (150 ms) search applier, with .cancel().
   */
  function createSearchDebounce() {
    const helper = ui();
    if (helper && typeof helper.debounce === "function") {
      return helper.debounce(applySearch, SEARCH_DEBOUNCE_MS);
    }
    let timer = null;
    const fn = function (value) {
      if (timer) clearTimeout(timer);
      timer = setTimeout(function () { applySearch(value); }, SEARCH_DEBOUNCE_MS);
    };
    fn.cancel = function () { if (timer) clearTimeout(timer); };
    return fn;
  }

  /**
   * Reset every filter to its default, then re-render and sync the URL.
   * @param {{focusSearch?: boolean}} [options] - Move focus to search after reset.
   */
  function resetFilters(options) {
    const focusSearch = Boolean(options && options.focusSearch);
    if (debouncedSearch && typeof debouncedSearch.cancel === "function") debouncedSearch.cancel();
    if (calorieTimer) {
      clearTimeout(calorieTimer);
      calorieTimer = null;
    }
    caloriePending = false;
    rangeDragging = false;

    state.q = "";
    state.category = "all";
    state.diets = [];
    state.maxKcal = DEFAULT_MAX_KCAL;
    state.sort = "recommended";

    syncControls();
    render();
    syncURL();
    committedKcal = state.maxKcal;

    if (focusSearch && els.search && typeof els.search.focus === "function") {
      try { els.search.focus({ preventScroll: true }); }
      catch (err) { els.search.focus(); }
    }
  }

  /**
   * Toggle one diet in the active set (kept in canonical DIETS order).
   * @param {string} value - Canonical diet value.
   */
  function toggleDiet(value) {
    const diet = normalizeDiet(value);
    if (!diet) return;
    const at = state.diets.indexOf(diet);
    if (at !== -1) state.diets.splice(at, 1);
    else state.diets.push(diet);
    state.diets.sort(function (a, b) { return DIET_VALUES.indexOf(a) - DIET_VALUES.indexOf(b); });
  }

  /**
   * Open the shared meal modal for a ?meal= deep link, once per id.
   * @param {string|null} mealId - Meal id from the query string.
   */
  function openMealFromURL(mealId) {
    if (!mealId || mealId === lastOpenedMealId) return;
    if (!mealExists(mealId)) return;
    const helper = ui();
    if (!helper || typeof helper.openMeal !== "function") return;
    lastOpenedMealId = mealId;
    try {
      helper.openMeal(mealId);
    } catch (err) {
      /* modal failures must not break the menu itself */
    }
  }

  /* ------------------------------------------------------------------ */
  /* Events                                                              */
  /* ------------------------------------------------------------------ */

  /**
   * closest() that tolerates text-node click targets.
   * @param {EventTarget} target - Event target.
   * @param {string} selector - Selector to match.
   * @returns {Element|null} Nearest matching ancestor (including self).
   */
  function closestElement(target, selector) {
    let node = target;
    if (node && node.nodeType === 3) node = node.parentElement;
    return node && typeof node.closest === "function" ? node.closest(selector) : null;
  }

  /**
   * Toggle the shared .is-stuck shadow on the filter bar while it sticks.
   */
  function bindStuckState() {
    if (!els.filterBar || !els.sentinel) return;
    if (typeof window === "undefined" || typeof window.IntersectionObserver !== "function") return;
    const observer = new window.IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        els.filterBar.classList.toggle("is-stuck", !entry.isIntersecting);
      });
    }, { rootMargin: "-" + 76 + "px 0px 0px 0px", threshold: 0 });
    observer.observe(els.sentinel);
  }

  /**
   * Bind all menu controls (delegation for chip groups and the empty state).
   */
  function bindEvents() {
    debouncedSearch = createSearchDebounce();

    if (els.search) {
      els.search.addEventListener("input", function () {
        toggleSearchClear(els.search.value);
        if (debouncedSearch) debouncedSearch(els.search.value);
      });
    }

    if (els.searchClear) {
      els.searchClear.addEventListener("click", function () {
        if (debouncedSearch && typeof debouncedSearch.cancel === "function") debouncedSearch.cancel();
        state.q = "";
        if (els.search) {
          els.search.value = "";
          toggleSearchClear("");
          try { els.search.focus({ preventScroll: true }); }
          catch (err) { els.search.focus(); }
        }
        render();
        syncURL();
      });
    }

    if (els.range) {
      els.range.addEventListener("input", function () {
        state.maxKcal = normalizeMaxKcal(els.range.value);
        els.range.value = String(state.maxKcal);
        paintCalorieValue();
        if (rangeDragging) caloriePending = true;
        else scheduleCalorieRender();
      });

      // Thumb release and keyboard commits land here: render at once.
      els.range.addEventListener("change", function () {
        state.maxKcal = normalizeMaxKcal(els.range.value);
        els.range.value = String(state.maxKcal);
        paintCalorieValue();
        commitCalorieRender();
      });

      els.range.addEventListener("pointerdown", function () {
        rangeDragging = true;
      });

      window.addEventListener("pointerup", endRangeDrag);
      window.addEventListener("pointercancel", endRangeDrag);

      els.range.addEventListener("blur", function () {
        if (caloriePending) commitCalorieRender();
      });
    }

    if (els.sort) {
      els.sort.addEventListener("change", function () {
        state.sort = normalizeSort(els.sort.value);
        els.sort.value = state.sort;
        render();
        syncURL();
      });
    }

    if (els.categoryChips) {
      els.categoryChips.addEventListener("click", function (event) {
        const btn = closestElement(event.target, "[data-category]");
        if (!btn || !els.categoryChips.contains(btn)) return;
        state.category = normalizeCategory(btn.getAttribute("data-category"));
        syncChips();
        render();
        syncURL();
      });
    }

    if (els.dietChips) {
      els.dietChips.addEventListener("click", function (event) {
        const btn = closestElement(event.target, "[data-diet]");
        if (!btn || !els.dietChips.contains(btn)) return;
        toggleDiet(btn.getAttribute("data-diet"));
        syncChips();
        render();
        syncURL();
      });
    }

    if (els.clearAll) {
      els.clearAll.addEventListener("click", function () {
        resetFilters();
      });
    }

    if (els.empty) {
      els.empty.addEventListener("click", function (event) {
        const btn = closestElement(event.target, "[data-clear-filters]");
        if (!btn) return;
        resetFilters({ focusSearch: true });
      });
    }

    window.addEventListener("popstate", function () {
      const parsed = readStateFromURL();
      assignState(parsed);
      syncControls();
      render();
      openMealFromURL(parsed.mealId);
    });

    const s = store();
    if (s && typeof s.on === "function") {
      try {
        s.on("favorites-change", syncFavoriteButtons);
      } catch (err) {
        /* global layout sync still applies */
      }
    }

    bindStuckState();
  }

  /* ------------------------------------------------------------------ */
  /* Init                                                                */
  /* ------------------------------------------------------------------ */

  /**
   * Cache DOM references, restore URL state, bind events and first render.
   */
  function init() {
    if (initialized) return;
    initialized = true;

    els.grid = document.getElementById("menu-grid");
    els.empty = document.getElementById("menu-empty");
    els.search = document.getElementById("menu-search-input");
    els.searchClear = document.getElementById("menu-search-clear");
    els.range = document.getElementById("menu-max-calories");
    els.rangeValue = document.getElementById("menu-max-calories-value");
    els.sort = document.getElementById("menu-sort");
    els.categoryChips = document.getElementById("menu-category-chips");
    els.dietChips = document.getElementById("menu-diet-chips");
    els.clearAll = document.getElementById("menu-clear-all");
    els.count = document.getElementById("menu-result-count");
    els.filterBar = document.getElementById("menu-filters");
    els.sentinel = document.getElementById("menu-filter-sentinel");
    els.results = document.querySelector(".menu-results");

    if (!els.grid || !els.empty) return;

    enhanceChipRow(els.categoryChips);
    enhanceChipRow(els.dietChips);
    setupResultsMeta();

    const parsed = readStateFromURL();
    assignState(parsed);

    bindEvents();
    syncControls();
    render();

    if (parsed.mealId) openMealFromURL(parsed.mealId);
  }

  const helper = ui();
  if (helper && typeof helper.onReady === "function") {
    helper.onReady(init);
  } else if (typeof document !== "undefined") {
    if (document.readyState !== "loading") init();
    else document.addEventListener("DOMContentLoaded", init, { once: true });
  }
})();
