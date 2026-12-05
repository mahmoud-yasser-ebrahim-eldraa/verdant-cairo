/**
 * Verdant About page — reveal animations only.
 *
 * The page content is written statically in about.html (mirroring
 * VERDANT_DATA) so it works without JavaScript. If a data-driven
 * container is ever empty, it is filled from VERDANT_DATA here as a
 * progressive-enhancement fallback, then reveals are observed.
 */
(function () {
  "use strict";

  /**
   * Escape a value for HTML, using VerdantUI when available.
   * @param {*} value - Value to escape.
   * @returns {string} Escaped string.
   */
  function esc(value) {
    const ui = window.VerdantUI;
    if (ui && typeof ui.escapeHtml === "function") return ui.escapeHtml(value);
    return String(value === null || value === undefined ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * Render an icon via VerdantUI, with a safe inline fallback.
   * @param {string} name - Icon name.
   * @returns {string} SVG markup.
   */
  function icon(name) {
    const ui = window.VerdantUI;
    if (ui && typeof ui.icon === "function") return ui.icon(name);
    return '<svg class="icon" aria-hidden="true" focusable="false"><use href="#i-' + esc(name) + '"></use></svg>';
  }

  /**
   * @returns {Object} VERDANT_DATA, or an empty object.
   */
  function getData() {
    return (window.VERDANT_DATA && typeof window.VERDANT_DATA === "object") ? window.VERDANT_DATA : {};
  }

  /**
   * Fill the stats band from VERDANT_DATA.stats when it is empty.
   * @param {Object} data - Catalogue data.
   */
  function renderStatsIfEmpty(data) {
    const grid = document.querySelector("[data-stats-grid]");
    if (!grid || grid.children.length || !Array.isArray(data.stats)) return;
    grid.innerHTML = data.stats.map(function (stat) {
      return '<div class="stat stat--light reveal"><span class="stat__value">' + esc(stat.value) +
        '</span><span class="stat__label">' + esc(stat.label) + "</span></div>";
    }).join("");
  }

  /**
   * Fill the values grid from VERDANT_DATA.values when it is empty.
   * @param {Object} data - Catalogue data.
   */
  function renderValuesIfEmpty(data) {
    const grid = document.querySelector("[data-values-grid]");
    if (!grid || grid.children.length || !Array.isArray(data.values)) return;
    grid.innerHTML = data.values.map(function (value, index) {
      const num = ("0" + (index + 1)).slice(-2);
      return '<article class="value-card reveal">' +
        '<span class="value-card__num" aria-hidden="true">' + esc(num) + "</span>" +
        '<span class="value-card__icon" aria-hidden="true">' + icon(value.icon || "leaf") + "</span>" +
        '<h3 class="value-card__title">' + esc(value.title) + "</h3>" +
        '<p class="value-card__text">' + esc(value.text) + "</p></article>";
    }).join("");
  }

  /**
   * Fill the timeline from VERDANT_DATA.timeline when it is empty.
   * @param {Object} data - Catalogue data.
   */
  function renderTimelineIfEmpty(data) {
    const list = document.querySelector("[data-timeline-list]");
    if (!list || list.children.length || !Array.isArray(data.timeline)) return;
    list.innerHTML = data.timeline.map(function (item) {
      const year = esc(item.year);
      return '<li class="story-timeline__item reveal">' +
        '<span class="story-timeline__year"><time datetime="' + year + '">' + year + "</time></span>" +
        '<div class="story-timeline__body"><h3 class="story-timeline__title">' + esc(item.title) +
        '</h3><p class="story-timeline__text">' + esc(item.text) + "</p></div></li>";
    }).join("");
  }

  /**
   * Fill the team grid from VERDANT_DATA.team when it is empty.
   * @param {Object} data - Catalogue data.
   */
  function renderTeamIfEmpty(data) {
    const grid = document.querySelector("[data-team-grid]");
    if (!grid || grid.children.length || !Array.isArray(data.team)) return;
    grid.innerHTML = data.team.map(function (person) {
      const name = person.name || "Team member";
      const src = person.image ? String(person.image) : "";
      const media = src
        ? '<div class="story-team-card__media"><img src="' + esc(src) + '" alt="Portrait of ' + esc(name) +
          '" width="600" height="600" loading="lazy" decoding="async"></div>'
        : '<div class="story-team-card__media" aria-hidden="true"></div>';
      return '<article class="story-team-card reveal">' + media +
        '<div class="story-team-card__body"><h3 class="story-team-card__name">' + esc(name) + "</h3>" +
        '<span class="story-team-card__role">' + esc(person.role) + "</span>" +
        '<p class="story-team-card__bio">' + esc(person.bio) + "</p></div></article>";
    }).join("");
  }

  /**
   * Apply the branded image fallback to any broken images.
   */
  function bindImageFallbacks() {
    const ui = window.VerdantUI;
    if (!ui || typeof ui.imageFallback !== "function") return;
    document.querySelectorAll("img").forEach(function (img) {
      if (img.complete && img.naturalWidth === 0 && (img.currentSrc || img.getAttribute("src"))) {
        ui.imageFallback(img);
      }
    });
  }

  /**
   * Observe scroll reveals, with a no-motion fallback.
   */
  function initReveals() {
    const ui = window.VerdantUI;
    if (ui && typeof ui.observeReveals === "function") {
      ui.observeReveals(document);
      return;
    }
    document.querySelectorAll(".reveal").forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /**
   * Page entry point.
   */
  function init() {
    const data = getData();
    renderStatsIfEmpty(data);
    renderValuesIfEmpty(data);
    renderTimelineIfEmpty(data);
    renderTeamIfEmpty(data);
    bindImageFallbacks();
    initReveals();
  }

  const ui = window.VerdantUI;
  if (ui && typeof ui.onReady === "function") {
    ui.onReady(init);
  } else if (document.readyState !== "loading") {
    init();
  } else {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  }
})();
