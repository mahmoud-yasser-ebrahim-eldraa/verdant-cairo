/*
 * Verdant — shared page shell (layout.js)
 *
 * Injects the announcement bar, header, footer, cart drawer, global search
 * overlay and mobile menu into the placeholders documented in
 * docs/ARCHITECTURE.md §1 / §7, owns global event delegation, and exposes
 * window.VerdantLayout. Depends (defensively) on window.VerdantUI,
 * window.VerdantStore and window.VERDANT_DATA. No fetch; works from file://.
 */
(function () {
  "use strict";

  /* ------------------------------------------------------------------ */
  /* Constants                                                           */
  /* ------------------------------------------------------------------ */

  const ANNOUNCE_KEY = "verdant.announce";
  const FREE_DELIVERY_THRESHOLD = 500;
  const SCROLLED_AT = 24;
  const BACKTOP_AT = 600;
  const SEARCH_LIMIT = 8;

  const NAV_ITEMS = [
    { key: "menu", label: "Menu", href: "menu.html" },
    { key: "planner", label: "Meal planner", href: "planner.html" },
    { key: "nutrition", label: "Nutrition", href: "nutrition.html" },
    { key: "recipes", label: "Recipes", href: "recipes.html" },
    { key: "journal", label: "Journal", href: "journal.html" }
  ];

  const DEFAULT_BRAND = {
    name: "Verdant",
    tagline: "Eat well. Live rooted.",
    email: "hello@verdant.eg",
    phone: "+20 100 123 4567",
    whatsapp: "+20 100 123 4567",
    address: "14 Road 9, Maadi, Cairo, Egypt",
    hours: "Sun–Thu 8:00–22:00 · Fri–Sat 9:00–23:00",
    deliveryZones: ["Maadi", "Zamalek", "New Cairo", "Sheikh Zayed"],
    social: { instagram: "#", facebook: "#", tiktok: "#" }
  };

  const CATEGORY_SUGGESTIONS = [
    { label: "Bowls", href: "menu.html?category=bowls" },
    { label: "Breakfast", href: "menu.html?category=breakfast" },
    { label: "Mains", href: "menu.html?category=mains" },
    { label: "Salads", href: "menu.html?category=salads" },
    { label: "High protein", href: "menu.html?diet=high-protein" },
    { label: "Vegan", href: "menu.html?diet=vegan" }
  ];

  /* ------------------------------------------------------------------ */
  /* State                                                               */
  /* ------------------------------------------------------------------ */

  let initialized = false;
  let eventsBound = false;

  let cartOpen = false;
  let searchOpen = false;
  let mobileOpen = false;

  let cartTrigger = null;
  let searchTrigger = null;
  let mobileTrigger = null;

  let lockCount = 0;
  let scrollTicking = false;
  let searchDebounced = null;
  let addedTimers = new WeakMap();

  /* ------------------------------------------------------------------ */
  /* Small helpers (all dependency access is defensive)                  */
  /* ------------------------------------------------------------------ */

  function ui() {
    return (typeof window !== "undefined" && window.VerdantUI) || {};
  }

  function store() {
    return (typeof window !== "undefined" && window.VerdantStore) || {};
  }

  function qs(selector, root) {
    let scope = root || document;
    return scope ? scope.querySelector(selector) : null;
  }

  function qsa(selector, root) {
    let scope = root || document;
    if (!scope) return [];
    return Array.prototype.slice.call(scope.querySelectorAll(selector));
  }

  function closest(el, selector) {
    let node = el;
    while (node && node.nodeType === 1) {
      if (typeof node.matches === "function" && node.matches(selector)) return node;
      node = node.parentElement;
    }
    return null;
  }

  function safeCall(fn) {
    try {
      return fn();
    } catch (err) {
      return undefined;
    }
  }

  function clamp(value, min, max) {
    let u = ui();
    if (typeof u.clamp === "function") {
      let clamped = safeCall(function () { return u.clamp(value, min, max); });
      if (typeof clamped === "number") return clamped;
    }
    return Math.min(max, Math.max(min, value));
  }

  function esc(value) {
    let u = ui();
    if (typeof u.escapeHtml === "function") {
      let out = safeCall(function () { return u.escapeHtml(value); });
      if (typeof out === "string") return out;
    }
    return String(value === null || value === undefined ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function icon(name, className) {
    let u = ui();
    if (typeof u.icon === "function") {
      let out = safeCall(function () { return u.icon(name, className || ""); });
      if (typeof out === "string" && out) return out;
    }
    let cls = className ? "icon " + className : "icon";
    return (
      '<svg class="' + esc(cls) + '" aria-hidden="true" focusable="false">' +
      '<use href="#i-' + esc(name) + '"></use></svg>'
    );
  }

  function formatEGP(amount) {
    let n = Number(amount) || 0;
    let u = ui();
    if (typeof u.formatEGP === "function") {
      let out = safeCall(function () { return u.formatEGP(n); });
      if (typeof out === "string" && out) return out;
    }
    return "EGP " + Math.round(n).toLocaleString("en-GB");
  }

  function toast(message, type) {
    let u = ui();
    if (typeof u.toast === "function") {
      safeCall(function () { u.toast(message, type || "success"); });
      return;
    }
    // Minimal fallback if ui.js is unavailable.
    let root = qs("#toast-root") || qs(".toast-root");
    if (!root || !document.body) return;
    let el = document.createElement("div");
    el.className = "toast toast--" + (type || "success");
    el.setAttribute("role", "status");
    el.innerHTML =
      '<span class="toast__icon" aria-hidden="true">' + icon(type === "error" ? "alert" : "check") + "</span>" +
      '<span class="toast__msg">' + esc(message) + "</span>";
    root.appendChild(el);
    window.setTimeout(function () {
      el.classList.add("is-leaving");
      window.setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 250);
    }, 3600);
  }

  function prefersReducedMotion() {
    return safeCall(function () {
      return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }) || false;
  }

  function getData() {
    let raw = (typeof window !== "undefined" && window.VERDANT_DATA) || {};
    return {
      brand: Object.assign({}, DEFAULT_BRAND, raw.brand || {}),
      meals: Array.isArray(raw.meals) ? raw.meals : [],
      recipes: Array.isArray(raw.recipes) ? raw.recipes : [],
      articles: Array.isArray(raw.articles) ? raw.articles : []
    };
  }

  function brand() {
    return getData().brand;
  }

  function socialHref(value) {
    let v = String(value === null || value === undefined ? "" : value);
    if (!v || /^javascript:/i.test(v)) return "#";
    return v;
  }

  function telHref(phone) {
    return "tel:" + String(phone || "").replace(/[^\d+]/g, "");
  }

  function capitalize(value) {
    let s = String(value || "");
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  }

  function firstNameOf(name) {
    let parts = String(name || "").trim().split(/\s+/).filter(Boolean);
    return parts.length ? parts[0] : "";
  }

  function initialsOf(name) {
    let parts = String(name || "").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "V";
    return parts.slice(0, 2).map(function (p) { return p.charAt(0); }).join("").toUpperCase();
  }

  function currentPageKey() {
    let fromBody = document.body && document.body.dataset ? document.body.dataset.page : "";
    if (fromBody) return String(fromBody).toLowerCase();
    let path = (window.location.pathname || "").replace(/\\/g, "/");
    let file = path.split("/").pop() || "";
    let key = file.replace(/\.html?$/i, "").toLowerCase();
    if (!key || key === "index") return "home";
    return key;
  }

  function isNavActive(itemKey) {
    return currentPageKey() === itemKey;
  }

  /* Language switch (VerdantI18n owns the toggle; see i18n.js). Label and
     accessible name are derived from the current language here so the
     control is correct on first paint and is never left to the DOM
     translator (which skips [data-lang-toggle] subtrees). */
  function i18nApi() {
    return (typeof window !== "undefined" && window.VerdantI18n) || null;
  }

  function currentLang() {
    let api = i18nApi();
    if (api && typeof api.lang === "function") {
      let fromApi = safeCall(function () { return api.lang(); });
      if (fromApi === "ar" || fromApi === "en") return fromApi;
    }
    try {
      let stored = window.localStorage && window.localStorage.getItem("verdant.lang");
      if (stored === "ar" || stored === "en") return stored;
    } catch (err) { /* storage unavailable */ }
    return document.documentElement &&
      document.documentElement.getAttribute("lang") === "ar" ? "ar" : "en";
  }

  function langToggleLabel() {
    return currentLang() === "ar" ? "EN" : "ع";
  }

  function langToggleAction() {
    return currentLang() === "ar" ? "التبديل إلى الإنجليزية" : "Switch to Arabic";
  }

  /* Accessible name must contain the visible glyph (EN / ع) so the
     label-content-name matches: "ع — Switch to Arabic" in English,
     "EN — التبديل إلى الإنجليزية" in Arabic. */
  function langToggleAria() {
    return langToggleLabel() + " — " + langToggleAction();
  }

  function langToggleText() {
    return langToggleAction();
  }

  function langToggleHTML(extraClass) {
    let cls = "btn btn--ghost btn--sm lang-switch" + (extraClass ? " " + extraClass : "");
    return (
      '<button type="button" class="' + esc(cls) + '" data-lang-toggle aria-label="' + esc(langToggleAria()) + '">' +
      '<span data-lang-toggle-label aria-hidden="true">' + esc(langToggleLabel()) + "</span>" +
      "</button>"
    );
  }

  function langToggleMobileHTML() {
    return (
      '<button type="button" class="mobile-menu__link lang-switch lang-switch--mobile" data-lang-toggle aria-label="' + esc(langToggleAria()) + '">' +
      '<span data-lang-toggle-label aria-hidden="true">' + esc(langToggleLabel()) + "</span>" +
      '<span data-lang-toggle-text>' + esc(langToggleText()) + "</span>" +
      "</button>"
    );
  }

  function refreshLangToggles() {
    let label = langToggleLabel();
    let aria = langToggleAria();
    let text = langToggleText();
    qsa("[data-lang-toggle]").forEach(function (btn) {
      btn.setAttribute("aria-label", aria);
      let labelEl = qs("[data-lang-toggle-label]", btn);
      if (labelEl) labelEl.textContent = label;
      let textEl = qs("[data-lang-toggle-text]", btn);
      if (textEl) textEl.textContent = text;
    });
  }

  /* ------------------------------------------------------------------ */
  /* Scroll lock (reference counted across our own overlays)             */
  /* ------------------------------------------------------------------ */

  function syncScrollLock() {
    let locked = lockCount > 0;
    if (document.body) document.body.classList.toggle("no-scroll", locked);
    let u = ui();
    if (typeof u.scrollLock === "function") {
      safeCall(function () { u.scrollLock(locked); });
    }
  }

  function acquireScrollLock() {
    lockCount += 1;
    syncScrollLock();
  }

  function releaseScrollLock() {
    lockCount = Math.max(0, lockCount - 1);
    syncScrollLock();
  }

  /* ------------------------------------------------------------------ */
  /* Focus helpers                                                       */
  /* ------------------------------------------------------------------ */

  function setInert(el, on) {
    if (!el) return;
    try {
      el.inert = !!on; // eslint-disable-line no-param-reassign
    } catch (err) { /* unsupported in this browser */ }
    if (on) el.setAttribute("aria-hidden", "true");
    else el.removeAttribute("aria-hidden");
  }

  function focusableIn(container) {
    if (!container) return [];
    let candidates = qsa(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]',
      container
    );
    return candidates.filter(function (el) {
      if (el.hasAttribute("disabled")) return false;
      if (el.getAttribute("tabindex") === "-1") return false;
      if (el.type === "hidden") return false;
      let rects = el.getClientRects ? el.getClientRects() : null;
      if (rects && !rects.length) return false;
      let style = window.getComputedStyle ? window.getComputedStyle(el) : null;
      if (style && (style.display === "none" || style.visibility === "hidden")) return false;
      return true;
    });
  }

  function focusElement(el) {
    if (!el || typeof el.focus !== "function") return;
    try {
      el.focus({ preventScroll: true });
    } catch (err) {
      safeCall(function () { el.focus(); });
    }
  }

  function restoreFocus(trigger, fallback) {
    if (trigger && document.contains(trigger)) {
      let hiddenByAria = closest(trigger, '[aria-hidden="true"]');
      if (!hiddenByAria) {
        focusElement(trigger);
        return;
      }
    }
    if (fallback && document.contains(fallback)) focusElement(fallback);
  }

  function trapTab(container, event) {
    let focusables = focusableIn(container);
    if (!focusables.length) {
      event.preventDefault();
      focusElement(container);
      return;
    }
    let first = focusables[0];
    let last = focusables[focusables.length - 1];
    let active = document.activeElement;
    if (!container.contains(active)) {
      event.preventDefault();
      focusElement(event.shiftKey ? last : first);
      return;
    }
    if (event.shiftKey && active === first) {
      event.preventDefault();
      focusElement(last);
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      focusElement(first);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Store accessors (defensive)                                         */
  /* ------------------------------------------------------------------ */

  function cartCount() {
    let s = store();
    let n = safeCall(function () {
      return s.cart && typeof s.cart.count === "function" ? s.cart.count() : undefined;
    });
    if (typeof n === "number") return n;
    let lines = cartDetailed();
    return lines.reduce(function (sum, line) { return sum + (Number(line.qty) || 0); }, 0);
  }

  function cartDetailed() {
    let s = store();
    let detailed = safeCall(function () {
      return s.cart && typeof s.cart.detailed === "function" ? s.cart.detailed() : undefined;
    });
    if (Array.isArray(detailed)) return detailed;
    let raw = safeCall(function () {
      return s.cart && typeof s.cart.get === "function" ? s.cart.get() : undefined;
    });
    if (!Array.isArray(raw)) return [];
    let meals = getData().meals;
    return raw.map(function (entry) {
      let meal = null;
      for (let i = 0; i < meals.length; i += 1) {
        if (meals[i].id === entry.id) { meal = meals[i]; break; }
      }
      if (!meal) return null;
      let qty = clamp(Number(entry.qty) || 1, 1, 10);
      let price = Number(meal.price) || 0;
      return Object.assign({}, meal, { qty: qty, lineTotal: price * qty });
    }).filter(Boolean);
  }

  function cartSubtotal(lines) {
    let s = store();
    let n = safeCall(function () {
      return s.cart && typeof s.cart.subtotal === "function" ? s.cart.subtotal() : undefined;
    });
    if (typeof n === "number") return n;
    return (lines || cartDetailed()).reduce(function (sum, line) {
      let lt = typeof line.lineTotal === "number" ? line.lineTotal : (Number(line.price) || 0) * (Number(line.qty) || 0);
      return sum + lt;
    }, 0);
  }

  function cartTotals() {
    let s = store();
    let totals = safeCall(function () {
      return s.cart && typeof s.cart.totals === "function" ? s.cart.totals() : undefined;
    });
    if (totals && typeof totals === "object") return totals;
    let subtotal = cartSubtotal();
    let threshold = FREE_DELIVERY_THRESHOLD;
    return {
      subtotal: subtotal,
      freeThreshold: threshold,
      remainingForFree: Math.max(0, threshold - subtotal)
    };
  }

  function currentUser() {
    let s = store();
    let user = safeCall(function () {
      if (s.auth && typeof s.auth.user === "function") {
        if (typeof s.auth.isLoggedIn === "function" && !s.auth.isLoggedIn()) return null;
        return s.auth.user();
      }
      if (typeof s.get === "function") return s.get("user", null);
      return null;
    });
    return user && typeof user === "object" ? user : null;
  }

  function isFavoriteId(id) {
    let s = store();
    let has = safeCall(function () {
      return s.favorites && typeof s.favorites.has === "function" ? s.favorites.has(id) : undefined;
    });
    if (typeof has === "boolean") return has;
    let list = safeCall(function () {
      return s.favorites && typeof s.favorites.get === "function" ? s.favorites.get() : undefined;
    });
    return Array.isArray(list) && list.indexOf(id) !== -1;
  }

  /* ------------------------------------------------------------------ */
  /* Shared markup factories                                             */
  /* ------------------------------------------------------------------ */

  function brandHTML(wordClass) {
    let cls = wordClass ? "brand__word " + wordClass : "brand__word";
    /* No aria-label: the accessible name comes from the visible text
       ("verdant Cairo") plus a visually hidden "Home", so the
       label-content-name always matches in both languages. */
    return (
      '<a class="brand" href="index.html">' +
      '<span class="brand__mark" aria-hidden="true">' + icon("leaf") + "</span>" +
      '<span class="' + esc(cls) + '">verdant</span>' +
      '<span class="brand__tag">Cairo</span>' +
      '<span class="sr-only">Home</span>' +
      "</a>"
    );
  }

  function navLinksHTML(linkClass) {
    return NAV_ITEMS.map(function (item) {
      let active = isNavActive(item.key);
      return (
        '<a class="' + esc(linkClass) + (active ? " is-active" : "") + '"' +
        ' href="' + esc(item.href) + '" data-nav="' + esc(item.key) + '"' +
        (active ? ' aria-current="page"' : "") + ">" +
        esc(item.label) +
        "</a>"
      );
    }).join("");
  }

  function headerHTML(showAnnouncement) {
    let announcement = "";
    if (showAnnouncement) {
      announcement =
        '<div class="announcement" id="announcement">' +
        '<div class="container announcement__inner">' +
        "<p>Free delivery in Cairo · code <strong>ROOTED20</strong></p>" +
        '<button type="button" class="announcement__close" data-close-announce aria-label="Dismiss announcement">' +
        icon("close") +
        "</button></div></div>";
    }

    return (
      announcement +
      '<header class="site-header" id="siteHeader">' +
      '<div class="container header-inner">' +
      brandHTML("") +
      '<nav class="primary-nav" aria-label="Primary">' +
      navLinksHTML("") +
      "</nav>" +
      '<div class="header-actions">' +
      langToggleHTML("") +
      '<button type="button" class="icon-btn" data-open-search aria-label="Search" aria-expanded="false" aria-controls="searchOverlay">' +
      icon("search") +
      "</button>" +
      '<a class="icon-btn account-link" href="login.html" data-account-link aria-label="Account">' +
      icon("user") +
      "</a>" +
      '<button type="button" class="icon-btn" data-open-cart data-cart-button aria-label="Open cart" aria-expanded="false" aria-controls="cartDrawer">' +
      icon("cart") +
      '<span class="icon-btn__badge" data-cart-count>0</span>' +
      "</button>" +
      '<a class="btn btn--primary btn--sm header-cta" href="menu.html">Order now</a>' +
      '<button type="button" class="nav-toggle" data-toggle-menu aria-label="Open menu" aria-expanded="false" aria-controls="mobileMenu">' +
      icon("menu") +
      "</button>" +
      "</div>" +
      "</div>" +
      "</header>"
    );
  }

  function footerHTML() {
    let b = brand();
    let social = b.social || {};
    let zones = Array.isArray(b.deliveryZones) ? b.deliveryZones.join(" · ") : "";

    function exploreLink(item) {
      let active = isNavActive(item.key);
      return (
        "<li><a" + (active ? ' class="is-active" aria-current="page"' : "") +
        ' href="' + esc(item.href) + '">' + esc(item.label) + "</a></li>"
      );
    }

    let explore = NAV_ITEMS.map(exploreLink).join("");

    return (
      '<footer class="site-footer">' +
      /* A page-level h2 keeps the footer column h3s in heading order on
         pages whose main content has no h2 (login, 404, legal). */
      '<h2 class="sr-only">Footer</h2>' +
      '<div class="container footer-grid">' +

      '<div class="footer-brand">' +
      brandHTML("footer-brand__word") +
      '<p class="footer-brand__blurb">Chef-crafted meals, balanced by a nutritionist and delivered across Cairo. Real food, thoughtfully grown.</p>' +
      '<form class="newsletter-form footer-newsletter" data-newsletter novalidate>' +
      '<label class="field__label" for="footer-newsletter-email">Good food, in your inbox</label>' +
      '<div class="newsletter-form__row">' +
      '<input class="input" type="email" id="footer-newsletter-email" name="email" placeholder="Email address" autocomplete="email" required>' +
      '<button type="submit" class="btn btn--primary btn--icon newsletter-form__submit" aria-label="Subscribe to newsletter">' +
      icon("arrow-right") +
      "</button>" +
      "</div>" +
      '<p class="field__help">One thoughtful email a week. No spam.</p>' +
      '<p class="field__error newsletter-message" data-newsletter-message aria-live="polite"></p>' +
      "</form>" +
      "</div>" +

      '<nav class="footer-col" aria-label="Explore">' +
      "<h3>Explore</h3>" +
      '<ul class="footer-links">' + explore + "</ul>" +
      "</nav>" +

      '<div class="footer-col">' +
      "<h3>Company</h3>" +
      '<ul class="footer-links">' +
      '<li><a href="about.html">About</a></li>' +
      '<li><a href="contact.html">Contact</a></li>' +
      '<li><a href="contact.html">Careers</a></li>' +
      '<li><a href="contact.html">Press</a></li>' +
      "</ul>" +
      "</div>" +

      '<div class="footer-col footer-contact">' +
      "<h3>Visit</h3>" +
      "<address>" +
      '<p><span aria-hidden="true">' + icon("map-pin") + "</span> " + esc(b.address || "") + "</p>" +
      (zones ? '<p class="muted">Delivering to ' + esc(zones) + "</p>" : "") +
      '<p><span aria-hidden="true">' + icon("clock") + "</span> " + esc(b.hours || "") + "</p>" +
      '<p><span aria-hidden="true">' + icon("phone") + '</span> <a href="' + esc(telHref(b.phone)) + '">' + esc(b.phone || "") + "</a></p>" +
      '<p><span aria-hidden="true">' + icon("mail") + '</span> <a href="mailto:' + esc(b.email || "") + '">' + esc(b.email || "") + "</a></p>" +
      "</address>" +
      "</div>" +

      "</div>" +

      '<div class="container footer-bottom">' +
      '<p class="footer-note">© 2026 Verdant · ' +
      '<a href="privacy.html">Privacy</a> · <a href="terms.html">Terms</a> · Made in Cairo.' +
      "</p>" +
      langToggleHTML("lang-switch--footer") +
      '<div class="footer-social">' +
      '<a href="' + esc(socialHref(social.instagram)) + '" aria-label="Verdant on Instagram" target="_blank" rel="noopener">' + icon("instagram") + "</a>" +
      '<a href="' + esc(socialHref(social.facebook)) + '" aria-label="Verdant on Facebook" target="_blank" rel="noopener">' + icon("facebook") + "</a>" +
      '<a href="' + esc(socialHref(social.tiktok)) + '" aria-label="Verdant on TikTok" target="_blank" rel="noopener">' + icon("tiktok") + "</a>" +
      "</div>" +
      "</div>" +

      '<div class="footer-wordmark" aria-hidden="true">verdant</div>' +
      "</footer>"
    );
  }

  function mobileHTML() {
    let b = brand();
    let links = NAV_ITEMS.map(function (item) {
      let active = isNavActive(item.key);
      return (
        '<a class="mobile-menu__link' + (active ? " is-active" : "") + '"' +
        ' href="' + esc(item.href) + '" data-nav="' + esc(item.key) + '"' +
        (active ? ' aria-current="page"' : "") + ">" +
        "<span>" + esc(item.label) + "</span>" +
        '<span class="mobile-menu__link-icon" aria-hidden="true">' + icon("arrow-up-right") + "</span>" +
        "</a>"
      );
    }).join("");

    return (
      '<div class="mobile-menu" id="mobileMenu" aria-hidden="true">' +
      '<div class="nav-scrim" data-close-menu aria-hidden="true"></div>' +
      '<div class="mobile-menu__panel" role="dialog" aria-modal="true" aria-labelledby="mobile-menu-title" tabindex="-1">' +
      '<div class="mobile-menu__head">' +
      brandHTML("") +
      '<span class="sr-only" id="mobile-menu-title">Menu</span>' +
      '<button type="button" class="icon-btn mobile-menu__close" data-close-menu aria-label="Close menu">' +
      icon("close") +
      "</button>" +
      "</div>" +
      '<nav class="mobile-menu__nav" aria-label="Mobile">' + links + "</nav>" +
      '<div class="mobile-menu__actions">' +
      '<a class="mobile-menu__link" href="login.html" data-account-link aria-label="Account">' +
      '<span data-account-icon aria-hidden="true">' + icon("user") + "</span>" +
      '<span data-account-label>Account</span>' +
      "</a>" +
      '<button type="button" class="mobile-menu__link" data-open-cart>' +
      '<span aria-hidden="true">' + icon("cart") + "</span>" +
      "<span>Basket</span>" +
      '<span class="mobile-menu__count" data-cart-count>0</span>' +
      "</button>" +
      '<button type="button" class="mobile-menu__link" data-open-search>' +
      '<span aria-hidden="true">' + icon("search") + "</span>" +
      "<span>Search</span>" +
      "</button>" +
      langToggleMobileHTML() +
      '<a class="btn btn--primary btn--block" href="menu.html">Order now</a>' +
      "</div>" +
      '<div class="mobile-menu__foot">' +
      '<p class="mobile-menu__note"><span aria-hidden="true">' + icon("truck") + "</span> <span>Free delivery over " + esc(formatEGP(FREE_DELIVERY_THRESHOLD)) + " in Cairo</span></p>" +
      '<p><a href="' + esc(telHref(b.phone)) + '"><span aria-hidden="true">' + icon("phone") + "</span> " + esc(b.phone || "") + "</a></p>" +
      '<p><a href="mailto:' + esc(b.email || "") + '"><span aria-hidden="true">' + icon("mail") + "</span> " + esc(b.email || "") + "</a></p>" +
      "</div>" +
      "</div>" +
      "</div>"
    );
  }

  function cartShellHTML() {
    return (
      '<div class="drawer" id="cartDrawer" aria-hidden="true">' +
      '<div class="drawer__scrim" data-close-drawer></div>' +
      '<div class="drawer__panel" role="dialog" aria-modal="true" aria-labelledby="cart-drawer-title" tabindex="-1">' +
      '<div class="drawer__head">' +
      '<h2 id="cart-drawer-title">Your basket <span class="drawer__count" data-cart-drawer-count>(0)</span></h2>' +
      '<button type="button" class="icon-btn drawer-close" data-close-drawer aria-label="Close basket">' +
      icon("close") +
      "</button>" +
      "</div>" +
      '<div class="drawer__body" data-cart-body></div>' +
      '<div class="drawer__foot" data-cart-foot></div>' +
      "</div>" +
      "</div>"
    );
  }

  function searchShellHTML() {
    return (
      '<div class="search-overlay" id="searchOverlay" aria-hidden="true">' +
      '<div class="search-panel" role="dialog" aria-modal="true" aria-labelledby="search-title" tabindex="-1">' +
      '<h2 class="sr-only" id="search-title">Search Verdant</h2>' +
      '<div class="search-field">' +
      '<span class="search-field__icon" aria-hidden="true">' + icon("search") + "</span>" +
      '<label class="sr-only" for="verdant-search-input">Search meals, recipes and journal articles</label>' +
      '<input class="input search-field__input" id="verdant-search-input" data-search-input type="search" placeholder="Search meals, recipes, journal…" autocomplete="off" spellcheck="false" aria-controls="search-results" aria-autocomplete="list">' +
      "<span class=\"search-field__hint\" aria-hidden=\"true\"><span class=\"kbd\">Esc</span></span>" +
      '<button type="button" class="icon-btn search-close" data-close-search aria-label="Close search">' + icon("close") + "</button>" +
      "</div>" +
      '<p class="search-hint muted">Search meals, recipes and articles · <span class="kbd">↑</span> <span class="kbd">↓</span> to move · <span class="kbd">Enter</span> to open</p>' +
      '<div class="search-results" id="search-results" data-search-results role="listbox" aria-label="Search results"></div>' +
      '<div class="search-foot muted" data-search-foot></div>' +
      "</div>" +
      "</div>"
    );
  }

  /* ------------------------------------------------------------------ */
  /* Announcement                                                        */
  /* ------------------------------------------------------------------ */

  function announcementDismissed() {
    try {
      let v = window.sessionStorage.getItem(ANNOUNCE_KEY);
      return !!v && v !== "0";
    } catch (err) {
      return false;
    }
  }

  function dismissAnnouncement(button) {
    let bar = button ? closest(button, ".announcement") : qs("#announcement");
    if (!bar) return;
    try {
      window.sessionStorage.setItem(ANNOUNCE_KEY, "1");
    } catch (err) { /* session storage unavailable; dismiss for this view */ }

    if (button) {
      button.classList.add("is-leaving");
      button.style.transition = "transform 200ms ease, opacity 200ms ease";
      button.style.transform = "rotate(90deg) scale(0.8)";
      button.style.opacity = "0";
    }
    bar.classList.add("is-leaving");

    let finish = function () {
      if (bar.parentNode) bar.parentNode.removeChild(bar);
    };
    if (prefersReducedMotion()) {
      finish();
      return;
    }
    bar.style.transition = "opacity 200ms ease, transform 200ms ease";
    bar.style.opacity = "0";
    bar.style.transform = "translateY(-6px)";
    window.setTimeout(finish, 210);
  }

  /* ------------------------------------------------------------------ */
  /* Account + cart badge refresh                                        */
  /* ------------------------------------------------------------------ */

  function refreshAccount() {
    let user = currentUser();
    let first = user ? firstNameOf(user.name) : "";
    let initials = user ? initialsOf(user.name) : "";

    qsa("[data-account-link]").forEach(function (link) {
      if (user) {
        link.setAttribute("href", "dashboard.html");
        /* Include the visible initials in the accessible name so the
           label-content-name matches in both languages. */
        let accountText = first
          ? (currentLang() === "ar" ? "الحساب لـ " + first : "Account for " + first)
          : (currentLang() === "ar" ? "الحساب" : "Your account");
        link.setAttribute(
          "aria-label",
          initials ? initials + " — " + accountText : accountText
        );
      } else {
        link.setAttribute("href", "login.html");
        link.setAttribute("aria-label", "Account");
      }

      let labelEl = qs("[data-account-label]", link);
      let iconHolder = qs("[data-account-icon]", link);
      if (labelEl) {
        labelEl.textContent = user ? (first || "Account") : "Account";
        if (iconHolder) {
          iconHolder.innerHTML = user
            ? '<span class="account-link__initials" aria-hidden="true">' + esc(initials) + "</span>"
            : icon("user");
        }
      } else if (user) {
        link.innerHTML =
          '<span class="account-link__initials" aria-hidden="true">' + esc(initials) + "</span>";
      } else {
        link.innerHTML = icon("user");
      }
    });
  }

  function refreshCartBadge() {
    let count = cartCount();
    qsa("[data-cart-count]").forEach(function (badge) {
      badge.textContent = String(count);
      badge.classList.toggle("is-empty", count === 0);
      badge.hidden = count === 0;
      if (count === 0) badge.setAttribute("aria-hidden", "true");
      else badge.removeAttribute("aria-hidden");
    });

    let label = count === 1 ? "Open cart, 1 item" : "Open cart, " + count + " items";
    qsa("[data-cart-button]").forEach(function (btn) {
      btn.setAttribute("aria-label", count ? label : "Open cart");
    });
    return count;
  }

  function syncFavorites() {
    qsa("[data-favorite]").forEach(function (el) {
      let id = el.getAttribute("data-favorite");
      if (!id) return;
      let fav = isFavoriteId(id);
      el.setAttribute("aria-pressed", fav ? "true" : "false");
      el.classList.toggle("is-active", fav);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Cart drawer                                                         */
  /* ------------------------------------------------------------------ */

  function cartDrawerEl() { return qs("#cartDrawer"); }
  function cartPanelEl() { let d = cartDrawerEl(); return d ? qs(".drawer__panel", d) : null; }

  function captureCartFocus(body) {
    let active = document.activeElement;
    if (!body || !active || !body.contains(active)) return null;
    return {
      qty: active.getAttribute("data-cart-qty"),
      id: active.getAttribute("data-id") || active.getAttribute("data-meal-id") || active.getAttribute("data-cart-remove"),
      remove: active.getAttribute("data-cart-remove"),
      openMeal: active.getAttribute("data-open-meal")
    };
  }

  function restoreCartFocus(body, saved) {
    if (!saved || !body) return;
    let target = null;
    if (saved.qty && saved.id) {
      let steppers = qsa("[data-cart-qty]", body);
      for (let i = 0; i < steppers.length; i += 1) {
        let sid = steppers[i].getAttribute("data-id") || steppers[i].getAttribute("data-meal-id");
        if (steppers[i].getAttribute("data-cart-qty") === saved.qty && sid === saved.id && !steppers[i].hasAttribute("disabled")) {
          target = steppers[i];
          break;
        }
      }
    }
    if (!target && saved.remove) {
      target = qs("[data-cart-remove]", body) || qs("[data-open-meal]", body) || qs("a[href], button:not([disabled])", body);
    }
    if (!target && saved.openMeal) {
      let names = qsa("[data-open-meal]", body);
      for (let j = 0; j < names.length; j += 1) {
        if (names[j].getAttribute("data-open-meal") === saved.openMeal) { target = names[j]; break; }
      }
    }
    if (!target) {
      let drawer = cartDrawerEl();
      target = drawer ? qs(".drawer__head [data-close-drawer], .drawer-close", drawer) : null;
    }
    if (target) focusElement(target);
  }

  function cartLineHTML(line) {
    let id = String(line.id || "");
    let name = String(line.name || "Meal");
    let qty = clamp(Number(line.qty) || 1, 1, 10);
    let price = Number(line.price) || 0;
    let lineTotal = typeof line.lineTotal === "number" ? line.lineTotal : price * qty;
    let meta = formatEGP(price) + " each";
    if (line.kcal) meta += " · " + esc(line.kcal) + " kcal";

    let media = line.image
      ? '<div class="cart-line__media"><img src="' + esc(line.image) + '" alt="' + esc(name) + '" width="160" height="120" loading="lazy" decoding="async"></div>'
      : '<div class="cart-line__media cart-line__media--empty" aria-hidden="true">' + icon("bowl") + "</div>";

    return (
      '<article class="cart-line" data-cart-line="' + esc(id) + '">' +
      media +
      '<div class="cart-line__body">' +
      '<h3 class="cart-line__title">' +
      '<button type="button" class="cart-line__name" data-open-meal="' + esc(id) + '">' + esc(name) + "</button>" +
      "</h3>" +
      '<p class="cart-line__meta muted">' + meta + "</p>" +
      '<div class="cart-line__actions">' +
      '<div class="qty" aria-label="Quantity for ' + esc(name) + '">' +
      '<button type="button" class="qty__btn" data-cart-qty="decrease" data-id="' + esc(id) + '" data-meal-id="' + esc(id) + '" aria-label="Decrease quantity of ' + esc(name) + '"' + (qty <= 1 ? " disabled" : "") + ">" + icon("minus") + "</button>" +
      '<span class="qty__value" aria-live="polite">' + esc(qty) + "</span>" +
      '<button type="button" class="qty__btn" data-cart-qty="increase" data-id="' + esc(id) + '" data-meal-id="' + esc(id) + '" aria-label="Increase quantity of ' + esc(name) + '"' + (qty >= 10 ? " disabled" : "") + ">" + icon("plus") + "</button>" +
      "</div>" +
      '<span class="price cart-line__total">' + esc(formatEGP(lineTotal)) + "</span>" +
      '<button type="button" class="icon-btn cart-line__remove" data-cart-remove="' + esc(id) + '" aria-label="Remove ' + esc(name) + ' from basket">' + icon("trash") + "</button>" +
      "</div>" +
      "</div>" +
      "</article>"
    );
  }

  function renderCart() {
    let drawer = cartDrawerEl();
    if (!drawer) return;
    let body = qs("[data-cart-body]", drawer) || qs(".drawer__body", drawer);
    let foot = qs("[data-cart-foot]", drawer) || qs(".drawer__foot", drawer);
    let countEl = qs("[data-cart-drawer-count]", drawer);
    if (!body || !foot) return;

    let savedFocus = cartOpen ? captureCartFocus(body) : null;
    let lines = cartDetailed();
    let count = lines.reduce(function (sum, line) { return sum + (Number(line.qty) || 0); }, 0);
    if (countEl) countEl.textContent = "(" + count + ")";

    if (!lines.length) {
      body.innerHTML =
        '<div class="cart-empty empty-state">' +
        '<span class="cart-empty__icon" aria-hidden="true">' + icon("cart") + "</span>" +
        "<h3>Your basket is empty</h3>" +
        "<p>Add a few good things from the menu and they will show up here.</p>" +
        '<a class="btn btn--primary" href="menu.html" data-close-drawer>Browse the menu</a>' +
        "</div>";
      foot.innerHTML = "";
      foot.hidden = true;
      foot.classList.add("is-hidden");
    } else {
      foot.hidden = false;
      foot.classList.remove("is-hidden");
      body.innerHTML = lines.map(cartLineHTML).join("");

      let totals = cartTotals();
      let subtotal = typeof totals.subtotal === "number" ? totals.subtotal : cartSubtotal(lines);
      let threshold = Number(totals.freeThreshold) || FREE_DELIVERY_THRESHOLD;
      let remaining = typeof totals.remainingForFree === "number"
        ? totals.remainingForFree
        : Math.max(0, threshold - subtotal);
      let percent = threshold > 0 ? clamp(Math.round((subtotal / threshold) * 100), 0, 100) : 100;
      let progressText = remaining > 0
        ? esc(formatEGP(remaining)) + " away from free delivery"
        : "Free delivery unlocked";

      foot.innerHTML =
        '<div class="cart-progress free-ship">' +
        '<p class="cart-progress__text" role="status">' + progressText + "</p>" +
        '<div class="cart-progress__track free-ship__track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + esc(percent) + '" aria-label="Free delivery progress">' +
        '<span class="cart-progress__bar free-ship__bar" style="width:' + esc(percent) + '%"></span>' +
        "</div>" +
        "</div>" +
        '<div class="summary-row drawer-subtotal"><span>Subtotal</span><span class="price">' + esc(formatEGP(subtotal)) + "</span></div>" +
        '<p class="muted drawer-note">Delivery calculated at checkout.</p>' +
        '<div class="drawer__actions">' +
        '<a class="btn btn--secondary btn--block" href="cart.html">View basket</a>' +
        '<a class="btn btn--primary btn--block" href="cart.html#checkout">Checkout</a>' +
        "</div>";
    }

    refreshCartBadge();
    if (savedFocus) restoreCartFocus(body, savedFocus);
  }

  function setCartButtonsExpanded(expanded) {
    qsa("[data-open-cart]").forEach(function (el) {
      if (el.hasAttribute("aria-controls") || el.getAttribute("data-cart-button") !== null) {
        el.setAttribute("aria-expanded", expanded ? "true" : "false");
      }
    });
  }

  function openCart(trigger) {
    let drawer = cartDrawerEl();
    if (!drawer || cartOpen) {
      if (drawer && cartOpen) focusElement(qs(".drawer-close, button[data-close-drawer]", drawer));
      return;
    }
    // Close sibling overlays first (without restoring their focus).
    if (searchOpen) closeSearch({ restoreFocus: false });
    if (mobileOpen) closeMobile({ restoreFocus: false });

    let insideMobile = trigger ? closest(trigger, "#mobileMenu .mobile-menu__panel, .mobile-menu__panel, #mobileMenu") : null;
    cartTrigger = insideMobile ? qs("[data-toggle-menu]") : (trigger || document.activeElement);

    renderCart();
    cartOpen = true;
    setInert(drawer, false);
    drawer.classList.add("is-open");
    setCartButtonsExpanded(true);
    acquireScrollLock();
    focusElement(qs(".drawer-close, button[data-close-drawer]", drawer) || cartPanelEl());
  }

  function closeCart(options) {
    if (!cartOpen) return;
    let opts = options || {};
    let drawer = cartDrawerEl();
    cartOpen = false;
    if (drawer) {
      drawer.classList.remove("is-open");
      // Restore focus before hiding the drawer from assistive tech.
      if (opts.restoreFocus !== false) restoreFocus(cartTrigger, qs("[data-cart-button]"));
      setInert(drawer, true);
    } else if (opts.restoreFocus !== false) {
      restoreFocus(cartTrigger, null);
    }
    setCartButtonsExpanded(false);
    releaseScrollLock();
    cartTrigger = null;
  }

  /* ------------------------------------------------------------------ */
  /* Mobile menu                                                         */
  /* ------------------------------------------------------------------ */

  function mobileMenuEl() { return qs("#mobileMenu"); }

  function setMenuButtonsExpanded(expanded) {
    qsa("[data-toggle-menu]").forEach(function (btn) {
      btn.setAttribute("aria-expanded", expanded ? "true" : "false");
      btn.setAttribute("aria-label", expanded ? "Close menu" : "Open menu");
    });
  }

  function openMobile(trigger) {
    let menu = mobileMenuEl();
    if (!menu || mobileOpen) return;
    if (searchOpen) closeSearch({ restoreFocus: false });
    if (cartOpen) closeCart({ restoreFocus: false });

    mobileTrigger = trigger || document.activeElement;
    mobileOpen = true;
    setInert(menu, false);
    menu.classList.add("is-open");
    let scrim = qs(".nav-scrim", menu);
    if (scrim) scrim.classList.add("is-open");
    setMenuButtonsExpanded(true);
    acquireScrollLock();
    focusElement(qs("button[data-close-menu]", menu) || qs(".mobile-menu__close", menu) || qs(".mobile-menu__panel", menu));
  }

  function closeMobile(options) {
    if (!mobileOpen) return;
    let opts = options || {};
    let menu = mobileMenuEl();
    mobileOpen = false;
    if (menu) {
      menu.classList.remove("is-open");
      let scrim = qs(".nav-scrim", menu);
      if (scrim) scrim.classList.remove("is-open");
      if (opts.restoreFocus !== false) restoreFocus(mobileTrigger, qs("[data-toggle-menu]"));
      setInert(menu, true);
    } else if (opts.restoreFocus !== false) {
      restoreFocus(mobileTrigger, null);
    }
    setMenuButtonsExpanded(false);
    releaseScrollLock();
    mobileTrigger = null;
  }

  function toggleMobile(trigger) {
    if (mobileOpen) closeMobile();
    else openMobile(trigger);
  }

  /* ------------------------------------------------------------------ */
  /* Global search                                                       */
  /* ------------------------------------------------------------------ */

  function searchOverlayEl() { return qs("#searchOverlay"); }
  function searchInputEl() { return qs("[data-search-input]"); }
  function searchResultsEl() { return qs("[data-search-results]"); }

  function setSearchButtonsExpanded(expanded) {
    qsa("[data-open-search]").forEach(function (el) {
      if (el.hasAttribute("aria-controls")) el.setAttribute("aria-expanded", expanded ? "true" : "false");
    });
  }

  function searchHaystack(item, kind) {
    let parts = [];
    function push(v) {
      if (v === null || v === undefined) return;
      if (Array.isArray(v)) v.forEach(push);
      else parts.push(String(v));
    }
    if (kind === "meals") {
      push(item.name); push(item.category); push(item.diets); push(item.description);
      push(item.ingredients); push(item.id); push(item.badge);
    } else if (kind === "recipes") {
      push(item.name); push(item.category); push(item.tags); push(item.description); push(item.id);
      if (Array.isArray(item.ingredients)) {
        item.ingredients.forEach(function (ing) {
          if (ing && typeof ing === "object") push(ing.item);
          else push(ing);
        });
      }
    } else {
      push(item.title); push(item.excerpt); push(item.category); push(item.author); push(item.id);
    }
    return parts.join(" ").toLowerCase();
  }

  function searchTitle(item, kind) {
    return kind === "articles" ? (item.title || "") : (item.name || "");
  }

  function scoreItem(item, kind, tokens, phrase) {
    let title = String(searchTitle(item, kind) || "").toLowerCase();
    let haystack = searchHaystack(item, kind);
    let score = 0;
    let nameHits = 0;
    tokens.forEach(function (token) {
      if (title.indexOf(token) !== -1) { score += 5; nameHits += 1; }
      else if (haystack.indexOf(token) !== -1) { score += 2; }
    });
    if (phrase && title.indexOf(phrase) !== -1) score += 5;
    if (phrase && haystack.indexOf(phrase) !== -1) score += 2;
    return { item: item, kind: kind, score: score, nameHits: nameHits };
  }

  function collectSearchResults(query) {
    let phrase = String(query || "").trim().toLowerCase();
    if (!phrase) return [];
    let tokens = phrase.split(/\s+/).filter(Boolean);
    let data = getData();
    let groups = [
      { kind: "meals", items: data.meals },
      { kind: "recipes", items: data.recipes },
      { kind: "articles", items: data.articles }
    ];
    let matched = [];
    groups.forEach(function (group) {
      group.items.forEach(function (item) {
        let haystack = searchHaystack(item, group.kind);
        let every = tokens.every(function (token) { return haystack.indexOf(token) !== -1; });
        if (!every) return;
        matched.push(scoreItem(item, group.kind, tokens, phrase));
      });
    });
    matched.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return String(searchTitle(a.item, a.kind)).localeCompare(String(searchTitle(b.item, b.kind)));
    });
    return matched.slice(0, SEARCH_LIMIT);
  }

  function searchResultMeta(entry) {
    let item = entry.item;
    if (entry.kind === "meals") {
      let parts = [];
      if (item.category) parts.push(capitalize(item.category));
      if (item.kcal) parts.push(item.kcal + " kcal");
      if (item.time) parts.push(item.time + " min");
      return parts.join(" · ");
    }
    if (entry.kind === "recipes") {
      let rParts = [];
      if (item.category) rParts.push(capitalize(item.category));
      if (item.time) rParts.push(item.time + " min");
      if (item.kcal) rParts.push(item.kcal + " kcal");
      return rParts.join(" · ");
    }
    let aParts = [];
    if (item.category) aParts.push(String(item.category));
    if (item.readTime) aParts.push(item.readTime + " min read");
    return aParts.join(" · ");
  }

  function searchResultHref(entry) {
    let id = encodeURIComponent(String(entry.item.id || ""));
    if (entry.kind === "meals") return "menu.html?meal=" + id;
    if (entry.kind === "recipes") return "recipes.html?recipe=" + id;
    return "journal.html#article-" + id;
  }

  function searchResultIcon(kind) {
    if (kind === "meals") return "bowl";
    if (kind === "recipes") return "chef";
    return "leaf";
  }

  function searchResultHTML(entry, index) {
    let item = entry.item;
    let title = searchTitle(item, entry.kind);
    let thumb = item.image
      ? '<span class="search-result__thumb"><img src="' + esc(item.image) + '" alt="" width="96" height="96" loading="lazy" decoding="async"></span>'
      : '<span class="search-result__thumb search-result__thumb--empty" aria-hidden="true">' + icon(searchResultIcon(entry.kind)) + "</span>";

    return (
      '<a class="search-result" href="' + esc(searchResultHref(entry)) + '"' +
      ' role="option" id="search-result-' + index + '" aria-selected="false" data-search-result>' +
      thumb +
      '<span class="search-result__body">' +
      '<span class="search-result__title">' + esc(title) + "</span>" +
      '<span class="search-result__meta muted">' + esc(searchResultMeta(entry)) + "</span>" +
      "</span>" +
      "</a>"
    );
  }

  function suggestionChipsHTML() {
    return (
      '<div class="cluster search-suggestions">' +
      CATEGORY_SUGGESTIONS.map(function (s) {
        return '<a class="chip" href="' + esc(s.href) + '">' + esc(s.label) + "</a>";
      }).join("") +
      "</div>"
    );
  }

  function setSelectedResult(index) {
    let results = qsa(".search-result", searchResultsEl());
    let input = searchInputEl();
    if (!results.length) {
      if (input) input.removeAttribute("aria-activedescendant");
      return null;
    }
    let wrapped = ((index % results.length) + results.length) % results.length;
    results.forEach(function (el, i) {
      let selected = i === wrapped;
      el.classList.toggle("is-selected", selected);
      el.setAttribute("aria-selected", selected ? "true" : "false");
    });
    let chosen = results[wrapped];
    if (input) {
      if (chosen.id) input.setAttribute("aria-activedescendant", chosen.id);
      else input.removeAttribute("aria-activedescendant");
    }
    safeCall(function () {
      if (chosen.scrollIntoView) chosen.scrollIntoView({ block: "nearest" });
    });
    return chosen;
  }

  function selectedResultIndex() {
    let results = qsa(".search-result", searchResultsEl());
    for (let i = 0; i < results.length; i += 1) {
      if (results[i].classList.contains("is-selected")) return i;
    }
    return -1;
  }

  function renderSearch(query) {
    let resultsEl = searchResultsEl();
    let footEl = qs("[data-search-foot]");
    let input = searchInputEl();
    if (!resultsEl) return;

    let raw = String(query === null || query === undefined ? (input ? input.value : "") : query);
    let trimmed = raw.trim();

    if (!trimmed) {
      resultsEl.innerHTML =
        '<div class="search-empty">' +
        "<p><strong>Start typing to search</strong></p>" +
        '<p class="muted">Try “bowl”, “salmon” or “protein”.</p>' +
        suggestionChipsHTML() +
        "</div>";
      if (footEl) footEl.innerHTML = "";
      if (input) input.removeAttribute("aria-activedescendant");
      return;
    }

    let results = collectSearchResults(trimmed);
    if (!results.length) {
      resultsEl.innerHTML =
        '<div class="search-empty">' +
        "<p><strong>No results for “" + esc(trimmed) + "”</strong></p>" +
        '<p class="muted">Try a different word, or browse by category.</p>' +
        suggestionChipsHTML() +
        '<p><a class="link-arrow" href="menu.html?q=' + esc(encodeURIComponent(trimmed)) + '">Browse the menu ' +
        '<span aria-hidden="true">' + icon("arrow-right") + "</span></a></p>" +
        "</div>";
      if (footEl) {
        footEl.innerHTML =
          '<a href="menu.html?q=' + esc(encodeURIComponent(trimmed)) + '">View all in menu</a>';
      }
      if (input) input.removeAttribute("aria-activedescendant");
      return;
    }

    let order = [
      { kind: "meals", label: "Meals" },
      { kind: "recipes", label: "Recipes" },
      { kind: "articles", label: "Journal" }
    ];
    let counter = 0;
    let html = "";
    order.forEach(function (group) {
      let inGroup = results.filter(function (r) { return r.kind === group.kind; });
      if (!inGroup.length) return;
      let groupId = "search-group-" + group.kind;
      html +=
        '<div class="search-group" role="group" aria-labelledby="' + groupId + '">' +
        '<h3 class="search-group__title" id="' + groupId + '">' + esc(group.label) + "</h3>";
      inGroup.forEach(function (entry) {
        html += searchResultHTML(entry, counter);
        counter += 1;
      });
      html += "</div>";
    });
    resultsEl.innerHTML = html;

    if (footEl) {
      footEl.innerHTML =
        '<a href="menu.html?q=' + esc(encodeURIComponent(trimmed)) + '">View all in menu</a>' +
        ' <span aria-hidden="true">·</span> <span class="muted">' + esc(results.length) + " result" + (results.length === 1 ? "" : "s") + "</span>";
    }
    setSelectedResult(0);
  }

  function scheduleSearchRender() {
    let u = ui();
    if (typeof u.debounce === "function") {
      if (!searchDebounced) {
        let created = safeCall(function () {
          return u.debounce(function () {
            let input = searchInputEl();
            if (input && searchOpen) renderSearch(input.value);
          }, 120);
        });
        if (typeof created === "function") searchDebounced = created;
      }
      if (searchDebounced) {
        searchDebounced();
        return;
      }
    }
    // Local fallback debounce.
    if (scheduleSearchRender._timer) window.clearTimeout(scheduleSearchRender._timer);
    scheduleSearchRender._timer = window.setTimeout(function () {
      let input = searchInputEl();
      if (input && searchOpen) renderSearch(input.value);
    }, 120);
  }

  function openSearch(trigger) {
    let overlay = searchOverlayEl();
    if (!overlay) return;
    if (searchOpen) {
      focusElement(searchInputEl());
      return;
    }
    if (cartOpen) closeCart({ restoreFocus: false });
    if (mobileOpen) closeMobile({ restoreFocus: false });

    searchTrigger = trigger || document.activeElement;
    searchOpen = true;
    setInert(overlay, false);
    overlay.classList.add("is-open");
    setSearchButtonsExpanded(true);
    acquireScrollLock();

    let input = searchInputEl();
    if (input) {
      input.value = "";
      renderSearch("");
      focusElement(input);
    }
  }

  function closeSearch(options) {
    if (!searchOpen) return;
    let opts = options || {};
    let overlay = searchOverlayEl();
    searchOpen = false;
    if (overlay) {
      overlay.classList.remove("is-open");
      if (opts.restoreFocus !== false) restoreFocus(searchTrigger, qs("[data-open-search]"));
      setInert(overlay, true);
    } else if (opts.restoreFocus !== false) {
      restoreFocus(searchTrigger, null);
    }
    setSearchButtonsExpanded(false);
    releaseScrollLock();
    searchTrigger = null;
  }

  /* ------------------------------------------------------------------ */
  /* Scroll: header state, progress bar, back-to-top                     */
  /* ------------------------------------------------------------------ */

  function siteHeaderEl() { return qs("#siteHeader") || qs(".site-header"); }

  function scrollProgressSpan() {
    return qs(".scroll-progress span");
  }

  function updateScrollState() {
    let y = window.scrollY || window.pageYOffset || 0;
    let header = siteHeaderEl();
    if (header) header.classList.toggle("is-scrolled", y > SCROLLED_AT);

    let span = scrollProgressSpan();
    if (span) {
      let doc = document.documentElement;
      let max = (doc.scrollHeight - window.innerHeight) || 0;
      let pct = max > 0 ? clamp((y / max) * 100, 0, 100) : 0;
      span.style.width = pct + "%";
    }

    let backTop = qs(".back-to-top[data-verdant-backtop]");
    if (backTop) {
      let show = y > BACKTOP_AT;
      backTop.classList.toggle("is-visible", show);
      backTop.tabIndex = show ? 0 : -1;
      if (show) backTop.removeAttribute("aria-hidden");
      else backTop.setAttribute("aria-hidden", "true");
    }
  }

  function scheduleScrollUpdate() {
    if (scrollTicking) return;
    scrollTicking = true;
    let run = function () {
      scrollTicking = false;
      updateScrollState();
    };
    if (typeof window.requestAnimationFrame === "function") window.requestAnimationFrame(run);
    else run();
  }

  function ensureScrollProgress() {
    let existing = qs(".scroll-progress");
    if (existing) {
      let span = qs("span", existing);
      if (span) span.setAttribute("data-verdant-scroll-progress", "layout");
      return;
    }
    let wrap = document.createElement("div");
    wrap.className = "scroll-progress";
    wrap.setAttribute("aria-hidden", "true");
    wrap.innerHTML = "<span></span>";
    if (document.body) document.body.insertBefore(wrap, document.body.firstChild);
  }

  function ensureBackToTop() {
    if (qs(".back-to-top[data-verdant-backtop]")) return qs(".back-to-top[data-verdant-backtop]");
    if (!document.body) return null;
    let btn = document.createElement("button");
    btn.type = "button";
    btn.className = "back-to-top";
    btn.setAttribute("data-verdant-backtop", "");
    btn.setAttribute("aria-label", "Back to top");
    btn.setAttribute("aria-hidden", "true");
    btn.tabIndex = -1;
    btn.innerHTML = icon("arrow-up-right", "back-to-top__icon") + '<span class="sr-only">Back to top</span>';
    btn.addEventListener("click", function () {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: prefersReducedMotion() ? "auto" : "smooth"
      });
    });
    document.body.appendChild(btn);
    return btn;
  }

  function headerHeight() {
    let header = siteHeaderEl();
    let total = 0;
    if (header) total += header.getBoundingClientRect().height || header.offsetHeight || 0;
    let bar = qs("#announcement");
    if (bar && bar.parentNode) total += bar.getBoundingClientRect().height || bar.offsetHeight || 0;
    return Math.round(total);
  }

  /* ------------------------------------------------------------------ */
  /* Newsletter                                                          */
  /* ------------------------------------------------------------------ */

  let EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function newsletterMessageEl(form) {
    let msg = qs("[data-newsletter-message], .newsletter-message, .field__error", form);
    if (msg) return msg;
    msg = document.createElement("p");
    msg.className = "field__error newsletter-message";
    msg.setAttribute("data-newsletter-message", "");
    msg.setAttribute("aria-live", "polite");
    form.appendChild(msg);
    return msg;
  }

  function setNewsletterMessage(form, text, isError) {
    let msg = newsletterMessageEl(form);
    if (!msg) return;
    msg.textContent = text || "";
    msg.classList.toggle("is-error", !!isError);
    msg.classList.toggle("is-success", !isError && !!text);
    let input = qs('input[type="email"], input[name="email"], input', form);
    if (input) {
      if (isError) {
        input.setAttribute("aria-invalid", "true");
        input.classList.add("is-invalid");
      } else {
        input.removeAttribute("aria-invalid");
        input.classList.remove("is-invalid");
      }
    }
  }

  function handleNewsletterSubmit(form) {
    let input = qs('input[type="email"], input[name="email"], input', form);
    let email = input ? String(input.value || "").trim() : "";

    if (!email || !EMAIL_RE.test(email)) {
      setNewsletterMessage(form, "Please enter a valid email address.", true);
      if (input) focusElement(input);
      return false;
    }

    let s = store();
    let result;
    let called = false;
    safeCall(function () {
      if (s.newsletter && typeof s.newsletter.subscribe === "function") {
        result = s.newsletter.subscribe(email);
        called = true;
      } else if (typeof s.subscribe === "function") {
        result = s.subscribe(email);
        called = true;
      }
    });

    if (called && result && typeof result === "object" && result.ok === false) {
      setNewsletterMessage(form, String(result.error || "That email could not be subscribed. Please try again."), true);
      return false;
    }
    if (called && result === false) {
      setNewsletterMessage(form, "That email could not be subscribed. Please try again.", true);
      return false;
    }

    setNewsletterMessage(form, "You’re subscribed — welcome to Verdant.", false);
    toast("Subscribed. Welcome to Verdant.", "success");
    safeCall(function () { form.reset(); });
    // form.reset() should not resurrect an invalid marker on the cleared input.
    if (input) {
      input.removeAttribute("aria-invalid");
      input.classList.remove("is-invalid");
    }
    return true;
  }

  /* ------------------------------------------------------------------ */
  /* Global delegation                                                   */
  /* ------------------------------------------------------------------ */

  function addQtyFor(trigger) {
    let raw = trigger ? trigger.getAttribute("data-qty") : null;
    let parsed = raw ? parseInt(raw, 10) : NaN;
    if (!isNaN(parsed)) return clamp(parsed, 1, 10);

    let scope = trigger ? closest(trigger, ".modal, .modal__panel, [data-qty-root], form") : null;
    if (scope) {
      let qtyInput = qs('input[name="quantity"], input[data-qty-value], [data-qty-value]', scope);
      if (qtyInput) {
        let fromInput = parseInt(qtyInput.value || qtyInput.textContent || "", 10);
        if (!isNaN(fromInput)) return clamp(fromInput, 1, 10);
      }
      let qtyValue = qs(".qty__value", scope);
      if (qtyValue) {
        let fromText = parseInt(qtyValue.textContent || "", 10);
        if (!isNaN(fromText)) return clamp(fromText, 1, 10);
      }
    }
    return 1;
  }

  function markAdded(el) {
    if (!el || !el.classList) return;
    el.classList.add("is-added");
    let prev = addedTimers.get(el);
    if (prev) window.clearTimeout(prev);
    let timer = window.setTimeout(function () {
      el.classList.remove("is-added");
      addedTimers.delete(el);
    }, 1200);
    addedTimers.set(el, timer);
  }

  function handleAddToCart(trigger, event) {
    let id = trigger.getAttribute("data-add-to-cart");
    if (!id) return;
    let s = store();
    let added = safeCall(function () {
      return s.cart && typeof s.cart.add === "function"
        ? s.cart.add(id, addQtyFor(trigger))
        : undefined;
    });
    if (added === false) return;

    markAdded(trigger);
    toast("Added to your basket", "success");
    refreshCartBadge();
    if (!trigger.hasAttribute("data-no-drawer")) {
      openCart(trigger);
    } else {
      renderCart();
    }
    if (event && typeof event.preventDefault === "function" && trigger.tagName === "A") {
      event.preventDefault();
    }
  }

  function handleFavorite(trigger, event) {
    let id = trigger.getAttribute("data-favorite");
    if (!id) return;
    let s = store();
    let nowFav;
    safeCall(function () {
      if (s.favorites && typeof s.favorites.toggle === "function") {
        let result = s.favorites.toggle(id);
        nowFav = typeof result === "boolean" ? result : isFavoriteId(id);
      }
    });
    if (typeof nowFav !== "boolean") nowFav = isFavoriteId(id);

    qsa("[data-favorite]").forEach(function (el) {
      if (el.getAttribute("data-favorite") !== id) return;
      el.setAttribute("aria-pressed", nowFav ? "true" : "false");
      el.classList.toggle("is-active", nowFav);
    });

    toast(nowFav ? "Saved to favourites" : "Removed from favourites", nowFav ? "success" : "info");
    if (event && typeof event.preventDefault === "function") event.preventDefault();
  }

  function handleOpenMeal(trigger, event) {
    let id = trigger.getAttribute("data-open-meal");
    if (!id) return;
    let u = ui();
    if (typeof u.openMeal === "function") {
      if (event && typeof event.preventDefault === "function") event.preventDefault();
      if (cartOpen) closeCart({ restoreFocus: false });
      if (mobileOpen) closeMobile({ restoreFocus: false });
      if (searchOpen) closeSearch({ restoreFocus: false });
      safeCall(function () { u.openMeal(id); });
    }
    // Without ui.openMeal, an anchor trigger navigates via its href to
    // menu.html?meal=id; a button falls through with no default, so send
    // it there explicitly.
    else if (trigger.tagName !== "A") {
      if (event && typeof event.preventDefault === "function") event.preventDefault();
      window.location.href = "menu.html?meal=" + encodeURIComponent(id);
    }
  }

  function handleOpenRecipe(trigger, event) {
    let id = trigger.getAttribute("data-open-recipe");
    if (!id) return;
    let u = ui();
    if (typeof u.openRecipe === "function") {
      if (event && typeof event.preventDefault === "function") event.preventDefault();
      if (cartOpen) closeCart({ restoreFocus: false });
      if (mobileOpen) closeMobile({ restoreFocus: false });
      if (searchOpen) closeSearch({ restoreFocus: false });
      safeCall(function () { u.openRecipe(id); });
    } else if (trigger.tagName !== "A") {
      if (event && typeof event.preventDefault === "function") event.preventDefault();
      window.location.href = "recipes.html?recipe=" + encodeURIComponent(id);
    }
  }

  function handleCartQty(trigger) {
    let drawer = closest(trigger, "#cartDrawer, .drawer");
    if (!drawer) return; // The cart page owns its own steppers.
    let id = trigger.getAttribute("data-id") || trigger.getAttribute("data-meal-id");
    if (!id) return;
    let direction = trigger.getAttribute("data-cart-qty");
    let increase = direction === "increase" || direction === "inc" || direction === "+" || direction === "plus";
    let decrease = direction === "decrease" || direction === "dec" || direction === "-" || direction === "minus";
    if (!increase && !decrease) return;

    let lines = cartDetailed();
    let current = 1;
    for (let i = 0; i < lines.length; i += 1) {
      if (lines[i].id === id) { current = Number(lines[i].qty) || 1; break; }
    }
    let next = clamp(current + (increase ? 1 : -1), 1, 10);
    let s = store();
    safeCall(function () {
      if (s.cart && typeof s.cart.setQty === "function") s.cart.setQty(id, next);
      else if (increase && s.cart && typeof s.cart.add === "function") s.cart.add(id, 1);
    });
    // The store normally emits verdant:cart-change synchronously; render
    // again as a no-op safety net if it did not change the DOM count.
    renderCart();

    // If focus was lost in the re-render (some browsers do not focus a
    // button on click), put it back on the matching stepper.
    if (cartOpen) {
      let panel = cartPanelEl();
      let active = document.activeElement;
      if (panel && (!active || active === document.body || !panel.contains(active))) {
        let steppers = qsa("[data-cart-qty]", panel);
        let target = null;
        for (let i = 0; i < steppers.length; i += 1) {
          let sid = steppers[i].getAttribute("data-id") || steppers[i].getAttribute("data-meal-id");
          if (sid === id && steppers[i].getAttribute("data-cart-qty") === direction && !steppers[i].hasAttribute("disabled")) {
            target = steppers[i];
            break;
          }
          if (!target && sid === id && !steppers[i].hasAttribute("disabled")) target = steppers[i];
        }
        if (target) focusElement(target);
      }
    }
  }

  function handleCartRemove(trigger) {
    if (!closest(trigger, "#cartDrawer, .drawer")) return;
    let id = trigger.getAttribute("data-cart-remove");
    if (!id) return;
    let s = store();
    safeCall(function () {
      if (s.cart && typeof s.cart.remove === "function") s.cart.remove(id);
    });
    renderCart();

    if (cartOpen) {
      let panel = cartPanelEl();
      let active = document.activeElement;
      if (panel && (!active || active === document.body || !panel.contains(active))) {
        let target = qs("[data-cart-body] [data-open-meal], [data-cart-body] a[href]", panel) ||
          qs(".drawer-close, button[data-close-drawer]", panel);
        if (target) focusElement(target);
      }
    }
  }

  function onDocumentClick(event) {
    if (event.defaultPrevented) return;
    let target = event.target;
    if (!target || target.nodeType !== 1) return;

    let langToggleBtn = closest(target, "[data-lang-toggle]");
    if (langToggleBtn) {
      // VerdantI18n (i18n.js) owns the switch and its document click
      // listener runs first; only fall back here if it is unavailable,
      // so a single click can never toggle twice.
      let api = i18nApi();
      if (api && typeof api.toggle === "function") return;
      let next = currentLang() === "ar" ? "en" : "ar";
      try { window.localStorage.setItem("verdant.lang", next); } catch (err) { /* storage unavailable */ }
      window.location.reload();
      return;
    }

    let announceBtn = closest(target, "[data-close-announce]");
    if (announceBtn) {
      dismissAnnouncement(announceBtn);
      return;
    }

    let searchResult = closest(target, "a.search-result, [data-search-result]");
    if (searchResult) {
      closeSearch({ restoreFocus: false });
      return; // Allow the anchor navigation to proceed.
    }

    let closeSearchBtn = closest(target, "[data-close-search]");
    if (closeSearchBtn) {
      closeSearch();
      if (closeSearchBtn.tagName === "A" && typeof event.preventDefault === "function") event.preventDefault();
      return;
    }

    let openSearchBtn = closest(target, "[data-open-search]");
    if (openSearchBtn) {
      if (openSearchBtn.tagName === "A" && typeof event.preventDefault === "function") event.preventDefault();
      openSearch(openSearchBtn);
      return;
    }

    let cartQtyBtn = closest(target, "[data-cart-qty]");
    if (cartQtyBtn && closest(cartQtyBtn, "#cartDrawer, .drawer")) {
      handleCartQty(cartQtyBtn);
      return;
    }

    let cartRemoveBtn = closest(target, "[data-cart-remove]");
    if (cartRemoveBtn && closest(cartRemoveBtn, "#cartDrawer, .drawer")) {
      handleCartRemove(cartRemoveBtn);
      return;
    }

    let favBtn = closest(target, "[data-favorite]");
    if (favBtn) {
      handleFavorite(favBtn, event);
      return;
    }

    let addBtn = closest(target, "[data-add-to-cart]");
    if (addBtn) {
      handleAddToCart(addBtn, event);
      return;
    }

    let openCartBtn = closest(target, "[data-open-cart]");
    if (openCartBtn) {
      if (openCartBtn.tagName === "A" && typeof event.preventDefault === "function") event.preventDefault();
      openCart(openCartBtn);
      return;
    }

    let closeDrawerBtn = closest(target, "[data-close-drawer]");
    if (closeDrawerBtn) {
      closeCart();
      // Anchors (e.g. “Browse the menu” in the empty state) keep navigating.
      return;
    }

    let toggleMenuBtn = closest(target, "[data-toggle-menu]");
    if (toggleMenuBtn) {
      toggleMobile(toggleMenuBtn);
      return;
    }

    let closeMenuEl = closest(target, "[data-close-menu]");
    if (closeMenuEl) {
      // The scrim is a plain div; links with this hook should still navigate.
      closeMobile();
      if (closeMenuEl.tagName === "A" && typeof event.preventDefault === "function") event.preventDefault();
      return;
    }

    let openMealEl = closest(target, "[data-open-meal]");
    if (openMealEl) {
      handleOpenMeal(openMealEl, event);
      return;
    }

    let openRecipeEl = closest(target, "[data-open-recipe]");
    if (openRecipeEl) {
      handleOpenRecipe(openRecipeEl, event);
      return;
    }

    // Plain navigation links inside the mobile panel: close the panel
    // (without yanking focus) and let the navigation happen.
    let mobilePanel = closest(target, ".mobile-menu__panel");
    if (mobilePanel && closest(target, "a[href]")) {
      closeMobile({ restoreFocus: false });
    }
  }

  function onDocumentKeydown(event) {
    if (event.defaultPrevented) return;

    // Cmd/Ctrl+K toggles the search palette.
    if ((event.metaKey || event.ctrlKey) && !event.altKey) {
      let key = String(event.key || "").toLowerCase();
      if (key === "k") {
        event.preventDefault();
        if (searchOpen) closeSearch();
        else openSearch(document.activeElement);
        return;
      }
    }

    if (event.key === "Escape") {
      if (searchOpen) { closeSearch(); return; }
      if (cartOpen) { closeCart(); return; }
      if (mobileOpen) { closeMobile(); return; }
      return;
    }

    if (searchOpen && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      let panel = qs(".search-panel", searchOverlayEl());
      if (panel && (panel.contains(event.target) || event.target === searchInputEl())) {
        event.preventDefault();
        let current = selectedResultIndex();
        let next = event.key === "ArrowDown"
          ? (current < 0 ? 0 : current + 1)
          : (current < 0 ? 0 : current - 1);
        setSelectedResult(next);
        return;
      }
    }

    if (searchOpen && event.key === "Enter") {
      let input = searchInputEl();
      if (input && event.target === input) {
        let chosen = qsa(".search-result", searchResultsEl())[selectedResultIndex()];
        if (chosen) {
          event.preventDefault();
          let href = chosen.getAttribute("href");
          closeSearch({ restoreFocus: false });
          if (href) window.location.href = href;
          return;
        }
      }
    }

    if (event.key === "Tab") {
      if (searchOpen) {
        let sPanel = qs(".search-panel", searchOverlayEl());
        if (sPanel) trapTab(sPanel, event);
      } else if (cartOpen) {
        let cPanel = cartPanelEl();
        if (cPanel) trapTab(cPanel, event);
      } else if (mobileOpen) {
        let mPanel = qs(".mobile-menu__panel", mobileMenuEl());
        if (mPanel) trapTab(mPanel, event);
      }
    }
  }

  function onDocumentInput(event) {
    let target = event.target;
    if (!target || target.nodeType !== 1) return;

    if (target.matches && target.matches("[data-search-input], #verdant-search-input")) {
      if (searchOpen) scheduleSearchRender();
      return;
    }

    let form = target.form || closest(target, "form[data-newsletter]");
    if (form && form.hasAttribute && form.hasAttribute("data-newsletter")) {
      form.classList.remove("is-invalid");
      if (target.classList) target.classList.remove("is-invalid");
      target.removeAttribute("aria-invalid");
      let msg = qs("[data-newsletter-message]", form);
      if (msg && !target.value) msg.textContent = "";
    }
  }

  function onDocumentSubmit(event) {
    if (event.defaultPrevented) return;
    let form = event.target;
    if (!form || form.nodeType !== 1 || typeof form.hasAttribute !== "function") return;
    if (!form.hasAttribute("data-newsletter")) return;
    event.preventDefault();
    handleNewsletterSubmit(form);
  }

  function onDocumentMouseover(event) {
    if (!searchOpen) return;
    let target = event.target;
    if (!target || target.nodeType !== 1) return;
    let result = closest(target, ".search-result");
    if (!result) return;
    let results = qsa(".search-result", searchResultsEl());
    let idx = results.indexOf(result);
    if (idx !== -1 && selectedResultIndex() !== idx) setSelectedResult(idx);
  }

  function onDocumentError(event) {
    let target = event.target;
    if (!target || target.tagName !== "IMG") return;
    if (!closest(target, "#cart-root, #search-root, #cartDrawer, #searchOverlay")) return;
    let u = ui();
    if (typeof u.imageFallback === "function") {
      safeCall(function () { u.imageFallback(target); });
    } else {
      target.style.display = "none";
    }
  }

  function bindEvents() {
    if (eventsBound) return;
    eventsBound = true;

    document.addEventListener("click", onDocumentClick);
    document.addEventListener("keydown", onDocumentKeydown);
    document.addEventListener("input", onDocumentInput);
    document.addEventListener("submit", onDocumentSubmit);
    document.addEventListener("mouseover", onDocumentMouseover);
    document.addEventListener("error", onDocumentError, true);
    window.addEventListener("scroll", scheduleScrollUpdate, { passive: true });
    window.addEventListener("resize", scheduleScrollUpdate);

    document.addEventListener("verdant:cart-change", function () {
      refreshCartBadge();
      renderCart();
    });
    document.addEventListener("verdant:auth-change", function () {
      refreshAccount();
    });
    document.addEventListener("verdant:favorites-change", function () {
      syncFavorites();
    });
  }

  /* ------------------------------------------------------------------ */
  /* Injection / init                                                    */
  /* ------------------------------------------------------------------ */

  function injectInto(root, html) {
    if (!root) return false;
    if (root.getAttribute("data-verdant-layout-injected") === "true") return true;
    root.innerHTML = html;
    root.setAttribute("data-verdant-layout-injected", "true");
    return true;
  }

  function init() {
    let headerRoot = qs("#site-header");
    let footerRoot = qs("#site-footer");
    let cartRoot = qs("#cart-root");
    let searchRoot = qs("#search-root");
    let mobileRoot = qs("#mobile-root");

    if (!headerRoot && !footerRoot && !cartRoot && !searchRoot && !mobileRoot) {
      // Placeholders are not in the DOM yet; allow the DOM-ready call to retry.
      initialized = false;
      return;
    }

    if (initialized) {
      refreshAccount();
      refreshCartBadge();
      renderCart();
      syncFavorites();
      refreshLangToggles();
      updateScrollState();
      return;
    }
    initialized = true;

    // Flag the scroll-progress span as layout-owned. ui.js (loaded first)
    // may also set its width to the same value; the dataset marker lets any
    // cooperating implementation avoid binding a second handler.
    ensureScrollProgress();
    let progressSpan = scrollProgressSpan();
    if (progressSpan) progressSpan.setAttribute("data-verdant-scroll-progress", "layout");
    safeCall(function () {
      let u = ui();
      if (u && typeof u === "object") u.__layoutScrollProgress = true;
    });

    injectInto(headerRoot, headerHTML(!announcementDismissed()));
    injectInto(footerRoot, footerHTML());
    injectInto(cartRoot, cartShellHTML());
    injectInto(searchRoot, searchShellHTML());
    injectInto(mobileRoot, mobileHTML());

    // Closed overlays start inert + aria-hidden (set in markup; enforce inert).
    [cartDrawerEl(), searchOverlayEl(), mobileMenuEl()].forEach(function (el) {
      if (el) setInert(el, true);
    });

    ensureBackToTop();
    bindEvents();

    refreshAccount();
    refreshCartBadge();
    renderCart();
    syncFavorites();
    refreshLangToggles();
    updateScrollState();
  }

  function onReady(fn) {
    let u = ui();
    if (typeof u.onReady === "function") {
      let used = safeCall(function () { u.onReady(fn); return true; });
      if (used) return;
    }
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn);
    } else {
      fn();
    }
  }

  /* ------------------------------------------------------------------ */
  /* Public API                                                          */
  /* ------------------------------------------------------------------ */

  /**
   * Public shell API. All functions are safe to call before DOM ready
   * (they no-op until the shell exists) and are bound without `this` refs,
   * so they may be destructured by ui.js / page scripts.
   * @namespace VerdantLayout
   */
  window.VerdantLayout = {
    init: init,
    openCart: openCart,
    closeCart: closeCart,
    openDrawer: openCart,
    closeDrawer: closeCart,
    openSearch: openSearch,
    closeSearch: closeSearch,
    openMenu: openMobile,
    closeMenu: closeMobile,
    toggleMenu: toggleMobile,
    refreshCart: function () {
      refreshCartBadge();
      renderCart();
    },
    refreshAccount: refreshAccount,
    refreshLangToggles: refreshLangToggles,
    currentLang: currentLang,
    headerHeight: headerHeight
  };

  onReady(init);
})();
