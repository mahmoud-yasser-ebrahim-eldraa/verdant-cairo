/**
 * Verdant — recipes page (assets/js/pages/recipes.js)
 *
 * Renders the featured recipe (first recipe in VERDANT_DATA) and the
 * filterable recipe grid via VerdantUI.recipeCard. Favourite/save buttons
 * and "View recipe" buttons use the global delegation in layout.js
 * (data-favorite / data-open-recipe); this page only owns search,
 * category, tag and max-time filtering plus the ?recipe= deep link,
 * which is opened through VerdantUI.openRecipe after the first render.
 * The recipe detail modal itself lives in ui.js and is never duplicated.
 */
(function () {
  "use strict";

  const CATEGORY_LABELS = {
    breakfast: "Breakfast",
    bowls: "Bowls",
    mains: "Mains",
    salads: "Salads",
    soups: "Soups",
    wraps: "Wraps",
    snacks: "Snacks"
  };

  const state = {
    query: "",
    category: "",
    tags: new Set(),
    maxTime: null
  };

  let els = null;
  let scheduleRender = null;

  /**
   * @returns {Object} VerdantUI, or an empty object when unavailable.
   */
  function ui() {
    return (typeof window !== "undefined" && window.VerdantUI) || {};
  }

  /**
   * Escape a value for safe interpolation into HTML (delegates to VerdantUI).
   * @param {*} value - Value to escape.
   * @returns {string} HTML-escaped string.
   */
  function esc(value) {
    const api = ui();
    if (typeof api.escapeHtml === "function") return api.escapeHtml(value);
    if (value === null || value === undefined) return "";
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * Render a shared icon (delegates to VerdantUI.icon).
   * @param {string} name - Icon name.
   * @returns {string} Inline SVG markup.
   */
  function icon(name) {
    const api = ui();
    if (typeof api.icon === "function") return api.icon(name);
    return '<svg class="icon" aria-hidden="true" focusable="false"><use href="#i-' + esc(name) + '"></use></svg>';
  }

  /**
   * Format a number with thousands separators (delegates to VerdantUI).
   * @param {*} value - Number to format.
   * @returns {string} Localised number string.
   */
  function formatNumber(value) {
    const api = ui();
    if (typeof api.formatNumber === "function") return api.formatNumber(value);
    const n = Number(value);
    return Number.isFinite(n) ? String(Math.round(n)) : "0";
  }

  /**
   * @returns {Array} All recipes from VERDANT_DATA (never null).
   */
  function allRecipes() {
    const data = (typeof window !== "undefined" && window.VERDANT_DATA) || {};
    return Array.isArray(data.recipes) ? data.recipes : [];
  }

  /**
   * @param {string} id - Recipe id.
   * @returns {boolean} True when the recipe is favourited/saved.
   */
  function isFavorite(id) {
    const store = (typeof window !== "undefined" && window.VerdantStore) || null;
    try {
      return !!(store && store.favorites && typeof store.favorites.has === "function" && store.favorites.has(id));
    } catch (err) {
      return false;
    }
  }

  /**
   * Pretty label for a recipe category value.
   * @param {string} category - Raw category value.
   * @returns {string} Display label.
   */
  function categoryLabel(category) {
    const key = String(category || "").toLowerCase();
    return CATEGORY_LABELS[key] || (key ? key.charAt(0).toUpperCase() + key.slice(1) : "");
  }

  /**
   * Searchable text for a recipe: name, description, tags, category and
   * ingredient quantities/items.
   * @param {Object} recipe - Recipe record.
   * @returns {string} Lower-case haystack.
   */
  function searchHaystack(recipe) {
    const ingredients = (Array.isArray(recipe.ingredients) ? recipe.ingredients : []).map(function (ingredient) {
      if (ingredient && typeof ingredient === "object") {
        return [ingredient.qty, ingredient.item || ingredient.name].filter(Boolean).join(" ");
      }
      return String(ingredient);
    });
    const parts = [
      recipe.name,
      recipe.description,
      categoryLabel(recipe.category),
      recipe.category,
      (Array.isArray(recipe.tags) ? recipe.tags.join(" ") : ""),
      ingredients.join(" ")
    ];
    return parts.filter(Boolean).join(" ").toLowerCase();
  }

  /**
   * Whether a recipe passes every active filter (filters combine with AND;
   * selected tags must all be present; every search token must match).
   * @param {Object} recipe - Recipe record.
   * @returns {boolean} True when the recipe should be shown.
   */
  function matchesFilters(recipe) {
    if (!recipe || typeof recipe !== "object") return false;

    if (state.category && String(recipe.category || "").toLowerCase() !== state.category) return false;

    if (state.tags.size) {
      const tags = (Array.isArray(recipe.tags) ? recipe.tags : []).map(function (tag) {
        return String(tag).toLowerCase();
      });
      let allTags = true;
      state.tags.forEach(function (tag) {
        if (tags.indexOf(tag) === -1) allTags = false;
      });
      if (!allTags) return false;
    }

    if (state.maxTime !== null) {
      const time = Number(recipe.time);
      if (!Number.isFinite(time) || time > state.maxTime) return false;
    }

    const query = state.query.trim().toLowerCase();
    if (query) {
      const haystack = searchHaystack(recipe);
      const tokens = query.split(/\s+/).filter(Boolean);
      for (let i = 0; i < tokens.length; i += 1) {
        if (haystack.indexOf(tokens[i]) === -1) return false;
      }
    }

    return true;
  }

  /**
   * @returns {boolean} True when any filter differs from the defaults.
   */
  function hasActiveFilters() {
    return !!(state.query.trim() || state.category || state.tags.size || state.maxTime !== null);
  }

  /**
   * One featured meta pill.
   * @param {string} iconName - Icon name.
   * @param {string} text - Pill text (escaped here).
   * @returns {string} HTML markup.
   */
  function metaItem(iconName, text) {
    return '<span class="recipes-featured__meta-item">' + icon(iconName) + "<span>" + esc(text) + "</span></span>";
  }

  /**
   * Render the featured recipe banner (the first recipe) into #recipes-featured.
   */
  function renderFeatured() {
    const featuredEl = els.featured;
    if (!featuredEl) return;
    const recipe = allRecipes()[0];
    if (!recipe) {
      const section = featuredEl.closest(".recipes-featured-section");
      if (section) section.hidden = true;
      return;
    }

    const id = String(recipe.id);
    const name = recipe.name ? String(recipe.name) : "Recipe";
    const saved = isFavorite(id);
    const imageSrc = recipe.image ? String(recipe.image) : (ui().FALLBACK_IMAGE || "");

    const metaParts = [];
    if (recipe.time !== null && recipe.time !== undefined) metaParts.push(metaItem("clock", formatNumber(recipe.time) + " min"));
    if (recipe.servings !== null && recipe.servings !== undefined) {
      metaParts.push(metaItem("bowl", formatNumber(recipe.servings) + (Number(recipe.servings) === 1 ? " serving" : " servings")));
    }
    if (recipe.kcal !== null && recipe.kcal !== undefined) metaParts.push(metaItem("flame", formatNumber(recipe.kcal) + " kcal"));
    if (recipe.protein !== null && recipe.protein !== undefined) metaParts.push(metaItem("dumbbell", formatNumber(recipe.protein) + " g protein"));
    if (recipe.category) metaParts.push(metaItem("chef", categoryLabel(recipe.category)));

    const tagChips = (Array.isArray(recipe.tags) ? recipe.tags : [])
      .map(function (tag) { return '<span class="recipes-featured__tag">' + esc(tag) + "</span>"; })
      .join("");

    const tip = recipe.tip
      ? '<p class="recipes-featured__tip"><strong>Cook’s tip:</strong> ' + esc(recipe.tip) + "</p>"
      : "";

    featuredEl.innerHTML =
      '<div class="recipes-featured__media">' +
        '<a class="recipes-featured__media-link" href="recipes.html?recipe=' + esc(encodeURIComponent(id)) + '" data-open-recipe="' + esc(id) + '" aria-label="' + esc("View recipe for " + name) + '">' +
          '<img class="recipes-featured__img" src="' + esc(imageSrc) + '" alt="' + esc(name) + '" width="1200" height="800" loading="lazy" decoding="async">' +
        "</a>" +
        '<span class="badge badge--sun recipes-featured__badge">Featured recipe</span>' +
        '<button type="button" class="meal-card__fav recipes-featured__fav' + (saved ? " is-active" : "") + '" data-favorite="' + esc(id) + '" aria-pressed="' + (saved ? "true" : "false") + '" aria-label="' + esc((saved ? "Remove " : "Save ") + name + " to favourites") + '">' + icon("heart") + "</button>" +
      "</div>" +
      '<div class="recipes-featured__body">' +
        '<p class="eyebrow recipes-featured__eyebrow">Featured recipe</p>' +
        '<h2 class="recipes-featured__title" id="recipes-featured-title">' + esc(name) + "</h2>" +
        (recipe.description ? '<p class="recipes-featured__desc">' + esc(recipe.description) + "</p>" : "") +
        (metaParts.length ? '<div class="recipes-featured__meta">' + metaParts.join("") + "</div>" : "") +
        (tagChips ? '<div class="recipes-featured__tags">' + tagChips + "</div>" : "") +
        tip +
        '<div class="recipes-featured__actions">' +
          '<button type="button" class="btn btn--primary" data-open-recipe="' + esc(id) + '" aria-label="' + esc("View recipe for " + name) + '"><span>View recipe</span>' + icon("arrow-right") + "</button>" +
        "</div>" +
      "</div>";

    featuredEl.setAttribute("aria-busy", "false");
    if (typeof ui().observeReveals === "function") ui().observeReveals(featuredEl);
  }

  /**
   * Render the empty-state markup with a clear-filters button.
   * @returns {string} HTML markup.
   */
  function emptyStateHtml() {
    return '<div class="empty-state">' +
      '<span class="empty-state__icon" aria-hidden="true">' + icon("chef") + "</span>" +
      '<h3 class="empty-state__title">No recipes match those filters</h3>' +
      '<p class="empty-state__text">Try a different word, or browse by category.</p>' +
      '<div class="empty-state__actions">' +
        '<button type="button" class="btn btn--primary" data-clear-filters>Clear filters</button>' +
      "</div>" +
    "</div>";
  }

  /**
   * Render the filtered recipe grid, the result count and the empty state.
   */
  function renderGrid() {
    const filtered = allRecipes().filter(matchesFilters);

    if (els.resultCount) els.resultCount.textContent = formatNumber(filtered.length);
    if (els.resultLabel) els.resultLabel.textContent = filtered.length === 1 ? "recipe" : "recipes";

    if (els.grid) {
      const api = ui();
      if (typeof api.recipeCard === "function") {
        els.grid.innerHTML = filtered.map(function (recipe, index) {
          return api.recipeCard(recipe, { index: index });
        }).join("");
      } else {
        els.grid.innerHTML = "";
      }
    }

    if (els.empty) {
      if (filtered.length) {
        els.empty.hidden = true;
        els.empty.innerHTML = "";
      } else {
        els.empty.innerHTML = emptyStateHtml();
        els.empty.hidden = false;
      }
    }
  }

  /**
   * Reflect chip/select state onto the filter controls.
   */
  function syncFilterControls() {
    els.categoryButtons.forEach(function (button) {
      const active = (button.getAttribute("data-category") || "") === state.category;
      button.setAttribute("aria-pressed", active ? "true" : "false");
      button.classList.toggle("is-active", active);
    });
    els.tagButtons.forEach(function (button) {
      const active = state.tags.has(button.getAttribute("data-tag") || "");
      button.setAttribute("aria-pressed", active ? "true" : "false");
      button.classList.toggle("is-active", active);
    });
    if (els.maxTimeSelect) {
      els.maxTimeSelect.value = state.maxTime === null ? "" : String(state.maxTime);
    }
  }

  /**
   * Reset every filter and re-render.
   * @param {Element|null} trigger - Element that requested the reset, if any.
   */
  function clearFilters(trigger) {
    state.query = "";
    state.category = "";
    state.tags.clear();
    state.maxTime = null;
    if (els.searchInput) els.searchInput.value = "";
    if (scheduleRender && typeof scheduleRender.cancel === "function") scheduleRender.cancel();
    syncFilterControls();
    renderGrid();
    if (trigger && els.empty && els.empty.contains(trigger) && els.searchInput) {
      els.searchInput.focus();
    }
  }

  /**
   * Open ?recipe=<id> in the shared modal when it names a real recipe.
   */
  function openDeepLink() {
    const api = ui();
    let id = null;
    if (typeof api.getParam === "function") id = api.getParam("recipe");
    if (id === null || id === undefined) {
      try { id = new URLSearchParams(window.location.search).get("recipe"); } catch (err) { id = null; }
    }
    if (!id) return;

    const exists = allRecipes().some(function (recipe) { return recipe && recipe.id === id; });
    if (exists && typeof window.VerdantUI !== "undefined" && window.VerdantUI && typeof window.VerdantUI.openRecipe === "function") {
      window.VerdantUI.openRecipe(id);
    } else if (typeof api.toast === "function") {
      api.toast("We couldn't find that recipe.", "error");
    }
  }

  /**
   * Keep favourite button labels accurate after a toggle elsewhere
   * (layout.js syncs aria-pressed/class; labels are updated here).
   * @param {CustomEvent} event - verdant:favorites-change event.
   */
  function syncFavouriteLabels(event) {
    const detail = (event && event.detail) || {};
    const id = detail.id;
    if (!id) return;
    const recipe = allRecipes().filter(function (item) { return item && item.id === id; })[0];
    if (!recipe) return;
    const name = recipe.name ? String(recipe.name) : "Recipe";
    const saved = isFavorite(id);
    const label = (saved ? "Remove " : "Save ") + name + " to favourites";
    document.querySelectorAll("[data-favorite]").forEach(function (button) {
      if (button.getAttribute("data-favorite") === id) button.setAttribute("aria-label", label);
    });
  }

  /**
   * Cache DOM references and bind filter events via delegation.
   */
  function bindEvents() {
    const store = (typeof window !== "undefined" && window.VerdantStore) || null;
    if (store && typeof store.on === "function") store.on("favorites-change", syncFavouriteLabels);
    else document.addEventListener("verdant:favorites-change", syncFavouriteLabels);

    const api = ui();
    scheduleRender = typeof api.debounce === "function"
      ? api.debounce(function () { renderGrid(); }, 150)
      : function () { renderGrid(); };

    if (els.searchInput) {
      els.searchInput.addEventListener("input", function (event) {
        state.query = event.target.value || "";
        scheduleRender();
      });
    }

    if (els.maxTimeSelect) {
      els.maxTimeSelect.addEventListener("change", function (event) {
        const value = event.target.value;
        const parsed = value === "" ? null : Number(value);
        state.maxTime = Number.isFinite(parsed) ? parsed : null;
        renderGrid();
      });
    }

    if (els.browse) {
      els.browse.addEventListener("click", function (event) {
        const target = event.target;
        if (!target || typeof target.closest !== "function") return;

        const categoryButton = target.closest("[data-category]");
        if (categoryButton) {
          state.category = categoryButton.getAttribute("data-category") || "";
          syncFilterControls();
          renderGrid();
          return;
        }

        const tagButton = target.closest("[data-tag]");
        if (tagButton) {
          const tag = tagButton.getAttribute("data-tag") || "";
          if (tag) {
            if (state.tags.has(tag)) state.tags.delete(tag);
            else state.tags.add(tag);
          }
          syncFilterControls();
          renderGrid();
          return;
        }

        const clearButton = target.closest("[data-clear-filters]");
        if (clearButton) clearFilters(clearButton);
      });
    }
  }

  /**
   * Fill every static recipe-count placeholder from VERDANT_DATA.
   */
  function renderCounts() {
    const count = formatNumber(allRecipes().length);
    document.querySelectorAll("[data-recipe-count]").forEach(function (el) {
      el.textContent = count;
    });
  }

  /**
   * Page entry point: render featured + grid, then honour ?recipe= deep links.
   */
  function init() {
    els = {
      featured: document.getElementById("recipes-featured"),
      browse: document.getElementById("recipes-browse"),
      grid: document.getElementById("recipes-grid"),
      empty: document.getElementById("recipes-empty"),
      searchInput: document.getElementById("recipes-search"),
      maxTimeSelect: document.getElementById("recipes-max-time"),
      resultCount: document.getElementById("recipes-result-count"),
      resultLabel: document.getElementById("recipes-result-label"),
      categoryButtons: Array.prototype.slice.call(document.querySelectorAll("[data-category]")),
      tagButtons: Array.prototype.slice.call(document.querySelectorAll("[data-tag]"))
    };

    bindEvents();
    renderCounts();
    renderFeatured();
    syncFilterControls();
    renderGrid();
    openDeepLink();
  }

  const api = ui();
  if (typeof api.onReady === "function") api.onReady(init);
  else if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
