/**
 * Verdant home page — featured meals, values, planner preview,
 * nutrition teaser, testimonial carousel and journal preview.
 * All rendering goes through VERDANT_DATA / VerdantStore / VerdantUI;
 * dynamic strings are escaped with VerdantUI.escapeHtml.
 */
(function () {
  "use strict";

  const DAY_KEYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
  const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const SLOT_KEYS = ["breakfast", "lunch", "dinner"];
  const SLOT_LABELS = { breakfast: "Breakfast", lunch: "Lunch", dinner: "Dinner" };

  /* A complete sample week, shown only until the visitor saves a plan. */
  const SAMPLE_PLAN = {
    monday: { breakfast: "m16", lunch: "m04", dinner: "m03" },
    tuesday: { breakfast: "m06", lunch: "m01", dinner: "m04" },
    wednesday: { breakfast: "m07", lunch: "m13", dinner: "m09" },
    thursday: { breakfast: "m11", lunch: "m03", dinner: "m01" },
    friday: { breakfast: "m16", lunch: "m10", dinner: "m13" },
    saturday: { breakfast: "m06", lunch: "m04", dinner: "m09" },
    sunday: { breakfast: "m07", lunch: "m01", dinner: "m03" }
  };

  /**
   * @returns {Object} VerdantUI, or an empty object when unavailable.
   */
  function ui() {
    return (typeof window !== "undefined" && window.VerdantUI) || {};
  }

  /**
   * @returns {Object} VerdantStore, or null when unavailable.
   */
  function store() {
    return (typeof window !== "undefined" && window.VerdantStore) || null;
  }

  /**
   * @returns {Object} VERDANT_DATA, or an empty object.
   */
  function data() {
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
   * Format a number with thousands separators.
   * @param {*} value - Number to format.
   * @returns {string} Formatted number.
   */
  function fmt(value) {
    const u = ui();
    if (typeof u.formatNumber === "function") return u.formatNumber(value);
    const n = Number(value);
    return Number.isFinite(n) ? String(Math.round(n)) : "0";
  }

  /**
   * @param {string} id - Element id.
   * @returns {Element|null} The element, or null.
   */
  function byId(id) {
    return document.getElementById(id);
  }

  /**
   * @param {*} value - Candidate number.
   * @param {number} fallback - Fallback when not finite.
   * @returns {number} Rounded integer.
   */
  function roundOr(value, fallback) {
    const n = Number(value);
    return Number.isFinite(n) ? Math.round(n) : fallback;
  }

  /* ------------------------------------------------------------------ */
  /* Static icons declared in index.html as [data-home-icon]            */
  /* ------------------------------------------------------------------ */

  /**
   * Replace every [data-home-icon="name"] placeholder with the shared icon.
   */
  function hydrateIcons() {
    const u = ui();
    if (typeof u.icon !== "function") return;
    document.querySelectorAll("[data-home-icon]").forEach(function (el) {
      const name = el.getAttribute("data-home-icon") || "";
      if (name) el.innerHTML = u.icon(name);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Featured meals                                                     */
  /* ------------------------------------------------------------------ */

  /* The home page shows a clean row of four reference dishes. */
  const FEATURED_IDS = ["m01", "m03", "m04", "m13"];

  /**
   * Render the four featured meals with the shared meal card factory.
   * Card actions (add, favourite, details) are handled by layout.js delegation.
   */
  function renderFeaturedMeals() {
    const grid = byId("featured-meals-grid");
    if (!grid) return;
    const u = ui();
    const meals = Array.isArray(data().meals) ? data().meals : [];
    const byMealId = new Map();
    meals.forEach(function (meal) {
      if (meal && meal.id) byMealId.set(meal.id, meal);
    });
    let featured = FEATURED_IDS
      .map(function (id) { return byMealId.get(id); })
      .filter(function (meal) { return Boolean(meal); });
    if (featured.length < FEATURED_IDS.length) {
      featured = meals.filter(function (meal) { return meal && meal.featured; }).slice(0, FEATURED_IDS.length);
    }

    if (!featured.length || typeof u.mealCard !== "function") {
      grid.innerHTML = typeof u.emptyState === "function"
        ? u.emptyState({
            icon: "bowl",
            title: "No featured meals this week",
            text: "The full menu is still full of good things. Take a look and build your own shortlist.",
            actionLabel: "Browse the menu",
            actionHref: "menu.html"
          })
        : "";
      return;
    }

    grid.innerHTML = featured.map(function (meal, index) {
      return u.mealCard(meal, { index: index, className: "reveal" });
    }).join("");
  }

  /* ------------------------------------------------------------------ */
  /* Why Verdant — value cards                                          */
  /* ------------------------------------------------------------------ */

  /**
   * Render the four numbered value cards from VERDANT_DATA.values.
   */
  function renderValues() {
    const grid = byId("home-values-grid");
    if (!grid) return;
    const u = ui();
    const values = Array.isArray(data().values) ? data().values : [];

    if (!values.length) {
      grid.innerHTML = typeof u.emptyState === "function"
        ? u.emptyState({
            icon: "leaf",
            title: "Our values are on their way",
            text: "We will publish them here shortly. In the meantime, the menu shows exactly how we cook."
          })
        : "";
      return;
    }

    grid.innerHTML = values.map(function (value, index) {
      const num = String(index + 1).padStart(2, "0");
      const iconHtml = typeof u.icon === "function" ? u.icon(value.icon || "leaf") : "";
      return (
        '<article class="value-card reveal" style="--i:' + index + '">' +
          '<span class="value-card__num" aria-hidden="true">' + esc(num) + "</span>" +
          '<span class="value-card__icon" aria-hidden="true">' + iconHtml + "</span>" +
          '<h3 class="value-card__title">' + esc(value.title || "") + "</h3>" +
          '<p class="value-card__text">' + esc(value.text || "") + "</p>" +
        "</article>"
      );
    }).join("");
  }

  /* ------------------------------------------------------------------ */
  /* Journal preview                                                    */
  /* ------------------------------------------------------------------ */

  /**
   * Render the latest three articles, newest first.
   */
  function renderJournalPreview() {
    const grid = byId("home-journal-grid");
    if (!grid) return;
    const u = ui();
    const articles = Array.isArray(data().articles) ? data().articles.slice() : [];

    articles.sort(function (a, b) {
      return String(b.date || "").localeCompare(String(a.date || ""));
    });
    const latest = articles.slice(0, 3);

    if (!latest.length || typeof u.articleCard !== "function") {
      grid.innerHTML = typeof u.emptyState === "function"
        ? u.emptyState({
            icon: "leaf",
            title: "Journal stories are coming",
            text: "Our kitchen notes will appear here soon. The planner and menu are ready today.",
            actionLabel: "Read the journal",
            actionHref: "journal.html"
          })
        : "";
      return;
    }

    grid.innerHTML = latest.map(function (article, index) {
      return u.articleCard(article, { index: index, className: "reveal" });
    }).join("");
  }

  /* ------------------------------------------------------------------ */
  /* Planner feature preview                                            */
  /* ------------------------------------------------------------------ */

  /**
   * @returns {Map} Meal id -> meal record.
   */
  function mealMap() {
    const meals = Array.isArray(data().meals) ? data().meals : [];
    const map = new Map();
    meals.forEach(function (meal) {
      if (meal && meal.id) map.set(meal.id, meal);
    });
    return map;
  }

  /**
   * @returns {number} Daily calorie target from the store, defaulting to 2000.
   */
  function calorieTarget() {
    const s = store();
    if (s && s.targets && typeof s.targets.get === "function") {
      const targets = s.targets.get();
      const kcal = roundOr(targets && targets.kcal, 2000);
      if (kcal > 0) return kcal;
    }
    return 2000;
  }

  /**
   * Sum macros for a plan without depending on store availability.
   * @param {Object} plan - Plan shaped { day: { slot: mealId } }.
   * @param {Map} meals - Meal map.
   * @returns {{kcal: number, protein: number, carbs: number, fat: number, meals: number, days: number}}
   */
  function planTotals(plan, meals) {
    const totals = { kcal: 0, protein: 0, carbs: 0, fat: 0, meals: 0, days: 0 };
    DAY_KEYS.forEach(function (day) {
      const dayPlan = plan && plan[day] ? plan[day] : {};
      let dayMeals = 0;
      SLOT_KEYS.forEach(function (slot) {
        const meal = meals.get(dayPlan[slot]);
        if (!meal) return;
        dayMeals += 1;
        totals.meals += 1;
        totals.kcal += Number(meal.kcal) || 0;
        totals.protein += Number(meal.protein) || 0;
        totals.carbs += Number(meal.carbs) || 0;
        totals.fat += Number(meal.fat) || 0;
      });
      if (dayMeals) totals.days += 1;
    });
    totals.kcal = Math.round(totals.kcal);
    totals.protein = Math.round(totals.protein);
    totals.carbs = Math.round(totals.carbs);
    totals.fat = Math.round(totals.fat);
    return totals;
  }

  /**
   * Render one miniature day row.
   * @param {string} dayKey - e.g. "monday".
   * @param {string} label - e.g. "Mon".
   * @param {Object} dayPlan - Slot -> meal id.
   * @param {Map} meals - Meal map.
   * @returns {string} HTML markup.
   */
  function weekDayHtml(dayKey, label, dayPlan, meals) {
    let dayKcal = 0;
    const slots = SLOT_KEYS.map(function (slot) {
      const meal = meals.get(dayPlan ? dayPlan[slot] : null);
      const slotLabel = SLOT_LABELS[slot];
      if (!meal) {
        return (
          '<li class="home-week__slot is-empty">' +
            '<span class="home-week__slot-label">' + esc(slotLabel) + "</span>" +
            '<span class="home-week__slot-name">Add a meal</span>' +
          "</li>"
        );
      }
      dayKcal += Number(meal.kcal) || 0;
      return (
        '<li class="home-week__slot">' +
          '<span class="home-week__slot-label">' + esc(slotLabel) + "</span>" +
          '<span class="home-week__slot-name">' + esc(meal.name || "") + "</span>" +
        "</li>"
      );
    }).join("");

    return (
      '<article class="home-week__day" aria-label="' + esc(label) + '">' +
        '<span class="home-week__day-name" aria-hidden="true">' + esc(label) + "</span>" +
        '<ul class="home-week__slots">' + slots + "</ul>" +
        '<span class="home-week__kcal">' + esc(fmt(dayKcal)) + " kcal</span>" +
      "</article>"
    );
  }

  /**
   * Render the planner preview from VerdantStore.planner.get(),
   * falling back to a labelled sample week when the plan is empty.
   */
  function renderPlannerPreview() {
    const grid = byId("home-week-grid");
    if (!grid) return;
    const s = store();
    const meals = mealMap();

    let plan = null;
    let filled = 0;
    if (s && s.planner && typeof s.planner.get === "function") {
      plan = s.planner.get();
      filled = typeof s.planner.count === "function" ? s.planner.count() : 0;
    }

    const isSample = !plan || filled === 0;
    const sourcePlan = isSample ? SAMPLE_PLAN : plan;
    const totals = planTotals(sourcePlan, meals);
    const divisor = Math.max(1, totals.days || DAY_KEYS.length);
    const avgKcal = Math.round(totals.kcal / divisor);
    const avgProtein = Math.round(totals.protein / divisor);
    const target = calorieTarget();
    const percent = Math.min(100, Math.max(0, Math.round((avgKcal / Math.max(1, target)) * 100)));

    grid.innerHTML = DAY_KEYS.map(function (dayKey, index) {
      return weekDayHtml(dayKey, DAY_LABELS[index], sourcePlan[dayKey] || {}, meals);
    }).join("");

    const title = byId("home-week-title");
    if (title) title.textContent = isSample ? "A sample week" : "Your week";

    const badge = byId("home-week-badge");
    if (badge) {
      badge.textContent = isSample ? "Sample" : "Saved in this browser";
      badge.className = isSample ? "badge badge--sun" : "badge badge--forest";
    }

    const note = byId("home-week-note");
    if (note) {
      note.textContent = isSample
        ? "This sample shows how a balanced week looks. Build your own in the planner and this preview becomes your plan."
        : fmt(filled) + " of 21 meals planned. Open the planner to swap, add or auto-generate the rest.";
    }

    const foot = byId("home-week-foot");
    if (foot) {
      foot.textContent =
        fmt(totals.meals) + " meals · " + fmt(avgKcal) + " kcal/day · " + fmt(avgProtein) + " g protein/day";
    }

    const ring = byId("home-calorie-ring");
    if (ring) {
      ring.style.setProperty("--value", percent + "%");
      ring.setAttribute(
        "aria-label",
        fmt(avgKcal) + " kcal per day, " + percent + " percent of your " + fmt(target) + " kcal target"
      );
    }

    const ringValue = byId("home-ring-value");
    if (ringValue) ringValue.textContent = fmt(avgKcal);

    const ringText = byId("home-ring-text");
    if (ringText) {
      ringText.textContent =
        "Averaging " + fmt(avgKcal) + " kcal a day against a " + fmt(target) + " kcal target, with about " +
        fmt(avgProtein) + " g of protein each day. The full planner shows every slot and total.";
    }
  }

  /* ------------------------------------------------------------------ */
  /* Nutrition teaser — calorie slider + macro stats                    */
  /* ------------------------------------------------------------------ */

  /**
   * Preview macros for a daily calorie target using a 30/40/30 split.
   * @param {number} kcal - Daily calories.
   * @returns {{protein: number, carbs: number, fat: number}} Grams per macro.
   */
  function macroPreview(kcal) {
    return {
      protein: Math.round((kcal * 0.3) / 4),
      carbs: Math.round((kcal * 0.4) / 4),
      fat: Math.round((kcal * 0.3) / 9)
    };
  }

  /* Stable macro rows: built once, then only the numbers are updated. */
  const MACRO_ROWS = [
    { key: "protein", label: "Protein", detail: "30% of target" },
    { key: "carbs", label: "Carbohydrates", detail: "40% of target" },
    { key: "fat", label: "Fat", detail: "30% of target" }
  ];

  /**
   * Translate a short dynamic string (e.g. "2,500 kcal") when the i18n
   * engine is available, so per-frame text updates are already in the
   * page language and do not bounce through the MutationObserver.
   * @param {string} text - English source string.
   * @returns {string} Translated string, or the source when unavailable.
   */
  function i18nText(text) {
    const i18n = typeof window !== "undefined" ? window.VerdantI18n : null;
    if (i18n && typeof i18n.t === "function") return i18n.t(text);
    return text;
  }

  /**
   * Collect the value elements of the macro stats by data-macro key.
   * @param {Element} wrap - #home-macro-stats element.
   * @returns {Object<string, Element>} Macro key -> <strong> element.
   */
  function macroValueElements(wrap) {
    const values = {};
    if (!wrap) return values;
    wrap.querySelectorAll("[data-macro]").forEach(function (el) {
      const key = el.getAttribute("data-macro");
      if (key) values[key] = el;
    });
    return values;
  }

  /**
   * Build the three macro stat blocks once. Labels/details are written in
   * English source here; the i18n DOM engine translates these stable
   * nodes on load (and they are never rebuilt afterwards).
   * @param {Element} wrap - #home-macro-stats element.
   * @returns {Object<string, Element>} Macro key -> <strong> element.
   */
  function buildNutritionStats(wrap) {
    wrap.innerHTML = MACRO_ROWS.map(function (row) {
      return (
        '<div class="stat">' +
          '<strong class="stat__value" data-macro="' + esc(row.key) + '">—</strong>' +
          '<span class="stat__label">' + esc(row.label) + '<br><span class="muted">' + esc(row.detail) + "</span></span>" +
        "</div>"
      );
    }).join("");
    return macroValueElements(wrap);
  }

  /**
   * Update only the three macro numbers (textContent, no DOM rebuild).
   * @param {Object<string, Element>} values - Macro key -> <strong> element.
   * @param {number} kcal - Daily calories.
   */
  function updateNutritionStats(values, kcal) {
    const macros = macroPreview(kcal);
    MACRO_ROWS.forEach(function (row) {
      const el = values[row.key];
      if (el) el.textContent = i18nText(fmt(macros[row.key]) + " g");
    });
  }

  /**
   * Wire the calorie range slider (min 1,200 / max 3,600 / step 50 in the
   * markup) and render its initial stats. Slider events are coalesced
   * through requestAnimationFrame: a burst of `input` events during a
   * drag results in at most one text update per frame, reading the
   * latest slider value so the numbers always map 1:1 to the range.
   */
  function initNutritionTeaser() {
    const range = byId("home-calorie-range");
    const output = byId("home-calorie-output");
    const wrap = byId("home-macro-stats");
    if (!range) return;

    const min = roundOr(range.min, 1200);
    const max = roundOr(range.max, 3600);
    const initial = Math.min(max, Math.max(min, calorieTarget()));
    range.value = String(initial);

    /* Re-entry (targets-change) reuses the stable nodes and listeners. */
    const alreadyWired = range.hasAttribute("data-nutrition-wired");
    const values = alreadyWired ? macroValueElements(wrap) : (wrap ? buildNutritionStats(wrap) : {});

    /**
     * Apply a calorie value to the output and the three macro numbers.
     * @param {number} kcal - Daily calories.
     */
    function apply(kcal) {
      if (output) output.textContent = i18nText(fmt(kcal) + " kcal");
      updateNutritionStats(values, kcal);
    }

    if (alreadyWired) {
      apply(roundOr(range.value, initial));
      return;
    }
    range.setAttribute("data-nutrition-wired", "true");

    let frameId = null;
    let pendingKcal = null;

    /**
     * Coalesce slider events into one update per animation frame.
     */
    function schedule() {
      pendingKcal = roundOr(range.value, initial);
      if (frameId !== null) return;
      const raf = typeof window !== "undefined" && typeof window.requestAnimationFrame === "function"
        ? window.requestAnimationFrame.bind(window)
        : function (cb) { return setTimeout(cb, 16); };
      frameId = raf(function () {
        frameId = null;
        const kcal = pendingKcal;
        pendingKcal = null;
        if (kcal !== null) apply(kcal);
      });
    }

    range.addEventListener("input", schedule);
    range.addEventListener("change", schedule);
    apply(roundOr(range.value, initial));
  }

  /* ------------------------------------------------------------------ */
  /* Testimonials carousel                                              */
  /* ------------------------------------------------------------------ */

  /**
   * @param {string} name - Person name.
   * @returns {string} One- or two-letter avatar initials.
   */
  function initialsOf(name) {
    const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "V";
    return parts.slice(0, 2).map(function (part) { return part.charAt(0); }).join("").toUpperCase();
  }

  /**
   * Render testimonials and wire prev/next, dots and arrow-key controls.
   */
  function initTestimonials() {
    const track = byId("home-testimonial-track");
    const dotsWrap = byId("home-testimonial-dots");
    const viewport = byId("home-testimonial-viewport");
    const status = byId("home-testimonial-status");
    const prev = byId("testimonial-prev");
    const next = byId("testimonial-next");
    if (!track) return;

    const u = ui();
    const testimonials = (Array.isArray(data().testimonials) ? data().testimonials : []).filter(function (t) {
      return t && t.quote;
    });

    if (!testimonials.length) {
      track.innerHTML =
        '<div class="home-testimonial-slide">' +
          (typeof u.emptyState === "function"
            ? u.emptyState({
                icon: "quote",
                title: "Kind words are on their way",
                text: "Our first customers are still gathering their thoughts. The menu, happily, is ready now.",
                actionLabel: "Explore the menu",
                actionHref: "menu.html"
              })
            : "") +
        "</div>";
      if (prev) prev.disabled = true;
      if (next) next.disabled = true;
      return;
    }

    track.innerHTML = testimonials.map(function (t, index) {
      const name = t.name || "A Verdant customer";
      const starsHtml = typeof u.stars === "function" ? u.stars(t.rating) : "";
      return (
        '<div class="home-testimonial-slide" role="group" aria-roledescription="slide" ' +
          'aria-label="' + esc((index + 1) + " of " + testimonials.length + ": " + name) + '" data-slide="' + index + '">' +
          '<figure class="testimonial-card home-testimonial-card">' +
            '<span class="testimonial-card__stars">' + starsHtml + "</span>" +
            '<blockquote class="testimonial-card__quote">' + esc(t.quote) + "</blockquote>" +
            '<figcaption class="testimonial-card__author">' +
              '<span class="testimonial-card__avatar" aria-hidden="true">' + esc(initialsOf(name)) + "</span>" +
              "<span><strong>" + esc(name) + "</strong>" +
              (t.area ? '<span>' + esc(t.area) + "</span>" : "") +
              "</span>" +
            "</figcaption>" +
          "</figure>" +
        "</div>"
      );
    }).join("");

    const slides = Array.prototype.slice.call(track.querySelectorAll(".home-testimonial-slide"));
    let current = 0;
    let dots = [];

    if (dotsWrap) {
      dotsWrap.innerHTML = testimonials.map(function (t, index) {
        const name = t.name || "A Verdant customer";
        return (
          '<button type="button" class="home-testimonial-dot" data-slide-dot="' + index + '" ' +
            'aria-label="' + esc("Show testimonial " + (index + 1) + ": " + name) + '" aria-current="false"></button>'
        );
      }).join("");
      dots = Array.prototype.slice.call(dotsWrap.querySelectorAll("[data-slide-dot]"));
      dots.forEach(function (dot) {
        dot.addEventListener("click", function () {
          goTo(roundOr(dot.getAttribute("data-slide-dot"), 0));
        });
      });
    }

    /**
     * Show one testimonial, looping at both ends.
     * @param {number} index - Target slide index.
     */
    function goTo(index) {
      const count = slides.length;
      if (!count) return;
      current = ((index % count) + count) % count;
      track.style.transform = "translateX(-" + current * 100 + "%)";
      slides.forEach(function (slide, i) {
        if (i === current) slide.removeAttribute("aria-hidden");
        else slide.setAttribute("aria-hidden", "true");
      });
      dots.forEach(function (dot, i) {
        const active = i === current;
        dot.classList.toggle("is-active", active);
        dot.setAttribute("aria-current", active ? "true" : "false");
      });
      if (status) {
        const name = testimonials[current].name || "A Verdant customer";
        status.textContent = "Testimonial " + (current + 1) + " of " + count + ": " + name;
      }
    }

    if (prev) prev.addEventListener("click", function () { goTo(current - 1); });
    if (next) next.addEventListener("click", function () { goTo(current + 1); });

    if (viewport) {
      viewport.addEventListener("keydown", function (event) {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          goTo(current - 1);
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          goTo(current + 1);
        } else if (event.key === "Home") {
          event.preventDefault();
          goTo(0);
        } else if (event.key === "End") {
          event.preventDefault();
          goTo(slides.length - 1);
        }
      });
    }

    goTo(0);
  }

  /* ------------------------------------------------------------------ */
  /* Init                                                               */
  /* ------------------------------------------------------------------ */

  /**
   * Initialise the home page.
   */
  function init() {
    hydrateIcons();
    renderFeaturedMeals();
    renderValues();
    renderJournalPreview();
    renderPlannerPreview();
    initNutritionTeaser();
    initTestimonials();

    const s = store();
    if (s && typeof s.on === "function") {
      s.on("planner-change", renderPlannerPreview);
      s.on("targets-change", function () {
        renderPlannerPreview();
        initNutritionTeaser();
      });
    }

    const u = ui();
    if (typeof u.observeReveals === "function") u.observeReveals(document);
  }

  if (typeof window !== "undefined" && window.VerdantUI && typeof window.VerdantUI.onReady === "function") {
    window.VerdantUI.onReady(init);
  } else if (typeof document !== "undefined") {
    if (document.readyState !== "loading") init();
    else document.addEventListener("DOMContentLoaded", init, { once: true });
  }
})();
