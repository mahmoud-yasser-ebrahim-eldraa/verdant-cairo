/**
 * Verdant — nutrition page.
 *
 * Estimates BMR (Mifflin-St Jeor), TDEE, a goal-adjusted daily target,
 * macros, water and fibre targets, then hands the targets to the meal
 * planner via VerdantStore.targets. The last calculation is kept in
 * sessionStorage so a reload restores it for this session only.
 */
(function () {
  "use strict";

  let STORAGE_KEY = "verdant.nutrition.v1";

  let ACTIVITY_LEVELS = {
    sedentary: {
      multiplier: 1.2,
      label: "sedentary",
      description: "Sedentary — desk-based days with little planned exercise (×1.2)."
    },
    light: {
      multiplier: 1.375,
      label: "lightly active",
      description: "Lightly active — walks and light training 1–3 days a week (×1.375)."
    },
    moderate: {
      multiplier: 1.55,
      label: "moderately active",
      description: "Moderately active — exercise 3–5 days a week (×1.55)."
    },
    active: {
      multiplier: 1.725,
      label: "active",
      description: "Active — hard training 6–7 days a week (×1.725)."
    },
    athlete: {
      multiplier: 1.9,
      label: "an athlete",
      description: "Athlete — daily training, two-a-days, or a physically demanding job (×1.9)."
    }
  };

  let GOALS = {
    lose: {
      factor: 0.85,
      summary: "lose weight gently",
      statLabel: "kcal a day for gentle weight loss"
    },
    maintain: {
      factor: 1,
      summary: "maintain weight",
      statLabel: "kcal a day to maintain"
    },
    gain: {
      factor: 1.1,
      summary: "gain weight steadily",
      statLabel: "kcal a day for steady gain"
    }
  };

  let RANGES = {
    age: { min: 10, max: 100, message: "Enter an age between 10 and 100 years." },
    height: { min: 100, max: 250, message: "Enter a height between 100 and 250 centimetres." },
    weight: { min: 30, max: 300, message: "Enter a weight between 30 and 300 kilograms." }
  };

  let BMI_MIN = 14;
  let BMI_MAX = 40;

  /**
   * Round to the nearest 10 (used for target calories and water).
   * @param {number} value - Value to round.
   * @returns {number} Rounded value.
   */
  function roundTo10(value) {
    return Math.round(value / 10) * 10;
  }

  /**
   * Clamp a number between two bounds.
   * @param {number} value - Value to clamp.
   * @param {number} min - Lower bound.
   * @param {number} max - Upper bound.
   * @returns {number} Clamped value.
   */
  function clampNumber(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  /**
   * Mifflin-St Jeor resting metabolic rate.
   * @param {string} sex - "male" or "female".
   * @param {number} weightKg - Weight in kilograms.
   * @param {number} heightCm - Height in centimetres.
   * @param {number} ageYears - Age in years.
   * @returns {number} Estimated BMR in kcal per day (unrounded).
   */
  function calculateBmr(sex, weightKg, heightCm, ageYears) {
    let base = 10 * weightKg + 6.25 * heightCm - 5 * ageYears;
    return sex === "male" ? base + 5 : base - 161;
  }

  /**
   * BMI category label for a BMI value.
   * @param {number} bmi - Body mass index.
   * @returns {string} Category label.
   */
  function bmiCategory(bmi) {
    if (bmi < 18.5) return "Underweight";
    if (bmi < 25) return "Healthy range";
    if (bmi < 30) return "Overweight";
    return "Obese range";
  }

  /**
   * Marker position for the 14–40 BMI scale, as a percentage.
   * @param {number} bmi - Body mass index.
   * @returns {number} Percentage between 0 and 100.
   */
  function bmiPosition(bmi) {
    return clampNumber(((bmi - BMI_MIN) / (BMI_MAX - BMI_MIN)) * 100, 0, 100);
  }

  /**
   * Run the full calculation for validated inputs.
   * Calories for BMR/TDEE are rounded to the nearest kcal; the goal target
   * is rounded to the nearest 10; macros to the nearest gram.
   * @param {{sex: string, age: number, height: number, weight: number, activity: string, goal: string}} input - Validated inputs.
   * @returns {Object} Complete result object (inputs plus estimates).
   */
  function calculate(input) {
    let activity = ACTIVITY_LEVELS[input.activity];
    let goal = GOALS[input.goal];

    let bmrRaw = calculateBmr(input.sex, input.weight, input.height, input.age);
    let tdeeRaw = bmrRaw * activity.multiplier;
    let target = roundTo10(tdeeRaw * goal.factor);

    let heightM = input.height / 100;
    let bmi = Math.round((input.weight / (heightM * heightM)) * 10) / 10;

    let proteinKcal = Math.round(target * 0.3);
    let carbsKcal = Math.round(target * 0.4);
    let fatKcal = Math.round(target * 0.3);

    return {
      sex: input.sex,
      age: input.age,
      height: input.height,
      weight: input.weight,
      activity: input.activity,
      goal: input.goal,
      bmi: bmi,
      bmiCategory: bmiCategory(bmi),
      bmr: Math.round(bmrRaw),
      tdee: Math.round(tdeeRaw),
      target: target,
      protein: Math.round((target * 0.3) / 4),
      proteinKcal: proteinKcal,
      carbs: Math.round((target * 0.4) / 4),
      carbsKcal: carbsKcal,
      fat: Math.round((target * 0.3) / 9),
      fatKcal: fatKcal,
      water: roundTo10(input.weight * 35),
      fibre: Math.round((target / 1000) * 14)
    };
  }

  /**
   * Format a number for display, using VerdantUI when available.
   * @param {number} value - Number to format.
   * @returns {string} Formatted number.
   */
  function formatNumber(value) {
    let ui = window.VerdantUI;
    if (ui && typeof ui.formatNumber === "function") return ui.formatNumber(value);
    return String(value);
  }

  /**
   * Translate an English source string through VerdantI18n.
   * @param {string} text - English source text.
   * @param {Object} [vars] - Values for `{name}` placeholders.
   * @returns {string} Translated text, or the source text when i18n is absent.
   */
  function tr(text, vars) {
    const i18n = window.VerdantI18n;
    if (i18n && typeof i18n.t === "function") return i18n.t(text, vars);
    if (!vars) return text;
    return String(text).replace(/\{(\w+)\}/g, function (whole, name) {
      return Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : whole;
    });
  }

  /**
   * @returns {boolean} True when the UI language is Arabic.
   */
  function isArabic() {
    return !!(window.VerdantI18n && window.VerdantI18n.lang && window.VerdantI18n.lang() === "ar");
  }

  /**
   * Read a stored result from sessionStorage, validating its shape.
   * @returns {Object|null} Stored result, or null when absent or invalid.
   */
  function readStoredResult() {
    let raw = null;
    try {
      raw = window.sessionStorage.getItem(STORAGE_KEY);
    } catch (err) {
      return null;
    }
    if (!raw) return null;

    let parsed = null;
    try {
      parsed = JSON.parse(raw);
    } catch (err) {
      return null;
    }
    if (!parsed || typeof parsed !== "object") return null;

    let numericKeys = ["age", "height", "weight", "bmi", "bmr", "tdee", "target",
      "protein", "proteinKcal", "carbs", "carbsKcal", "fat", "fatKcal", "water", "fibre"];
    let i;
    for (i = 0; i < numericKeys.length; i += 1) {
      if (!Number.isFinite(Number(parsed[numericKeys[i]]))) return null;
    }
    if (parsed.sex !== "male" && parsed.sex !== "female") return null;
    if (!ACTIVITY_LEVELS[parsed.activity]) return null;
    if (!GOALS[parsed.goal]) return null;

    numericKeys.forEach(function (key) { parsed[key] = Number(parsed[key]); });
    parsed.bmiCategory = bmiCategory(parsed.bmi);
    return parsed;
  }

  /**
   * Persist a result to sessionStorage (best effort).
   * @param {Object} result - Result to store.
   */
  function storeResult(result) {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(result));
    } catch (err) {
      /* sessionStorage unavailable — the calculation still stands for this view */
    }
  }

  /**
   * Remove the stored result from sessionStorage (best effort).
   */
  function clearStoredResult() {
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch (err) {
      /* ignored */
    }
  }

  /**
   * Wire up the calculator once the DOM is ready.
   */
  function init() {
    let form = document.getElementById("nutrition-form");
    let panel = document.getElementById("results-panel");
    let resetButton = document.getElementById("calc-reset");
    let useTargetsButton = document.getElementById("use-targets-btn");
    let activitySelect = document.getElementById("calc-activity");
    let activityHelp = document.getElementById("activity-help");
    let staleNote = document.getElementById("result-stale-note");

    if (!form || !panel) return;

    let currentResult = null;
    let submittingTargets = false;

    let ui = window.VerdantUI;

    /**
     * Show or clear the inline error for a field.
     * @param {string} name - Field name (sex, age, height, weight, activity, goal).
     * @param {string} message - Error message, or "" to clear.
     */
    function setFieldError(name, message) {
      let errorEl = document.getElementById("error-" + name);
      if (errorEl) errorEl.textContent = message;

      let wrapper = form.querySelector('[data-field="' + name + '"]');
      if (wrapper) wrapper.classList.toggle("is-invalid", Boolean(message));

      let fieldset = errorEl ? errorEl.closest("fieldset") : null;
      if (fieldset) fieldset.classList.toggle("is-invalid", Boolean(message));

      let input = null;
      if (name === "sex") input = document.getElementById("sex-female");
      else if (name === "goal") input = document.getElementById("goal-lose");
      else input = document.getElementById("calc-" + name);

      if (input) {
        if (message) {
          input.setAttribute("aria-invalid", "true");
          input.classList.add("is-invalid");
        } else {
          input.removeAttribute("aria-invalid");
          input.classList.remove("is-invalid");
        }
      }
    }

    /**
     * Clear every inline error.
     */
    function clearAllErrors() {
      ["sex", "age", "height", "weight", "activity", "goal"].forEach(function (name) {
        setFieldError(name, "");
      });
    }

    /**
     * The element to focus for a field name.
     * @param {string} name - Field name.
     * @returns {Element|null} Focusable element, or null.
     */
    function focusableFor(name) {
      if (name === "sex") {
        return form.querySelector('input[name="sex"]:checked') ||
          document.getElementById("sex-female");
      }
      if (name === "goal") {
        return form.querySelector('input[name="goal"]:checked') ||
          document.getElementById("goal-lose");
      }
      return document.getElementById("calc-" + name);
    }

    /**
     * Parse a numeric input by id.
     * @param {string} id - Input id.
     * @returns {number} Parsed number (NaN when blank or invalid).
     */
    function parseNumber(id) {
      let el = document.getElementById(id);
      if (!el || el.value.trim() === "") return NaN;
      return Number(el.value);
    }

    /**
     * Validate a bounded numeric field.
     * @param {string} name - Field name.
     * @param {number} value - Parsed value.
     * @param {boolean} wholeYears - True when only whole numbers are allowed.
     * @returns {string} Error message, or "" when valid.
     */
    function numericError(name, value, wholeYears) {
      let range = RANGES[name];
      if (!Number.isFinite(value)) return range.message;
      if (wholeYears && !Number.isInteger(value)) {
        return "Enter your age in whole years, between 10 and 100.";
      }
      if (value < range.min || value > range.max) return range.message;
      return "";
    }

    /**
     * Read and validate the whole form.
     * @returns {{input: Object|null, firstInvalid: string|null}} Validated inputs, or the first invalid field.
     */
    function readInputs() {
      let sexEl = form.querySelector('input[name="sex"]:checked');
      let goalEl = form.querySelector('input[name="goal"]:checked');
      let age = parseNumber("calc-age");
      let height = parseNumber("calc-height");
      let weight = parseNumber("calc-weight");
      let activity = activitySelect ? activitySelect.value : "";

      setFieldError("sex", sexEl ? "" : "Please choose female or male.");
      setFieldError("age", numericError("age", age, true));
      setFieldError("height", numericError("height", height, false));
      setFieldError("weight", numericError("weight", weight, false));
      setFieldError("activity",
        ACTIVITY_LEVELS[activity] ? "" : "Please choose the activity level closest to a normal week.");
      setFieldError("goal", goalEl ? "" : "Please choose a goal: lose, maintain or gain.");

      let order = ["sex", "age", "height", "weight", "activity", "goal"];
      let firstInvalid = null;
      order.forEach(function (name) {
        let errorEl = document.getElementById("error-" + name);
        if (!firstInvalid && errorEl && errorEl.textContent) firstInvalid = name;
      });

      if (firstInvalid) return { input: null, firstInvalid: firstInvalid };

      return {
        input: {
          sex: sexEl.value,
          age: age,
          height: height,
          weight: weight,
          activity: activity,
          goal: goalEl.value
        },
        firstInvalid: null
      };
    }

    /**
     * Set a text value by element id (never innerHTML with dynamic data).
     * @param {string} id - Element id.
     * @param {string} text - Text to set.
     */
    function setText(id, text) {
      let el = document.getElementById(id);
      if (el) el.textContent = text;
    }

    /**
     * Render a result into the results panel and make the panel visible.
     * @param {Object} result - Calculation result.
     */
    function renderResult(result) {
      currentResult = result;

      setText("result-summary",
        tr("{sex}, age {age} · {activity} · aiming to {goal}.", {
          sex: tr(result.sex === "male" ? "Male" : "Female"),
          age: formatNumber(result.age),
          activity: tr(ACTIVITY_LEVELS[result.activity].label),
          goal: tr(GOALS[result.goal].summary)
        }));
      setText("result-target", formatNumber(result.target));
      setText("result-target-label", GOALS[result.goal].statLabel);
      setText("result-bmr", formatNumber(result.bmr));
      setText("result-tdee", formatNumber(result.tdee));
      setText("result-target-stat", formatNumber(result.target));
      setText("result-target-stat-label", GOALS[result.goal].statLabel);

      setText("bmi-value", result.bmi.toFixed(1));
      setText("bmi-category", result.bmiCategory);

      let marker = document.getElementById("bmi-marker");
      if (marker) marker.style.setProperty("--pos", bmiPosition(result.bmi) + "%");
      let scale = document.getElementById("bmi-scale");
      if (scale) {
        scale.setAttribute("aria-label", tr(
          "BMI scale from 14 to 40. Your BMI is {bmi}, in the {category} category.",
          {
            bmi: result.bmi.toFixed(1),
            category: isArabic() ? tr(result.bmiCategory) : result.bmiCategory.toLowerCase()
          }
        ));
      }

      setText("macro-protein-grams", formatNumber(result.protein));
      setText("macro-protein-kcal", tr("≈ {kcal} kcal a day", { kcal: formatNumber(result.proteinKcal) }));
      setText("macro-carbs-grams", formatNumber(result.carbs));
      setText("macro-carbs-kcal", tr("≈ {kcal} kcal a day", { kcal: formatNumber(result.carbsKcal) }));
      setText("macro-fat-grams", formatNumber(result.fat));
      setText("macro-fat-kcal", tr("≈ {kcal} kcal a day", { kcal: formatNumber(result.fatKcal) }));

      setText("water-value", formatNumber(result.water));
      setText("water-sub", tr("{water} ml is 35 ml per kilogram at {weight} kg.", {
        water: formatNumber(result.water),
        weight: formatNumber(result.weight)
      }));
      setText("fibre-value", formatNumber(result.fibre));
      setText("fibre-sub", tr("14 g for every 1,000 kcal in your {target} kcal target.", {
        target: formatNumber(result.target)
      }));

      if (staleNote) staleNote.hidden = true;
      if (useTargetsButton) useTargetsButton.disabled = false;

      panel.hidden = false;
      panel.classList.remove("is-visible");
      void panel.offsetWidth;
      panel.classList.add("is-visible");
    }

    /**
     * Refresh the activity help text from the current selection.
     */
    function updateActivityHelp() {
      if (!activitySelect || !activityHelp) return;
      let level = ACTIVITY_LEVELS[activitySelect.value];
      activityHelp.textContent = level
        ? level.description
        : "Pick the description closest to a normal week.";
    }

    /**
     * Fill the form from a stored result (on load).
     * @param {Object} result - Stored calculation.
     */
    function restoreIntoForm(result) {
      let sexRadio = form.querySelector('input[name="sex"][value="' + result.sex + '"]');
      let goalRadio = form.querySelector('input[name="goal"][value="' + result.goal + '"]');
      if (sexRadio) sexRadio.checked = true;
      if (goalRadio) goalRadio.checked = true;

      let ageEl = document.getElementById("calc-age");
      let heightEl = document.getElementById("calc-height");
      let weightEl = document.getElementById("calc-weight");
      if (ageEl) ageEl.value = String(result.age);
      if (heightEl) heightEl.value = String(result.height);
      if (weightEl) weightEl.value = String(result.weight);
      if (activitySelect) activitySelect.value = result.activity;
      updateActivityHelp();
    }

    /**
     * Mark displayed results as stale after the form changes.
     */
    function markStale() {
      if (currentResult && !panel.hidden && staleNote) staleNote.hidden = false;
    }

    /* --- Form events ---------------------------------------------------- */

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      let checked = readInputs();
      if (!checked.input) {
        let target = checked.firstInvalid ? focusableFor(checked.firstInvalid) : null;
        if (target && typeof target.focus === "function") target.focus();
        return;
      }

      let result = calculate(checked.input);
      renderResult(result);
      storeResult(result);

      if (ui && typeof ui.toast === "function") {
        ui.toast("Your targets are ready — " + formatNumber(result.target) + " kcal a day.", "success");
      }

      let title = document.getElementById("results-title");
      if (title && typeof title.setAttribute === "function") {
        title.setAttribute("tabindex", "-1");
        title.focus();
        var reduceMotion = false;
        try {
          reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        } catch (err) {
          reduceMotion = false;
        }
        panel.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      }
    });

    form.addEventListener("input", function (event) {
      let target = event.target;
      if (!target || !target.name) return;
      setFieldError(target.name, "");
      markStale();
    });

    form.addEventListener("change", function (event) {
      let target = event.target;
      if (!target || !target.name) return;
      setFieldError(target.name, "");
      if (target.name === "activity") updateActivityHelp();
      markStale();
    });

    if (resetButton) {
      resetButton.addEventListener("click", function () {
        form.reset();
        clearAllErrors();
        updateActivityHelp();
        currentResult = null;
        clearStoredResult();
        panel.hidden = true;
        panel.classList.remove("is-visible");
        if (staleNote) staleNote.hidden = true;
        if (useTargetsButton) useTargetsButton.disabled = false;

        let first = document.getElementById("sex-female");
        if (first && typeof first.focus === "function") first.focus();
        if (ui && typeof ui.toast === "function") {
          ui.toast("Calculator reset.", "info");
        }
      });
    }

    if (useTargetsButton) {
      useTargetsButton.addEventListener("click", function () {
        if (!currentResult || submittingTargets) return;

        let store = window.VerdantStore;
        if (!store || !store.targets || typeof store.targets.set !== "function") {
          if (ui && typeof ui.toast === "function") {
            ui.toast("Your planner is unavailable right now. Please try again in a moment.", "error");
          }
          return;
        }

        submittingTargets = true;
        useTargetsButton.disabled = true;

        store.targets.set({
          kcal: currentResult.target,
          protein: currentResult.protein,
          carbs: currentResult.carbs,
          fat: currentResult.fat,
          goal: currentResult.goal,
          activity: currentResult.activity,
          bmi: currentResult.bmi
        });

        if (ui && typeof ui.toast === "function") {
          ui.toast("Targets saved — opening your planner.", "success");
        }

        window.setTimeout(function () {
          window.location.href = "planner.html";
        }, 850);
      });
    }

    /* --- Accordion ("How we calculate") --------------------------------- */

    let accordion = document.getElementById("nutrition-accordion");
    if (accordion) {
      let triggers = Array.prototype.slice.call(
        accordion.querySelectorAll(".accordion__trigger"));

      /**
       * @returns {boolean} True when the user prefers reduced motion.
       */
      function prefersReducedMotion() {
        try {
          return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        } catch (err) {
          return false;
        }
      }

      /**
       * Open one accordion item and close the others.
       * @param {Element} trigger - Trigger button to open.
       */
      function openItem(trigger) {
        triggers.forEach(function (other) {
          let item = other.closest(".accordion__item");
          let panelEl = document.getElementById(other.getAttribute("aria-controls"));
          let isChosen = other === trigger;
          other.setAttribute("aria-expanded", isChosen ? "true" : "false");
          if (item) item.classList.toggle("is-open", isChosen);
          if (!panelEl) return;

          if (isChosen) {
            panelEl.hidden = false;
            panelEl.classList.add("is-open");
          } else {
            panelEl.classList.remove("is-open");
            if (prefersReducedMotion()) {
              panelEl.hidden = true;
            } else {
              window.setTimeout(function () {
                if (other.getAttribute("aria-expanded") !== "true") panelEl.hidden = true;
              }, 360);
            }
          }
        });
      }

      triggers.forEach(function (trigger, index) {
        trigger.addEventListener("click", function () {
          let expanded = trigger.getAttribute("aria-expanded") === "true";
          if (expanded) {
            let item = trigger.closest(".accordion__item");
            let panelEl = document.getElementById(trigger.getAttribute("aria-controls"));
            trigger.setAttribute("aria-expanded", "false");
            if (item) item.classList.remove("is-open");
            if (panelEl) {
              panelEl.classList.remove("is-open");
              if (prefersReducedMotion()) {
                panelEl.hidden = true;
              } else {
                window.setTimeout(function () {
                  if (trigger.getAttribute("aria-expanded") !== "true") panelEl.hidden = true;
                }, 360);
              }
            }
          } else {
            openItem(trigger);
          }
          void index;
        });
      });

      accordion.addEventListener("keydown", function (event) {
        let trigger = event.target && event.target.closest
          ? event.target.closest(".accordion__trigger")
          : null;
        if (!trigger) return;

        let index = triggers.indexOf(trigger);
        let nextIndex = null;
        if (event.key === "ArrowDown") nextIndex = (index + 1) % triggers.length;
        else if (event.key === "ArrowUp") nextIndex = (index - 1 + triggers.length) % triggers.length;
        else if (event.key === "Home") nextIndex = 0;
        else if (event.key === "End") nextIndex = triggers.length - 1;

        if (nextIndex !== null && triggers[nextIndex]) {
          event.preventDefault();
          triggers[nextIndex].focus();
        }
      });
    }

    /* --- Restore last calculation ---------------------------------------- */

    let stored = readStoredResult();
    if (stored) {
      restoreIntoForm(stored);
      renderResult(stored);
    } else {
      updateActivityHelp();
    }

    if (ui && typeof ui.observeReveals === "function") {
      ui.observeReveals();
    }
  }

  if (window.VerdantUI && typeof window.VerdantUI.onReady === "function") {
    window.VerdantUI.onReady(init);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
