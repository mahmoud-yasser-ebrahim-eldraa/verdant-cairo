/**
 * Verdant — dashboard page (demo account area).
 *
 * Guarded locked state for signed-out visitors; for members it renders
 * today's plan, target progress, the 7-day plan, favourites (shared meal /
 * recipe cards), order history and the profile form from VerdantStore.
 * Re-renders on verdant:* store events. No direct storage access.
 */
(function () {
  "use strict";

  const DAY_KEYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
  const DAY_LABELS = {
    monday: "Monday",
    tuesday: "Tuesday",
    wednesday: "Wednesday",
    thursday: "Thursday",
    friday: "Friday",
    saturday: "Saturday",
    sunday: "Sunday"
  };
  const SLOT_KEYS = ["breakfast", "lunch", "dinner"];
  const SLOT_LABELS = { breakfast: "Breakfast", lunch: "Lunch", dinner: "Dinner" };
  const PANELS = ["overview", "plan", "favourites", "orders", "profile"];
  const DIET_LABELS = {
    balanced: "Balanced",
    vegetarian: "Vegetarian",
    vegan: "Vegan",
    "high-protein": "High protein",
    "gluten-free": "Gluten-free",
    "low-carb": "Low carb",
    "dairy-free": "Dairy-free"
  };

  /**
   * @returns {Object} VerdantUI, or an empty object when unavailable.
   */
  function ui() {
    return (typeof window !== "undefined" && window.VerdantUI) || {};
  }

  /**
   * @returns {Object} VerdantStore, or an empty object when unavailable.
   */
  function store() {
    return (typeof window !== "undefined" && window.VerdantStore) || {};
  }

  /**
   * @returns {Object} VERDANT_DATA, or an empty object.
   */
  function catalog() {
    return (typeof window !== "undefined" && window.VERDANT_DATA) || {};
  }

  /**
   * Escape a value for HTML interpolation.
   * @param {*} value - Value to escape.
   * @returns {string} Escaped string.
   */
  function esc(value) {
    const u = ui();
    if (typeof u.escapeHtml === "function") return u.escapeHtml(value);
    return String(value === null || value === undefined ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * Render an icon by name.
   * @param {string} name - Icon name.
   * @param {string} [className] - Extra icon classes.
   * @returns {string} SVG markup.
   */
  function icon(name, className) {
    const u = ui();
    if (typeof u.icon === "function") return u.icon(name, className || "");
    return '<svg class="icon ' + esc(className || "") + '" aria-hidden="true" focusable="false"><use href="#i-' + esc(name) + '"></use></svg>';
  }

  /**
   * Replace every [data-icon] placeholder with a real icon.
   * @param {Element} root - Scope to search.
   */
  function hydrateIcons(root) {
    const scope = root || document;
    Array.prototype.forEach.call(scope.querySelectorAll("[data-icon]"), function (el) {
      const name = el.getAttribute("data-icon");
      if (name) el.innerHTML = icon(name);
    });
  }

  /**
   * Show a toast without assuming ui.js loaded.
   * @param {string} message - Plain-text message.
   * @param {string} [type] - success | error | info.
   */
  function toast(message, type) {
    const u = ui();
    if (typeof u.toast === "function") u.toast(message, type || "success");
  }

  /**
   * @param {string} selector - CSS selector.
   * @param {Element} [root] - Scope element.
   * @returns {Element|null} The first match, or null.
   */
  function qs(selector, root) {
    return (root || document).querySelector(selector);
  }

  /**
   * @param {string} selector - CSS selector.
   * @param {Element} [root] - Scope element.
   * @returns {Array} All matches as a plain array.
   */
  function qsa(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  /**
   * Format a number with thousands separators.
   * @param {*} value - Number to format.
   * @returns {string} Grouped number string.
   */
  function formatNumber(value) {
    const u = ui();
    if (typeof u.formatNumber === "function") return u.formatNumber(value);
    const n = Number(value);
    return Number.isFinite(n) ? Math.round(n).toLocaleString("en-GB") : "0";
  }

  /**
   * Format an amount in EGP.
   * @param {*} value - Amount in EGP.
   * @returns {string} E.g. "EGP 185".
   */
  function formatEGP(value) {
    const u = ui();
    if (typeof u.formatEGP === "function") return u.formatEGP(value);
    return "EGP " + formatNumber(value);
  }

  /**
   * @param {*} value - Candidate number.
   * @param {number} fallback - Fallback when not finite.
   * @returns {number} The finite number, or the fallback.
   */
  function toNumber(value, fallback) {
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
  }

  /**
   * @param {string} name - Full name.
   * @returns {string} First name, or "".
   */
  function firstNameOf(name) {
    const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
    return parts.length ? parts[0] : "";
  }

  /**
   * @param {string} name - Full name.
   * @returns {string} Up to two initials.
   */
  function initialsOf(name) {
    const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "V";
    return parts.slice(0, 2).map(function (part) { return part.charAt(0); }).join("").toUpperCase();
  }

  /**
   * Time-of-day greeting prefix.
   * @param {Date} date - Reference date.
   * @returns {string} "Good morning" | "Good afternoon" | "Good evening".
   */
  function greetingFor(date) {
    const hour = date.getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  }

  /**
   * Format a stored ISO date for display.
   * @param {*} value - ISO date string.
   * @param {Object} [options] - Intl date options.
   * @returns {string} Formatted date, or "" when unparseable.
   */
  function formatDate(value, options) {
    if (!value) return "";
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return String(value);
    return parsed.toLocaleDateString("en-GB", options || { day: "numeric", month: "short", year: "numeric" });
  }

  /**
   * @returns {string} Today's planner day key (monday-first lowercase).
   */
  function todayKey() {
    const keys = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
    return keys[new Date().getDay()];
  }

  /**
   * Find a meal record by id from the catalogue.
   * @param {string} id - Meal id.
   * @returns {Object|null} The meal, or null.
   */
  function findMeal(id) {
    const meals = Array.isArray(catalog().meals) ? catalog().meals : [];
    for (let i = 0; i < meals.length; i += 1) {
      if (meals[i] && meals[i].id === id) return meals[i];
    }
    return null;
  }

  /**
   * @returns {string} A human label for a diet key.
   * @param {string} diet - Diet key.
   * @returns {string} Label.
   */
  function dietLabel(diet) {
    const key = String(diet || "balanced").trim().toLowerCase();
    return DIET_LABELS[key] || (key ? key.replace(/-/g, " ") : "Balanced");
  }

  /**
   * Normalise a diet value to a select option key.
   * @param {*} diet - Diet value from the store/profile.
   * @returns {string} A known option value.
   */
  function dietKey(diet) {
    const key = String(diet || "balanced").trim().toLowerCase().replace(/\s+/g, "-");
    return Object.prototype.hasOwnProperty.call(DIET_LABELS, key) ? key : "balanced";
  }

  /**
   * Derive macro grams from a calorie target (30/40/30 split).
   * @param {number} kcal - Daily calorie target.
   * @returns {{protein: number, carbs: number, fat: number}} Macro grams.
   */
  function macrosFor(kcal) {
    const target = Math.round(toNumber(kcal, 2000));
    return {
      protein: Math.round((target * 0.3) / 4),
      carbs: Math.round((target * 0.4) / 4),
      fat: Math.round((target * 0.3) / 9)
    };
  }

  /**
   * Resolve one day of the plan to meal records plus totals.
   * @param {string} dayKey - e.g. "monday".
   * @returns {{meals: Object, totals: Object}} Slot meals (record or null) and macro totals.
   */
  function dayWithMeals(dayKey) {
    const s = store();
    let byDay = null;
    try {
      if (s.planner && typeof s.planner.byDay === "function") byDay = s.planner.byDay(dayKey);
    } catch (err) {
      byDay = null;
    }
    if (byDay && typeof byDay === "object" && byDay.totals) {
      return {
        meals: {
          breakfast: byDay.breakfast || null,
          lunch: byDay.lunch || null,
          dinner: byDay.dinner || null
        },
        totals: byDay.totals
      };
    }
    const plan = (s.planner && typeof s.planner.get === "function") ? s.planner.get() : {};
    const dayPlan = plan[dayKey] || {};
    const meals = {};
    const totals = { kcal: 0, protein: 0, carbs: 0, fat: 0, days: 0, meals: 0 };
    SLOT_KEYS.forEach(function (slot) {
      const meal = dayPlan[slot] ? findMeal(dayPlan[slot]) : null;
      meals[slot] = meal;
      if (meal) {
        totals.kcal += toNumber(meal.kcal, 0);
        totals.protein += toNumber(meal.protein, 0);
        totals.carbs += toNumber(meal.carbs, 0);
        totals.fat += toNumber(meal.fat, 0);
        totals.meals += 1;
      }
    });
    totals.kcal = Math.round(totals.kcal);
    totals.protein = Math.round(totals.protein);
    totals.carbs = Math.round(totals.carbs);
    totals.fat = Math.round(totals.fat);
    totals.days = totals.meals ? 1 : 0;
    return { meals: meals, totals: totals };
  }

  /**
   * Initialise the dashboard page.
   */
  function init() {
    const lockedEl = qs("#dash-locked");
    const appEl = qs("#dash-app");
    if (!lockedEl || !appEl) return;
    hydrateIcons(document);

    let activePanel = "overview";
    let profileDirty = false;

    /* ---------------- Tabs ---------------- */

    /**
     * Activate a dashboard panel.
     * @param {string} name - Panel key (overview|plan|favourites|orders|profile).
     * @param {{focus?: boolean, updateHash?: boolean}} [options] - Behaviour flags.
     */
    function showPanel(name, options) {
      const target = PANELS.indexOf(name) !== -1 ? name : "overview";
      activePanel = target;
      qsa("[data-dash-tab]").forEach(function (btn) {
        const selected = btn.getAttribute("data-dash-tab") === target;
        btn.classList.toggle("is-active", selected);
        if (selected) btn.setAttribute("aria-current", "page");
        else btn.removeAttribute("aria-current");
      });
      qsa("[data-dash-panel]").forEach(function (panel) {
        const on = panel.getAttribute("data-dash-panel") === target;
        panel.hidden = !on;
        panel.classList.toggle("is-active", on);
      });
      if (!options || options.updateHash !== false) {
        try {
          window.history.replaceState(window.history.state, "", "#" + target);
        } catch (err) {
          /* hash updates are best-effort */
        }
      }
      if (options && options.focus) {
        const panel = qs('[data-dash-panel="' + target + '"]');
        if (panel && typeof panel.focus === "function") panel.focus({ preventScroll: true });
      }
    }

    document.addEventListener("click", function (event) {
      const tabBtn = event.target && typeof event.target.closest === "function"
        ? event.target.closest("[data-dash-tab]") : null;
      if (tabBtn && appEl.contains(tabBtn)) {
        showPanel(tabBtn.getAttribute("data-dash-tab"));
        return;
      }
      const gotoBtn = event.target && typeof event.target.closest === "function"
        ? event.target.closest("[data-dash-goto]") : null;
      if (gotoBtn && appEl.contains(gotoBtn)) {
        showPanel(gotoBtn.getAttribute("data-dash-goto"), { focus: true });
      }
    });

    /* Arrow-key navigation across the sidebar nav. */
    const navEl = qs(".dash-page__nav");
    if (navEl) {
      navEl.addEventListener("keydown", function (event) {
        if (["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"].indexOf(event.key) === -1) return;
        const buttons = qsa("[data-dash-tab]", navEl);
        if (!buttons.length) return;
        const current = buttons.indexOf(document.activeElement);
        let nextIndex = current;
        if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = (current + 1) % buttons.length;
        else if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = (current + buttons.length - 1) % buttons.length;
        else if (event.key === "Home") nextIndex = 0;
        else if (event.key === "End") nextIndex = buttons.length - 1;
        if (nextIndex === current && current !== -1) return;
        event.preventDefault();
        const btn = buttons[nextIndex < 0 ? 0 : nextIndex];
        showPanel(btn.getAttribute("data-dash-tab"));
        btn.focus();
      });
    }

    /* ---------------- Renderers ---------------- */

    /**
     * Render the greeting, sidebar identity and stat cards.
     * @param {Object} user - Signed-in user.
     */
    function renderHeaderAndStats(user) {
      const s = store();
      const now = new Date();
      const first = firstNameOf(user.name);
      const greetingEl = qs("#dash-greeting");
      if (greetingEl) {
        greetingEl.textContent = greetingFor(now) + (first ? ", " + first : "") + ".";
      }
      const joinedText = formatDate(user.joined, { month: "long", year: "numeric" });
      const sublineEl = qs("#dash-subline");
      if (sublineEl) {
        const todayText = now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
        sublineEl.textContent = todayText + (joinedText ? " · Member since " + joinedText : "");
      }

      const avatarEl = qs("#dash-avatar");
      if (avatarEl) avatarEl.textContent = initialsOf(user.name);
      const nameEl = qs("#dash-name");
      if (nameEl) nameEl.textContent = String(user.name || "");
      const emailEl = qs("#dash-email");
      if (emailEl) emailEl.textContent = String(user.email || "");
      const joinedEl = qs("#dash-joined");
      if (joinedEl) joinedEl.textContent = joinedText ? "Member since " + joinedText : "Verdant member";
      const dietEl = qs("#dash-diet");
      if (dietEl) dietEl.textContent = dietLabel(user.diet);

      let targets = { kcal: 2000 };
      try {
        if (s.targets && typeof s.targets.get === "function") targets = s.targets.get();
      } catch (err) {
        targets = { kcal: 2000 };
      }
      const targetEl = qs("#stat-target");
      if (targetEl) targetEl.textContent = formatNumber(targets.kcal) + " kcal";

      let planCount = 0;
      try {
        if (s.planner && typeof s.planner.count === "function") planCount = s.planner.count();
      } catch (err) {
        planCount = 0;
      }
      const planEl = qs("#stat-plan");
      if (planEl) planEl.textContent = planCount + " / 21";

      let favCount = 0;
      try {
        favCount = (s.favorites.meals ? s.favorites.meals().length : 0)
          + (s.favorites.recipes ? s.favorites.recipes().length : 0);
      } catch (err) {
        favCount = 0;
      }
      const favEl = qs("#stat-favs");
      if (favEl) favEl.textContent = String(favCount);

      let orderCount = 0;
      try {
        if (s.orders && typeof s.orders.list === "function") orderCount = s.orders.list().length;
      } catch (err) {
        orderCount = 0;
      }
      const ordersEl = qs("#stat-orders");
      if (ordersEl) ordersEl.textContent = String(orderCount);
    }

    /**
     * Build one macro progress bar against a target.
     * @param {string} label - Bar label.
     * @param {number} value - Current amount.
     * @param {number} target - Target amount.
     * @param {string} unit - Unit suffix ("kcal" or "g").
     * @param {string} modifier - Extra modifier class for the fill colour.
     * @returns {string} Macro-bar HTML.
     */
    function macroBar(label, value, target, unit, modifier) {
      const safeTarget = Math.max(1, toNumber(target, 1));
      const pct = Math.min(100, Math.max(0, Math.round((toNumber(value, 0) / safeTarget) * 100)));
      return '<div class="macro-bar ' + esc(modifier || "") + '">' +
        '<div class="macro-bar__row"><span class="macro-bar__label">' + esc(label) + '</span>' +
        '<span class="macro-bar__value">' + esc(formatNumber(value)) + " / " + esc(formatNumber(target)) + " " + esc(unit) + " · " + pct + "%</span></div>" +
        '<div class="macro-bar__track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '" aria-label="' + esc(label + ": " + formatNumber(value) + " of " + formatNumber(target) + " " + unit) + '">' +
        '<span class="macro-bar__fill" style="width:' + pct + '%"></span></div></div>';
    }

    /**
     * Render today's three slots.
     */
    function renderToday() {
      const root = qs("#today-slots");
      if (!root) return;
      const day = dayWithMeals(todayKey());
      const html = SLOT_KEYS.map(function (slot) {
        const meal = day.meals[slot];
        const label = '<span class="dash-page__today-label">' + esc(SLOT_LABELS[slot]) + "</span>";
        if (!meal) {
          return '<div class="dash-page__today-slot">' + label +
            '<div class="dash-page__today-empty"><span>No ' + esc(SLOT_LABELS[slot].toLowerCase()) + " planned yet.</span>" +
            '<a class="btn btn--secondary btn--sm" href="planner.html">' + icon("plus") + " Add from planner</a></div></div>";
        }
        const meta = formatNumber(meal.kcal) + " kcal · " + formatNumber(meal.protein) + " g protein · " + formatEGP(meal.price);
        return '<div class="dash-page__today-slot">' + label +
          '<div class="dash-page__today-meal">' +
          (meal.image
            ? '<img src="' + esc(meal.image) + '" alt="" width="128" height="128" loading="lazy" decoding="async">'
            : '<span class="dash-page__today-meal-thumb" aria-hidden="true">' + icon("bowl") + "</span>") +
          '<span class="dash-page__today-meal-body"><strong>' + esc(meal.name) + "</strong><small>" + esc(meta) + "</small></span>" +
          '<span class="dash-page__today-actions">' +
          '<button type="button" class="btn btn--ghost btn--sm" data-open-meal="' + esc(meal.id) + '">Details</button>' +
          '<button type="button" class="btn btn--primary btn--sm" data-add-to-cart="' + esc(meal.id) + '" aria-label="' + esc("Add " + meal.name + " to basket") + '">' + icon("plus") + "<span>Add</span></button>" +
          "</span></div></div>";
      }).join("");
      root.innerHTML = html;
    }

    /**
     * Render today's progress against the daily targets.
     */
    function renderProgress() {
      const root = qs("#target-progress");
      if (!root) return;
      const s = store();
      let targets = { kcal: 2000, protein: 150, carbs: 200, fat: 67 };
      try {
        if (s.targets && typeof s.targets.get === "function") targets = s.targets.get();
      } catch (err) {
        /* keep defaults */
      }
      const day = dayWithMeals(todayKey());
      const totals = day.totals || {};
      const closePct = Math.min(100, Math.round((toNumber(totals.kcal, 0) / Math.max(1, toNumber(targets.kcal, 2000))) * 100));
      root.innerHTML =
        '<div class="dash-page__progress-close"><span>Calories today</span>' +
        "<strong>" + esc(formatNumber(totals.kcal)) + " <small>of " + esc(formatNumber(targets.kcal)) + " kcal · " + closePct + "%</small></strong></div>" +
        macroBar("Calories", totals.kcal, targets.kcal, "kcal", "macro-bar--fat") +
        macroBar("Protein", totals.protein, targets.protein, "g", "macro-bar--protein") +
        macroBar("Carbs", totals.carbs, targets.carbs, "g", "macro-bar--carbs") +
        macroBar("Fat", totals.fat, targets.fat, "g", "");
    }

    /**
     * Render the compact 7-day plan (or its empty state).
     */
    function renderWeekPlan() {
      const root = qs("#week-plan");
      if (!root) return;
      const s = store();
      let count = 0;
      try {
        count = s.planner && typeof s.planner.count === "function" ? s.planner.count() : 0;
      } catch (err) {
        count = 0;
      }
      const u = ui();
      if (!count) {
        root.innerHTML = typeof u.emptyState === "function"
          ? u.emptyState({
              icon: "calendar",
              title: "No plan yet",
              text: "Build a week in the planner and it will appear here, meal by meal.",
              actionLabel: "Build my week",
              actionHref: "planner.html"
            })
          : '<div class="empty-state"><h3 class="empty-state__title">No plan yet</h3><p>Build a week in the planner.</p></div>';
        return;
      }
      const today = todayKey();
      const cards = DAY_KEYS.map(function (dayKey) {
        const day = dayWithMeals(dayKey);
        const slots = SLOT_KEYS.map(function (slot) {
          const meal = day.meals[slot];
          if (!meal) {
            return '<div class="dash-page__day-slot is-empty"><span class="dash-page__day-slot-label">' +
              esc(SLOT_LABELS[slot]) + "</span><strong>Empty</strong></div>";
          }
          return '<div class="dash-page__day-slot"><span class="dash-page__day-slot-label">' +
            esc(SLOT_LABELS[slot]) + "</span><strong>" + esc(meal.name) + "</strong><small>" +
            esc(formatNumber(meal.kcal)) + " kcal</small></div>";
        }).join("");
        const isToday = dayKey === today;
        return '<article class="dash-page__day' + (isToday ? " is-today" : "") + '">' +
          '<div class="dash-page__day-head"><h3>' + esc(DAY_LABELS[dayKey]) + "</h3>" +
          (isToday ? "<span>Today</span>" : "") + "</div>" +
          '<div class="dash-page__day-slots">' + slots + "</div>" +
          '<div class="dash-page__day-total"><span><strong>' + esc(formatNumber(day.totals.kcal)) + "</strong> kcal</span>" +
          '<span>' + esc(day.totals.meals) + " of 3 meals</span></div></article>";
      }).join("");
      root.innerHTML = '<div class="dash-page__week">' + cards + "</div>";
    }

    /**
     * Render saved meals and recipes with the shared card factories.
     */
    function renderFavourites() {
      const root = qs("#fav-root");
      if (!root) return;
      /* Preserve focus when a favourite heart triggers the re-render. */
      const activeFav = document.activeElement && root.contains(document.activeElement)
        && document.activeElement.hasAttribute("data-favorite")
        ? document.activeElement.getAttribute("data-favorite") : null;
      const s = store();
      let meals = [];
      let recipes = [];
      try {
        meals = s.favorites && typeof s.favorites.meals === "function" ? s.favorites.meals() : [];
        recipes = s.favorites && typeof s.favorites.recipes === "function" ? s.favorites.recipes() : [];
      } catch (err) {
        meals = [];
        recipes = [];
      }
      const u = ui();
      if (!meals.length && !recipes.length) {
        root.innerHTML = (typeof u.emptyState === "function"
          ? u.emptyState({
              icon: "heart",
              title: "Nothing saved yet",
              text: "Tap the heart on any meal or recipe and it will wait for you here.",
              actionLabel: "Browse the menu",
              actionHref: "menu.html"
            })
          : '<div class="empty-state"><h3 class="empty-state__title">Nothing saved yet</h3></div>') +
          '<p class="muted dash-page__fav-empty-note">You can also save recipes from the <a href="recipes.html">recipes library</a>.</p>';
        if (activeFav) {
          const panel = qs('[data-dash-panel="favourites"]');
          if (panel && typeof panel.focus === "function") panel.focus({ preventScroll: true });
        }
        return;
      }

      let html = "";
      if (meals.length) {
        const cards = typeof u.mealCard === "function"
          ? meals.map(function (meal, index) { return u.mealCard(meal, { index: index, favorite: true }); }).join("")
          : "";
        html += '<div class="dash-page__fav-group"><h3>Saved meals <span class="muted">(' + meals.length + ")</span></h3>" +
          '<div class="dash-page__fav-grid">' + cards + "</div></div>";
      }
      if (recipes.length) {
        const cards = typeof u.recipeCard === "function"
          ? recipes.map(function (recipe, index) { return u.recipeCard(recipe, { index: index, favorite: true }); }).join("")
          : "";
        html += '<div class="dash-page__fav-group"><h3>Saved recipes <span class="muted">(' + recipes.length + ")</span></h3>" +
          '<div class="dash-page__fav-grid">' + cards + "</div></div>";
      }
      root.innerHTML = html;
      if (activeFav) {
        const target = qs('[data-favorite="' + activeFav.replace(/"/g, "") + '"]', root)
          || qs("[data-favorite]", root);
        if (target && typeof target.focus === "function") target.focus({ preventScroll: true });
      }
    }

    /**
     * Summarise an order's items for the history table.
     * @param {Object} order - Stored order record.
     * @returns {string} Human-readable item summary.
     */
    function orderItemsText(order) {
      const items = Array.isArray(order.items) ? order.items : (Array.isArray(order.lines) ? order.lines : []);
      if (!items.length) return "—";
      const parts = items.map(function (item) {
        if (!item || typeof item !== "object") return String(item || "");
        const name = item.name || (item.id ? findMeal(item.id) && findMeal(item.id).name : "") || item.id || "Meal";
        const qty = toNumber(item.qty, 1);
        return qty > 1 ? qty + " × " + name : String(name);
      }).filter(Boolean);
      return parts.join(", ") || "—";
    }

    /**
     * @param {Object} order - Stored order record.
     * @returns {number} Order total in EGP.
     */
    function orderTotal(order) {
      if (typeof order.total === "number") return order.total;
      if (order.totals && typeof order.totals.total === "number") return order.totals.total;
      const parsed = Number(order.total);
      return Number.isFinite(parsed) ? parsed : 0;
    }

    /**
     * @param {Object} order - Stored order record.
     * @returns {{label: string, className: string}} Status chip label and class.
     */
    function orderStatus(order) {
      const raw = String(order.status || "confirmed").trim().toLowerCase();
      if (raw === "delivered") return { label: "Delivered", className: "status--delivered" };
      if (raw === "pending" || raw === "preparing") return { label: raw === "pending" ? "Pending" : "Preparing", className: "status--pending" };
      if (raw === "cancelled" || raw === "canceled") return { label: "Cancelled", className: "status--cancelled" };
      return { label: "Confirmed", className: "status--confirmed" };
    }

    /**
     * Render the order history (table on wider screens via .table-wrap).
     */
    function renderOrders() {
      const root = qs("#orders-root");
      if (!root) return;
      const s = store();
      let orders = [];
      try {
        orders = s.orders && typeof s.orders.list === "function" ? s.orders.list() : [];
      } catch (err) {
        orders = [];
      }
      const u = ui();
      if (!orders.length) {
        root.innerHTML = typeof u.emptyState === "function"
          ? u.emptyState({
              icon: "package",
              title: "No orders yet",
              text: "When you check out, your orders will be listed here with their status and totals.",
              actionLabel: "Browse the menu",
              actionHref: "menu.html"
            })
          : '<div class="empty-state"><h3 class="empty-state__title">No orders yet</h3></div>';
        return;
      }
      const rows = orders.map(function (order) {
        const status = orderStatus(order);
        const dateText = formatDate(order.date || order.createdAt);
        return "<tr>" +
          "<td><strong>" + esc(order.id || "—") + "</strong></td>" +
          "<td>" + esc(dateText || "—") + "</td>" +
          '<td><span class="dash-page__order-items">' + esc(orderItemsText(order)) + "</span></td>" +
          '<td><span class="status ' + esc(status.className) + '">' + esc(status.label) + "</span></td>" +
          '<td><span class="price">' + esc(formatEGP(orderTotal(order))) + "</span></td>" +
          "</tr>";
      }).join("");
      root.innerHTML = '<div class="table-wrap"><table class="table">' +
        "<thead><tr><th scope=\"col\">Order</th><th scope=\"col\">Date</th><th scope=\"col\">Items</th><th scope=\"col\">Status</th><th scope=\"col\">Total</th></tr></thead>" +
        "<tbody>" + rows + "</tbody></table></div>";
    }

    /* ---------------- Profile ---------------- */

    const profileForm = qs("#profile-form");
    const profileName = qs("#profile-name");
    const profileEmail = qs("#profile-email");
    const profilePhone = qs("#profile-phone");
    const profileDiet = qs("#profile-diet");
    const profileKcal = qs("#profile-kcal");

    /**
     * Set or clear a profile field error.
     * @param {string} inputId - Input id.
     * @param {string} errorId - Error element id.
     * @param {string} message - Error text ("" clears).
     */
    function setProfileError(inputId, errorId, message) {
      const input = document.getElementById(inputId);
      const error = document.getElementById(errorId);
      if (error) error.textContent = message || "";
      if (input) {
        input.classList.toggle("is-invalid", !!message);
        if (message) input.setAttribute("aria-invalid", "true");
        else input.removeAttribute("aria-invalid");
      }
    }

    /**
     * Fill the profile form from the store (skipped while the user is editing).
     * @param {Object} user - Signed-in user.
     */
    function renderProfile(user) {
      if (profileDirty) return;
      const s = store();
      let targets = { kcal: 2000 };
      try {
        if (s.targets && typeof s.targets.get === "function") targets = s.targets.get();
      } catch (err) {
        targets = { kcal: 2000 };
      }
      if (profileName) profileName.value = String(user.name || "");
      if (profileEmail) profileEmail.value = String(user.email || "");
      if (profilePhone) profilePhone.value = String(user.phone || "");
      if (profileDiet) profileDiet.value = dietKey(user.diet);
      if (profileKcal) profileKcal.value = String(Math.round(toNumber(targets.kcal, 2000)));
    }

    if (profileForm) {
      profileForm.addEventListener("input", function () {
        profileDirty = true;
        const success = qs("#profile-success");
        if (success) success.hidden = true;
      });
      profileForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const alertEl = qs("#profile-alert");
        const alertText = qs("#profile-alert-text");
        const successEl = qs("#profile-success");
        ["profile-name", "profile-phone", "profile-kcal"].forEach(function (id) {
          const input = document.getElementById(id);
          if (input) {
            input.classList.remove("is-invalid");
            input.removeAttribute("aria-invalid");
          }
        });
        setProfileError("profile-name", "profile-name-error", "");
        setProfileError("profile-phone", "profile-phone-error", "");
        setProfileError("profile-kcal", "profile-kcal-error", "");
        if (alertEl) alertEl.hidden = true;
        if (successEl) successEl.hidden = true;

        const name = profileName ? profileName.value.trim() : "";
        const phone = profilePhone ? profilePhone.value.trim() : "";
        const diet = profileDiet ? profileDiet.value : "balanced";
        const kcal = Math.round(toNumber(profileKcal ? profileKcal.value : NaN, NaN));

        let firstInvalid = null;
        if (name.length < 3) {
          setProfileError("profile-name", "profile-name-error", "Please enter your full name (at least 3 characters).");
          firstInvalid = profileName;
        }
        if (phone && phone.replace(/[^\d+]/g, "").length < 7) {
          setProfileError("profile-phone", "profile-phone-error", "Please enter a valid phone number, or leave it blank.");
          if (!firstInvalid) firstInvalid = profilePhone;
        }
        if (!Number.isFinite(kcal) || kcal < 1200 || kcal > 3600) {
          setProfileError("profile-kcal", "profile-kcal-error", "Please set a daily target between 1,200 and 3,600 kcal.");
          if (!firstInvalid) firstInvalid = profileKcal;
        }
        if (firstInvalid) {
          if (alertText) alertText.textContent = "Please check the highlighted fields and try again.";
          if (alertEl) alertEl.hidden = false;
          if (typeof firstInvalid.focus === "function") firstInvalid.focus();
          return;
        }

        const s = store();
        let updated = null;
        try {
          if (s.auth && typeof s.auth.update === "function") {
            updated = s.auth.update({ name: name, phone: phone, diet: diet });
          }
        } catch (err) {
          updated = null;
        }
        const macros = macrosFor(kcal);
        try {
          if (s.targets && typeof s.targets.set === "function") {
            s.targets.set({ kcal: kcal, protein: macros.protein, carbs: macros.carbs, fat: macros.fat });
          }
        } catch (err) {
          /* targets are best-effort alongside the profile update */
        }
        profileDirty = false;
        if (successEl) successEl.hidden = false;
        toast("Profile saved.", "success");
        if (updated) renderAll(updated);
      });
    }

    /* ---------------- Sign out ---------------- */

    /**
     * Confirm then sign out, returning the page to its locked state.
     */
    function handleSignOut() {
      const u = ui();
      const finish = function () {
        const s = store();
        try {
          if (s.auth && typeof s.auth.signOut === "function") s.auth.signOut();
        } catch (err) {
          /* store handles failures internally */
        }
        profileDirty = false;
        renderAll(null);
        toast("You’ve been signed out. See you soon.", "success");
        const lockedHeading = qs("#dash-locked-h1");
        if (lockedHeading) {
          lockedHeading.setAttribute("tabindex", "-1");
          lockedHeading.focus({ preventScroll: true });
        }
      };
      if (typeof u.confirm === "function") {
        u.confirm({
          title: "Sign out?",
          message: "You’ll return to the locked view. Your plan, favourites and orders stay saved in this browser.",
          confirmLabel: "Sign out",
          cancelLabel: "Stay signed in",
          danger: true
        }).then(function (confirmed) {
          if (confirmed) finish();
        });
      } else {
        finish();
      }
    }

    document.addEventListener("click", function (event) {
      const btn = event.target && typeof event.target.closest === "function"
        ? event.target.closest("[data-signout]") : null;
      if (btn && appEl.contains(btn)) handleSignOut();
    });

    /* ---------------- Master render + events ---------------- */

    /**
     * Render the whole dashboard for the current session.
     * @param {Object|null} user - Signed-in user, or null when signed out.
     */
    function renderAll(user) {
      const current = user === undefined
        ? (function () {
            const s = store();
            try {
              return s.auth && typeof s.auth.user === "function" ? s.auth.user() : null;
            } catch (err) {
              return null;
            }
          })()
        : user;
      if (!current) {
        appEl.hidden = true;
        lockedEl.hidden = false;
        return;
      }
      lockedEl.hidden = true;
      appEl.hidden = false;
      renderHeaderAndStats(current);
      renderToday();
      renderProgress();
      renderWeekPlan();
      renderFavourites();
      renderOrders();
      renderProfile(current);
    }

    const s0 = store();
    if (s0 && typeof s0.on === "function") {
      s0.on("auth-change", function () {
        profileDirty = false;
        renderAll();
      });
      s0.on("favorites-change", function () {
        renderAll();
      });
      s0.on("planner-change", function () {
        renderAll();
      });
      s0.on("targets-change", function () {
        renderAll();
      });
      s0.on("orders-change", function () {
        renderAll();
      });
      s0.on("cart-change", function () {
        /* Cart changes do not affect the dashboard; listener kept for completeness. */
      });
    }

    /* ---------------- Initial state ---------------- */

    renderAll();

    /* Restore the panel from the URL hash (e.g. dashboard.html#orders). */
    let initialPanel = "overview";
    try {
      const hash = String(window.location.hash || "").replace(/^#/, "").toLowerCase();
      if (PANELS.indexOf(hash) !== -1) initialPanel = hash;
    } catch (err) {
      initialPanel = "overview";
    }
    showPanel(initialPanel, { updateHash: false });

    const u2 = ui();
    if (typeof u2.observeReveals === "function") {
      try {
        u2.observeReveals();
      } catch (err) {
        /* reveals are decorative */
      }
    }
  }

  const readyUi = (typeof window !== "undefined" && window.VerdantUI) || {};
  if (typeof readyUi.onReady === "function") readyUi.onReady(init);
  else if (document.readyState !== "loading") init();
  else document.addEventListener("DOMContentLoaded", init, { once: true });
})();
