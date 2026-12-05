/**
 * VerdantUI — shared DOM helpers, icon sprite, toasts, modals and the
 * meal/recipe/article card factories used by every page.
 *
 * Safety rules honoured throughout: dynamic strings are escaped before
 * they reach innerHTML, user text in toasts/details is set via
 * textContent, there are no inline event handlers, and URL parameters
 * are treated as untrusted plain text.
 */
(function () {
  "use strict";

  /* ------------------------------------------------------------------ */
  /* Icons                                                               */
  /* ------------------------------------------------------------------ */

  /**
   * Inline SVG content for every icon in ARCHITECTURE.md section 9.
   * Symbols are injected once into <body>; `icon()` references them
   * through <use>. Paths inherit stroke settings from the symbol group,
   * except the filled brand leaf.
   */
  const ICON_PATHS = {
    "leaf": '<path fill="currentColor" stroke="none" d="M5.2 18.8C5 11.4 10.6 4.8 19.6 4.2c.5 8.9-5.9 14.7-13.3 14.9-.4 0-1.1-.1-1.1-.3Z"/><path fill="none" stroke="currentColor" d="M5.4 18.6c2-4.9 5.8-9 10.8-11.9"/>',
    "arrow-right": '<path d="M4 12h15"/><path d="m13.5 6 6 6-6 6"/>',
    "arrow-left": '<path d="M20 12H5"/><path d="m10.5 6-6 6 6 6"/>',
    "arrow-up-right": '<path d="M7 17 17 7"/><path d="M9 7h8v8"/>',
    "chevron-down": '<path d="m6 9 6 6 6-6"/>',
    "chevron-right": '<path d="m9 6 6 6-6 6"/>',
    "search": '<circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.7-4.7"/>',
    "cart": '<path d="M2.8 4h2.3l2.4 11.1a1.8 1.8 0 0 0 1.8 1.4h7.9a1.8 1.8 0 0 0 1.8-1.4L20.6 7.8H5.6"/><circle cx="10" cy="20.2" r="1.3"/><circle cx="17" cy="20.2" r="1.3"/>',
    "user": '<circle cx="12" cy="8" r="3.8"/><path d="M4.8 19.6c1.3-3.2 4-4.8 7.2-4.8s5.9 1.6 7.2 4.8"/>',
    "menu": '<path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/>',
    "close": '<path d="m6 6 12 12"/><path d="M18 6 6 18"/>',
    "heart": '<path d="M12 20.4S4.2 15.9 4.2 10.4c0-2.8 2-4.8 4.3-4.8 1.5 0 2.9.8 3.5 2 .6-1.2 2-2 3.5-2 2.3 0 4.3 2 4.3 4.8 0 5.5-7.8 10-7.8 10Z"/>',
    "plus": '<path d="M12 5v14"/><path d="M5 12h14"/>',
    "minus": '<path d="M5 12h14"/>',
    "check": '<path d="m4.5 12.5 5 5L19.5 7"/>',
    "clock": '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.8V12l3 2"/>',
    "flame": '<path d="M12 3.4c.7 2.8-1.7 4.5-3.2 6.1-1.3 1.4-2.2 2.7-2.2 4.6a5.4 5.4 0 0 0 10.8 0c0-1.6-.6-2.9-1.5-4.1-.3 1-1 1.8-1.9 2.2.3-2.9-.6-6.3-2-8.8Z"/>',
    "star": '<path d="m12 3.6 2.6 5.2 5.8.9-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.6 9.7l5.8-.9L12 3.6Z"/>',
    "trash": '<path d="M4 7h16"/><path d="M9.5 7V4.8h5V7"/><path d="m6.2 7 1 13h9.6l1-13"/><path d="M10 11v5.5"/><path d="M14 11v5.5"/>',
    "calendar": '<rect x="4" y="5.2" width="16" height="15.3" rx="2"/><path d="M4 10.2h16"/><path d="M8.2 3.2v3.6"/><path d="M15.8 3.2v3.6"/>',
    "sparkles": '<path d="M11 3.8 12.6 8.7l4.9 1.6-4.9 1.6L11 16.8l-1.6-4.9-4.9-1.6 4.9-1.6L11 3.8Z"/><path d="m18.6 14.8.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9.9-2.6Z"/>',
    "map-pin": '<path d="M12 21s-6.4-5.2-6.4-10.4a6.4 6.4 0 1 1 12.8 0C18.4 15.8 12 21 12 21Z"/><circle cx="12" cy="10.4" r="2.3"/>',
    "mail": '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7.5 8 6 8-6"/>',
    "phone": '<path d="M7 3.4h2.8l1.4 4.3-1.9 1.5a12.4 12.4 0 0 0 5.5 5.5l1.5-1.9 4.3 1.4v2.8a2 2 0 0 1-2.2 2A16.4 16.4 0 0 1 5 5.6a2 2 0 0 1 2-2.2Z"/>',
    "whatsapp": '<path d="M12 3.8c4.6 0 8.3 3.6 8.3 8.1 0 4.5-3.7 8.1-8.3 8.1-1.5 0-2.9-.4-4.1-1L4.2 20l1-3.5a8 8 0 0 1-1.5-4.6c0-4.5 3.7-8.1 8.3-8.1Z"/><path d="M9.2 9.1c.2-.5.4-.5.7-.5h.7c.2 0 .3 0 .4.3l.8 1.9c.1.2 0 .4-.1.6l-.4.5c.6 1.1 1.4 1.9 2.5 2.5l.5-.4c.2-.2.4-.2.6-.1l1.9.8c.3.1.3.3.3.4v.7c0 .3-.1.5-.5.7-1.4.6-3.3-.3-4.9-1.9-1.6-1.6-2.5-3.5-1.9-4.9Z"/>',
    "instagram": '<rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.8"/><circle cx="17.1" cy="6.9" r="1" fill="currentColor" stroke="none"/>',
    "facebook": '<path d="M15.5 8.2h2.3V4.6h-2.9a4.4 4.4 0 0 0-4.4 4.4v2.3H8v3.4h2.5v5.7h3.4v-5.7h2.4l.5-3.4h-2.9V9.2c0-.6.4-1 1.6-1Z"/>',
    "shield": '<path d="M12 3.2 19 5.6v5.5c0 4.4-3 7.7-7 9.4-4-1.7-7-5-7-9.4V5.6L12 3.2Z"/><path d="m9.2 11.8 2 2 3.8-3.9"/>',
    "recycle": '<path d="M7.2 7.8A7.8 7.8 0 0 1 19.8 9"/><path d="M20 4.5v4.8h-4.8"/><path d="m16.8 16.2A7.8 7.8 0 0 1 4.2 15"/><path d="M4 19.5v-4.8h4.8"/>',
    "truck": '<path d="M2.8 6.2h11.4v9.6H2.8Z"/><path d="M14.2 10h3.9l3.1 3.1v2.7h-7"/><circle cx="7" cy="17.8" r="1.9"/><circle cx="17.2" cy="17.8" r="1.9"/><path d="M8.9 17.8h6.4"/>',
    "chef": '<path d="M7.2 20v-5.4A4.7 4.7 0 1 1 12 6.1a4.7 4.7 0 0 1 4.8 8.5V20"/><path d="M7.2 16.6h9.6"/><path d="M7.2 20h9.6"/>',
    "printer": '<path d="M7 8V3.8h10V8"/><rect x="4.8" y="8" width="14.4" height="8" rx="1.8"/><path d="M7 12.6h10v7.6H7Z"/><circle cx="17" cy="10.4" r="0.7" fill="currentColor" stroke="none"/>',
    "sliders": '<path d="M4 7h8.4"/><path d="M17.6 7H20"/><path d="M4 12h3.4"/><path d="M12.6 12H20"/><path d="M4 17h11.4"/><path d="M20 17h0"/><circle cx="15" cy="7" r="2.1"/><circle cx="10" cy="12" r="2.1"/><circle cx="17.8" cy="17" r="2.1"/>',
    "google": '<path d="M20.2 12.1H12"/><path d="M12 4.9a7.1 7.1 0 1 1-6.1 3.6"/>',
    "quote": '<path d="M10 8H7.2A3.2 3.2 0 0 0 4 11.2V16h5v-5H6.7c.1-1.3 1-2.3 2.3-2.6L10 8Z"/><path d="M20 8h-2.8A3.2 3.2 0 0 0 14 11.2V16h5v-5h-2.3c.1-1.3 1-2.3 2.3-2.6l1 0Z"/>',
    "info": '<circle cx="12" cy="12" r="8.6"/><path d="M12 11.2v4.6"/><circle cx="12" cy="8" r="0.9" fill="currentColor" stroke="none"/>',
    "alert": '<path d="M12 4 20.8 19.4H3.2L12 4Z"/><path d="M12 10v4.2"/><circle cx="12" cy="16.9" r="0.8" fill="currentColor" stroke="none"/>',
    "bowl": '<path d="M3.6 12h16.8"/><path d="M5 12a7 7 0 0 0 14 0"/><path d="M8.4 20h7.2"/><path d="M9.2 8.4c-.8-1 .8-1.5 0-2.9"/><path d="M12.4 8.4c-.8-1 .8-1.5 0-2.9"/><path d="M15.6 8.4c-.8-1 .8-1.5 0-2.9"/>',
    "apple": '<path d="M12 7.6c-1-1.9-3.2-2.7-5-1.9C4.8 6.5 3.7 8.8 3.9 11.2c.2 2.8 1.9 6.9 3.8 6.9 1 0 1.5-.4 2.7-.4s1.7.4 2.7.4c1.9 0 3.6-4.1 3.8-6.9.2-2.4-.9-4.7-3.1-5.5-1.8-.8-4 0-5 1.9Z"/><path d="M12 7.6c0-2 .9-3.6 2.6-4.6"/>',
    "dumbbell": '<path d="M6.8 7.6v8.8"/><path d="M3.8 9.8v4.4"/><path d="m17.2 7.6v8.8"/><path d="M20.2 9.8v4.4"/><path d="M6.8 12h10.4"/>',
    "wheat": '<path d="M12 21V9"/><path d="M12 9c-3 0-5-2-5.2-5.2C9.8 3.9 11.8 5.8 12 9Z"/><path d="M12 9c3 0 5-2 5.2-5.2C14.2 3.9 12.2 5.8 12 9Z"/><path d="M12 14.5c-3 0-5-2-5.2-5.2 3 .1 5 2 5.2 5.2Z"/><path d="M12 14.5c3 0 5-2 5.2-5.2-3 .1-5 2-5.2 5.2Z"/><path d="M12 20c-3 0-5-2-5.2-5.2 3 .1 5 2 5.2 5.2Z"/><path d="M12 20c3 0 5-2 5.2-5.2-3 .1-5 2-5.2 5.2Z"/>',
    "milk": '<path d="M10 3.4h4V7l1.6 2.2V20.6H8.4V9.2L10 7V3.4Z"/><path d="M8.4 12.4h7.2"/>',
    "fish": '<path d="M7.2 7.6 3.2 5v14l4-2.6"/><path d="M7.2 7.6c2-1.2 4-1.7 6-1.5 3.4.3 5.9 2.5 7.4 5.9-1.5 3.4-4 5.6-7.4 5.9-2 .2-4-.3-6-1.5 1.3-2.8 1.3-6 0-8.8Z"/><circle cx="16.6" cy="10.4" r="0.8" fill="currentColor" stroke="none"/>',
    "sun": '<circle cx="12" cy="12" r="4"/><path d="M12 2.8v2.4"/><path d="M12 18.8v2.4"/><path d="M2.8 12h2.4"/><path d="M18.8 12h2.4"/><path d="m5.4 5.4 1.7 1.7"/><path d="m16.9 16.9 1.7 1.7"/><path d="m18.6 5.4-1.7 1.7"/><path d="m7.1 16.9-1.7 1.7"/>',
    "wallet": '<rect x="3.2" y="6" width="17.6" height="12.8" rx="2.2"/><path d="M3.2 9.4h17.6"/><path d="M15.9 13.6h.01"/>',
    "package": '<path d="m12 3.2 7.8 4v9.7l-7.8 4-7.8-4V7.2l7.8-4Z"/><path d="m4.2 7.2 7.8 4 7.8-4"/><path d="M12 11.2v9.7"/>',
    "log-out": '<path d="M14.5 4h4.3v16h-4.3"/><path d="M3.4 12h10.8"/><path d="m10.8 8.4 3.6 3.6-3.6 3.6"/>',
    "settings": '<circle cx="12" cy="12" r="3.1"/><path d="M12 3v2.8"/><path d="M12 18.2V21"/><path d="M3 12h2.8"/><path d="M18.2 12H21"/><path d="m5.7 5.7 2 2"/><path d="m16.3 16.3 2 2"/><path d="m18.3 5.7-2 2"/><path d="m7.7 16.3-2 2"/>',
    "edit": '<path d="m4.2 19.8 1-3.9L16.4 4.7a2 2 0 0 1 2.9 0l.1.1a2 2 0 0 1 0 2.9L8.1 18.8l-3.9 1Z"/><path d="m14.6 6.6 2.9 2.9"/>',
    "external": '<path d="M13.8 4h6.2v6.2"/><path d="M20 4 11.2 12.8"/><path d="M19.4 13.8V19a1.6 1.6 0 0 1-1.6 1.6H5.6A1.6 1.6 0 0 1 4 19V6.8a1.6 1.6 0 0 1 1.6-1.6h5.2"/>',
    "lock": '<rect x="5" y="10.8" width="14" height="9.4" rx="2"/><path d="M8.2 10.8V8a3.8 3.8 0 0 1 7.6 0v2.8"/><path d="M12 13.8v2.8"/>',
    "eye": '<path d="M3 12s3.4-6 9-6 9 6 9 6-3.4 6-9 6-9-6-9-6Z"/><circle cx="12" cy="12" r="2.8"/>',
    "eye-off": '<path d="M4.5 4.5 19.5 19.5"/><path d="M9.9 6.4c.7-.2 1.4-.4 2.1-.4 5.6 0 9 6 9 6a17.6 17.6 0 0 1-3.2 3.6"/><path d="M6.2 8A16.9 16.9 0 0 0 3 12s3.4 6 9 6c1.5 0 2.9-.4 4.1-1.1"/><circle cx="12" cy="12" r="2.8"/>',
    "grid": '<rect x="4" y="4" width="7" height="7" rx="1.4"/><rect x="13" y="4" width="7" height="7" rx="1.4"/><rect x="4" y="13" width="7" height="7" rx="1.4"/><rect x="13" y="13" width="7" height="7" rx="1.4"/>',
    "list": '<path d="M9.5 6.2H20"/><path d="M9.5 12H20"/><path d="M9.5 17.8H20"/><circle cx="5" cy="6.2" r="1" fill="currentColor" stroke="none"/><circle cx="5" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="5" cy="17.8" r="1" fill="currentColor" stroke="none"/>'
  };

  const ICON_NAMES = Object.freeze(Object.keys(ICON_PATHS));

  /**
   * Build the inline SVG sprite markup (one <symbol> per icon).
   * @returns {string} SVG symbol markup.
   */
  function spriteMarkup() {
    return ICON_NAMES.map(function (name) {
      return '<symbol id="i-' + name + '" viewBox="0 0 24 24">' +
        '<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
        ICON_PATHS[name] + "</g></symbol>";
    }).join("");
  }

  /**
   * Inject the icon sprite into document.body, once.
   * @returns {Element|null} The sprite element, if body is available.
   */
  function ensureSprite() {
    if (typeof document === "undefined") return null;
    const existing = document.getElementById("verdant-icon-sprite");
    if (existing) return existing;
    if (!document.body) {
      document.addEventListener("DOMContentLoaded", function () { ensureSprite(); }, { once: true });
      return null;
    }
    let svg;
    try {
      svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    } catch (err) {
      return null;
    }
    svg.setAttribute("id", "verdant-icon-sprite");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.setAttribute("style", "position:absolute;width:0;height:0;overflow:hidden");
    svg.innerHTML = spriteMarkup();
    document.body.insertBefore(svg, document.body.firstChild);
    return svg;
  }

  /**
   * Sanitise a class list into safe tokens.
   * @param {string|Array} value - Class value(s).
   * @returns {string} Space-joined safe class tokens.
   */
  function classTokens(value) {
    const parts = Array.isArray(value) ? value : String(value || "").split(/\s+/);
    return parts.filter(function (part) {
      return typeof part === "string" && /^-?[_a-zA-Z][_a-zA-Z0-9-]*$/.test(part);
    }).join(" ");
  }

  /**
   * Normalise an icon name.
   * @param {*} name - Candidate icon name.
   * @returns {string} Lower-case hyphenated name.
   */
  function normalizeIconName(name) {
    return String(name || "").trim().toLowerCase().replace(/[^a-z0-9-]/g, "").replace(/^-+|-+$/g, "");
  }

  /**
   * Render an icon. Unknown names fall back to a simple circle.
   * @param {string} name - Icon name from the sprite list.
   * @param {string} [className] - Extra classes for the <svg>.
   * @returns {string} Inline SVG markup referencing the sprite.
   */
  function icon(name, className) {
    const normalized = normalizeIconName(name);
    const classes = classTokens("icon " + (className || ""));
    const open = '<svg class="' + classes + '" width="24" height="24" viewBox="0 0 24 24" fill="none" ' +
      'stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" ' +
      'aria-hidden="true" focusable="false">';
    if (!Object.prototype.hasOwnProperty.call(ICON_PATHS, normalized)) {
      return open + '<circle cx="12" cy="12" r="8.5"/></svg>';
    }
    return open + '<use href="#i-' + normalized + '"></use></svg>';
  }

  /* ------------------------------------------------------------------ */
  /* Core helpers                                                        */
  /* ------------------------------------------------------------------ */

  /**
   * Escape a value for safe interpolation into HTML text or attributes.
   * @param {*} value - Any value; null/undefined become "".
   * @returns {string} HTML-escaped string.
   */
  function escapeHtml(value) {
    if (value === null || value === undefined) return "";
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * Clamp a number into a range.
   * @param {*} value - Candidate value.
   * @param {number} min - Lower bound.
   * @param {number} max - Upper bound.
   * @returns {number} The clamped number (min when the value is not finite).
   */
  function clamp(value, min, max) {
    const n = Number(value);
    if (!Number.isFinite(n)) return min;
    return Math.min(max, Math.max(min, n));
  }

  /**
   * Format a number with thousands separators.
   * @param {*} value - Candidate value.
   * @returns {string} Localised grouping, e.g. "1,234".
   */
  function formatNumber(value) {
    const n = Number(value);
    if (!Number.isFinite(n)) return "0";
    return n.toLocaleString("en-US", { maximumFractionDigits: Number.isInteger(n) ? 0 : 2 });
  }

  /**
   * Format an amount in Egyptian pounds with no decimals.
   * @param {*} value - Amount in EGP.
   * @param {{compact?: boolean}} [options] - Compact rendering for large amounts.
   * @returns {string} E.g. "EGP 185" or compact "EGP 12K".
   */
  function formatEGP(value, options) {
    const compact = !!(options && options.compact);
    const n = Number(value);
    const amount = Number.isFinite(n) ? Math.round(n) : 0;
    const sign = amount < 0 ? "-" : "";
    const abs = Math.abs(amount);
    let rendered;
    if (compact && abs >= 1000) {
      rendered = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(abs);
    } else {
      rendered = abs.toLocaleString("en-US");
    }
    return sign + "EGP " + rendered;
  }

  /**
   * Debounce a function. The returned function exposes `.cancel()`.
   * @param {Function} fn - Function to invoke.
   * @param {number} [wait=200] - Quiet period in milliseconds.
   * @returns {Function} Debounced function.
   */
  function debounce(fn, wait) {
    const delay = typeof wait === "number" && wait >= 0 ? wait : 200;
    let timer = null;
    function debounced() {
      const args = arguments;
      const context = this;
      if (timer) clearTimeout(timer);
      timer = setTimeout(function () {
        timer = null;
        if (typeof fn === "function") fn.apply(context, args);
      }, delay);
    }
    debounced.cancel = function () {
      if (timer) clearTimeout(timer);
      timer = null;
    };
    return debounced;
  }

  /**
   * Read a query parameter. Values are raw, untrusted strings — escape
   * them with `escapeHtml` before injecting into HTML.
   * @param {string} name - Parameter name.
   * @returns {string|null} The value, or null when absent.
   */
  function getParam(name) {
    try {
      if (typeof window === "undefined" || !window.location) return null;
      return new URLSearchParams(window.location.search).get(String(name));
    } catch (err) {
      return null;
    }
  }

  /**
   * Set or remove a query parameter with history.replaceState (or pushState).
   * @param {string} name - Parameter name.
   * @param {string|null} value - New value; null/"" removes the parameter.
   * @param {{replace?: boolean}} [options] - Use replaceState unless replace is false.
   * @returns {string} The resulting query string (without a leading "?").
   */
  function setParam(name, value, options) {
    const replace = !options || options.replace !== false;
    try {
      if (typeof window === "undefined" || !window.location || !window.history) return "";
      const url = new URL(window.location.href);
      if (value === null || value === undefined || value === "") url.searchParams.delete(String(name));
      else url.searchParams.set(String(name), String(value));
      if (replace) window.history.replaceState(window.history.state, "", url.toString());
      else window.history.pushState(window.history.state, "", url.toString());
      return url.searchParams.toString();
    } catch (err) {
      return "";
    }
  }

  /**
   * Copy text to the clipboard.
   * @param {*} text - Text to copy.
   * @returns {Promise<boolean>} True when the copy succeeded.
   */
  function copy(text) {
    const value = String(text === null || text === undefined ? "" : text);
    if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      return navigator.clipboard.writeText(value).then(function () { return true; }).catch(function () { return false; });
    }
    return Promise.resolve().then(function () {
      if (typeof document === "undefined" || !document.body) return false;
      const textarea = document.createElement("textarea");
      textarea.value = value;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
      textarea.remove();
      return ok;
    }).catch(function () { return false; });
  }

  let externalScrollLocked = false;
  let modalScrollLockCount = 0;

  /**
   * Apply the combined scroll-lock state to <body>. The modal stack keeps
   * its own counter (see lockModalScroll), while the public scrollLock is
   * a boolean setter — this matches layout.js, which reference-counts its
   * overlays itself and syncs the resulting boolean to VerdantUI.
   */
  function applyScrollLock() {
    if (typeof document === "undefined" || !document.body) return;
    document.body.classList.toggle("no-scroll", externalScrollLocked || modalScrollLockCount > 0);
  }

  /**
   * Lock or unlock body scrolling for non-modal overlays. Idempotent:
   * repeated calls with the same value are safe, and unlocking here never
   * unlocks while a modal is still open (and vice versa).
   * @param {boolean} on - True to lock, false to unlock.
   */
  function scrollLock(on) {
    if (on === undefined) return;
    externalScrollLocked = !!on;
    applyScrollLock();
  }

  /**
   * Increment the modal stack's internal scroll-lock counter.
   */
  function lockModalScroll() {
    modalScrollLockCount += 1;
    applyScrollLock();
  }

  /**
   * Decrement the modal stack's internal scroll-lock counter.
   */
  function unlockModalScroll() {
    modalScrollLockCount = Math.max(0, modalScrollLockCount - 1);
    applyScrollLock();
  }

  /**
   * Run a function when the DOM is ready.
   * @param {Function} fn - Callback to run.
   */
  function onReady(fn) {
    if (typeof fn !== "function") return;
    if (typeof document === "undefined") { fn(); return; }
    if (document.readyState !== "loading") fn();
    else document.addEventListener("DOMContentLoaded", fn, { once: true });
  }

  /**
   * @returns {boolean} True when the user prefers reduced motion.
   */
  function prefersReducedMotion() {
    try {
      return typeof window !== "undefined" && typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (err) {
      return false;
    }
  }

  /** Branded gradient placeholder used when an image fails to load. */
  const FALLBACK_IMAGE = "data:image/svg+xml," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">' +
    '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
    '<stop stop-color="#1E4A38"/><stop offset="1" stop-color="#4F7A5C"/></linearGradient></defs>' +
    '<rect width="800" height="600" fill="url(#g)"/>' +
    '<path d="M330 380c-4-70 50-132 140-138 4 84-56 140-130 142-6 0-10-1-10-4Z" fill="#DCE8C5"/>' +
    '<text x="400" y="470" text-anchor="middle" font-family="Georgia,serif" font-size="42" fill="#FBF8F1">verdant</text>' +
    "</svg>"
  );

  /**
   * Replace a broken image with a branded placeholder. Accepts an <img>,
   * an error event, or a URL string (returns the placeholder URI for strings).
   * @param {Element|Event|string} input - Image element, error event, or URL.
   * @returns {Element|string} The handled image, or the placeholder URI.
   */
  function imageFallback(input) {
    if (typeof input === "string") return FALLBACK_IMAGE;
    let img = null;
    if (input && input.tagName === "IMG") img = input;
    else if (input && input.target && input.target.tagName === "IMG") img = input.target;
    if (!img) return FALLBACK_IMAGE;
    if (img.dataset && img.dataset.verdantFallback === "true") return img;
    if (img.getAttribute && img.getAttribute("src") === FALLBACK_IMAGE) return img;
    try {
      if (img.dataset) img.dataset.verdantFallback = "true";
      img.classList.add("img-fallback");
      img.removeAttribute("srcset");
      img.removeAttribute("sizes");
      img.src = FALLBACK_IMAGE;
    } catch (err) { /* leave the image untouched */ }
    return img;
  }

  /**
   * Render a 5-star rating.
   * @param {*} rating - Rating out of 5.
   * @returns {string} HTML with filled/empty star icons and an accessible label.
   */
  function stars(rating) {
    const value = clamp(Number(rating) || 0, 0, 5);
    const filled = Math.round(value);
    const label = "Rated " + (Number.isInteger(value) ? String(value) : value.toFixed(1)) + " out of 5";
    let out = '<span class="rating stars" role="img" aria-label="' + escapeHtml(label) + '">';
    for (let i = 0; i < 5; i += 1) {
      out += icon("star", i < filled ? "star-icon is-filled" : "star-icon is-empty");
    }
    return out + "</span>";
  }

  /* ------------------------------------------------------------------ */
  /* Catalogue + store access                                            */
  /* ------------------------------------------------------------------ */

  /**
   * @returns {Object} VERDANT_DATA, or an empty object.
   */
  function catalog() {
    try {
      if (typeof window !== "undefined" && window.VERDANT_DATA) return window.VERDANT_DATA;
    } catch (err) { /* ignored */ }
    return {};
  }

  /**
   * @returns {*} window.VerdantStore, or null when unavailable.
   */
  function getStore() {
    try {
      if (typeof window !== "undefined" && window.VerdantStore) return window.VerdantStore;
    } catch (err) { /* ignored */ }
    return null;
  }

  /**
   * Find a meal by id in the catalogue.
   * @param {string} id - Meal id.
   * @returns {Object|null} The meal, or null.
   */
  function findMeal(id) {
    const meals = Array.isArray(catalog().meals) ? catalog().meals : [];
    for (let i = 0; i < meals.length; i += 1) if (meals[i] && meals[i].id === id) return meals[i];
    return null;
  }

  /**
   * Find a recipe by id in the catalogue.
   * @param {string} id - Recipe id.
   * @returns {Object|null} The recipe, or null.
   */
  function findRecipe(id) {
    const recipes = Array.isArray(catalog().recipes) ? catalog().recipes : [];
    for (let i = 0; i < recipes.length; i += 1) if (recipes[i] && recipes[i].id === id) return recipes[i];
    return null;
  }

  /**
   * Favourite state from the store unless the caller pinned `opts.favorite`.
   * @param {string} id - Meal or recipe id.
   * @param {Object} [opts] - Card options.
   * @returns {boolean} True when favourited.
   */
  function isFavorite(id, opts) {
    if (opts && typeof opts.favorite === "boolean") return opts.favorite;
    const store = getStore();
    try {
      return !!(store && store.favorites && typeof store.favorites.has === "function" && store.favorites.has(id));
    } catch (err) {
      return false;
    }
  }

  /* ------------------------------------------------------------------ */
  /* Toasts                                                              */
  /* ------------------------------------------------------------------ */

  const TOAST_ICONS = { success: "check", error: "alert", info: "info" };
  const activeToasts = new Set();

  /**
   * @returns {Element|null} The toast root, creating it when missing.
   */
  function toastRoot() {
    if (typeof document === "undefined") return null;
    let root = document.getElementById("toast-root") || document.querySelector(".toast-root");
    if (root) {
      if (!root.getAttribute("aria-live")) root.setAttribute("aria-live", "polite");
      return root;
    }
    if (!document.body) return null;
    root = document.createElement("div");
    root.className = "toast-root";
    root.id = "toast-root";
    root.setAttribute("role", "region");
    root.setAttribute("aria-label", "Notifications");
    root.setAttribute("aria-live", "polite");
    document.body.appendChild(root);
    return root;
  }

  /**
   * Show a toast notification. Auto-dismisses after `duration` ms,
   * pauses while hovered or focused, and keeps at most three stacked.
   * @param {string} message - Plain-text message (never treated as HTML).
   * @param {string} [type="success"] - success | error | info.
   * @param {{duration?: number, type?: string}} [options] - Display options.
   * @returns {Element|null} The toast element (with a `.dismiss()` helper).
   */
  function toast(message, type, options) {
    let resolvedType = type;
    let opts = options && typeof options === "object" ? options : {};
    if (resolvedType && typeof resolvedType === "object") {
      opts = resolvedType;
      resolvedType = opts.type;
    }
    if (TOAST_ICONS[resolvedType] === undefined) resolvedType = "info";
    const duration = typeof opts.duration === "number" ? opts.duration : 3800;

    const root = toastRoot();
    if (!root || typeof document === "undefined") return null;

    while (activeToasts.size >= 3) {
      const oldest = activeToasts.values().next().value;
      if (oldest && typeof oldest.dismiss === "function") oldest.dismiss();
      else break;
    }

    const el = document.createElement("div");
    el.className = "toast toast--" + resolvedType;
    el.setAttribute("role", resolvedType === "error" ? "alert" : "status");

    const iconSpan = document.createElement("span");
    iconSpan.className = "toast__icon";
    iconSpan.setAttribute("aria-hidden", "true");
    iconSpan.innerHTML = icon(TOAST_ICONS[resolvedType]);

    const msgSpan = document.createElement("span");
    msgSpan.className = "toast__msg";
    msgSpan.textContent = message === null || message === undefined ? "" : String(message);

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "toast__close";
    closeBtn.setAttribute("aria-label", "Dismiss notification");
    closeBtn.innerHTML = icon("close");

    el.appendChild(iconSpan);
    el.appendChild(msgSpan);
    el.appendChild(closeBtn);

    let timer = null;
    let dismissed = false;
    let remaining = duration;
    let startedAt = 0;

    function clearTimer() {
      if (timer) clearTimeout(timer);
      timer = null;
    }
    function startTimer() {
      if (dismissed || remaining <= 0) return;
      clearTimer();
      startedAt = Date.now();
      timer = setTimeout(function () { dismiss(); }, remaining);
    }
    function pauseTimer() {
      if (!timer) return;
      remaining = Math.max(0, remaining - (Date.now() - startedAt));
      clearTimer();
    }
    function dismiss() {
      if (dismissed) return;
      dismissed = true;
      clearTimer();
      activeToasts.delete(el);
      el.classList.add("is-leaving");
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 200);
    }

    el.dismiss = dismiss;
    closeBtn.addEventListener("click", dismiss);
    el.addEventListener("mouseenter", pauseTimer);
    el.addEventListener("mouseleave", startTimer);
    el.addEventListener("focusin", pauseTimer);
    el.addEventListener("focusout", startTimer);

    root.appendChild(el);
    activeToasts.add(el);
    startTimer();
    return el;
  }

  /* ------------------------------------------------------------------ */
  /* Modals                                                              */
  /* ------------------------------------------------------------------ */

  const modalStack = [];
  let modalUid = 0;
  let modalKeydownBound = false;

  /**
   * Visible focusable elements inside a container, in DOM order.
   * @param {Element} container - Element to search.
   * @returns {Array} Focusable elements.
   */
  function focusableElements(container) {
    const selector = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), ' +
      'select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    return Array.from(container.querySelectorAll(selector)).filter(function (el) {
      if (el.hidden) return false;
      return el.getClientRects().length > 0;
    });
  }

  /**
   * Global Escape/Tab handling for the topmost modal (focus trap).
   * @param {KeyboardEvent} event - Keydown event.
   */
  function handleModalKeydown(event) {
    if (!modalStack.length) return;
    const top = modalStack[modalStack.length - 1];
    if (event.key === "Escape") {
      event.preventDefault();
      top.close();
      return;
    }
    if (event.key !== "Tab") return;

    const focusables = focusableElements(top.panel);
    if (!focusables.length) {
      event.preventDefault();
      top.panel.focus();
      return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;
    const inside = active && top.panel.contains(active);
    if (event.shiftKey) {
      if (!inside || active === first || active === top.panel) {
        event.preventDefault();
        last.focus();
      }
    } else if (!inside || active === last || active === top.panel) {
      event.preventDefault();
      first.focus();
    }
  }

  /**
   * Bind the shared modal keydown handler once.
   */
  function ensureModalKeydown() {
    if (modalKeydownBound || typeof document === "undefined") return;
    document.addEventListener("keydown", handleModalKeydown);
    modalKeydownBound = true;
  }

  /**
   * Open a modal inside #modal-root. Handles backdrop click, Escape,
   * a focus trap, body scroll lock (counter-based) and focus restore.
   * @param {{title?: string, content?: string|Node, className?: string, onClose?: Function}} [options] - Modal options.
   * @returns {{close: Function, el: Element, panel: Element}} Modal controller.
   */
  function openModal(options) {
    const opts = options && typeof options === "object" ? options : {};
    const title = opts.title === null || opts.title === undefined ? "" : String(opts.title);
    const onClose = typeof opts.onClose === "function" ? opts.onClose : null;

    let root = typeof document !== "undefined" ? document.getElementById("modal-root") : null;
    if (!root && typeof document !== "undefined" && document.body) {
      root = document.createElement("div");
      root.id = "modal-root";
      document.body.appendChild(root);
    }
    if (!root) {
      return { close: function () {}, el: null, panel: null };
    }

    modalUid += 1;
    const titleId = title ? "modal-title-" + modalUid : "";

    const modal = document.createElement("div");
    modal.className = classTokens("modal " + (opts.className || ""));
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    if (titleId) modal.setAttribute("aria-labelledby", titleId);
    else modal.setAttribute("aria-label", "Dialog");

    const backdrop = document.createElement("div");
    backdrop.className = "modal__backdrop";
    backdrop.setAttribute("data-close", "");

    const panel = document.createElement("div");
    panel.className = "modal__panel";
    panel.setAttribute("tabindex", "-1");

    const head = document.createElement("div");
    head.className = "modal__head";
    if (title) {
      const heading = document.createElement("h2");
      heading.className = "modal__title";
      heading.id = titleId;
      heading.textContent = title;
      head.appendChild(heading);
    }
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "modal__close";
    closeBtn.setAttribute("data-close", "");
    closeBtn.setAttribute("aria-label", "Close");
    closeBtn.innerHTML = icon("close");
    head.appendChild(closeBtn);

    const body = document.createElement("div");
    body.className = "modal__body";
    if (opts.content instanceof Node) body.appendChild(opts.content);
    else if (opts.content !== null && opts.content !== undefined) body.innerHTML = String(opts.content);

    panel.appendChild(head);
    panel.appendChild(body);
    modal.appendChild(backdrop);
    modal.appendChild(panel);
    root.appendChild(modal);

    const previousFocus = document.activeElement instanceof Element ? document.activeElement : null;
    let closed = false;

    const controller = {
      el: modal,
      panel: panel,
      /**
       * Close the modal, release the scroll lock and restore focus.
       */
      close: function () {
        if (closed) return;
        closed = true;
        const index = modalStack.indexOf(controller);
        if (index !== -1) modalStack.splice(index, 1);
        if (modal.parentNode) modal.parentNode.removeChild(modal);
        unlockModalScroll();
        if (onClose) {
          try { onClose(); } catch (err) { /* caller errors must not break close */ }
        }
        if (previousFocus && document.contains(previousFocus) && typeof previousFocus.focus === "function") {
          try { previousFocus.focus({ preventScroll: true }); }
          catch (err) { try { previousFocus.focus(); } catch (err2) { /* element gone */ } }
        }
      }
    };

    modal.addEventListener("click", function (event) {
      const target = event.target;
      const closer = target && typeof target.closest === "function" ? target.closest("[data-close]") : null;
      if (closer && modal.contains(closer)) controller.close();
    });

    ensureModalKeydown();
    modalStack.push(controller);
    lockModalScroll();

    let focusTarget = panel.querySelector("[data-autofocus]:not([disabled])");
    if (!focusTarget) {
      focusTarget = panel.querySelector(
        '.modal__body input:not([disabled]):not([type="hidden"]), .modal__body textarea:not([disabled]), .modal__body select:not([disabled])'
      );
    }
    if (!focusTarget) focusTarget = panel;
    try { focusTarget.focus({ preventScroll: true }); }
    catch (err) {
      try { focusTarget.focus(); } catch (err2) { /* nothing focusable */ }
    }

    return controller;
  }

  /**
   * Close the topmost open modal, if any.
   */
  function closeModal() {
    const top = modalStack[modalStack.length - 1];
    if (top) top.close();
  }

  /**
   * Ask for confirmation in a modal. Resolves false on Escape, backdrop
   * click or the close button.
   * @param {{title?: string, message?: string, confirmLabel?: string, cancelLabel?: string, danger?: boolean}} [options] - Confirm options.
   * @returns {Promise<boolean>} True only when confirmed.
   */
  function confirm(options) {
    const opts = options && typeof options === "object" ? options : {};
    const title = opts.title ? String(opts.title) : "Are you sure?";
    const message = opts.message ? String(opts.message) : "";
    const confirmLabel = opts.confirmLabel ? String(opts.confirmLabel) : "Confirm";
    const cancelLabel = opts.cancelLabel ? String(opts.cancelLabel) : "Cancel";
    const danger = !!opts.danger;

    const content =
      '<p class="modal__confirm-message">' + escapeHtml(message) + "</p>" +
      '<div class="modal__foot modal__confirm-actions">' +
      '<button type="button" class="btn btn--ghost btn--sm" data-confirm-cancel data-autofocus>' + escapeHtml(cancelLabel) + "</button>" +
      '<button type="button" class="btn ' + (danger ? "btn--terracotta" : "btn--primary") + ' btn--sm" data-confirm-ok>' + escapeHtml(confirmLabel) + "</button>" +
      "</div>";

    return new Promise(function (resolve) {
      let settled = false;
      function settle(value) {
        if (settled) return;
        settled = true;
        resolve(value);
      }
      const controller = openModal({
        title: title,
        content: content,
        className: "modal--confirm",
        onClose: function () { settle(false); }
      });
      if (!controller.el) { settle(false); return; }
      const cancelBtn = controller.el ? controller.el.querySelector("[data-confirm-cancel]") : null;
      const okBtn = controller.el ? controller.el.querySelector("[data-confirm-ok]") : null;
      if (cancelBtn) {
        cancelBtn.addEventListener("click", function () {
          settle(false);
          controller.close();
        });
      }
      if (okBtn) {
        okBtn.addEventListener("click", function () {
          settle(true);
          controller.close();
        });
      }
    });
  }

  /**
   * Delegate to layout's cart drawer trigger when present.
   */
  function openDrawer() {
    if (typeof document === "undefined") return;
    const trigger = document.querySelector("[data-open-cart]");
    if (trigger && typeof trigger.click === "function") trigger.click();
    const drawer = document.querySelector(".drawer");
    if (drawer) drawer.classList.add("is-open");
  }

  /**
   * Delegate to layout's cart drawer closer when present.
   */
  function closeDrawer() {
    if (typeof document === "undefined") return;
    const trigger = document.querySelector("[data-close-drawer]");
    if (trigger && typeof trigger.click === "function") trigger.click();
    const drawer = document.querySelector(".drawer");
    if (drawer) drawer.classList.remove("is-open");
  }

  /**
   * Delegate to layout's search trigger when present.
   */
  function openSearch() {
    if (typeof document === "undefined") return;
    const trigger = document.querySelector("[data-open-search]");
    if (trigger && typeof trigger.click === "function") trigger.click();
    const overlay = document.querySelector(".search-overlay");
    if (overlay) {
      overlay.classList.add("is-open");
      const field = overlay.querySelector(".search-field input, input[type='search'], input");
      if (field && typeof field.focus === "function") field.focus();
    }
  }

  /**
   * Delegate to layout's search closer when present.
   */
  function closeSearch() {
    if (typeof document === "undefined") return;
    const trigger = document.querySelector("[data-close-search]");
    if (trigger && typeof trigger.click === "function") trigger.click();
    const overlay = document.querySelector(".search-overlay");
    if (overlay) overlay.classList.remove("is-open");
  }

  /* ------------------------------------------------------------------ */
  /* Card factories                                                      */
  /* ------------------------------------------------------------------ */

  /**
   * @param {Object} [opts] - Card options.
   * @returns {string} Inline stagger style attribute, or "".
   */
  function indexStyle(opts) {
    if (!opts || opts.index === undefined || opts.index === null) return "";
    const n = Number(opts.index);
    if (!Number.isFinite(n)) return "";
    return ' style="--i:' + Math.round(n) + '"';
  }

  /**
   * Build a lazy image tag with dimensions and a safe fallback source.
   * @param {string} src - Image URL.
   * @param {string} alt - Alt text.
   * @param {number} width - Width attribute.
   * @param {number} height - Height attribute.
   * @param {string} className - Image class.
   * @returns {string} HTML markup.
   */
  function imageTag(src, alt, width, height, className) {
    const source = src ? String(src) : FALLBACK_IMAGE;
    return '<img class="' + escapeHtml(className || "") + '" src="' + escapeHtml(source) + '" alt="' + escapeHtml(alt || "") + '" ' +
      'width="' + Math.round(Number(width) || 640) + '" height="' + Math.round(Number(height) || 480) + '" loading="lazy" decoding="async">';
  }

  /**
   * Build diet/tag chips.
   * @param {Array} values - Chip labels.
   * @param {number} [limit] - Maximum chips to render.
   * @param {string} [wrapperClass="meal-card__tags"] - Wrapper class for the card type.
   * @returns {string} HTML markup (possibly empty).
   */
  function chipsHtml(values, limit, wrapperClass) {
    if (!Array.isArray(values) || !values.length) return "";
    const max = typeof limit === "number" ? limit : values.length;
    const shown = values.slice(0, max).filter(function (v) { return v !== null && v !== undefined && String(v) !== ""; });
    if (!shown.length) return "";
    const wrapper = classTokens(wrapperClass || "meal-card__tags");
    return '<div class="' + escapeHtml(wrapper) + '">' + shown.map(function (value) {
      return '<span class="chip">' + escapeHtml(value) + "</span>";
    }).join("") + "</div>";
  }

  /**
   * Build a favourite toggle button for cards.
   * @param {string} id - Meal or recipe id.
   * @param {string} name - Display name for accessible labels.
   * @param {string} className - Button classes.
   * @param {Object} [opts] - Card options.
   * @returns {string} HTML markup.
   */
  function favoriteButton(id, name, className, opts) {
    const active = isFavorite(id, opts);
    const label = active ? "Remove " + name + " from favourites" : "Save " + name + " to favourites";
    return '<button type="button" class="' + escapeHtml(classTokens(className)) + (active ? " is-active" : "") + '" ' +
      'data-favorite="' + escapeHtml(id) + '" aria-pressed="' + (active ? "true" : "false") + '" ' +
      'aria-label="' + escapeHtml(label) + '">' + icon("heart") + "</button>";
  }

  /**
   * Build a meal card (shared anatomy from PAGE-SPECS).
   * @param {Object} meal - Meal record.
   * @param {{compact?: boolean, favorite?: boolean, add?: boolean, details?: boolean, index?: number, className?: string}} [opts] - Card options.
   * @returns {string} HTML markup, or "" for a missing meal.
   */
  function mealCard(meal, opts) {
    if (!meal || typeof meal !== "object" || !meal.id) return "";
    const options = opts && typeof opts === "object" ? opts : {};
    const id = String(meal.id);
    const name = meal.name ? String(meal.name) : "Meal";
    const compact = !!options.compact;
    const extraClasses = classTokens(options.className || "");

    const badge = meal.badge
      ? '<span class="meal-card__badge badge badge--sun">' + escapeHtml(meal.badge) + "</span>"
      : "";

    const metaParts = [];
    if (meal.kcal !== null && meal.kcal !== undefined) metaParts.push('<span>' + formatNumber(meal.kcal) + " kcal</span>");
    if (meal.protein !== null && meal.protein !== undefined) metaParts.push("<span>" + formatNumber(meal.protein) + " g protein</span>");
    if (meal.time !== null && meal.time !== undefined) metaParts.push("<span>" + formatNumber(meal.time) + " min</span>");

    const desc = !compact && meal.description
      ? '<p class="meal-card__desc">' + escapeHtml(meal.description) + "</p>"
      : "";
    const tags = compact ? "" : chipsHtml(Array.isArray(meal.diets) ? meal.diets : [], 2);

    const addBtn = options.add === false ? "" :
      '<button type="button" class="btn btn--primary btn--sm" data-add-to-cart="' + escapeHtml(id) + '" ' +
      'aria-label="' + escapeHtml("Add " + name + " to basket") + '">' + icon("plus") + "<span>Add</span></button>";
    const detailsBtn = options.details === false ? "" :
      '<button type="button" class="btn btn--ghost btn--sm" data-open-meal="' + escapeHtml(id) + '" ' +
      'aria-label="' + escapeHtml("View details for " + name) + '">Details</button>';
    const actions = '<span class="meal-card__actions">' + detailsBtn + addBtn + "</span>";

    return '<article class="meal-card' + (compact ? " meal-card--compact" : "") + (extraClasses ? " " + extraClasses : "") + '" ' +
      'data-meal-id="' + escapeHtml(id) + '"' + indexStyle(options) + ">" +
      '<div class="meal-card__media">' +
        '<a class="meal-card__media-link" href="menu.html?meal=' + escapeHtml(encodeURIComponent(id)) + '" data-open-meal="' + escapeHtml(id) + '" ' +
        'aria-label="' + escapeHtml("View details for " + name) + '">' +
          imageTag(meal.image, name, 640, 480, "meal-card__img") +
        "</a>" +
        badge +
        favoriteButton(id, name, "meal-card__fav", options) +
      "</div>" +
      '<div class="meal-card__body">' +
        (metaParts.length ? '<div class="meal-card__meta">' + metaParts.join("") + "</div>" : "") +
        '<h3 class="meal-card__title">' + escapeHtml(name) + "</h3>" +
        desc +
        tags +
        '<div class="meal-card__footer">' +
          '<span class="price">' + escapeHtml(formatEGP(meal.price)) + "</span>" +
          actions +
        "</div>" +
      "</div>" +
      "</article>";
  }

  /**
   * Build a recipe card.
   * @param {Object} recipe - Recipe record.
   * @param {{compact?: boolean, favorite?: boolean, save?: boolean, details?: boolean, view?: boolean, index?: number, className?: string}} [opts] - Card options.
   * @returns {string} HTML markup, or "" for a missing recipe.
   */
  function recipeCard(recipe, opts) {
    if (!recipe || typeof recipe !== "object" || !recipe.id) return "";
    const options = opts && typeof opts === "object" ? opts : {};
    const id = String(recipe.id);
    const name = recipe.name ? String(recipe.name) : "Recipe";
    const compact = !!options.compact;
    const extraClasses = classTokens(options.className || "");

    const metaParts = [];
    if (recipe.time !== null && recipe.time !== undefined) metaParts.push("<span>" + formatNumber(recipe.time) + " min</span>");
    if (recipe.servings !== null && recipe.servings !== undefined) {
      metaParts.push("<span>" + formatNumber(recipe.servings) + (Number(recipe.servings) === 1 ? " serving" : " servings") + "</span>");
    }
    if (recipe.kcal !== null && recipe.kcal !== undefined) metaParts.push("<span>" + formatNumber(recipe.kcal) + " kcal</span>");

    const tagValues = Array.isArray(recipe.tags) && recipe.tags.length ? recipe.tags : (recipe.category ? [recipe.category] : []);
    const tags = compact ? "" : chipsHtml(tagValues, 3, "recipe-card__tags");
    const desc = !compact && recipe.description
      ? '<p class="recipe-card__desc">' + escapeHtml(recipe.description) + "</p>"
      : "";

    const saveBtn = options.save === false ? "" : favoriteButton(id, name, "meal-card__fav recipe-card__fav", options);

    const viewBtn = (options.details === false || options.view === false) ? "" :
      '<button type="button" class="btn btn--secondary btn--sm" data-open-recipe="' + escapeHtml(id) + '" ' +
      'aria-label="' + escapeHtml("View recipe for " + name) + '">View recipe</button>';

    return '<article class="recipe-card' + (compact ? " recipe-card--compact" : "") + (extraClasses ? " " + extraClasses : "") + '" ' +
      'data-recipe-id="' + escapeHtml(id) + '"' + indexStyle(options) + ">" +
      '<div class="recipe-card__media">' +
        '<a class="recipe-card__media-link" href="recipes.html?recipe=' + escapeHtml(encodeURIComponent(id)) + '" data-open-recipe="' + escapeHtml(id) + '" ' +
        'aria-label="' + escapeHtml("View recipe for " + name) + '">' +
          imageTag(recipe.image, name, 640, 480, "recipe-card__img") +
        "</a>" +
        saveBtn +
      "</div>" +
      '<div class="recipe-card__body">' +
        (metaParts.length ? '<div class="recipe-card__meta">' + metaParts.join("") + "</div>" : "") +
        '<h3 class="recipe-card__title">' + escapeHtml(name) + "</h3>" +
        desc +
        tags +
        '<div class="recipe-card__footer">' + viewBtn + "</div>" +
      "</div>" +
      "</article>";
  }

  /**
   * Format an ISO date for article meta.
   * @param {*} value - Date value from the catalogue.
   * @returns {string} Human-readable date, or the raw escaped-safe string.
   */
  function formatArticleDate(value) {
    if (!value) return "";
    const text = String(value);
    const parsed = /^\d{4}-\d{2}-\d{2}$/.test(text) ? new Date(text + "T00:00:00") : new Date(text);
    if (Number.isNaN(parsed.getTime())) return text;
    return parsed.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }

  /**
   * Build an article (journal) card linking to `journal.html#article-<id>`.
   * @param {Object} article - Article record.
   * @param {{featured?: boolean, index?: number, className?: string}} [opts] - Card options.
   * @returns {string} HTML markup, or "" for a missing article.
   */
  function articleCard(article, opts) {
    if (!article || typeof article !== "object" || !article.id) return "";
    const options = opts && typeof opts === "object" ? opts : {};
    const id = String(article.id);
    const title = article.title ? String(article.title) : "Article";
    const href = "journal.html#article-" + encodeURIComponent(id);
    const extraClasses = classTokens(options.className || "");
    const featured = !!options.featured;

    const metaParts = [];
    if (article.category) metaParts.push('<span class="badge badge--forest">' + escapeHtml(article.category) + "</span>");
    if (article.readTime !== null && article.readTime !== undefined) {
      metaParts.push("<span>" + formatNumber(article.readTime) + " min read</span>");
    }
    if (article.date) {
      metaParts.push('<time datetime="' + escapeHtml(article.date) + '">' + escapeHtml(formatArticleDate(article.date)) + "</time>");
    }

    return '<article class="article-card' + (featured ? " article-card--featured" : "") + (extraClasses ? " " + extraClasses : "") + '" ' +
      'data-article-id="' + escapeHtml(id) + '"' + indexStyle(options) + ">" +
      '<a class="article-card__media" href="' + escapeHtml(href) + '">' +
        imageTag(article.image, title, featured ? 1000 : 640, featured ? 667 : 480, "article-card__img") +
      "</a>" +
      '<div class="article-card__body">' +
        (metaParts.length ? '<div class="article-card__meta">' + metaParts.join("") + "</div>" : "") +
        '<h3 class="article-card__title"><a href="' + escapeHtml(href) + '">' + escapeHtml(title) + "</a></h3>" +
        (article.excerpt ? '<p class="article-card__excerpt">' + escapeHtml(article.excerpt) + "</p>" : "") +
        '<a class="article-card__link link-arrow" href="' + escapeHtml(href) + '">Read article ' + icon("arrow-right") + "</a>" +
      "</div>" +
      "</article>";
  }

  /**
   * Build an empty state.
   * @param {{icon?: string, title?: string, text?: string, actionLabel?: string, actionHref?: string, action?: Object|string}} [options] - Empty-state content.
   * @returns {string} HTML markup.
   */
  function emptyState(options) {
    const opts = options && typeof options === "object" ? options : {};
    const iconName = opts.icon ? String(opts.icon) : "leaf";
    const title = opts.title ? String(opts.title) : "Nothing here yet";
    const text = opts.text ? String(opts.text) : "";
    let actionLabel = opts.actionLabel ? String(opts.actionLabel) : "";
    let actionHref = opts.actionHref ? String(opts.actionHref) : "";
    if (!actionLabel && opts.action && typeof opts.action === "string") actionLabel = opts.action;
    if (opts.action && typeof opts.action === "object") {
      if (!actionLabel && opts.action.label) actionLabel = String(opts.action.label);
      if (!actionHref && opts.action.href) actionHref = String(opts.action.href);
    }
    const action = actionLabel && actionHref
      ? '<a class="btn btn--primary" href="' + escapeHtml(actionHref) + '">' + escapeHtml(actionLabel) + " " + icon("arrow-right") + "</a>"
      : "";
    return '<div class="empty-state">' +
      '<span class="empty-state__icon" aria-hidden="true">' + icon(iconName) + "</span>" +
      '<h3 class="empty-state__title">' + escapeHtml(title) + "</h3>" +
      (text ? '<p class="empty-state__text">' + escapeHtml(text) + "</p>" : "") +
      action +
      "</div>";
  }

  /**
   * Optional loading placeholder shaped like a meal card.
   * @returns {string} HTML markup.
   */
  function skeletonCard() {
    return '<article class="meal-card meal-card--skeleton" aria-hidden="true">' +
      '<div class="meal-card__media"><span class="skeleton skeleton__media"></span></div>' +
      '<div class="meal-card__body">' +
      '<span class="skeleton skeleton__line"></span>' +
      '<span class="skeleton skeleton__line skeleton__line--short"></span>' +
      '<span class="skeleton skeleton__line"></span>' +
      "</div></article>";
  }

  /* ------------------------------------------------------------------ */
  /* Meal + recipe detail modals                                         */
  /* ------------------------------------------------------------------ */

  /**
   * Bind image fallbacks within a scope (including already-broken images).
   * @param {Element} scope - Element to search.
   */
  function bindImageFallbacks(scope) {
    if (!scope || typeof scope.querySelectorAll !== "function") return;
    scope.querySelectorAll("img").forEach(function (img) {
      img.addEventListener("error", function () { imageFallback(img); });
      if (img.complete && img.naturalWidth === 0 && (img.currentSrc || img.getAttribute("src"))) {
        imageFallback(img);
      }
    });
  }

  /**
   * Build a nutrition definition list from [label, value] pairs.
   * @param {Array} entries - Pairs whose values are present.
   * @returns {string} HTML markup.
   */
  function nutritionGrid(entries) {
    const items = entries.filter(function (entry) {
      return entry[1] !== null && entry[1] !== undefined && entry[1] !== "";
    });
    if (!items.length) return "";
    return '<dl class="meal-detail__nutrition nutrition-grid">' + items.map(function (entry) {
      return '<div class="nutrition-grid__item"><dt>' + escapeHtml(entry[0]) + "</dt><dd>" + escapeHtml(entry[1]) + "</dd></div>";
    }).join("") + "</dl>";
  }

  /**
   * Quantity stepper markup using the shared `.qty` classes.
   * @param {string} prefix - data-attribute prefix unique to the modal.
   * @param {number} value - Initial quantity.
   * @param {string} label - Accessible label for the value.
   * @returns {string} HTML markup.
   */
  function qtyStepper(prefix, value, label) {
    return '<div class="qty" data-' + prefix + '">' +
      '<button type="button" class="qty__btn" data-' + prefix + '-minus aria-label="Decrease quantity">' + icon("minus") + "</button>" +
      '<span class="qty__value" data-' + prefix + '-value aria-live="polite" aria-label="' + escapeHtml(label) + '">' + formatNumber(value) + "</span>" +
      '<button type="button" class="qty__btn" data-' + prefix + '-plus aria-label="Increase quantity">' + icon("plus") + "</button>" +
      "</div>";
  }

  /**
   * Open the shared meal detail modal.
   * @param {string} mealId - Meal id.
   * @param {{onAdd?: Function}} [options] - Optional callback after adding to basket.
   * @returns {{close: Function, el: Element}|null} Modal controller, or null when unknown.
   */
  function openMeal(mealId, options) {
    const meal = findMeal(mealId);
    if (!meal) {
      toast("We couldn't find that meal.", "error");
      return null;
    }
    const opts = options && typeof options === "object" ? options : {};
    const id = String(meal.id);
    const name = meal.name ? String(meal.name) : "Meal";
    const price = Number(meal.price) || 0;
    const store = getStore();
    const saved = isFavorite(id, null);

    const categoryChip = meal.category
      ? '<span class="chip">' + escapeHtml(meal.category) + "</span>"
      : "";
    const dietChips = Array.isArray(meal.diets)
      ? meal.diets.map(function (diet) { return '<span class="chip">' + escapeHtml(diet) + "</span>"; }).join("")
      : "";
    const badge = meal.badge ? '<span class="badge badge--sun meal-detail__badge">' + escapeHtml(meal.badge) + "</span>" : "";

    const metaParts = [];
    if (meal.kcal !== null && meal.kcal !== undefined) metaParts.push('<span class="chip">' + icon("flame") + escapeHtml(formatNumber(meal.kcal) + " kcal") + "</span>");
    if (meal.protein !== null && meal.protein !== undefined) metaParts.push('<span class="chip">' + icon("dumbbell") + escapeHtml(formatNumber(meal.protein) + " g protein") + "</span>");
    if (meal.time !== null && meal.time !== undefined) metaParts.push('<span class="chip">' + icon("clock") + escapeHtml(formatNumber(meal.time) + " min") + "</span>");

    const nutrition = nutritionGrid([
      ["Calories", meal.kcal !== null && meal.kcal !== undefined ? formatNumber(meal.kcal) + " kcal" : ""],
      ["Protein", meal.protein !== null && meal.protein !== undefined ? formatNumber(meal.protein) + " g" : ""],
      ["Carbs", meal.carbs !== null && meal.carbs !== undefined ? formatNumber(meal.carbs) + " g" : ""],
      ["Fat", meal.fat !== null && meal.fat !== undefined ? formatNumber(meal.fat) + " g" : ""],
      ["Fibre", meal.fibre !== null && meal.fibre !== undefined ? formatNumber(meal.fibre) + " g" : ""],
      ["Sodium", meal.sodium !== null && meal.sodium !== undefined ? formatNumber(meal.sodium) + " mg" : ""]
    ]);

    const ingredients = Array.isArray(meal.ingredients) && meal.ingredients.length
      ? '<section class="meal-detail__section"><h3 class="meal-detail__heading">Ingredients</h3>' +
        '<ul class="meal-detail__ingredients">' +
        meal.ingredients.map(function (item) { return "<li>" + escapeHtml(item) + "</li>"; }).join("") +
        "</ul></section>"
      : "";

    const allergens = Array.isArray(meal.allergens) && meal.allergens.length
      ? '<section class="meal-detail__section meal-detail__allergens"><h3 class="meal-detail__heading">' + icon("alert") + " Allergens</h3>" +
        '<p class="meal-detail__allergen-list">' +
        meal.allergens.map(function (allergen) { return '<span class="chip">' + escapeHtml(allergen) + "</span>"; }).join("") +
        "</p></section>"
      : '<section class="meal-detail__section meal-detail__allergens"><h3 class="meal-detail__heading">' + icon("check") + " Allergens</h3>" +
        '<p class="muted">No allergens are listed for this meal.</p></section>';

    const content =
      '<div class="meal-detail" data-meal-detail="' + escapeHtml(id) + '">' +
        '<div class="meal-card__media meal-detail__media">' +
          imageTag(meal.image, name, 1000, 667, "meal-card__img") + badge +
        "</div>" +
        '<div class="meal-detail__chips">' + categoryChip + dietChips + "</div>" +
        (meal.description ? '<p class="lede meal-detail__desc">' + escapeHtml(meal.description) + "</p>" : "") +
        (metaParts.length ? '<div class="meal-detail__meta">' + metaParts.join("") + "</div>" : "") +
        (nutrition ? '<section class="meal-detail__section"><h3 class="meal-detail__heading">Nutrition</h3>' + nutrition + "</section>" : "") +
        ingredients +
        allergens +
        '<section class="meal-detail__details"><h3 class="meal-detail__heading">Details</h3>' +
          '<p class="muted">Cooked fresh to order and delivered across Cairo. ' +
          (meal.time ? "Ready in about " + escapeHtml(formatNumber(meal.time)) + " minutes. " : "") +
          "Tell us about allergies in your basket notes and we will take extra care.</p></section>" +
        '<div class="modal__foot meal-detail__actions">' +
          '<div class="meal-detail__buy">' +
            '<span class="price meal-detail__price" data-meal-price>' + escapeHtml(formatEGP(price)) + "</span>" +
            qtyStepper("meal-qty", 1, "Quantity") +
          "</div>" +
          '<div class="meal-detail__buttons">' +
            '<button type="button" class="btn btn--ghost btn--sm meal-detail__fav' + (saved ? " is-active" : "") + '" data-meal-favorite aria-pressed="' + (saved ? "true" : "false") + '" aria-label="' + escapeHtml("Save " + name + " to favourites") + '">' + icon("heart") + "<span>Save</span></button>" +
            '<button type="button" class="btn btn--secondary btn--sm" data-meal-planner>' + icon("calendar") + "<span>Add to planner</span></button>" +
            '<button type="button" class="btn btn--primary" data-meal-add>' + icon("cart") + "<span>Add to basket</span></button>" +
          "</div>" +
        "</div>" +
      "</div>";

    const controller = openModal({
      title: name,
      content: content,
      className: "modal--wide meal-detail-modal"
    });
    const el = controller.el;
    bindImageFallbacks(el);

    let qty = 1;
    const qtyValue = el.querySelector("[data-meal-qty-value]");
    const priceEl = el.querySelector("[data-meal-price]");
    const minusBtn = el.querySelector("[data-meal-qty-minus]");
    const plusBtn = el.querySelector("[data-meal-qty-plus]");

    function renderQty() {
      if (qtyValue) qtyValue.textContent = String(qty);
      if (priceEl) priceEl.textContent = formatEGP(price * qty);
      if (minusBtn) minusBtn.disabled = qty <= 1;
      if (plusBtn) plusBtn.disabled = qty >= 10;
    }
    if (minusBtn) {
      minusBtn.addEventListener("click", function () { qty = clamp(qty - 1, 1, 10); renderQty(); });
    }
    if (plusBtn) {
      plusBtn.addEventListener("click", function () { qty = clamp(qty + 1, 1, 10); renderQty(); });
    }
    renderQty();

    const addBtn = el.querySelector("[data-meal-add]");
    if (addBtn) {
      addBtn.addEventListener("click", function () {
        if (!store || !store.cart || typeof store.cart.add !== "function") {
          toast("Your basket is not available right now.", "error");
          return;
        }
        store.cart.add(id, qty);
        toast(qty + (qty === 1 ? " × " : " × ") + name + " added to your basket.", "success");
        if (typeof opts.onAdd === "function") {
          try { opts.onAdd(qty, meal); } catch (err) { /* caller errors must not break the modal */ }
        }
      });
    }

    const plannerBtn = el.querySelector("[data-meal-planner]");
    if (plannerBtn) {
      plannerBtn.addEventListener("click", function () {
        if (!store || !store.planner || typeof store.planner.addMeal !== "function") {
          toast("Your planner is not available right now.", "error");
          return;
        }
        const before = typeof store.planner.count === "function" ? store.planner.count() : 0;
        store.planner.addMeal(id);
        const after = typeof store.planner.count === "function" ? store.planner.count() : before + 1;
        if (after > before) toast(name + " added to your planner.", "success");
        else toast("Your planner is full — remove a meal to make room.", "info");
      });
    }

    const favBtn = el.querySelector("[data-meal-favorite]");
    if (favBtn) {
      favBtn.addEventListener("click", function () {
        if (!store || !store.favorites || typeof store.favorites.toggle !== "function") {
          toast("Favourites are not available right now.", "error");
          return;
        }
        const nowSaved = store.favorites.toggle(id);
        favBtn.setAttribute("aria-pressed", nowSaved ? "true" : "false");
        favBtn.classList.toggle("is-active", !!nowSaved);
        toast(nowSaved ? name + " saved to your favourites." : name + " removed from your favourites.", "success");
      });
    }

    return controller;
  }

  /* -- Recipe quantity scaling ---------------------------------------- */

  const FRACTION_VALUES = {
    "¼": 0.25, "½": 0.5, "¾": 0.75,
    "⅓": 1 / 3, "⅔": 2 / 3,
    "⅛": 0.125, "⅜": 0.375, "⅝": 0.625, "⅞": 0.875
  };
  const FRACTION_GLYPHS = { "0.25": "¼", "0.5": "½", "0.75": "¾" };
  const QTY_TOKEN = "(?:\\d+\\s+\\d+\\/\\d+|\\d+\\/\\d+|\\d+(?:\\.\\d+)?|[¼½¾⅓⅔⅛⅜⅝⅞])";
  const QTY_RE = new RegExp("^\\s*(" + QTY_TOKEN + ")(?:\\s*[-–]\\s*(" + QTY_TOKEN + "))?(.*)$");

  /**
   * Parse a quantity token (decimal, fraction, mixed fraction or glyph).
   * @param {string} token - Quantity token.
   * @returns {number} Numeric value, or NaN.
   */
  function parseQtyToken(token) {
    const text = String(token).trim();
    if (FRACTION_VALUES[text] !== undefined) return FRACTION_VALUES[text];
    if (/^\d+\s+\d+\/\d+$/.test(text)) {
      const parts = text.split(/\s+/);
      const frac = parts[1].split("/");
      return Number(parts[0]) + Number(frac[0]) / Number(frac[1]);
    }
    if (/^\d+\/\d+$/.test(text)) {
      const parts = text.split("/");
      return Number(parts[0]) / Number(parts[1]);
    }
    return Number(text);
  }

  /**
   * Format a scaled quantity back into a friendly kitchen string.
   * @param {number} value - Scaled quantity.
   * @returns {string} Formatted quantity.
   */
  function formatScaledQty(value) {
    if (!Number.isFinite(value)) return String(value);
    if (Math.abs(value - Math.round(value)) < 0.001) return String(Math.round(value));
    const roundedQuarter = Math.round(value * 4) / 4;
    if (value < 20 && Math.abs(value - roundedQuarter) < 0.02) {
      const whole = Math.floor(roundedQuarter);
      const frac = Math.round((roundedQuarter - whole) * 100) / 100;
      const glyph = FRACTION_GLYPHS[String(frac)];
      if (glyph) return whole > 0 ? whole + glyph : glyph;
      if (frac === 0) return String(whole);
    }
    return String(parseFloat(value.toFixed(2)));
  }

  /**
   * Scale the leading numeric quantity (or range) in a string, preserving
   * any unit suffix. Non-numeric strings are returned unchanged.
   * @param {string} qty - Quantity string, e.g. "1 1/2" or "2 cups".
   * @param {number} factor - Servings ratio (current ÷ base).
   * @returns {string} The scaled quantity string.
   */
  function scaleQtyText(qty, factor) {
    const text = qty === null || qty === undefined ? "" : String(qty);
    if (!text.trim() || !factor || factor === 1) return text;
    const match = text.match(QTY_RE);
    if (!match) return text;
    const first = parseQtyToken(match[1]);
    if (!Number.isFinite(first)) return text;
    let out = formatScaledQty(first * factor);
    if (match[2]) {
      const second = parseQtyToken(match[2]);
      if (Number.isFinite(second)) out += "-" + formatScaledQty(second * factor);
    }
    return out + (match[3] || "");
  }

  /**
   * Re-render ingredient quantities for a servings change.
   * @param {Element} scope - Modal element.
   * @param {number} baseServings - Recipe's base servings.
   * @param {number} currentServings - Currently selected servings.
   */
  function renderRecipeIngredients(scope, baseServings, currentServings) {
    const factor = baseServings > 0 ? currentServings / baseServings : 1;
    scope.querySelectorAll("[data-base-qty]").forEach(function (span) {
      const scaled = scaleQtyText(span.getAttribute("data-base-qty") || "", factor);
      const item = span.getAttribute("data-item") || "";
      span.textContent = [scaled, item].filter(Boolean).join(" ");
    });
  }

  /**
   * Print the currently open recipe cleanly.
   * @param {Element} scope - Modal element containing the recipe.
   */
  function printRecipe(scope) {
    if (typeof document === "undefined" || !document.body) return;
    document.body.classList.add("printing-recipe");
    let cleaned = false;
    function cleanup() {
      if (cleaned) return;
      cleaned = true;
      document.body.classList.remove("printing-recipe");
      if (typeof window !== "undefined" && window.removeEventListener) {
        window.removeEventListener("afterprint", cleanup);
      }
    }
    if (typeof window !== "undefined" && window.addEventListener) {
      window.addEventListener("afterprint", cleanup);
    }
    try {
      if (typeof window !== "undefined" && typeof window.print === "function") window.print();
    } catch (err) { /* printing is best-effort */ }
    setTimeout(cleanup, 1000);
    if (scope) scope.setAttribute("data-printing", "true");
    setTimeout(function () { if (scope) scope.removeAttribute("data-printing"); }, 1100);
  }

  /**
   * Open the shared recipe detail modal.
   * @param {string} recipeId - Recipe id.
   * @returns {{close: Function, el: Element}|null} Modal controller, or null when unknown.
   */
  function openRecipe(recipeId) {
    const recipe = findRecipe(recipeId);
    if (!recipe) {
      toast("We couldn't find that recipe.", "error");
      return null;
    }
    const id = String(recipe.id);
    const name = recipe.name ? String(recipe.name) : "Recipe";
    const store = getStore();
    const baseServings = clamp(Number(recipe.servings) || 2, 1, 24);
    const maxServings = Math.max(4, baseServings);
    let servings = baseServings;
    const saved = isFavorite(id, null);

    const metaParts = [];
    if (recipe.time !== null && recipe.time !== undefined) metaParts.push('<span class="chip">' + icon("clock") + escapeHtml(formatNumber(recipe.time) + " min") + "</span>");
    if (recipe.kcal !== null && recipe.kcal !== undefined) metaParts.push('<span class="chip">' + icon("flame") + escapeHtml(formatNumber(recipe.kcal) + " kcal") + "</span>");
    if (recipe.category) metaParts.push('<span class="chip">' + escapeHtml(recipe.category) + "</span>");
    const tagChips = Array.isArray(recipe.tags)
      ? recipe.tags.map(function (tag) { return '<span class="chip">' + escapeHtml(tag) + "</span>"; }).join("")
      : "";

    const nutrition = nutritionGrid([
      ["Calories", recipe.kcal !== null && recipe.kcal !== undefined ? formatNumber(recipe.kcal) + " kcal" : ""],
      ["Protein", recipe.protein !== null && recipe.protein !== undefined ? formatNumber(recipe.protein) + " g" : ""],
      ["Carbs", recipe.carbs !== null && recipe.carbs !== undefined ? formatNumber(recipe.carbs) + " g" : ""],
      ["Fat", recipe.fat !== null && recipe.fat !== undefined ? formatNumber(recipe.fat) + " g" : ""],
      ["Fibre", recipe.fibre !== null && recipe.fibre !== undefined ? formatNumber(recipe.fibre) + " g" : ""],
      ["Sodium", recipe.sodium !== null && recipe.sodium !== undefined ? formatNumber(recipe.sodium) + " mg" : ""]
    ]);

    const ingredientItems = (Array.isArray(recipe.ingredients) ? recipe.ingredients : []).map(function (ingredient) {
      let qtyText = "";
      let itemText = "";
      if (ingredient && typeof ingredient === "object") {
        qtyText = ingredient.qty === null || ingredient.qty === undefined ? "" : String(ingredient.qty);
        itemText = ingredient.item ? String(ingredient.item) : (ingredient.name ? String(ingredient.name) : "");
      } else {
        itemText = String(ingredient);
      }
      const combined = [qtyText, itemText].filter(Boolean).join(" ");
      return '<li class="recipe-detail__ingredient-item">' +
        '<label class="checkbox recipe-detail__ingredient">' +
        '<input type="checkbox" data-recipe-ingredient>' +
        '<span class="recipe-detail__ingredient-text" data-base-qty="' + escapeHtml(qtyText) + '" data-item="' + escapeHtml(itemText) + '">' +
        escapeHtml(combined) + "</span></label></li>";
    }).join("");

    const steps = (Array.isArray(recipe.steps) ? recipe.steps : []).map(function (step) {
      return '<li class="recipe-detail__step"><label class="recipe-detail__step-label">' +
        '<input type="checkbox" data-recipe-step>' +
        "<span>" + escapeHtml(step) + "</span></label></li>";
    }).join("");

    const tip = recipe.tip
      ? '<div class="panel recipe-detail__tip"><h3 class="meal-detail__heading">' + icon("sparkles") + " Cook's tip</h3>" +
        '<p class="recipe-detail__tip-text">' + escapeHtml(recipe.tip) + "</p></div>"
      : "";

    const content =
      '<article class="recipe-detail" data-print-recipe="' + escapeHtml(id) + '" data-recipe-detail="' + escapeHtml(id) + '">' +
        '<div class="recipe-card__media recipe-detail__media">' +
          imageTag(recipe.image, name, 1000, 667, "recipe-card__img") +
        "</div>" +
        (recipe.description ? '<p class="lede recipe-detail__desc">' + escapeHtml(recipe.description) + "</p>" : "") +
        ((metaParts.length || tagChips) ? '<div class="recipe-detail__meta">' + metaParts.join("") + tagChips + "</div>" : "") +
        (nutrition ? '<section class="recipe-detail__section"><h3 class="meal-detail__heading">Nutrition per serving</h3>' + nutrition + "</section>" : "") +
        '<section class="recipe-detail__section recipe-detail__ingredients-section">' +
          '<div class="recipe-detail__ingredients-head">' +
            '<h3 class="meal-detail__heading">Ingredients</h3>' +
            '<div class="recipe-detail__servings">' +
              '<span class="recipe-detail__servings-label" id="recipe-servings-label">Servings</span>' +
              qtyStepper("recipe-servings", servings, "Servings") +
            "</div>" +
          "</div>" +
          '<ul class="recipe-detail__ingredients">' + ingredientItems + "</ul>" +
        "</section>" +
        (steps ? '<section class="recipe-detail__section"><h3 class="meal-detail__heading">Method</h3>' +
          '<ol class="recipe-detail__steps">' + steps + "</ol></section>" : "") +
        tip +
        '<div class="modal__foot recipe-detail__actions">' +
          '<button type="button" class="btn btn--secondary btn--sm recipe-detail__save' + (saved ? " is-active" : "") + '" data-recipe-save aria-pressed="' + (saved ? "true" : "false") + '" aria-label="' + escapeHtml("Save " + name + " to favourites") + '">' +
            icon("heart") + '<span data-recipe-save-label>' + (saved ? "Saved" : "Save recipe") + "</span></button>" +
          '<button type="button" class="btn btn--primary btn--sm" data-print-recipe="' + escapeHtml(id) + '" data-recipe-print aria-label="' + escapeHtml("Print recipe for " + name) + '">' +
            icon("printer") + "<span>Print recipe</span></button>" +
        "</div>" +
      "</article>";

    const controller = openModal({
      title: name,
      content: content,
      className: "modal--wide recipe-detail-modal"
    });
    const el = controller.el;
    bindImageFallbacks(el);

    const servingsValue = el.querySelector("[data-recipe-servings-value]");
    const servingsMinus = el.querySelector("[data-recipe-servings-minus]");
    const servingsPlus = el.querySelector("[data-recipe-servings-plus]");

    function renderServings() {
      if (servingsValue) servingsValue.textContent = String(servings);
      if (servingsMinus) servingsMinus.disabled = servings <= 1;
      if (servingsPlus) servingsPlus.disabled = servings >= maxServings;
      renderRecipeIngredients(el, baseServings, servings);
    }
    if (servingsMinus) {
      servingsMinus.addEventListener("click", function () {
        servings = clamp(servings - 1, 1, maxServings);
        renderServings();
      });
    }
    if (servingsPlus) {
      servingsPlus.addEventListener("click", function () {
        servings = clamp(servings + 1, 1, maxServings);
        renderServings();
      });
    }
    renderServings();

    el.querySelectorAll("[data-recipe-ingredient]").forEach(function (checkbox) {
      checkbox.addEventListener("change", function () {
        const item = checkbox.closest(".recipe-detail__ingredient-item");
        if (item) item.classList.toggle("is-checked", checkbox.checked);
      });
    });
    el.querySelectorAll("[data-recipe-step]").forEach(function (checkbox) {
      checkbox.addEventListener("change", function () {
        const step = checkbox.closest(".recipe-detail__step");
        if (step) step.classList.toggle("is-done", checkbox.checked);
      });
    });

    const saveBtn = el.querySelector("[data-recipe-save]");
    if (saveBtn) {
      saveBtn.addEventListener("click", function () {
        if (!store || !store.favorites || typeof store.favorites.toggle !== "function") {
          toast("Favourites are not available right now.", "error");
          return;
        }
        const nowSaved = store.favorites.toggle(id);
        saveBtn.setAttribute("aria-pressed", nowSaved ? "true" : "false");
        saveBtn.classList.toggle("is-active", !!nowSaved);
        const label = saveBtn.querySelector("[data-recipe-save-label]");
        if (label) label.textContent = nowSaved ? "Saved" : "Save recipe";
        toast(nowSaved ? name + " saved to your favourites." : name + " removed from your favourites.", "success");
      });
    }

    const printBtn = el.querySelector("[data-recipe-print]");
    if (printBtn) {
      printBtn.addEventListener("click", function () { printRecipe(el); });
    }

    return controller;
  }

  /* ------------------------------------------------------------------ */
  /* Motion + init                                                       */
  /* ------------------------------------------------------------------ */

  let revealObserver = null;

  /**
   * Observe reveal elements and add `.is-visible` as they enter the
   * viewport. Reduced-motion users see everything immediately.
   * @param {Element|Document} [root=document] - Scope to search.
   * @param {Object} [options] - IntersectionObserver options.
   * @returns {IntersectionObserver|null} The shared observer, if created.
   */
  function observeReveals(root, options) {
    const scope = root || (typeof document !== "undefined" ? document : null);
    if (!scope || typeof scope.querySelectorAll !== "function") return null;

    const targets = [];
    if (scope.matches && scope.matches(".reveal")) targets.push(scope);
    scope.querySelectorAll(".reveal").forEach(function (el) { targets.push(el); });
    if (!targets.length) return revealObserver;

    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
      targets.forEach(function (el) { el.classList.add("is-visible"); });
      return null;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      }, Object.assign({ threshold: 0.15, rootMargin: "0px 0px -10% 0px" }, options || {}));
    }

    targets.forEach(function (el) {
      if (!el.classList.contains("is-visible")) revealObserver.observe(el);
    });
    return revealObserver;
  }

  let initialized = false;
  let scrollProgressBound = false;
  let scrollFrame = 0;

  /**
   * Update the `.scroll-progress span` width from the current scroll position.
   */
  function updateScrollProgress() {
    if (typeof document === "undefined" || typeof window === "undefined") return;
    const bar = document.querySelector(".scroll-progress");
    if (!bar) return;
    const span = bar.querySelector("span") || bar;
    // layout.js (loaded after ui.js) owns the bar when present and flags
    // the span; avoid doing the same width update twice per scroll frame.
    if (span.getAttribute && span.getAttribute("data-verdant-scroll-progress") === "layout") return;
    const doc = document.documentElement;
    const scrollable = doc.scrollHeight - window.innerHeight;
    const pct = scrollable > 0 ? clamp((window.scrollY / scrollable) * 100, 0, 100) : 0;
    span.style.width = pct + "%";
  }

  /**
   * Schedule a scroll-progress update on the next animation frame.
   */
  function scheduleScrollProgress() {
    if (scrollFrame) return;
    const raf = typeof window !== "undefined" && typeof window.requestAnimationFrame === "function"
      ? window.requestAnimationFrame.bind(window)
      : null;
    if (!raf) { updateScrollProgress(); return; }
    scrollFrame = raf(function () {
      scrollFrame = 0;
      updateScrollProgress();
    });
  }

  /**
   * Initialise image fallbacks, reveal animations and the scroll progress
   * bar. Safe to call repeatedly; global click delegation stays with layout.js.
   */
  function init() {
    if (initialized || typeof document === "undefined") return;
    initialized = true;
    ensureSprite();

    document.addEventListener("error", function (event) {
      const target = event.target;
      if (target && target.tagName === "IMG") imageFallback(target);
    }, true);
    document.querySelectorAll("img").forEach(function (img) {
      if (img.complete && img.naturalWidth === 0 && (img.currentSrc || img.getAttribute("src"))) {
        imageFallback(img);
      }
    });

    observeReveals(document);
    updateScrollProgress();

    if (!scrollProgressBound && typeof window !== "undefined") {
      scrollProgressBound = true;
      window.addEventListener("scroll", scheduleScrollProgress, { passive: true });
      window.addEventListener("resize", scheduleScrollProgress, { passive: true });
    }
  }

  /* ------------------------------------------------------------------ */
  /* Public API                                                          */
  /* ------------------------------------------------------------------ */

  const VerdantUI = {
    icon: icon,
    /** @type {Array} All icon names available in the sprite (frozen). */
    iconNames: ICON_NAMES,
    /** Inject the icon sprite into <body> (idempotent). */
    ensureSprite: ensureSprite,
    escapeHtml: escapeHtml,
    formatEGP: formatEGP,
    formatNumber: formatNumber,
    debounce: debounce,
    getParam: getParam,
    setParam: setParam,
    clamp: clamp,
    copy: copy,
    scrollLock: scrollLock,
    onReady: onReady,
    stars: stars,
    imageFallback: imageFallback,
    /** @type {string} Branded placeholder data URI. */
    FALLBACK_IMAGE: FALLBACK_IMAGE,
    toast: toast,
    openModal: openModal,
    closeModal: closeModal,
    confirm: confirm,
    openDrawer: openDrawer,
    closeDrawer: closeDrawer,
    openSearch: openSearch,
    closeSearch: closeSearch,
    openMeal: openMeal,
    openRecipe: openRecipe,
    mealCard: mealCard,
    recipeCard: recipeCard,
    articleCard: articleCard,
    emptyState: emptyState,
    skeletonCard: skeletonCard,
    observeReveals: observeReveals,
    init: init
  };

  const globalObject = typeof window !== "undefined" ? window : globalThis;
  globalObject.VerdantUI = VerdantUI;

  ensureSprite();
  onReady(function () { init(); });
})();
