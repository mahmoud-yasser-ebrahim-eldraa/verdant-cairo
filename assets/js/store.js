/**
 * VerdantStore — localStorage-backed state for cart, favourites, planner,
 * targets, demo auth, orders, messages and newsletter sign-ups.
 *
 * Storage keys use the `verdant.v1.` prefix. Every read/write is wrapped in
 * try/catch; when localStorage is unavailable (private mode, file quirks,
 * quota errors) an in-memory Map is used transparently instead.
 *
 * Mutations dispatch CustomEvents on `document`:
 *   verdant:cart-change       { cart, count, subtotal, id?, qty? }
 *   verdant:favorites-change  { favorites, id, isFavorite, count }
 *   verdant:planner-change    { plan, action, count }
 *   verdant:targets-change    { targets }
 *   verdant:auth-change       { action, user }
 *   verdant:orders-change     { order, orders }
 */
(function () {
  "use strict";

  let PREFIX = "verdant.v1.";
  let DELIVERY_FEE = 35;
  let FREE_DELIVERY_THRESHOLD = 500;
  let DEMO_EMAIL = "demo@verdant.eg";
  let DEMO_PASSWORD = "verdant123";

  let FALLBACK_PROMOS = {
    ROOTED20: { type: "percent", value: 20, min: 200, label: "20% off your first order" },
    WEEKLY10: { type: "percent", value: 10, min: 0, label: "10% off weekly orders" },
    FREEDEL: { type: "delivery", value: 100, min: 0, label: "Free delivery" }
  };

  let DEFAULT_TARGETS = {
    kcal: 2000,
    protein: 150,
    carbs: 200,
    fat: 67,
    goal: "maintain",
    activity: "moderate",
    bmi: null,
    updated: null
  };

  let DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
  let SLOTS = ["breakfast", "lunch", "dinner"];
  let CODE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

  /* ------------------------------------------------------------------ */
  /* Low-level storage (localStorage with in-memory fallback)           */
  /* ------------------------------------------------------------------ */

  let memoryStore = new Map();

  /**
   * Deep-clone a JSON-safe value so callers cannot mutate stored state.
   * @param {*} value - Value to clone.
   * @returns {*} A deep copy, or the original if it cannot be serialised.
   */
  function clone(value) {
    if (value === undefined) return undefined;
    if (value === null || typeof value !== "object") return value;
    try {
      return JSON.parse(JSON.stringify(value));
    } catch (err) {
      return value;
    }
  }

  /**
   * @returns {Storage|null} The localStorage object, when accessible.
   */
  function storage() {
    try {
      if (typeof window !== "undefined" && window.localStorage) return window.localStorage;
    } catch (err) {
      return null;
    }
    try {
      if (typeof globalThis !== "undefined" && globalThis.localStorage) return globalThis.localStorage;
    } catch (err) {
      return null;
    }
    return null;
  }

  /**
   * Read a raw stored string for a short key.
   * @param {string} key - Short key, without the storage prefix.
   * @returns {string|null} The raw string, or null when absent.
   */
  function readRaw(key) {
    let fullKey = PREFIX + key;
    let store = storage();
    if (store) {
      try {
        let value = store.getItem(fullKey);
        if (value !== null && value !== undefined) return value;
      } catch (err) {
        /* fall through to the in-memory map */
      }
    }
    return memoryStore.has(fullKey) ? memoryStore.get(fullKey) : null;
  }

  /**
   * Write a raw string for a short key.
   * @param {string} key - Short key, without the storage prefix.
   * @param {string} value - Serialised value to persist.
   */
  function writeRaw(key, value) {
    let fullKey = PREFIX + key;
    let store = storage();
    if (store) {
      try {
        store.setItem(fullKey, value);
        memoryStore.delete(fullKey);
        return;
      } catch (err) {
        /* fall through to the in-memory map */
      }
    }
    memoryStore.set(fullKey, value);
  }

  /**
   * Remove any stored value for a short key.
   * @param {string} key - Short key, without the storage prefix.
   */
  function removeRaw(key) {
    let fullKey = PREFIX + key;
    let store = storage();
    if (store) {
      try { store.removeItem(fullKey); } catch (err) { /* ignored */ }
    }
    memoryStore.delete(fullKey);
  }

  /**
   * Read and parse a stored value.
   * @param {string} key - Short key, without the storage prefix.
   * @param {*} fallback - Returned (cloned) when nothing is stored or parsing fails.
   * @returns {*} A deep copy of the stored value or fallback.
   */
  function getStored(key, fallback) {
    let raw = readRaw(key);
    if (raw === null) return clone(fallback);
    try {
      return clone(JSON.parse(raw));
    } catch (err) {
      return clone(fallback);
    }
  }

  /**
   * Persist a value (deep-cloned) under a short key.
   * @param {string} key - Short key, without the storage prefix.
   * @param {*} value - JSON-safe value to store.
   * @returns {*} A deep copy of the stored value.
   */
  function setStored(key, value) {
    let copy = clone(value);
    try {
      writeRaw(key, JSON.stringify(copy === undefined ? null : copy));
    } catch (err) {
      writeRaw(key, "null");
    }
    return clone(copy);
  }

  /* ------------------------------------------------------------------ */
  /* Events                                                              */
  /* ------------------------------------------------------------------ */

  /**
   * Normalise an event name to its `verdant:`-prefixed form.
   * @param {string} name - Event name, with or without the prefix.
   * @returns {string} The full event type.
   */
  function fullEventName(name) {
    let text = String(name || "");
    return text.indexOf("verdant:") === 0 ? text : "verdant:" + text;
  }

  /**
   * Dispatch a store CustomEvent on `document`.
   * @param {string} name - Event name, with or without the `verdant:` prefix.
   * @param {*} detail - JSON-safe detail payload for listeners.
   * @returns {boolean} True when the event was dispatched.
   */
  function emit(name, detail) {
    try {
      if (typeof document === "undefined" || typeof document.dispatchEvent !== "function") return false;
      let type = fullEventName(name);
      let event = null;
      if (typeof CustomEvent !== "undefined") {
        event = new CustomEvent(type, { detail: clone(detail), bubbles: true, cancelable: false });
      } else if (typeof document.createEvent === "function") {
        event = document.createEvent("CustomEvent");
        event.initCustomEvent(type, true, false, clone(detail));
      }
      if (!event) return false;
      return document.dispatchEvent(event);
    } catch (err) {
      return false;
    }
  }

  /**
   * Subscribe to a store event. The `verdant:` prefix is added internally.
   * @param {string} eventName - e.g. "cart-change" (prefix optional).
   * @param {Function} handler - Listener receiving the CustomEvent.
   * @returns {Function} An unsubscribe function.
   */
  function on(eventName, handler) {
    if (typeof handler !== "function" || typeof document === "undefined" || !document.addEventListener) {
      return function off() {};
    }
    let type = fullEventName(eventName);
    document.addEventListener(type, handler);
    return function off() {
      try { document.removeEventListener(type, handler); } catch (err) { /* ignored */ }
    };
  }

  /* ------------------------------------------------------------------ */
  /* Catalogue access (VERDANT_DATA)                                     */
  /* ------------------------------------------------------------------ */

  /**
   * @returns {Object} The VERDANT_DATA object, or an empty object.
   */
  function data() {
    try {
      if (typeof window !== "undefined" && window.VERDANT_DATA) return window.VERDANT_DATA;
    } catch (err) { /* ignored */ }
    try {
      if (typeof globalThis !== "undefined" && globalThis.VERDANT_DATA) return globalThis.VERDANT_DATA;
    } catch (err) { /* ignored */ }
    return {};
  }

  /**
   * @returns {Array} All meals from VERDANT_DATA (never null).
   */
  function mealList() {
    let meals = data().meals;
    return Array.isArray(meals) ? meals : [];
  }

  /**
   * @returns {Array} All recipes from VERDANT_DATA (never null).
   */
  function recipeList() {
    let recipes = data().recipes;
    return Array.isArray(recipes) ? recipes : [];
  }

  /**
   * @returns {Object} Promo definitions from data, or the documented defaults.
   */
  function promosMap() {
    let promos = data().promos;
    if (promos && typeof promos === "object") return promos;
    return FALLBACK_PROMOS;
  }

  /**
   * Find a meal by id.
   * @param {string} id - Meal id.
   * @returns {Object|null} The meal record, or null when unknown.
   */
  function findMeal(id) {
    let list = mealList();
    for (let i = 0; i < list.length; i += 1) {
      if (list[i] && list[i].id === id) return list[i];
    }
    return null;
  }

  /**
   * Find a recipe by id.
   * @param {string} id - Recipe id.
   * @returns {Object|null} The recipe record, or null when unknown.
   */
  function findRecipe(id) {
    let list = recipeList();
    for (let i = 0; i < list.length; i += 1) {
      if (list[i] && list[i].id === id) return list[i];
    }
    return null;
  }

  /* ------------------------------------------------------------------ */
  /* Small helpers                                                       */
  /* ------------------------------------------------------------------ */

  /**
   * Clamp a quantity to the allowed 1..10 cart range.
   * @param {*} qty - Candidate quantity.
   * @returns {number} An integer between 1 and 10.
   */
  function clampQty(qty) {
    let n = Math.round(Number(qty));
    if (!Number.isFinite(n)) n = 1;
    return Math.min(10, Math.max(1, n));
  }

  /**
   * Normalise an email address for storage/comparison.
   * @param {*} email - Candidate email.
   * @returns {string} Trimmed, lower-cased email ("" when not a string).
   */
  function normalizeEmail(email) {
    return typeof email === "string" ? email.trim().toLowerCase() : "";
  }

  /**
   * Check email syntax.
   * @param {*} email - Candidate email.
   * @returns {boolean} True for a plausible email address.
   */
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizeEmail(email));
  }

  /**
   * Check a password meets the demo rules (8+ chars, a letter and a number).
   * @param {*} password - Candidate password.
   * @returns {boolean} True when the password is strong enough for the demo.
   */
  function isValidPassword(password) {
    return typeof password === "string" && password.length >= 8 && /[A-Za-z]/.test(password) && /[0-9]/.test(password);
  }

  /**
   * Generate a random 6-character uppercase alphanumeric suffix.
   * @returns {string} Six characters from A-Z and 0-9.
   */
  function randomCode() {
    let out = "";
    for (let i = 0; i < 6; i += 1) {
      out += CODE_CHARS.charAt(Math.floor(Math.random() * CODE_CHARS.length));
    }
    return out;
  }

  /**
   * @returns {string} Current timestamp as an ISO string.
   */
  function nowIso() {
    return new Date().toISOString();
  }

  /* ------------------------------------------------------------------ */
  /* Promo validation + totals                                           */
  /* ------------------------------------------------------------------ */

  /**
   * Validate a promo code against a subtotal.
   * @param {string} code - Promo code (case-insensitive).
   * @param {number} subtotal - Subtotal in EGP; defaults to the cart subtotal.
   * @returns {{ok: boolean, promo: Object|null, error: string|null}} Result;
   *   on success `promo` is the promo definition plus its normalised `code`.
   */
  function validatePromo(code, subtotal) {
    let normalized = typeof code === "string" ? code.trim().toUpperCase() : "";
    let amount = Number(subtotal);
    if (!Number.isFinite(amount)) amount = cartSubtotal();
    if (!normalized) return { ok: false, promo: null, error: "Enter a promo code." };

    let definition = promosMap()[normalized];
    if (!definition || typeof definition !== "object") {
      return { ok: false, promo: null, error: "That promo code isn't valid." };
    }
    let promo = clone(definition);
    promo.code = normalized;
    let min = Number(definition.min);
    if (!Number.isFinite(min)) min = 0;
    if (amount < min) {
      return { ok: false, promo: null, error: normalized + " needs a subtotal of EGP " + Math.round(min) + " or more." };
    }
    return { ok: true, promo: promo, error: null };
  }

  /* ------------------------------------------------------------------ */
  /* Cart                                                                */
  /* ------------------------------------------------------------------ */

  /**
   * Read the cart, dropping unknown ids and clamping quantities.
   * @returns {Array} Lines shaped `{ id, qty }` (deep copy).
   */
  function cartGet() {
    let raw = getStored("cart", []);
    if (!Array.isArray(raw)) return [];
    let lines = [];
    raw.forEach(function (line) {
      if (!line || typeof line.id !== "string") return;
      if (!findMeal(line.id)) return;
      let qty = clampQty(line.qty);
      let existing = null;
      lines.forEach(function (l) { if (l.id === line.id) existing = l; });
      if (existing) existing.qty = clampQty(existing.qty + qty);
      else lines.push({ id: line.id, qty: qty });
    });
    return lines;
  }

  /**
   * Persist cart lines and dispatch `verdant:cart-change`.
   * @param {Array} lines - Sanitised lines to store.
   * @param {Object} [extra] - Extra detail fields (id, qty).
   * @returns {Array} The stored lines (deep copy).
   */
  function persistCart(lines, extra) {
    let saved = setStored("cart", lines);
    let detail = { cart: clone(saved), count: cartCountOf(saved), subtotal: cartSubtotalOf(saved) };
    if (extra) {
      Object.keys(extra).forEach(function (key) { detail[key] = extra[key]; });
    }
    emit("cart-change", detail);
    return saved;
  }

  /**
   * @param {Array} lines - Cart lines.
   * @returns {number} Total quantity across lines.
   */
  function cartCountOf(lines) {
    return lines.reduce(function (sum, line) { return sum + line.qty; }, 0);
  }

  /**
   * @param {Array} lines - Cart lines.
   * @returns {number} Subtotal in EGP for known meals.
   */
  function cartSubtotalOf(lines) {
    return lines.reduce(function (sum, line) {
      let meal = findMeal(line.id);
      return sum + (meal ? Number(meal.price) * line.qty : 0);
    }, 0);
  }

  /**
   * @returns {number} Current cart subtotal in EGP.
   */
  function cartSubtotal() {
    return cartSubtotalOf(cartGet());
  }

  let cart = {
    /**
     * @returns {Array} Cart lines shaped `{ id, qty }` (deep copy).
     */
    get: function () { return cartGet(); },

    /**
     * Add a meal to the cart. Unknown ids are ignored; qty clamps total to 1..10.
     * @param {string} id - Meal id.
     * @param {number} [qty=1] - Quantity to add.
     * @returns {Array} The updated cart lines (deep copy).
     */
    add: function (id, qty) {
      if (typeof id !== "string" || !findMeal(id)) return cartGet();
      let lines = cartGet();
      let line = null;
      lines.forEach(function (l) { if (l.id === id) line = l; });
      let amount = clampQty(qty === undefined ? 1 : qty);
      if (line) line.qty = clampQty(line.qty + amount);
      else lines.push({ id: id, qty: amount });
      return persistCart(lines, { id: id, qty: amount });
    },

    /**
     * Remove a meal from the cart entirely.
     * @param {string} id - Meal id.
     * @returns {Array} The updated cart lines (deep copy).
     */
    remove: function (id) {
      let lines = cartGet().filter(function (l) { return l.id !== id; });
      return persistCart(lines, { id: id, qty: 0 });
    },

    /**
     * Set the quantity for a meal. Quantities above 10 clamp to 10;
     * a quantity of 0 or less removes the line.
     * @param {string} id - Meal id.
     * @param {number} qty - Desired quantity.
     * @returns {Array} The updated cart lines (deep copy).
     */
    setQty: function (id, qty) {
      if (typeof id !== "string" || !findMeal(id)) return cartGet();
      let n = Math.round(Number(qty));
      let lines = cartGet();
      if (!Number.isFinite(n) || n <= 0) {
        return persistCart(lines.filter(function (l) { return l.id !== id; }), { id: id, qty: 0 });
      }
      let clamped = Math.min(10, n);
      let found = false;
      lines = lines.map(function (l) {
        if (l.id === id) { found = true; return { id: id, qty: clamped }; }
        return l;
      });
      if (!found) lines.push({ id: id, qty: clamped });
      return persistCart(lines, { id: id, qty: clamped });
    },

    /**
     * Empty the cart.
     * @returns {Array} The (now empty) cart lines.
     */
    clear: function () {
      return persistCart([], {});
    },

    /**
     * @returns {number} Total quantity across all lines.
     */
    count: function () { return cartCountOf(cartGet()); },

    /**
     * @returns {Array} Lines with full meal fields plus `qty` and `lineTotal` (deep copies).
     */
    detailed: function () {
      return cartGet().map(function (line) {
        let meal = clone(findMeal(line.id)) || {};
        meal.qty = line.qty;
        meal.lineTotal = Math.round(Number(meal.price || 0) * line.qty);
        return meal;
      });
    },

    /**
     * @returns {number} Cart subtotal in EGP.
     */
    subtotal: function () { return cartSubtotal(); },

    /**
     * Validate a promo code (see the exported `validatePromo`).
     * @param {string} code - Promo code.
     * @param {number} subtotal - Subtotal in EGP.
     * @returns {{ok: boolean, promo: Object|null, error: string|null}} Validation result.
     */
    validatePromo: function (code, subtotal) { return validatePromo(code, subtotal); },

    /**
     * Compute order totals for an optional promo code.
     * Delivery is EGP 35, free at a subtotal of EGP 500 or more, and free
     * with the FREEDEL delivery promo. Percent promos discount the subtotal.
     * @param {string} [code] - Promo code to apply.
     * @returns {{subtotal: number, delivery: number, discount: number, total: number,
     *   promo: string|null, freeThreshold: number, remainingForFree: number}}
     *   `promo` is the applied code (normalised) or null.
     */
    totals: function (code) {
      let subtotal = Math.round(cartSubtotal());
      let delivery = subtotal <= 0 ? 0 : (subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE);
      let discount = 0;
      let promo = null;

      let normalized = typeof code === "string" ? code.trim().toUpperCase() : "";
      if (normalized) {
        let check = validatePromo(normalized, subtotal);
        if (check.ok && check.promo) {
          promo = normalized;
          if (check.promo.type === "delivery") {
            delivery = 0;
          } else if (check.promo.type === "percent") {
            discount = Math.round(subtotal * Number(check.promo.value || 0) / 100);
          } else if (check.promo.type === "fixed") {
            discount = Math.min(subtotal, Math.round(Number(check.promo.value || 0)));
          }
        }
      }

      return {
        subtotal: subtotal,
        delivery: delivery,
        discount: discount,
        total: Math.max(0, subtotal - discount + delivery),
        promo: promo,
        freeThreshold: FREE_DELIVERY_THRESHOLD,
        remainingForFree: Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal)
      };
    }
  };

  /* ------------------------------------------------------------------ */
  /* Favourites + saved recipes                                          */
  /*                                                                     */
  /* Meals live under the `favorites` key and recipes under the          */
  /* separate `savedRecipes` key, but `favorites.get()` returns the      */
  /* union of both so callers see one favourite list.                    */
  /* ------------------------------------------------------------------ */

  /**
   * @param {string} key - Storage key holding an id list.
   * @returns {Array} Unique string ids stored under the key.
   */
  function readIdList(key) {
    let raw = getStored(key, []);
    if (!Array.isArray(raw)) return [];
    let out = [];
    raw.forEach(function (id) {
      let text = typeof id === "string" ? id : (id && typeof id.id === "string" ? id.id : null);
      if (text && out.indexOf(text) === -1) out.push(text);
    });
    return out;
  }

  /**
   * @returns {Array} Union of meal-favourite and saved-recipe ids.
   */
  function favoritesUnion() {
    let out = readIdList("favorites");
    readIdList("savedRecipes").forEach(function (id) {
      if (out.indexOf(id) === -1) out.push(id);
    });
    return out;
  }

  /**
   * Effective saved-recipe ids: the savedRecipes list plus any recipe ids
   * that ended up in the combined favourites list.
   * @returns {Array} Recipe ids that are saved.
   */
  function savedRecipeIds() {
    let saved = readIdList("savedRecipes");
    let out = saved.slice();
    favoritesUnion().forEach(function (id) {
      if (findRecipe(id) && out.indexOf(id) === -1) out.push(id);
    });
    return out;
  }

  /**
   * Persist both favourite lists and dispatch `verdant:favorites-change`.
   * @param {Array} mealIds - Meal favourite ids.
   * @param {Array} recipeIds - Saved recipe ids.
   * @param {Object} [extra] - Extra detail fields (id, isFavorite).
   */
  function persistFavorites(mealIds, recipeIds, extra) {
    setStored("favorites", mealIds);
    setStored("savedRecipes", recipeIds);
    let detail = { favorites: favoritesUnion(), count: favoritesUnion().length };
    if (extra) {
      Object.keys(extra).forEach(function (key) { detail[key] = extra[key]; });
    }
    emit("favorites-change", detail);
  }

  /**
   * Set or clear a favourite, routing recipes to `savedRecipes`.
   * @param {string} id - Meal or recipe id.
   * @param {boolean} on - Desired favourite state.
   * @returns {boolean} The resulting favourite state.
   */
  function setFavorite(id, on) {
    if (typeof id !== "string" || !id) return false;
    let mealIds = readIdList("favorites");
    let recipeIds = readIdList("savedRecipes");
    if (on) {
      let isRecipe = !!findRecipe(id) && !findMeal(id);
      let target = isRecipe ? recipeIds : mealIds;
      if (target.indexOf(id) === -1) target.push(id);
    } else {
      mealIds = mealIds.filter(function (x) { return x !== id; });
      recipeIds = recipeIds.filter(function (x) { return x !== id; });
    }
    persistFavorites(mealIds, recipeIds, { id: id, isFavorite: !!on });
    return !!on;
  }

  /** Favourites API (meals + recipes combined). */
  let favorites = {
    /**
     * @returns {Array} All favourite ids (meals and recipes, deep copy).
     */
    get: function () { return favoritesUnion(); },

    /**
     * Alias for `get()`.
     * @returns {Array} All favourite ids (deep copy).
     */
    list: function () { return favoritesUnion(); },

    /**
     * @param {string} id - Meal or recipe id.
     * @returns {boolean} True when the id is favourited or saved.
     */
    has: function (id) { return favoritesUnion().indexOf(id) !== -1; },

    /**
     * Toggle a favourite. Recipes are stored under `savedRecipes`.
     * @param {string} id - Meal or recipe id.
     * @returns {boolean} The new favourite state.
     */
    toggle: function (id) {
      return setFavorite(id, favoritesUnion().indexOf(id) === -1);
    },

    /**
     * Mark an id as a favourite.
     * @param {string} id - Meal or recipe id.
     * @returns {boolean} True (the new state).
     */
    add: function (id) { return setFavorite(id, true); },

    /**
     * Remove an id from favourites/saved recipes.
     * @param {string} id - Meal or recipe id.
     * @returns {boolean} False (the new state).
     */
    remove: function (id) { return setFavorite(id, false); },

    /**
     * Clear all favourites and saved recipes.
     */
    clear: function () { persistFavorites([], [], {}); },

    /**
     * @returns {number} Number of favourite ids (meals + recipes).
     */
    count: function () { return favoritesUnion().length; },

    /**
     * @returns {Array} Favourited meal records (deep copies, in saved order).
     */
    meals: function () {
      return favoritesUnion().map(function (id) { return findMeal(id); })
        .filter(Boolean).map(function (meal) { return clone(meal); });
    },

    /**
     * @returns {Array} Saved recipe records (deep copies, in saved order).
     */
    recipes: function () {
      return favoritesUnion().map(function (id) { return findRecipe(id); })
        .filter(Boolean).map(function (recipe) { return clone(recipe); });
    },

    /**
     * @returns {{meals: Array, recipes: Array}} Detailed favourites split by type.
     */
    listDetailed: function () {
      return { meals: favorites.meals(), recipes: favorites.recipes() };
    }
  };

  /** Saved-recipes API (recipes subset of favourites, stored separately). */
  let savedRecipes = {
    /**
     * @returns {Array} Saved recipe ids (deep copy).
     */
    get: function () { return savedRecipeIds(); },

    /**
     * Alias for `get()`.
     * @returns {Array} Saved recipe ids (deep copy).
     */
    list: function () { return savedRecipeIds(); },

    /**
     * @param {string} id - Recipe id.
     * @returns {boolean} True when the recipe is saved.
     */
    has: function (id) { return savedRecipeIds().indexOf(id) !== -1; },

    /**
     * Toggle a saved recipe (routes through the favourites store).
     * @param {string} id - Recipe id.
     * @returns {boolean} The new saved state.
     */
    toggle: function (id) { return favorites.toggle(id); },

    /**
     * Save a recipe.
     * @param {string} id - Recipe id.
     * @returns {boolean} True (the new state).
     */
    add: function (id) { return setFavorite(id, true); },

    /**
     * Remove a saved recipe.
     * @param {string} id - Recipe id.
     * @returns {boolean} False (the new state).
     */
    remove: function (id) { return setFavorite(id, false); },

    /**
     * @returns {Array} Saved recipe records (deep copies).
     */
    recipes: function () { return favorites.recipes(); },

    /**
     * @returns {number} Number of saved recipes.
     */
    count: function () { return savedRecipeIds().length; }
  };

  /* ------------------------------------------------------------------ */
  /* Planner                                                             */
  /* ------------------------------------------------------------------ */

  /**
   * @returns {Object} A fresh empty plan (7 days × 3 slots, all null).
   */
  function emptyPlan() {
    let plan = {};
    DAYS.forEach(function (day) {
      plan[day] = { breakfast: null, lunch: null, dinner: null };
    });
    return plan;
  }

  /**
   * Normalise any plan-like input to known meals in known slots.
   * @param {*} input - Candidate plan object (meal ids or meal objects).
   * @returns {Object} A clean plan containing only known meal ids or null.
   */
  function normalizePlan(input) {
    let plan = emptyPlan();
    if (!input || typeof input !== "object") return plan;
    DAYS.forEach(function (day) {
      let dayPlan = input[day];
      if (!dayPlan || typeof dayPlan !== "object") return;
      SLOTS.forEach(function (slot) {
        let value = dayPlan[slot];
        let id = null;
        if (typeof value === "string") id = value;
        else if (value && typeof value === "object" && typeof value.id === "string") id = value.id;
        plan[day][slot] = id && findMeal(id) ? id : null;
      });
    });
    return plan;
  }

  /**
   * @returns {Object} The stored plan (deep copy, normalised).
   */
  function getPlan() {
    return normalizePlan(getStored("planner", null));
  }

  /**
   * Count filled slots in a plan.
   * @param {Object} plan - Plan to inspect.
   * @returns {number} Number of non-null slots.
   */
  function countPlan(plan) {
    let n = 0;
    DAYS.forEach(function (day) {
      SLOTS.forEach(function (slot) { if (plan[day] && plan[day][slot]) n += 1; });
    });
    return n;
  }

  /**
   * Persist a plan and dispatch `verdant:planner-change`.
   * @param {Object} plan - Plan to normalise and store.
   * @param {Object} [extra] - Extra detail fields (action, targetKcal, diet).
   * @returns {Object} The stored plan (deep copy).
   */
  function persistPlan(plan, extra) {
    let normalized = normalizePlan(plan);
    setStored("planner", normalized);
    let detail = { plan: clone(normalized), count: countPlan(normalized) };
    if (extra) {
      Object.keys(extra).forEach(function (key) { detail[key] = extra[key]; });
    }
    emit("planner-change", detail);
    return clone(normalized);
  }

  /**
   * Sum macros for a set of meal ids.
   * @param {Array} ids - Meal ids.
   * @returns {{kcal: number, protein: number, carbs: number, fat: number}} Integer totals.
   */
  function sumMacros(ids) {
    let totals = { kcal: 0, protein: 0, carbs: 0, fat: 0 };
    ids.forEach(function (id) {
      let meal = id ? findMeal(id) : null;
      if (!meal) return;
      totals.kcal += Number(meal.kcal) || 0;
      totals.protein += Number(meal.protein) || 0;
      totals.carbs += Number(meal.carbs) || 0;
      totals.fat += Number(meal.fat) || 0;
    });
    totals.kcal = Math.round(totals.kcal);
    totals.protein = Math.round(totals.protein);
    totals.carbs = Math.round(totals.carbs);
    totals.fat = Math.round(totals.fat);
    return totals;
  }

  /**
   * Normalise a planner diet label to a meal `diets` tag (or "balanced").
   * @param {*} diet - Diet label such as "High protein".
   * @returns {string} Normalised diet tag, or "balanced" for no filter.
   */
  function normalizeDiet(diet) {
    let text = typeof diet === "string" ? diet.trim().toLowerCase().replace(/\s+/g, "-") : "";
    if (!text || text === "all" || text === "balanced" || text === "none") return "balanced";
    if (text === "highprotein") return "high-protein";
    if (text === "glutenfree") return "gluten-free";
    if (text === "dairyfree") return "dairy-free";
    if (text === "lowcarb") return "low-carb";
    return text;
  }

  /**
   * Whether a meal matches a normalised diet.
   * @param {Object} meal - Meal record.
   * @param {string} diet - Normalised diet.
   * @returns {boolean} True when the meal suits the diet.
   */
  function mealMatchesDiet(meal, diet) {
    if (!meal || diet === "balanced") return true;
    let diets = Array.isArray(meal.diets) ? meal.diets.map(function (d) { return String(d).toLowerCase(); }) : [];
    if (diet === "vegetarian") return diets.indexOf("vegetarian") !== -1 || diets.indexOf("vegan") !== -1;
    return diets.indexOf(diet) !== -1;
  }

  let SLOT_CATEGORIES = {
    breakfast: ["breakfast"],
    lunch: ["mains", "bowls", "wraps", "salads", "soups"],
    dinner: ["mains", "bowls", "wraps", "salads", "soups"]
  };

  /**
   * Build the weighted candidate pool for one slot. Diet-matching meals
   * in a fitting category appear three times and all diet-matching meals
   * once, so sampling favours realistic slots while still letting other
   * meals in when they help reach the calorie target or add variety.
   * Falls back to the full catalogue when no meal matches the diet.
   * @param {string} slot - breakfast | lunch | dinner.
   * @param {string} diet - Normalised diet.
   * @returns {Array} Weighted candidate meals for the slot (may repeat).
   */
  function slotPool(slot, diet) {
    let categories = SLOT_CATEGORIES[slot] || [];
    let inCategory = function (m) { return categories.indexOf(m.category) !== -1; };
    let all = mealList();
    let dietMeals = all.filter(function (m) { return mealMatchesDiet(m, diet); });
    let base = dietMeals.length ? dietMeals : all;
    let preferred = base.filter(inCategory);
    if (!preferred.length) return base;
    return preferred.concat(preferred, preferred, base);
  }

  /**
   * Pick a random item from a non-empty array.
   * @param {Array} list - Items to choose from.
   * @returns {*} A random item, or null when the list is empty.
   */
  function randomItem(list) {
    if (!list.length) return null;
    return list[Math.floor(Math.random() * list.length)];
  }

  let planner = {
    /** @type {Array} Weekday keys, Monday first (frozen). */
    DAYS: Object.freeze(DAYS.slice()),
    /** @type {Array} Slot keys (frozen). */
    SLOTS: Object.freeze(SLOTS.slice()),

    /**
     * @returns {Object} The stored plan (deep copy; safe to mutate).
     */
    get: function () { return getPlan(); },

    /**
     * Persist a plan. With no argument, re-saves (normalises) the current plan.
     * @param {Object} [plan] - Plan to save; defaults to the current stored plan.
     * @returns {Object} The stored plan (deep copy).
     */
    save: function (plan) {
      return persistPlan(plan === undefined ? getPlan() : plan, { action: "save" });
    },

    /**
     * Clear every slot.
     * @returns {Object} The empty plan (deep copy).
     */
    clear: function () { return persistPlan(emptyPlan(), { action: "clear" }); },

    /**
     * Set one slot. Unknown meals, days and slots are ignored; null clears a slot.
     * @param {string} day - e.g. "monday".
     * @param {string} slot - e.g. "lunch".
     * @param {string|null} mealId - Meal id, or null to clear.
     * @returns {Object} The updated plan (deep copy).
     */
    setSlot: function (day, slot, mealId) {
      let d = typeof day === "string" ? day.toLowerCase() : "";
      let s = typeof slot === "string" ? slot.toLowerCase() : "";
      if (DAYS.indexOf(d) === -1 || SLOTS.indexOf(s) === -1) return getPlan();
      if (mealId !== null && mealId !== undefined && !findMeal(mealId)) return getPlan();
      let plan = getPlan();
      plan[d][s] = mealId && findMeal(mealId) ? mealId : null;
      return persistPlan(plan, { action: "setSlot", day: d, slot: s, mealId: plan[d][s] });
    },

    /**
     * Clear one slot.
     * @param {string} day - e.g. "monday".
     * @param {string} slot - e.g. "lunch".
     * @returns {Object} The updated plan (deep copy).
     */
    removeSlot: function (day, slot) {
      return planner.setSlot(day, slot, null);
    },

    /**
     * Add a meal to the planner. With a day and slot it sets that slot;
     * with only a day it uses that day's first empty slot; with neither it
     * uses the first empty slot of the week. Unknown meals are ignored and
     * a full specified day is left unchanged.
     * @param {string} mealId - Meal id.
     * @param {string} [day] - Optional weekday.
     * @param {string} [slot] - Optional slot.
     * @returns {Object} The updated plan (deep copy).
     */
    addMeal: function (mealId, day, slot) {
      if (!findMeal(mealId)) return getPlan();
      let plan = getPlan();
      let d = typeof day === "string" ? day.toLowerCase() : "";
      let s = typeof slot === "string" ? slot.toLowerCase() : "";

      // Tolerate addMeal(id, slot) — scan the week for that slot type.
      if (!s && SLOTS.indexOf(d) !== -1) { s = d; d = ""; }

      if (d && s) {
        if (DAYS.indexOf(d) === -1 || SLOTS.indexOf(s) === -1) return getPlan();
        plan[d][s] = mealId;
        return persistPlan(plan, { action: "addMeal", day: d, slot: s, mealId: mealId });
      }

      let daysToScan = d ? [d] : DAYS;
      if (d && DAYS.indexOf(d) === -1) return getPlan();
      if (s && SLOTS.indexOf(s) === -1) return getPlan();

      for (let i = 0; i < daysToScan.length; i += 1) {
        let slotsToScan = s ? [s] : SLOTS;
        for (let j = 0; j < slotsToScan.length; j += 1) {
          let dayKey = daysToScan[i];
          let slotKey = slotsToScan[j];
          if (!plan[dayKey][slotKey]) {
            plan[dayKey][slotKey] = mealId;
            return persistPlan(plan, { action: "addMeal", day: dayKey, slot: slotKey, mealId: mealId });
          }
        }
      }
      return getPlan();
    },

    /**
     * @returns {number} Number of filled slots in the stored plan.
     */
    count: function () { return countPlan(getPlan()); },

    /**
     * Macro totals for a plan.
     * @param {Object} [plan] - Plan to total; defaults to the stored plan.
     * @returns {{kcal: number, protein: number, carbs: number, fat: number, days: number, meals: number}}
     *   `days` counts days with at least one meal; `meals` counts filled slots.
     */
    totals: function (plan) {
      let source = normalizePlan(plan === undefined ? getPlan() : plan);
      let ids = [];
      let filledDays = 0;
      DAYS.forEach(function (day) {
        let dayIds = SLOTS.map(function (slot) { return source[day][slot]; }).filter(Boolean);
        if (dayIds.length) filledDays += 1;
        dayIds.forEach(function (id) { ids.push(id); });
      });
      let macros = sumMacros(ids);
      macros.days = filledDays;
      macros.meals = ids.length;
      return macros;
    },

    /**
     * One day resolved to meal records plus its macro totals.
     * @param {string} day - e.g. "monday".
     * @param {Object} [plan] - Plan to read; defaults to the stored plan.
     * @returns {{breakfast: Object|null, lunch: Object|null, dinner: Object|null, totals: Object}}
     *   Meal records are deep copies; invalid days return empty slots and zero totals.
     */
    byDay: function (day, plan) {
      let source = normalizePlan(plan === undefined ? getPlan() : plan);
      let d = typeof day === "string" ? day.toLowerCase() : "";
      let empty = {
        breakfast: null, lunch: null, dinner: null,
        totals: { kcal: 0, protein: 0, carbs: 0, fat: 0, days: 0, meals: 0 }
      };
      if (DAYS.indexOf(d) === -1) return empty;
      let ids = [];
      let result = { breakfast: null, lunch: null, dinner: null, totals: null };
      SLOTS.forEach(function (slot) {
        let id = source[d][slot];
        result[slot] = id ? clone(findMeal(id)) : null;
        if (id) ids.push(id);
      });
      let macros = sumMacros(ids);
      macros.days = ids.length ? 1 : 0;
      macros.meals = ids.length;
      result.totals = macros;
      return result;
    },

    /**
     * Generate a full week aiming at a daily calorie target (±12% where the
     * catalogue allows). No meal repeats within a day, the diet is matched
     * when possible, and variety across the week is rewarded. The result
     * is persisted and returned.
     * @param {number} [targetKcal=2000] - Daily calorie target.
     * @param {string} [diet="balanced"] - e.g. "vegan", "high-protein".
     * @returns {Object} The generated plan (deep copy).
     */
    generate: function (targetKcal, diet) {
      let target = Math.round(Number(targetKcal));
      if (!Number.isFinite(target) || target <= 0) target = 2000;
      target = Math.min(5000, Math.max(800, target));
      let normalizedDiet = normalizeDiet(diet);
      let meals = mealList();
      if (!meals.length) return persistPlan(emptyPlan(), { action: "generate", targetKcal: target, diet: normalizedDiet });

      let pools = {
        breakfast: slotPool("breakfast", normalizedDiet),
        lunch: slotPool("lunch", normalizedDiet),
        dinner: slotPool("dinner", normalizedDiet)
      };

      let usage = new Map();
      let plan = emptyPlan();

      DAYS.forEach(function (day) {
        let best = null;
        let bestScore = Infinity;

        for (let attempt = 0; attempt < 1500; attempt += 1) {
          let picks = [];
          let usedToday = new Set();
          let failed = false;

          SLOTS.forEach(function (slot) {
            let chosen = null;
            // Guided attempts: pick dinner to close the remaining calorie
            // gap, which makes in-band days far more likely than pure
            // random sampling when few combinations land in the band.
            if (slot === "dinner" && attempt % 2 === 1) {
              let soFar = picks.reduce(function (total, m) { return total + (Number(m.kcal) || 0); }, 0);
              let candidates = meals.filter(function (m) {
                return !usedToday.has(m.id) && mealMatchesDiet(m, normalizedDiet);
              });
              if (!candidates.length) {
                candidates = meals.filter(function (m) { return !usedToday.has(m.id); });
              }
              candidates.sort(function (a, b) {
                return Math.abs(soFar + (Number(a.kcal) || 0) - target) -
                  Math.abs(soFar + (Number(b.kcal) || 0) - target);
              });
              chosen = randomItem(candidates.slice(0, 3));
            }
            if (!chosen) {
              for (let tries = 0; tries < 10 && !chosen; tries += 1) {
                let candidate = randomItem(pools[slot]);
                if (candidate && !usedToday.has(candidate.id)) chosen = candidate;
              }
            }
            if (!chosen) {
              let fallback = meals.filter(function (m) {
                return !usedToday.has(m.id) && mealMatchesDiet(m, normalizedDiet);
              });
              chosen = randomItem(fallback) || randomItem(meals.filter(function (m) { return !usedToday.has(m.id); }));
            }
            if (!chosen) { failed = true; return; }
            usedToday.add(chosen.id);
            picks.push(chosen);
          });

          if (failed || picks.length !== SLOTS.length) continue;

          let sum = picks.reduce(function (total, m) { return total + (Number(m.kcal) || 0); }, 0);
          let diff = Math.abs(sum - target);
          let usagePenalty = picks.reduce(function (total, m) {
            return total + (usage.get(m.id) || 0) * 20;
          }, 0);
          let categoryPenalty = 0;
          picks.forEach(function (m, index) {
            let slot = SLOTS[index];
            if (SLOT_CATEGORIES[slot].indexOf(m.category) === -1) categoryPenalty += slot === "breakfast" ? 45 : 25;
          });
          // Any day inside the ±12% band beats any day outside it. Inside
          // the band, variety and realistic slots matter more than the last
          // few calories; outside it, closeness to target dominates.
          let inBand = diff <= target * 0.12;
          let score = inBand
            ? usagePenalty * 2.5 + categoryPenalty + diff * 0.1
            : 100000 + diff + usagePenalty * 2 + categoryPenalty;

          if (score < bestScore) {
            bestScore = score;
            best = picks.slice();
            if (Math.abs(sum - target) <= target * 0.03 && usagePenalty === 0 && categoryPenalty === 0) break;
          }
        }

        if (!best) {
          // Fewer than three meals in the catalogue: fill sequentially.
          best = SLOTS.map(function (slot, index) {
            return pools[slot][index % pools[slot].length] || meals[index % meals.length];
          });
        }

        SLOTS.forEach(function (slot, index) {
          plan[day][slot] = best[index] ? best[index].id : null;
          if (best[index]) usage.set(best[index].id, (usage.get(best[index].id) || 0) + 1);
        });
      });

      return persistPlan(plan, { action: "generate", targetKcal: target, diet: normalizedDiet });
    }
  };

  /* ------------------------------------------------------------------ */
  /* Targets                                                             */
  /* ------------------------------------------------------------------ */

  /**
   * Merge stored targets over the defaults, coercing numeric fields.
   * @returns {Object} A complete targets object (deep copy).
   */
  function getTargets() {
    let stored = getStored("targets", null);
    let merged = clone(DEFAULT_TARGETS);
    if (stored && typeof stored === "object") {
      Object.keys(stored).forEach(function (key) {
        if (key === "__proto__" || key === "constructor" || key === "prototype") return;
        merged[key] = clone(stored[key]);
      });
    }
    ["kcal", "protein", "carbs", "fat"].forEach(function (key) {
      let n = Math.round(Number(merged[key]));
      merged[key] = Number.isFinite(n) ? n : DEFAULT_TARGETS[key];
    });
    if (merged.bmi !== null && merged.bmi !== undefined) {
      let bmi = Number(merged.bmi);
      merged.bmi = Number.isFinite(bmi) ? Math.round(bmi * 10) / 10 : null;
    } else {
      merged.bmi = null;
    }
    if (typeof merged.goal !== "string" || !merged.goal) merged.goal = DEFAULT_TARGETS.goal;
    if (typeof merged.activity !== "string" || !merged.activity) merged.activity = DEFAULT_TARGETS.activity;
    if (merged.updated === undefined) merged.updated = null;
    return merged;
  }

  let targets = {
    /**
     * @returns {Object} Current targets:
     *   `{ kcal, protein, carbs, fat, goal, activity, bmi, updated }`.
     */
    get: function () { return getTargets(); },

    /**
     * Merge a patch into the targets, rounding macro numbers, stamping
     * `updated`, persisting and dispatching `verdant:targets-change`.
     * @param {Object} [patch] - Partial targets to merge.
     * @returns {Object} The new targets (deep copy).
     */
    set: function (patch) {
      let merged = getTargets();
      if (patch && typeof patch === "object") {
        Object.keys(patch).forEach(function (key) {
          if (key === "__proto__" || key === "constructor" || key === "prototype" || key === "updated") return;
          merged[key] = clone(patch[key]);
        });
      }
      ["kcal", "protein", "carbs", "fat"].forEach(function (key) {
        let n = Math.round(Number(merged[key]));
        if (Number.isFinite(n)) merged[key] = n;
      });
      if (merged.bmi !== null && merged.bmi !== undefined) {
        let bmi = Number(merged.bmi);
        merged.bmi = Number.isFinite(bmi) ? Math.round(bmi * 10) / 10 : null;
      }
      merged.updated = patch && typeof patch.updated === "string" && patch.updated ? patch.updated : nowIso();
      setStored("targets", merged);
      let result = getTargets();
      emit("targets-change", { targets: clone(result) });
      return result;
    }
  };

  /* ------------------------------------------------------------------ */
  /* Auth (demo only)                                                    */
  /*                                                                     */
  /* SECURITY NOTE: passwords are stored with a non-cryptographic djb2   */
  /* demo hash so plaintext never touches localStorage. This is NOT      */
  /* secure and must never be used outside this static demo — a real     */
  /* deployment needs a server-side auth provider.                       */
  /* ------------------------------------------------------------------ */

  /**
   * Hash a password with a djb2-style demo hash (NOT secure; demo only).
   * @param {string} password - Plaintext password (never stored).
   * @returns {string} Hex demo hash string.
   */
  function demoHash(password) {
    let text = "verdant-demo:" + String(password);
    let h1 = 5381;
    let h2 = 52711;
    for (let i = 0; i < text.length; i += 1) {
      let code = text.charCodeAt(i);
      h1 = (((h1 << 5) + h1) + code) >>> 0;
      h2 = (((h2 << 5) - h2) ^ code) >>> 0;
    }
    let hex1 = ("00000000" + h1.toString(16)).slice(-8);
    let hex2 = ("00000000" + h2.toString(16)).slice(-8);
    return "djb2$" + hex1 + hex2;
  }

  /**
   * Read stored accounts.
   * @returns {Array|null} Account records (deep copy), or null when unset.
   */
  function readAccounts() {
    let accounts = getStored("accounts", null);
    return Array.isArray(accounts) ? accounts : null;
  }

  /**
   * Persist account records.
   * @param {Array} accounts - Account records (hashes only, never plaintext).
   */
  function writeAccounts(accounts) {
    setStored("accounts", accounts);
  }

  /**
   * Ensure the seeded demo account exists.
   * @returns {Array} All account records (deep copy).
   */
  function ensureAccounts() {
    let accounts = readAccounts() || [];
    let hasDemo = accounts.some(function (a) { return normalizeEmail(a && a.email) === DEMO_EMAIL; });
    if (!hasDemo) {
      accounts.push({
        name: "Demo User",
        email: DEMO_EMAIL,
        passwordHash: demoHash(DEMO_PASSWORD),
        diet: "balanced",
        phone: "",
        joined: nowIso()
      });
      writeAccounts(accounts);
    }
    return clone(accounts);
  }

  /**
   * Convert an account/session record to the public user shape.
   * @param {Object|null} record - Account or session record.
   * @returns {Object|null} `{ name, email, joined, diet, phone }` or null.
   */
  function toPublicUser(record) {
    if (!record || typeof record !== "object" || !record.email) return null;
    return {
      name: typeof record.name === "string" ? record.name : "",
      email: String(record.email),
      joined: record.joined || null,
      diet: typeof record.diet === "string" && record.diet ? record.diet : "balanced",
      phone: typeof record.phone === "string" ? record.phone : ""
    };
  }

  /**
   * @returns {Object|null} The signed-in public user, or null.
   */
  function currentUser() {
    return toPublicUser(getStored("user", null));
  }

  /**
   * Start a session for an account record, persist it and dispatch auth-change.
   * @param {Object} record - Account record.
   * @param {string} action - Event action label.
   * @returns {Object} The public user (deep copy).
   */
  function startSession(record, action) {
    let user = toPublicUser(record);
    setStored("user", user);
    emit("auth-change", { action: action, user: clone(user) });
    return clone(user);
  }

  /** Demo auth API. */
  let auth = {
    /**
     * @returns {Object|null} Signed-in user `{ name, email, joined, diet, phone }`, or null.
     */
    user: function () {
      ensureAccounts();
      return currentUser();
    },

    /**
     * @returns {boolean} True when a user is signed in.
     */
    isLoggedIn: function () {
      ensureAccounts();
      return currentUser() !== null;
    },

    /**
     * Create an account and sign in.
     * @param {{name: string, email: string, password: string, diet?: string, phone?: string}} input - Sign-up details.
     * @returns {{ok: boolean, user?: Object, error?: string}} Result.
     */
    signUp: function (input) {
      let dataIn = input && typeof input === "object" ? input : {};
      let name = typeof dataIn.name === "string" ? dataIn.name.trim() : "";
      let email = normalizeEmail(dataIn.email);
      let password = typeof dataIn.password === "string" ? dataIn.password : "";

      if (name.length < 3) return { ok: false, error: "Please enter your full name." };
      if (!isValidEmail(email)) return { ok: false, error: "Please enter a valid email address." };
      if (!isValidPassword(password)) {
        return { ok: false, error: "Password must be at least 8 characters and include a letter and a number." };
      }

      let accounts = ensureAccounts();
      let duplicate = accounts.some(function (a) { return normalizeEmail(a.email) === email; });
      if (duplicate) return { ok: false, error: "An account with that email already exists. Try signing in." };

      let record = {
        name: name,
        email: email,
        passwordHash: demoHash(password),
        diet: typeof dataIn.diet === "string" && dataIn.diet.trim() ? dataIn.diet.trim() : "balanced",
        phone: typeof dataIn.phone === "string" ? dataIn.phone.trim() : "",
        joined: nowIso()
      };
      accounts.push(record);
      writeAccounts(accounts);
      return { ok: true, user: startSession(record, "sign-up") };
    },

    /**
     * Sign in. Known emails must match their password. For the demo, an
     * unknown but well-formed email with a valid password creates a demo
     * account and session (per the login page spec); a wrong password for
     * a known email always fails.
     * @param {{email: string, password: string}} input - Sign-in details.
     * @returns {{ok: boolean, user?: Object, error?: string}} Result.
     */
    signIn: function (input) {
      let dataIn = input && typeof input === "object" ? input : {};
      let email = normalizeEmail(dataIn.email);
      let password = typeof dataIn.password === "string" ? dataIn.password : "";

      if (!isValidEmail(email)) return { ok: false, error: "Please enter a valid email address." };
      if (!password) return { ok: false, error: "Please enter your password." };
      if (!isValidPassword(password)) {
        return { ok: false, error: "Password must be at least 8 characters and include a letter and a number." };
      }

      let accounts = ensureAccounts();
      let record = null;
      accounts.forEach(function (a) { if (normalizeEmail(a.email) === email) record = a; });

      if (record) {
        if (record.passwordHash !== demoHash(password)) {
          return { ok: false, error: "Email or password is incorrect." };
        }
        return { ok: true, user: startSession(record, "sign-in") };
      }

      let local = email.split("@")[0].replace(/[._-]+/g, " ").trim();
      let name = local ? local.charAt(0).toUpperCase() + local.slice(1) : "Verdant member";
      let created = {
        name: name,
        email: email,
        passwordHash: demoHash(password),
        diet: "balanced",
        phone: "",
        joined: nowIso()
      };
      accounts.push(created);
      writeAccounts(accounts);
      return { ok: true, user: startSession(created, "sign-in-created") };
    },

    /**
     * Update profile fields for the signed-in user (invalid name/email and
     * duplicate emails are ignored). The matching account is kept in sync.
     * @param {Object} [patch] - Fields to merge: name, email, diet, phone.
     * @returns {Object|null} The updated public user, or null when signed out.
     */
    update: function (patch) {
      let current = currentUser();
      if (!current) return null;
      let dataIn = patch && typeof patch === "object" ? patch : {};
      let next = clone(current);

      if (typeof dataIn.name === "string" && dataIn.name.trim().length >= 3) {
        next.name = dataIn.name.trim();
      }
      if (typeof dataIn.email === "string") {
        let email = normalizeEmail(dataIn.email);
        if (isValidEmail(email) && email !== normalizeEmail(current.email)) {
          let accounts = ensureAccounts();
          let taken = accounts.some(function (a) {
            return normalizeEmail(a.email) === email && normalizeEmail(a.email) !== normalizeEmail(current.email);
          });
          if (!taken) next.email = email;
        }
      }
      if (typeof dataIn.diet === "string" && dataIn.diet.trim()) next.diet = dataIn.diet.trim();
      if (typeof dataIn.phone === "string") next.phone = dataIn.phone.trim();

      let all = ensureAccounts();
      all = all.map(function (a) {
        if (normalizeEmail(a.email) === normalizeEmail(current.email)) {
          return Object.assign({}, a, {
            name: next.name, email: next.email, diet: next.diet, phone: next.phone
          });
        }
        return a;
      });
      writeAccounts(all);
      setStored("user", next);
      emit("auth-change", { action: "update", user: clone(next) });
      return clone(next);
    },

    /**
     * End the current session (favourites, planner and orders are kept).
     * @returns {null} Always null.
     */
    signOut: function () {
      let wasLoggedIn = currentUser() !== null;
      removeRaw("user");
      if (wasLoggedIn) emit("auth-change", { action: "sign-out", user: null });
      return null;
    }
  };

  /* ------------------------------------------------------------------ */
  /* Orders                                                              */
  /* ------------------------------------------------------------------ */

  /**
   * @returns {Array} Stored orders, newest first (deep copy).
   */
  function ordersList() {
    let orders = getStored("orders", []);
    if (!Array.isArray(orders)) return [];
    return orders.slice().sort(function (a, b) {
      let dateA = Date.parse((a && (a.date || a.createdAt)) || "") || 0;
      let dateB = Date.parse((b && (b.date || b.createdAt)) || "") || 0;
      return dateB - dateA;
    }).map(function (order) { return clone(order); });
  }

  let orders = {
    /**
     * @returns {Array} Orders, newest first (deep copy).
     */
    list: function () { return ordersList(); },

    /**
     * Save an order with a generated `VRD-XXXXXX` id, timestamp and a
     * "confirmed" status (unless the caller supplied either).
     * @param {Object} [order] - Order fields (items, totals, address, …).
     * @returns {Object} The saved order (deep copy).
     */
    add: function (order) {
      let input = order && typeof order === "object" ? clone(order) : {};
      let existing = getStored("orders", []);
      if (!Array.isArray(existing)) existing = [];

      let id = "";
      let collisions = 0;
      do {
        id = "VRD-" + randomCode();
        collisions += 1;
      } while (collisions < 20 && existing.some(function (o) { return o && o.id === id; }));

      let saved = input;
      saved.id = id;
      saved.date = typeof input.date === "string" && input.date ? input.date : nowIso();
      saved.status = typeof input.status === "string" && input.status ? input.status : "confirmed";
      if (saved.total === undefined && input.totals && typeof input.totals === "object" && input.totals.total !== undefined) {
        saved.total = input.totals.total;
      }
      if (saved.items === undefined && Array.isArray(input.lines)) saved.items = clone(input.lines);

      existing.unshift(saved);
      setStored("orders", existing);
      emit("orders-change", { order: clone(saved), orders: ordersList() });
      return clone(saved);
    },

    /**
     * @param {string} id - Order id, e.g. "VRD-AB12CD".
     * @returns {Object|null} The order (deep copy), or null when unknown.
     */
    get: function (id) {
      let found = null;
      ordersList().forEach(function (order) { if (order && order.id === id) found = order; });
      return found ? clone(found) : null;
    },

    /**
     * Remove all stored orders.
     */
    clear: function () {
      setStored("orders", []);
      emit("orders-change", { order: null, orders: [] });
    }
  };

  /* ------------------------------------------------------------------ */
  /* Messages + newsletter                                               */
  /* ------------------------------------------------------------------ */

  /**
   * @returns {Array} Stored contact messages, newest first (deep copy).
   */
  function messagesList() {
    let messages = getStored("messages", []);
    if (!Array.isArray(messages)) return [];
    return messages.slice().reverse().map(function (m) { return clone(m); });
  }

  let messages = {
    /**
     * @returns {Array} Messages, newest first (deep copy).
     */
    list: function () { return messagesList(); },

    /**
     * Save a contact message with a generated `MSG-XXXXXX` reference.
     * @param {{name?: string, email?: string, topic?: string, message?: string}} input - Message fields.
     * @returns {Object} The saved message including `ref` and `date` (deep copy).
     */
    add: function (input) {
      let dataIn = input && typeof input === "object" ? clone(input) : {};
      let saved = dataIn;
      saved.ref = "MSG-" + randomCode();
      saved.date = typeof dataIn.date === "string" && dataIn.date ? dataIn.date : nowIso();
      ["name", "email", "topic", "message"].forEach(function (key) {
        if (typeof saved[key] === "string") saved[key] = saved[key].trim();
      });
      let existing = getStored("messages", []);
      if (!Array.isArray(existing)) existing = [];
      existing.push(saved);
      setStored("messages", existing);
      return clone(saved);
    }
  };

  let newsletter = {
    /**
     * Subscribe an email address. Invalid addresses and duplicates fail.
     * @param {string} email - Email to subscribe.
     * @returns {{ok: boolean, error?: string}} Result.
     */
    subscribe: function (email) {
      let normalized = normalizeEmail(email);
      if (!isValidEmail(normalized)) return { ok: false, error: "Please enter a valid email address." };
      let list = getStored("subscribers", []);
      if (!Array.isArray(list)) list = [];
      let lowered = list.map(function (e) { return normalizeEmail(e); });
      if (lowered.indexOf(normalized) !== -1) {
        return { ok: false, error: "You're already subscribed — welcome back." };
      }
      list.push(normalized);
      setStored("subscribers", list);
      return { ok: true };
    },

    /**
     * @returns {Array} Subscribed emails (deep copy).
     */
    list: function () {
      let list = getStored("subscribers", []);
      return Array.isArray(list) ? clone(list) : [];
    }
  };

  /* ------------------------------------------------------------------ */
  /* Public API                                                          */
  /* ------------------------------------------------------------------ */

  let VerdantStore = {
    /**
     * Read a raw storage key (without the prefix).
     * @param {string} key - Short key, e.g. "cart".
     * @param {*} fallback - Value returned when nothing is stored.
     * @returns {*} Deep copy of the stored value or fallback.
     */
    get: function (key, fallback) { return getStored(String(key), fallback); },

    /**
     * Write a raw storage key (without the prefix).
     * @param {string} key - Short key, e.g. "cart".
     * @param {*} value - JSON-safe value to store.
     * @returns {*} Deep copy of the stored value.
     */
    set: function (key, value) { return setStored(String(key), value); },

    /**
     * Remove a raw storage key (without the prefix).
     * @param {string} key - Short key.
     */
    remove: function (key) { removeRaw(String(key)); },

    /** Subscribe to a store event (see `on` above). */
    on: on,
    /** Dispatch a store event (see `emit` above). */
    emit: emit,

    cart: cart,
    favorites: favorites,
    savedRecipes: savedRecipes,
    planner: planner,
    targets: targets,
    auth: auth,
    orders: orders,
    messages: messages,
    newsletter: newsletter,

    /**
     * Validate a promo code against the cart subtotal by default.
     * @param {string} code - Promo code.
     * @param {number} [subtotal] - Subtotal in EGP; defaults to the cart subtotal.
     * @returns {{ok: boolean, promo: Object|null, error: string|null}} Validation result.
     */
    validatePromo: function (code, subtotal) { return validatePromo(code, subtotal); },

    /**
     * Alias for `newsletter.subscribe(email)`.
     * @param {string} email - Email address.
     * @returns {{ok: boolean, error?: string}} Subscription result.
     */
    subscribe: function (email) { return newsletter.subscribe(email); },

    /**
     * Alias for `messages.add(input)`.
     * @param {Object} input - Message fields.
     * @returns {Object} The saved message with `ref` (deep copy).
     */
    addMessage: function (input) { return messages.add(input); },

    /** @type {number} Delivery fee in EGP. */
    deliveryFee: DELIVERY_FEE,
    /** @type {number} Subtotal (EGP) at which delivery becomes free. */
    freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD
  };

  Object.defineProperty(VerdantStore, "promos", {
    enumerable: true,
    configurable: true,
    /**
     * @returns {Object} Promo definitions from VERDANT_DATA (or defaults).
     */
    get: function () { return clone(promosMap()); }
  });

  let globalObject = typeof window !== "undefined" ? window : globalThis;
  globalObject.VerdantStore = VerdantStore;
})();
