/**
 * Verdant planner page — weekly meal grid, controls, summary and picker.
 *
 * All state flows through VerdantStore (`planner`, `targets`); every
 * mutation re-renders from the store, and store events keep the page in
 * sync when another tab or page changes the plan. Dynamic strings are
 * escaped before they reach innerHTML.
 */
(function () {
  "use strict";

  /**
   * Translate a single English source string via VerdantI18n when loaded.
   * @param {string} text - English source text.
   * @returns {string} Translated text, or the source text unchanged.
   */
  function tr(text) {
    return (window.VerdantI18n && typeof window.VerdantI18n.t === "function")
      ? window.VerdantI18n.t(text)
      : text;
  }

  /**
   * @returns {boolean} True when the UI language is Arabic.
   */
  function isAr() {
    return !!(window.VerdantI18n && window.VerdantI18n.lang && window.VerdantI18n.lang() === "ar");
  }

  const DAY_LABELS = {
    monday: "Monday",
    tuesday: "Tuesday",
    wednesday: "Wednesday",
    thursday: "Thursday",
    friday: "Friday",
    saturday: "Saturday",
    sunday: "Sunday"
  };

  const SLOT_LABELS = {
    breakfast: "Breakfast",
    lunch: "Lunch",
    dinner: "Dinner"
  };

  /** Arabic day/slot labels, used to compose fully-Arabic sentences. */
  const DAY_LABELS_AR = {
    monday: "الاثنين",
    tuesday: "الثلاثاء",
    wednesday: "الأربعاء",
    thursday: "الخميس",
    friday: "الجمعة",
    saturday: "السبت",
    sunday: "الأحد"
  };

  const SLOT_LABELS_AR = {
    breakfast: "الفطور",
    lunch: "الغداء",
    dinner: "العشاء"
  };

  /** Indefinite Arabic slot names, as used in picker result counts. */
  const SLOT_COUNT_AR = {
    breakfast: "فطور",
    lunch: "غداء",
    dinner: "عشاء"
  };

  /** Empty-slot call to action, per slot. */
  const SLOT_ADD_TEXT = {
    breakfast: "Add breakfast",
    lunch: "Add lunch",
    dinner: "Add dinner"
  };

  /** Categories that make sense for each slot in the picker. */
  const SLOT_CATEGORIES = {
    breakfast: ["breakfast", "drinks"],
    lunch: ["mains", "bowls", "wraps", "salads", "soups"],
    dinner: ["mains", "bowls", "wraps", "salads", "soups"]
  };

  const CATEGORY_LABELS = {
    breakfast: "Breakfast",
    drinks: "Drinks",
    mains: "Mains",
    bowls: "Bowls",
    wraps: "Wraps",
    salads: "Salads",
    soups: "Soups",
    snacks: "Snacks"
  };

  const DAY_FALLBACK = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
  const SLOT_FALLBACK = ["breakfast", "lunch", "dinner"];
  const DIET_VALUES = ["balanced", "vegetarian", "vegan", "high-protein", "gluten-free"];
  const KCAL_MIN = 1200;
  const KCAL_MAX = 3600;

  const state = {
    targets: { kcal: 2000, protein: 150, carbs: 200, fat: 67 },
    picker: null
  };

  let els = {};

  /* ------------------------------------------------------------------ */
  /* Small helpers                                                       */
  /* ------------------------------------------------------------------ */

  /**
   * Escape a value for HTML interpolation.
   * @param {*} value - Value to escape.
   * @returns {string} Escaped string.
   */
  function esc(value) {
    if (window.VerdantUI && typeof window.VerdantUI.escapeHtml === "function") {
      return window.VerdantUI.escapeHtml(value);
    }
    return String(value === null || value === undefined ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * Render a shared icon.
   * @param {string} name - Icon name.
   * @returns {string} Inline SVG markup.
   */
  function icon(name) {
    if (window.VerdantUI && typeof window.VerdantUI.icon === "function") {
      return window.VerdantUI.icon(name);
    }
    return '<svg class="icon" aria-hidden="true" focusable="false"><use href="#i-' + esc(name) + '"></use></svg>';
  }

  /**
   * Format a number with thousands separators.
   * @param {*} value - Number to format.
   * @returns {string} Localised number string.
   */
  function fmt(value) {
    if (window.VerdantUI && typeof window.VerdantUI.formatNumber === "function") {
      return window.VerdantUI.formatNumber(value);
    }
    const n = Number(value);
    return Number.isFinite(n) ? n.toLocaleString("en-US") : "0";
  }

  /**
   * Clamp a number into a range.
   * @param {*} value - Candidate value.
   * @param {number} min - Lower bound.
   * @param {number} max - Upper bound.
   * @returns {number} Clamped number.
   */
  function clampNum(value, min, max) {
    const n = Number(value);
    if (!Number.isFinite(n)) return min;
    return Math.min(max, Math.max(min, n));
  }

  /**
   * Show a toast when the UI helper is available.
   * @param {string} message - Plain-text message.
   * @param {string} [type] - success | error | info.
   */
  function toast(message, type) {
    if (window.VerdantUI && typeof window.VerdantUI.toast === "function") {
      window.VerdantUI.toast(message, type || "success");
    }
  }

  /**
   * Display label for a weekday key in the current language.
   * @param {string} day - Weekday key.
   * @returns {string} Localised day label.
   */
  function dayLabel(day) {
    return isAr() ? (DAY_LABELS_AR[day] || tr(DAY_LABELS[day] || day)) : (DAY_LABELS[day] || day);
  }

  /**
   * Display label for a slot key in the current language.
   * @param {string} slot - Slot key.
   * @returns {string} Localised slot label.
   */
  function slotLabel(slot) {
    return isAr() ? (SLOT_LABELS_AR[slot] || tr(SLOT_LABELS[slot] || slot)) : (SLOT_LABELS[slot] || slot);
  }

  /**
   * Slot label as used inside English sentences (lowercase); Arabic labels
   * have no case, so the display label is used as-is.
   * @param {string} slot - Slot key.
   * @returns {string} Sentence-ready slot label.
   */
  function slotLabelLower(slot) {
    return isAr() ? slotLabel(slot) : (SLOT_LABELS[slot] || slot).toLowerCase();
  }

  /**
   * Display unit for a macro amount ("kcal" / "g") in the current language.
   * @param {string} unit - Source unit key.
   * @returns {string} Localised unit.
   */
  function unitLabel(unit) {
    if (!isAr()) return unit;
    return unit === "kcal" ? "سعرة" : "جم";
  }

  /**
   * Picker title for a day/slot, fully in the current language.
   * @param {string} day - Weekday key.
   * @param {string} slot - Slot key.
   * @returns {string} Modal title.
   */
  function pickerTitle(day, slot) {
    return isAr()
      ? "اختار " + slotLabel(slot) + " ليوم " + dayLabel(day)
      : "Pick a " + slot + " for " + (DAY_LABELS[day] || day);
  }

  /**
   * @returns {Array} All meals from VERDANT_DATA (never null).
   */
  function allMeals() {
    const data = window.VERDANT_DATA;
    return data && Array.isArray(data.meals) ? data.meals : [];
  }

  /**
   * Find a meal by id.
   * @param {string} id - Meal id.
   * @returns {Object|null} The meal, or null.
   */
  function findMeal(id) {
    const meals = allMeals();
    for (let i = 0; i < meals.length; i += 1) {
      if (meals[i] && meals[i].id === id) return meals[i];
    }
    return null;
  }

  /**
   * @returns {Array} Weekday keys (from the store, with a safe fallback).
   */
  function days() {
    const storeDays = window.VerdantStore && window.VerdantStore.planner && window.VerdantStore.planner.DAYS;
    return Array.isArray(storeDays) && storeDays.length ? storeDays.slice() : DAY_FALLBACK.slice();
  }

  /**
   * @returns {Array} Slot keys (from the store, with a safe fallback).
   */
  function slots() {
    const storeSlots = window.VerdantStore && window.VerdantStore.planner && window.VerdantStore.planner.SLOTS;
    return Array.isArray(storeSlots) && storeSlots.length ? storeSlots.slice() : SLOT_FALLBACK.slice();
  }

  /**
   * Derive daily macro targets from a calorie target using the same
   * 30 / 40 / 30 split as the nutrition calculator.
   * @param {number} kcal - Daily calorie target.
   * @returns {{kcal: number, protein: number, carbs: number, fat: number}} Daily targets.
   */
  function deriveTargets(kcal) {
    const energy = Math.round(Number(kcal)) || 2000;
    return {
      kcal: energy,
      protein: Math.round((energy * 0.3) / 4),
      carbs: Math.round((energy * 0.4) / 4),
      fat: Math.round((energy * 0.3) / 9)
    };
  }

  /**
   * Whether a meal suits a diet filter value.
   * @param {Object} meal - Meal record.
   * @param {string} diet - Diet value from a select.
   * @returns {boolean} True when the meal matches.
   */
  function mealMatchesDiet(meal, diet) {
    if (!meal || !diet || diet === "balanced") return true;
    const diets = Array.isArray(meal.diets) ? meal.diets.map(function (d) { return String(d).toLowerCase(); }) : [];
    if (diet === "vegetarian") return diets.indexOf("vegetarian") !== -1 || diets.indexOf("vegan") !== -1;
    return diets.indexOf(diet) !== -1;
  }

  /**
   * Percentage of a target reached, as a whole number.
   * @param {number} actual - Actual amount.
   * @param {number} target - Target amount.
   * @returns {number} Rounded percentage (0 when there is no target).
   */
  function percentOf(actual, target) {
    const t = Number(target);
    if (!Number.isFinite(t) || t <= 0) return 0;
    return Math.round((Number(actual) / t) * 100);
  }

  /* ------------------------------------------------------------------ */
  /* Rendering: targets, week grid, summary                              */
  /* ------------------------------------------------------------------ */

  /**
   * Render the control-panel target summary and the hero target.
   */
  function renderTargets() {
    const t = state.targets;
    if (els.targetKcal) els.targetKcal.textContent = fmt(t.kcal) + " " + unitLabel("kcal");
    if (els.targetProtein) els.targetProtein.textContent = fmt(t.protein) + " " + unitLabel("g");
    if (els.targetCarbs) els.targetCarbs.textContent = fmt(t.carbs) + " " + unitLabel("g");
    if (els.targetFat) els.targetFat.textContent = fmt(t.fat) + " " + unitLabel("g");
    if (els.heroTarget) els.heroTarget.textContent = fmt(t.kcal) + " " + unitLabel("kcal");
  }

  /**
   * Build one slot (empty dashed picker, or a filled meal with remove).
   * @param {string} day - Weekday key.
   * @param {string} slot - Slot key.
   * @param {Object|null} meal - Meal record, or null when empty.
   * @returns {string} Slot HTML.
   */
  function slotHtml(day, slot, meal) {
    const dayText = dayLabel(day);
    const slotText = slotLabel(slot);
    const slotLower = slotLabelLower(slot);

    if (!meal) {
      const addText = tr(SLOT_ADD_TEXT[slot] || "Add meal");
      // No aria-label on pick buttons: the accessible name comes from the
      // visible text itself (label-content-name-mismatch).
      return (
        '<div class="slot" data-day="' + esc(day) + '" data-slot="' + esc(slot) + '">' +
        '<button type="button" class="slot__pick slot__pick--empty" data-pick-slot data-day="' + esc(day) + '" data-slot="' + esc(slot) + '">' +
        '<span class="slot__label">' + esc(slotText) + "</span>" +
        '<span class="slot__empty">' +
        '<span class="planner-slot-plus" aria-hidden="true">' + icon("plus") + "</span>" +
        "<span>" + esc(addText) + "</span>" +
        "</span>" +
        "</button>" +
        "</div>"
      );
    }

    const name = String(meal.name || tr("Meal"));
    const kcal = Math.round(Number(meal.kcal) || 0);
    const protein = Math.round(Number(meal.protein) || 0);
    const removeLabel = isAr()
      ? "شيل " + name + " من " + dayText + " " + slotText
      : "Remove " + name + " from " + dayText + " " + slotLower;
    const metaText = isAr()
      ? fmt(kcal) + " " + unitLabel("kcal") + " · " + fmt(protein) + " " + unitLabel("g") + " بروتين"
      : fmt(kcal) + " kcal · " + fmt(protein) + " g protein";
    // No aria-label on pick buttons: the accessible name comes from the
    // visible text (slot label, meal name, kcal/protein meta). The
    // thumbnail is decorative (alt="") because the name text sits beside
    // it — this keeps the name-from-content identical to the visible text.
    return (
      '<div class="slot is-filled" data-day="' + esc(day) + '" data-slot="' + esc(slot) + '">' +
      '<button type="button" class="slot__pick" data-pick-slot data-day="' + esc(day) + '" data-slot="' + esc(slot) + '">' +
      '<span class="slot__label">' + esc(slotText) + "</span>" +
      '<span class="slot__meal">' +
      '<img class="slot__img" src="' + esc(meal.image || "") + '" alt="" width="640" height="480" loading="lazy" decoding="async">' +
      '<span class="slot__meal-body">' +
      '<span class="slot__name">' + esc(name) + "</span>" +
      '<span class="slot__meta">' + esc(metaText) + "</span>" +
      "</span>" +
      "</span>" +
      "</button>" +
      '<button type="button" class="slot__remove" data-remove-slot data-day="' + esc(day) + '" data-slot="' + esc(slot) + '" data-meal-name="' + esc(name) + '" aria-label="' + esc(removeLabel) + '">' +
      icon("close") +
      "</button>" +
      "</div>"
    );
  }

  /**
   * Build one day card with its three slots and kcal progress footer.
   * @param {string} day - Weekday key.
   * @returns {string} Day-card HTML.
   */
  function dayCardHtml(day) {
    const dayText = dayLabel(day);
    const dayData = window.VerdantStore.planner.byDay(day);
    const daySlots = slots();
    const filled = daySlots.filter(function (slot) { return !!dayData[slot]; }).length;
    const totals = dayData.totals || { kcal: 0 };
    const dayKcal = Math.round(Number(totals.kcal) || 0);
    const targetKcal = Math.round(Number(state.targets.kcal) || 0);
    const pct = percentOf(dayKcal, targetKcal);
    const barPct = Math.min(100, pct);

    const slotsHtml = daySlots.map(function (slot) {
      return slotHtml(day, slot, dayData[slot] || null);
    }).join("");

    const filledText = isAr() ? filled + " من أصل 3 وجبات" : filled + " of 3 meals";
    const totalText = isAr()
      ? "<strong>" + esc(fmt(dayKcal)) + "</strong> " + unitLabel("kcal")
      : "<strong>" + esc(fmt(dayKcal)) + "</strong> kcal";
    const progressLabel = isAr()
      ? "سعرات " + dayText + ": " + fmt(dayKcal) + " من " + fmt(targetKcal) + " سعرة (" + pct + "% من هدف اليوم)"
      : dayText + " calories: " + fmt(dayKcal) + " of " + fmt(targetKcal) + " kilocalories (" + pct + "% of daily target)";

    return (
      '<article class="day-card" aria-label="' + esc(dayText) + '">' +
      '<div class="day-card__head"><h3>' + esc(dayText) + "</h3><span>" + esc(filledText) + "</span></div>" +
      '<div class="day-card__slots">' + slotsHtml + "</div>" +
      '<div class="day-card__total">' +
      "<span>" + totalText + (targetKcal > 0 ? ' <span class="muted">/ ' + esc(fmt(targetKcal)) + "</span>" : "") + "</span>" +
      '<div class="macro-bar macro-bar--kcal">' +
      '<div class="macro-bar__track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + barPct + '" aria-label="' + esc(progressLabel) + '">' +
      '<span class="macro-bar__fill" style="--value:' + barPct + '%"></span>' +
      "</div>" +
      "</div>" +
      "</div>" +
      "</article>"
    );
  }

  /**
   * Render the 7-day week grid from the store.
   */
  function renderWeek() {
    if (!els.grid) return;
    els.grid.innerHTML = days().map(dayCardHtml).join("");
  }

  /**
   * Build one macro bar row for the weekly summary.
   * @param {{key: string, label: string, unit: string, actual: number, target: number}} row - Bar data.
   * @returns {string} Macro-bar HTML.
   */
  function macroBarHtml(row) {
    const pct = percentOf(row.actual, row.target);
    const barPct = Math.min(100, pct);
    const diff = Math.round(Number(row.target) - Number(row.actual));
    const labelText = tr(row.label);
    const unitText = unitLabel(row.unit);
    let hint;
    if (isAr()) {
      if (diff > 0) hint = fmt(diff) + " " + unitText + " فاضلة";
      else if (diff < 0) hint = fmt(Math.abs(diff)) + " " + unitText + " أكتر من الهدف";
      else hint = tr("On target");
    } else {
      hint = "On target";
      if (diff > 0) hint = fmt(diff) + " " + row.unit + " to go";
      else if (diff < 0) hint = fmt(Math.abs(diff)) + " " + row.unit + " over target";
    }
    const barLabel = isAr()
      ? labelText + ": " + pct + "% من هدف اليوم"
      : labelText + ": " + pct + " percent of the daily target";

    return (
      '<div class="macro-bar macro-bar--' + esc(row.key) + '">' +
      '<div class="macro-bar__row">' +
      '<span class="macro-bar__label">' + esc(labelText) + "</span>" +
      '<span class="macro-bar__value">' + esc(fmt(Math.round(row.actual))) + " " + esc(unitText) + " · " + pct + "%</span>" +
      "</div>" +
      '<div class="macro-bar__track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + barPct + '" aria-label="' + esc(barLabel) + '">' +
      '<span class="macro-bar__fill" style="--value:' + barPct + '%"></span>' +
      "</div>" +
      '<p class="planner-macro__hint muted">' + esc(hint) + "</p>" +
      "</div>"
    );
  }

  /**
   * Render the weekly summary: totals, averages and macro bars vs targets.
   */
  function renderSummary() {
    const totals = window.VerdantStore.planner.totals();
    const count = window.VerdantStore.planner.count();
    const plannedDays = Math.round(Number(totals.days) || 0);
    const perDay = plannedDays > 0 ? plannedDays : 1;
    const avgKcal = plannedDays > 0 ? Math.round(Number(totals.kcal) / perDay) : 0;

    if (els.summaryTotalKcal) els.summaryTotalKcal.textContent = fmt(totals.kcal);
    if (els.summaryAvgKcal) els.summaryAvgKcal.textContent = fmt(avgKcal);
    if (els.summaryMeals) els.summaryMeals.textContent = fmt(count);
    if (els.summaryDays) els.summaryDays.textContent = fmt(plannedDays);

    if (els.summaryMacros) {
      const t = state.targets;
      els.summaryMacros.innerHTML = [
        { key: "kcal", label: "Energy", unit: "kcal", actual: avgKcal, target: t.kcal },
        { key: "protein", label: "Protein", unit: "g", actual: plannedDays > 0 ? Number(totals.protein) / perDay : 0, target: t.protein },
        { key: "carbs", label: "Carbohydrates", unit: "g", actual: plannedDays > 0 ? Number(totals.carbs) / perDay : 0, target: t.carbs },
        { key: "fat", label: "Fat", unit: "g", actual: plannedDays > 0 ? Number(totals.fat) / perDay : 0, target: t.fat }
      ].map(macroBarHtml).join("");
    }

    if (els.savedBadge) {
      els.savedBadge.textContent = isAr()
        ? (count > 0 ? "اتحفظ · " + count + " من 21 وجبة" : tr("Nothing saved yet"))
        : (count > 0 ? "Saved · " + count + " of 21 meals" : "Nothing saved yet");
    }
    if (els.heroCount) {
      els.heroCount.textContent = isAr()
        ? (count > 0 ? count + " من 21 وجبة في الخطة" : tr("No meals planned yet"))
        : (count > 0 ? count + " of 21 meals planned" : "No meals planned yet");
    }
    if (els.heroMeals) els.heroMeals.textContent = isAr() ? count + " من 21" : count + " of 21";
    if (els.heroAvg) els.heroAvg.textContent = fmt(avgKcal) + " " + unitLabel("kcal");
  }

  /**
   * Re-render everything from the store.
   */
  function renderAll() {
    renderTargets();
    renderWeek();
    renderSummary();
  }

  /* ------------------------------------------------------------------ */
  /* Controls: target input, generate, clear, reset, save, print         */
  /* ------------------------------------------------------------------ */

  /**
   * Clear the calorie-input error state.
   */
  function clearKcalError() {
    if (els.kcalError) els.kcalError.textContent = "";
    if (els.kcalInput) {
      els.kcalInput.classList.remove("is-invalid");
      els.kcalInput.removeAttribute("aria-invalid");
    }
  }

  /**
   * Validate the calorie input, optionally showing the inline error.
   * @param {boolean} showError - Whether to surface the error and focus.
   * @returns {number|null} The valid target, or null when invalid.
   */
  function readKcalInput(showError) {
    const n = Math.round(Number(els.kcalInput ? els.kcalInput.value : NaN));
    const valid = Number.isFinite(n) && n >= KCAL_MIN && n <= KCAL_MAX;
    if (!valid) {
      if (showError) {
        if (els.kcalError) els.kcalError.textContent = tr("Enter a daily target between 1,200 and 3,600 kcal.");
        if (els.kcalInput) {
          els.kcalInput.classList.add("is-invalid");
          els.kcalInput.setAttribute("aria-invalid", "true");
          els.kcalInput.focus();
        }
        toast(tr("Choose a daily target between 1,200 and 3,600 kcal."), "error");
      }
      return null;
    }
    clearKcalError();
    return n;
  }

  /**
   * Generate a full week for the chosen target and diet.
   */
  function generateWeek() {
    const kcal = readKcalInput(true);
    if (kcal === null) return;

    const diet = els.dietSelect ? els.dietSelect.value : "balanced";
    window.VerdantStore.planner.generate(kcal, diet);

    const totals = window.VerdantStore.planner.totals();
    if (!totals.meals) {
      toast(tr("The menu is unavailable right now. Please try again shortly."), "info");
      return;
    }

    const derived = deriveTargets(kcal);
    state.targets = derived;
    if (window.VerdantStore.targets && typeof window.VerdantStore.targets.set === "function") {
      window.VerdantStore.targets.set({
        kcal: derived.kcal,
        protein: derived.protein,
        carbs: derived.carbs,
        fat: derived.fat
      });
    }

    const avg = totals.days > 0 ? Math.round(totals.kcal / totals.days) : 0;
    renderAll();
    toast(isAr()
      ? totals.meals + " وجبة · " + fmt(avg) + " سعرة في اليوم. أسبوعك جاهز."
      : totals.meals + " meals · " + fmt(avg) + " kcal a day. Your week is ready.", "success");
  }

  /**
   * Ask before clearing, then empty the week.
   */
  function clearWeek() {
    if (!window.VerdantStore.planner.count()) {
      toast(tr("Your week is already empty."), "info");
      return;
    }
    window.VerdantUI.confirm({
      title: tr("Clear your week?"),
      message: tr("This removes every meal from Monday to Sunday. You can generate a new week whenever you are ready."),
      confirmLabel: tr("Clear week"),
      cancelLabel: tr("Keep my week"),
      danger: true
    }).then(function (ok) {
      if (!ok) return;
      window.VerdantStore.planner.clear();
      toast(tr("Week cleared. A blank week is ready to fill."), "success");
    });
  }

  /**
   * Reset the plan and controls back to the saved targets and Balanced.
   */
  function resetPlanner() {
    window.VerdantUI.confirm({
      title: tr("Reset the planner?"),
      message: tr("This clears every meal, restores your saved calorie target and sets the diet back to Balanced."),
      confirmLabel: tr("Reset planner"),
      cancelLabel: tr("Keep my week"),
      danger: true
    }).then(function (ok) {
      if (!ok) return;
      window.VerdantStore.planner.clear();
      state.targets = window.VerdantStore.targets.get();
      if (els.kcalInput) {
        els.kcalInput.value = String(clampNum(state.targets.kcal, KCAL_MIN, KCAL_MAX));
      }
      if (els.dietSelect) els.dietSelect.value = "balanced";
      clearKcalError();
      renderAll();
      toast(tr("Planner reset. Your saved targets are back in place."), "success");
    });
  }

  /**
   * Persist the current plan and confirm with a toast.
   */
  function savePlan() {
    const kcal = readKcalInput(false);
    if (kcal !== null && window.VerdantStore.targets && typeof window.VerdantStore.targets.set === "function") {
      const derived = deriveTargets(kcal);
      state.targets = derived;
      window.VerdantStore.targets.set({
        kcal: derived.kcal,
        protein: derived.protein,
        carbs: derived.carbs,
        fat: derived.fat
      });
    }
    window.VerdantStore.planner.save();
    const count = window.VerdantStore.planner.count();
    toast(isAr()
      ? "أسبوعك اتحفظ · " + count + " من 21 وجبة. الخطة متخزّنة في المتصفح ده."
      : "Week saved · " + count + " of 21 meals. Plans are saved to this browser.", "success");
  }

  /* ------------------------------------------------------------------ */
  /* Meal picker modal                                                   */
  /* ------------------------------------------------------------------ */

  /**
   * Build the category chip row for the picker.
   * @param {string} slot - Slot key.
   * @returns {string} Chips HTML.
   */
  function categoryChipsHtml(slot) {
    const categories = SLOT_CATEGORIES[slot] || [];
    let html =
      '<button type="button" class="chip is-active" data-picker-category="all" aria-pressed="true">' + esc(tr("All")) + "</button>";
    categories.forEach(function (category) {
      html +=
        '<button type="button" class="chip" data-picker-category="' + esc(category) + '" aria-pressed="false">' +
        esc(tr(CATEGORY_LABELS[category] || category)) +
        "</button>";
    });
    return html;
  }

  /**
   * Build the diet options for the picker, with one preselected.
   * @param {string} selected - Diet value to preselect.
   * @returns {string} Option elements HTML.
   */
  function dietOptionsHtml(selected) {
    const options = [
      { value: "balanced", label: "All diets" },
      { value: "vegetarian", label: "Vegetarian" },
      { value: "vegan", label: "Vegan" },
      { value: "high-protein", label: "High protein" },
      { value: "gluten-free", label: "Gluten-free" }
    ];
    return options.map(function (option) {
      const isSelected = option.value === selected;
      return '<option value="' + esc(option.value) + '"' + (isSelected ? " selected" : "") + ">" + esc(tr(option.label)) + "</option>";
    }).join("");
  }

  /**
   * Build one picker result card.
   * @param {Object} meal - Meal record.
   * @param {string} day - Weekday key being picked for.
   * @param {string} slot - Slot key being picked for.
   * @param {boolean} selected - Whether this meal fills the slot.
   * @returns {string} Card HTML.
   */
  function pickerCardHtml(meal, day, slot, selected) {
    const name = String(meal.name || tr("Meal"));
    const kcal = Math.round(Number(meal.kcal) || 0);
    const protein = Math.round(Number(meal.protein) || 0);
    const time = meal.time
      ? Math.round(Number(meal.time)) + (isAr() ? " دقيقة" : " min")
      : "";
    const categoryLabel = tr(CATEGORY_LABELS[meal.category] || String(meal.category || ""));
    const meta = isAr()
      ? [fmt(kcal) + " " + unitLabel("kcal"), fmt(protein) + " " + unitLabel("g") + " بروتين", time].filter(Boolean).join(" · ")
      : [fmt(kcal) + " kcal", fmt(protein) + " g protein", time].filter(Boolean).join(" · ");
    // The accessible name must contain the visible button text
    // ("Choose"/"Selected", or their Arabic equivalents).
    const chooseLabel = isAr()
      ? (selected ? "اتختار " : "اختار ") + name + " ليوم " + dayLabel(day) + " " + slotLabel(slot)
      : (selected ? "Selected " : "Choose ") + name + " for " + (DAY_LABELS[day] || day) + " " + (SLOT_LABELS[slot] || slot).toLowerCase();

    return (
      '<article class="picker-card' + (selected ? " is-selected" : "") + '">' +
      '<img class="picker-card__img" src="' + esc(meal.image || "") + '" alt="' + esc(name) + '" width="640" height="480" loading="lazy" decoding="async">' +
      '<div class="picker-card__body">' +
      '<h3 class="picker-card__title">' + esc(name) + "</h3>" +
      '<p class="picker-card__meta">' + esc(meta) + "</p>" +
      (meal.description ? '<p class="picker-card__desc">' + esc(meal.description) + "</p>" : "") +
      '<div class="picker-card__foot">' +
      (categoryLabel ? '<span class="badge badge--forest">' + esc(categoryLabel) + "</span>" : "<span></span>") +
      '<button type="button" class="btn btn--primary btn--sm picker-card__choose' + (selected ? " is-selected" : "") + '" data-choose-meal="' + esc(meal.id) + '" aria-label="' + esc(chooseLabel) + '"' + (selected ? " disabled" : "") + ">" +
      icon(selected ? "check" : "plus") +
      "<span>" + esc(selected ? tr("Selected") : tr("Choose")) + "</span>" +
      "</button>" +
      "</div>" +
      "</div>" +
      "</article>"
    );
  }

  /**
   * Filter the catalogue for the current picker state.
   * @returns {Array} Matching meals.
   */
  function pickerPool() {
    const picker = state.picker;
    if (!picker) return [];
    const categories = SLOT_CATEGORIES[picker.slot] || [];

    let pool = allMeals().filter(function (meal) {
      return categories.indexOf(meal.category) !== -1;
    });
    if (picker.diet && picker.diet !== "balanced") {
      pool = pool.filter(function (meal) { return mealMatchesDiet(meal, picker.diet); });
    }
    if (picker.category !== "all") {
      pool = pool.filter(function (meal) { return meal.category === picker.category; });
    }
    const query = String(picker.query || "").trim().toLowerCase();
    if (query) {
      const tokens = query.split(/\s+/).filter(Boolean);
      pool = pool.filter(function (meal) {
        const haystack = [
          meal.name,
          meal.description,
          meal.category,
          Array.isArray(meal.diets) ? meal.diets.join(" ") : "",
          Array.isArray(meal.ingredients) ? meal.ingredients.join(" ") : ""
        ].join(" ").toLowerCase();
        return tokens.every(function (token) { return haystack.indexOf(token) !== -1; });
      });
    }

    // The generated week can place any meal in a slot, so always pin the
    // meal currently in the slot (unless a search or category filter
    // excludes it) — the selected state must never be invisible.
    if (picker.currentId && !query) {
      const alreadyThere = pool.some(function (meal) { return meal.id === picker.currentId; });
      if (!alreadyThere) {
        const current = findMeal(picker.currentId);
        if (current && (picker.category === "all" || picker.category === current.category)) {
          pool.unshift(current);
        }
      }
    }
    pool.sort(function (a, b) {
      const aSelected = a.id === picker.currentId ? 0 : 1;
      const bSelected = b.id === picker.currentId ? 0 : 1;
      if (aSelected !== bSelected) return aSelected - bSelected;
      return String(a.name || "").localeCompare(String(b.name || ""));
    });
    return pool;
  }

  /**
   * Render the picker result list (and count) for the current filters.
   */
  function renderPickerResults() {
    const picker = state.picker;
    const resultsEl = document.getElementById("picker-results");
    const countEl = document.getElementById("picker-count");
    if (!picker || !resultsEl) return;

    const pool = pickerPool();
    if (countEl) {
      if (isAr()) {
        const countSlot = SLOT_COUNT_AR[picker.slot] || slotLabel(picker.slot);
        countEl.textContent = pool.length === 1
          ? "وجبة " + countSlot
          : pool.length + " وجبات " + countSlot;
      } else {
        const label = (SLOT_LABELS[picker.slot] || picker.slot).toLowerCase();
        countEl.textContent = pool.length === 1
          ? "1 " + label + " meal"
          : pool.length + " " + label + " meals";
      }
    }

    if (!pool.length) {
      const emptyTitle = tr("No meals match those filters");
      const emptyText = isAr()
        ? "جرّب تدوّر بكلمة تانية، أو امسح الفلاتر عشان تشوف كل الوجبات المتاحة هنا."
        : "Try a different search, or clear the filters to see every meal for this slot.";
      const emptyAction = isAr() ? "امسح البحث والفلاتر" : "Clear search and filters";
      resultsEl.innerHTML =
        '<div class="empty-state planner-picker__empty">' +
        '<span class="empty-state__icon" aria-hidden="true">' + icon("search") + "</span>" +
        '<h3 class="empty-state__title">' + esc(emptyTitle) + "</h3>" +
        '<p class="empty-state__text">' + esc(emptyText) + "</p>" +
        '<div class="empty-state__actions"><button type="button" class="btn btn--secondary btn--sm" data-picker-clear>' + esc(emptyAction) + "</button></div>" +
        "</div>";
      return;
    }

    resultsEl.innerHTML =
      '<div class="picker-grid">' +
      pool.map(function (meal) {
        return pickerCardHtml(meal, picker.day, picker.slot, meal.id === picker.currentId);
      }).join("") +
      "</div>";
  }

  /**
   * Open the meal picker for one day/slot.
   * @param {string} day - Weekday key.
   * @param {string} slot - Slot key.
   */
  function openPicker(day, slot) {
    if (!DAY_LABELS[day] || !SLOT_LABELS[slot]) return;
    const plan = window.VerdantStore.planner.get();
    const currentId = plan[day] ? plan[day][slot] : null;
    const startDiet = els.dietSelect && DIET_VALUES.indexOf(els.dietSelect.value) !== -1
      ? els.dietSelect.value
      : "balanced";

    state.picker = {
      day: day,
      slot: slot,
      currentId: currentId || null,
      query: "",
      category: "all",
      diet: startDiet
    };

    const searchLabel = isAr() ? "دوّر على وجبات" : "Search meals";
    const searchPlaceholder = isAr() ? "دوّر على وجبات…" : "Search meals…";
    const removeCurrentLabel = isAr() ? "شيل الوجبة الحالية" : "Remove current meal";
    const content =
      '<div class="planner-picker__controls">' +
      '<div class="field planner-picker__searchfield">' +
      '<label class="field__label sr-only" for="picker-search">' + esc(searchLabel) + "</label>" +
      '<div class="input-wrap">' + icon("search") +
      '<input class="input" type="search" id="picker-search" placeholder="' + esc(searchPlaceholder) + '" autocomplete="off" data-autofocus>' +
      "</div>" +
      "</div>" +
      '<div class="planner-picker__filters">' +
      '<div class="cluster planner-picker__categories" id="picker-categories" role="group" aria-label="' + esc(tr("Meal category")) + '">' +
      categoryChipsHtml(slot) +
      "</div>" +
      '<div class="field planner-picker__dietfield">' +
      '<label class="field__label" for="picker-diet">' + esc(tr("Diet")) + "</label>" +
      '<select class="select planner-picker__diet" id="picker-diet">' + dietOptionsHtml(startDiet) + "</select>" +
      "</div>" +
      "</div>" +
      "</div>" +
      '<p class="muted planner-picker__count" id="picker-count" aria-live="polite"></p>' +
      '<div class="planner-picker__results" id="picker-results"></div>' +
      (currentId
        ? '<div class="planner-picker__foot"><button type="button" class="btn btn--ghost btn--sm planner-picker__remove" id="picker-remove">' + icon("trash") + "<span>" + esc(removeCurrentLabel) + "</span></button></div>"
        : "");

    const controller = window.VerdantUI.openModal({
      title: pickerTitle(day, slot),
      content: content,
      className: "modal--wide planner-picker"
    });
    const modalEl = controller.el;
    if (!modalEl) {
      state.picker = null;
      return;
    }

    const searchInput = modalEl.querySelector("#picker-search");
    if (searchInput) {
      searchInput.addEventListener("input", function () {
        if (!state.picker) return;
        state.picker.query = searchInput.value;
        renderPickerResults();
      });
    }

    const categoriesEl = modalEl.querySelector("#picker-categories");
    if (categoriesEl) {
      categoriesEl.addEventListener("click", function (event) {
        const chip = event.target.closest("[data-picker-category]");
        if (!chip || !state.picker) return;
        state.picker.category = chip.getAttribute("data-picker-category") || "all";
        categoriesEl.querySelectorAll("[data-picker-category]").forEach(function (el) {
          const active = el === chip;
          el.classList.toggle("is-active", active);
          el.setAttribute("aria-pressed", active ? "true" : "false");
        });
        renderPickerResults();
      });
    }

    const dietPicker = modalEl.querySelector("#picker-diet");
    if (dietPicker) {
      dietPicker.addEventListener("change", function () {
        if (!state.picker) return;
        state.picker.diet = dietPicker.value;
        renderPickerResults();
      });
    }

    modalEl.addEventListener("click", function (event) {
      const picker = state.picker;
      if (!picker) return;

      const clearBtn = event.target.closest("[data-picker-clear]");
      if (clearBtn) {
        picker.query = "";
        picker.category = "all";
        if (searchInput) searchInput.value = "";
        if (categoriesEl) {
          categoriesEl.querySelectorAll("[data-picker-category]").forEach(function (el) {
            const active = el.getAttribute("data-picker-category") === "all";
            el.classList.toggle("is-active", active);
            el.setAttribute("aria-pressed", active ? "true" : "false");
          });
        }
        renderPickerResults();
        if (searchInput) searchInput.focus();
        return;
      }

      const chooseBtn = event.target.closest("[data-choose-meal]");
      if (chooseBtn && !chooseBtn.disabled) {
        const mealId = chooseBtn.getAttribute("data-choose-meal");
        const meal = findMeal(mealId);
        window.VerdantStore.planner.setSlot(picker.day, picker.slot, mealId);
        controller.close();
        state.picker = null;
        const chosenName = meal ? meal.name : (isAr() ? "وجبة" : "Meal");
        toast(isAr()
          ? "اتضافت " + chosenName + " ليوم " + dayLabel(picker.day) + " " + slotLabel(picker.slot) + "."
          : chosenName + " added to " + (DAY_LABELS[picker.day] || picker.day) + " " + (SLOT_LABELS[picker.slot] || picker.slot).toLowerCase() + ".",
          "success");
        return;
      }

      if (event.target.closest("#picker-remove")) {
        window.VerdantStore.planner.removeSlot(picker.day, picker.slot);
        controller.close();
        state.picker = null;
        toast(isAr()
          ? "اتشالت الوجبة من يوم " + dayLabel(picker.day) + " " + slotLabel(picker.slot) + "."
          : "Meal removed from " + (DAY_LABELS[picker.day] || picker.day) + " " + (SLOT_LABELS[picker.slot] || picker.slot).toLowerCase() + ".", "info");
      }
    });

    renderPickerResults();
  }

  /* ------------------------------------------------------------------ */
  /* Wiring                                                              */
  /* ------------------------------------------------------------------ */

  /**
   * Cache DOM references used by the render functions.
   */
  function cacheElements() {
    els = {
      grid: document.getElementById("planner-grid"),
      kcalInput: document.getElementById("planner-kcal"),
      kcalError: document.getElementById("planner-kcal-error"),
      dietSelect: document.getElementById("planner-diet"),
      form: document.getElementById("planner-controls-form"),
      clearBtn: document.getElementById("planner-clear"),
      printBtn: document.getElementById("planner-print"),
      saveBtn: document.getElementById("planner-save"),
      resetBtn: document.getElementById("planner-reset"),
      targetKcal: document.getElementById("target-kcal"),
      targetProtein: document.getElementById("target-protein"),
      targetCarbs: document.getElementById("target-carbs"),
      targetFat: document.getElementById("target-fat"),
      summaryTotalKcal: document.getElementById("summary-total-kcal"),
      summaryAvgKcal: document.getElementById("summary-avg-kcal"),
      summaryMeals: document.getElementById("summary-meals"),
      summaryDays: document.getElementById("summary-days"),
      summaryMacros: document.getElementById("summary-macros"),
      savedBadge: document.getElementById("planner-saved-badge"),
      heroCount: document.getElementById("planner-hero-count"),
      heroMeals: document.getElementById("planner-hero-meals"),
      heroAvg: document.getElementById("planner-hero-avg"),
      heroTarget: document.getElementById("planner-hero-target")
    };
  }

  /**
   * Bind all planner controls, grid delegation and store listeners.
   */
  function bindEvents() {
    let pendingRender = null;
    const scheduleTargetRender = function () {
      if (pendingRender) window.clearTimeout(pendingRender);
      pendingRender = window.setTimeout(function () {
        pendingRender = null;
        renderWeek();
        renderSummary();
      }, 250);
    };

    if (els.kcalInput) {
      els.kcalInput.addEventListener("input", function () {
        const kcal = readKcalInput(false);
        if (kcal === null) return;
        state.targets = deriveTargets(kcal);
        renderTargets();
        scheduleTargetRender();
      });
      els.kcalInput.addEventListener("change", function () {
        readKcalInput(true);
      });
    }

    if (els.form) {
      els.form.addEventListener("submit", function (event) {
        event.preventDefault();
        generateWeek();
      });
    }

    if (els.clearBtn) els.clearBtn.addEventListener("click", clearWeek);
    if (els.resetBtn) els.resetBtn.addEventListener("click", resetPlanner);
    if (els.saveBtn) els.saveBtn.addEventListener("click", savePlan);
    if (els.printBtn) {
      els.printBtn.addEventListener("click", function () {
        window.print();
      });
    }

    if (els.grid) {
      els.grid.addEventListener("click", function (event) {
        const removeBtn = event.target.closest("[data-remove-slot]");
        if (removeBtn) {
          const day = removeBtn.getAttribute("data-day");
          const slot = removeBtn.getAttribute("data-slot");
          const name = removeBtn.getAttribute("data-meal-name") || (isAr() ? "وجبة" : "Meal");
          if (DAY_LABELS[day] && SLOT_LABELS[slot]) {
            window.VerdantStore.planner.removeSlot(day, slot);
            toast(isAr()
              ? "اتشالت " + name + " من يوم " + dayLabel(day) + " " + slotLabel(slot) + "."
              : name + " removed from " + DAY_LABELS[day] + " " + SLOT_LABELS[slot].toLowerCase() + ".", "info");
          }
          return;
        }

        const pickBtn = event.target.closest("[data-pick-slot]");
        if (pickBtn) {
          openPicker(pickBtn.getAttribute("data-day"), pickBtn.getAttribute("data-slot"));
        }
      });
    }

    if (window.VerdantStore && typeof window.VerdantStore.on === "function") {
      window.VerdantStore.on("planner-change", function () {
        renderWeek();
        renderSummary();
      });
      window.VerdantStore.on("targets-change", function () {
        state.targets = window.VerdantStore.targets.get();
        if (els.kcalInput && document.activeElement !== els.kcalInput) {
          els.kcalInput.value = String(clampNum(state.targets.kcal, KCAL_MIN, KCAL_MAX));
        }
        renderTargets();
        renderWeek();
        renderSummary();
      });
    }

    document.addEventListener("error", function (event) {
      const target = event.target;
      if (target && target.tagName === "IMG" && window.VerdantUI && typeof window.VerdantUI.imageFallback === "function") {
        window.VerdantUI.imageFallback(target);
      }
    }, true);
  }

  /**
   * Show the guard state when the store or catalogue is unavailable.
   */
  function renderUnavailable() {
    if (els.grid) {
      const title = isAr() ? "الخطة مش متاحة" : "The planner is unavailable";
      const text = isAr()
        ? "معرفناش نحمّل أسبوعك المتخزّن في المتصفح ده. جرّب تعيد تحميل الصفحة، أو شوف القائمة لحد ما الصفحة ترجع تشتغل."
        : "Your saved week could not be loaded in this browser. Try reloading the page, or browse the menu in the meantime.";
      const action = isAr() ? "شوف القائمة" : "Browse the menu";
      els.grid.innerHTML =
        '<div class="empty-state planner-unavailable">' +
        '<span class="empty-state__icon" aria-hidden="true">' + icon("alert") + "</span>" +
        '<h3 class="empty-state__title">' + esc(title) + "</h3>" +
        '<p class="empty-state__text">' + esc(text) + "</p>" +
        '<div class="empty-state__actions"><a class="btn btn--primary" href="menu.html">' + esc(action) + "</a></div>" +
        "</div>";
    }
  }

  /**
   * Page entry point.
   */
  function init() {
    cacheElements();

    const storeReady = window.VerdantStore &&
      window.VerdantStore.planner &&
      typeof window.VerdantStore.planner.get === "function" &&
      window.VerdantStore.targets;
    if (!storeReady || !els.grid) {
      renderUnavailable();
      return;
    }

    state.targets = window.VerdantStore.targets.get();
    if (els.kcalInput) {
      els.kcalInput.value = String(clampNum(state.targets.kcal, KCAL_MIN, KCAL_MAX));
    }

    try {
      const user = window.VerdantStore.auth && typeof window.VerdantStore.auth.user === "function"
        ? window.VerdantStore.auth.user()
        : null;
      if (user && user.diet && els.dietSelect) {
        const diet = String(user.diet).trim().toLowerCase().replace(/\s+/g, "-");
        if (DIET_VALUES.indexOf(diet) !== -1) els.dietSelect.value = diet;
      }
    } catch (err) {
      /* Preference prefill is best-effort only. */
    }

    bindEvents();
    renderAll();

    if (window.VerdantUI && typeof window.VerdantUI.observeReveals === "function") {
      window.VerdantUI.observeReveals();
    }
  }

  if (window.VerdantUI && typeof window.VerdantUI.onReady === "function") {
    window.VerdantUI.onReady(init);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
