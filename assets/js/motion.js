/*
 * Verdant — motion.js  (v3 motion & loading layer, workstream C)
 *
 * Classic script, IIFE, no dependencies, no fetch (works from file://).
 * Exposes window.VerdantMotion = { init, refresh, splash }.
 *
 * Intended wiring (done by a later agent — this file adds no tags itself):
 *   CSS: assets/css/motion.css after assets/css/i18n.css
 *   JS:  assets/js/motion.js  after the page script (defer, like the rest)
 * It also works when injected after load (used for testing): init() is
 * idempotent and refresh() rescans dynamically rendered content.
 *
 * Responsibilities and their owners elsewhere (not duplicated here):
 *   - page-enter on <main> + home hero choreography/parallax — this file
 *   - .reveal / VerdantUI.observeReveals (.is-visible) — synced, not replaced
 *   - scroll progress width + back-to-top visibility/click — layout.js
 *   - modal/drawer/search open-close transitions — layout.css / ui.js
 *   - smooth anchor scrolling + scroll-padding — base.css (shell)
 *   - language toggle reload — i18n.js (never intercepted here)
 *
 * Everything animates transform/opacity only, is gated on
 * prefers-reduced-motion, and never hides content without JS.
 */
(function () {
  "use strict";

  /* ------------------------------------------------------------------ */
  /* Constants                                                           */
  /* ------------------------------------------------------------------ */

  const SPLASH_KEY = "verdant.motion.splash";
  const SPLASH_MS = 650;         /* visible time, then fade/scale out   */
  const SPLASH_HARD_MS = 1000;   /* absolute ceiling: node always removed */
  const PAGE_MS = 320;           /* page-transition overlay in-time     */
  const LOADING_MS = 1600;       /* button loading state ceiling        */

  const LEAF_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<path fill="currentColor" stroke="none" d="M5.2 18.8C5 11.4 10.6 4.8 19.6 4.2c.5 8.9-5.9 14.7-13.3 14.9-.4 0-1.1-.1-1.1-.3Z"/>' +
    '<path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" d="M5.4 18.6c2-4.9 5.8-9 10.8-11.9"/></svg>';

  /* Never reveal-animate inside overlays/dialogs or this layer's own nodes. */
  const OVERLAY_SELECTOR =
    ".modal, .drawer, .search-overlay, .mobile-menu, .toast-root, " +
    ".motion-splash, .motion-transition, [role=\"dialog\"]";

  const REVEAL_SELECTOR = [
    ".reveal",
    ".section-head",
    ".meal-card:not(.meal-card--skeleton)",
    ".recipe-card",
    ".article-card",
    ".value-card",
    ".testimonial-card",
    ".day-card",
    ".stat",
    ".step",
    ".macro-card",
    ".dash-stat",
    ".dash-page__day",
    ".panel",
    ".calc-card",
    ".result-panel",
    ".cta-band",
    ".summary-card",
    ".auth-card",
    ".story-team-card",
    ".story-timeline__item",
    ".journal-featured",
    ".recipes-featured",
    ".cart-line",
    "h1",
    "h2"
  ].join(", ");

  const IMAGE_SHELL_SELECTOR =
    "figure, [class*=\"__media\"], [class*=\"__thumb\"], [class*=\"__img\"], " +
    "[class*=\"__avatar\"], .cart-line__media, .search-result__thumb, .slot__img";

  /* Links that open overlays instead of navigating — never transition. */
  const NO_TRANSITION_LINK =
    "[data-open-meal], [data-open-recipe], [data-open-article], " +
    "[data-open-cart], [data-open-search], [data-toggle-menu], [data-favorite]";

  /* ------------------------------------------------------------------ */
  /* State                                                               */
  /* ------------------------------------------------------------------ */

  let initialized = false;
  let eventsBound = false;
  let observer = null;
  let mutationObserver = null;
  let refreshFrame = 0;
  let pendingRoots = [];

  let splashEl = null;
  let splashTimers = [];

  let transitionEl = null;
  let transitioning = false;
  let transitionToken = 0;

  let pageEnterDone = false;
  let pageEnterTimers = [];
  let heroInEl = null;
  let heroInTimer = 0;

  let parallaxEls = []; /* [{ el, factor }] on the home hero only */
  let parallaxHeroEl = null;
  let parallaxHeroH = 0;
  let lastParallaxY = -1;

  let lastSubmitter = null;
  let lastSubmitterAt = 0;
  const loadingButtons = new Map(); /* btn -> { timer, wasDisabled } */
  const pendingTimers = new WeakMap(); /* el -> timer id */
  const pendingSet = new Set(); /* elements awaiting reveal (scroll fallback) */
  let scrollFrame = 0;

  /* ------------------------------------------------------------------ */
  /* Helpers                                                             */
  /* ------------------------------------------------------------------ */

  function safeCall(fn) {
    try {
      return fn();
    } catch (err) {
      return undefined;
    }
  }

  function prefersReducedMotion() {
    return safeCall(function () {
      return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }) || false;
  }

  function currentLang() {
    const api = (typeof window !== "undefined" && window.VerdantI18n) || null;
    if (api && typeof api.lang === "function") {
      const fromApi = safeCall(function () { return api.lang(); });
      if (fromApi === "ar" || fromApi === "en") return fromApi;
    }
    try {
      const stored = window.localStorage && window.localStorage.getItem("verdant.lang");
      if (stored === "ar" || stored === "en") return stored;
    } catch (err) { /* storage unavailable */ }
    const htmlLang = document.documentElement &&
      document.documentElement.getAttribute("lang");
    return htmlLang === "ar" ? "ar" : "en";
  }

  function qsa(selector, root) {
    const scope = root || document;
    if (!scope || typeof scope.querySelectorAll !== "function") return [];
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

  function sessionSeen() {
    try {
      return !!(window.sessionStorage &&
        window.sessionStorage.getItem(SPLASH_KEY));
    } catch (err) {
      return false;
    }
  }

  function markSessionSeen() {
    try {
      if (window.sessionStorage) window.sessionStorage.setItem(SPLASH_KEY, "1");
    } catch (err) { /* storage unavailable; splash simply may repeat */ }
  }

  function makeLeafMark(className) {
    const mark = document.createElement("span");
    mark.className = className;
    mark.setAttribute("aria-hidden", "true");
    mark.innerHTML = LEAF_SVG; /* static, trusted markup only */
    return mark;
  }

  /* ------------------------------------------------------------------ */
  /* 1. Splash screen                                                    */
  /* ------------------------------------------------------------------ */

  function removeSplash() {
    splashTimers.forEach(function (id) { window.clearTimeout(id); });
    splashTimers = [];
    const hadSplash = !!splashEl;
    if (splashEl && splashEl.parentNode) splashEl.parentNode.removeChild(splashEl);
    splashEl = null;
    /* The page enter already started in init(); this guarded call keeps
       the hard-timeout safety net without ever restarting the reveal. */
    if (hadSplash) startPageEnter(false);
  }

  function dismissSplash() {
    const el = splashEl;
    if (!el || el.classList.contains("is-leaving")) return;
    el.classList.add("is-leaving");
    el.style.pointerEvents = "none"; /* never block clicks while leaving */
    /* The page entrance already started under the splash (init); this
       call is a no-op thanks to the once-per-load guard, so the reveal
       is never restarted or delayed by the fade. */
    startPageEnter(false);
    splashTimers.push(window.setTimeout(removeSplash, 300));
  }

  /**
   * Show the splash. @param {boolean} force - bypass the once-per-session
   * guard (used by the public VerdantMotion.splash() debug entry point).
   * @returns {Element|null} The splash element, or null when skipped
   * (reduced motion, already shown this session, or no body yet).
   */
  function createSplash(force) {
    if (!document.body || splashEl) return splashEl || null;
    if (prefersReducedMotion()) return null;
    if (!force && sessionSeen()) return null;
    if (!force) markSessionSeen();

    const ar = currentLang() === "ar";
    const el = document.createElement("div");
    el.className = "motion-splash";
    el.setAttribute("aria-hidden", "true");
    /* The verdant wordmark and the pre-localised line are never translated
       by the i18n DOM engine ([data-no-i18n] is its documented skip hook). */
    el.setAttribute("data-no-i18n", "");

    const inner = document.createElement("div");
    inner.className = "motion-splash__inner";

    const word = document.createElement("span");
    word.className = "motion-splash__word";
    word.textContent = "verdant";

    const line = document.createElement("span");
    line.className = "motion-splash__line";
    line.setAttribute("aria-hidden", "true");
    const fill = document.createElement("span");
    line.appendChild(fill);

    const text = document.createElement("span");
    text.className = "motion-splash__text";
    text.textContent = ar ? "بنحضّر السفرة…" : "Setting the table…";

    inner.appendChild(makeLeafMark("motion-splash__mark"));
    inner.appendChild(word);
    inner.appendChild(line);
    inner.appendChild(text);
    el.appendChild(inner);

    /* A tap/click dismisses immediately instead of being trapped. */
    el.addEventListener("click", dismissSplash);

    document.body.appendChild(el);
    splashEl = el;

    splashTimers.push(window.setTimeout(dismissSplash, SPLASH_MS));
    splashTimers.push(window.setTimeout(removeSplash, SPLASH_HARD_MS));
    return el;
  }

  /* ------------------------------------------------------------------ */
  /* 1b. Page enter + home hero choreography + scroll parallax           */
  /* ------------------------------------------------------------------ */

  function collectParallax(hero) {
    parallaxEls = [];
    parallaxHeroEl = hero;
    parallaxHeroH = (hero && hero.offsetHeight) || 0;
    lastParallaxY = -1;
    if (!hero || typeof hero.querySelector !== "function") return;
    function add(selector, factor) {
      const el = hero.querySelector(selector);
      if (el) parallaxEls.push({ el: el, factor: factor });
    }
    add(".home-hero__plate", 0.03);
    add(".home-hero__orbit", -0.015);
    add(".home-hero__chip--top", -0.012);
    add(".home-hero__chip--bottom", -0.02);
    add(".home-hero__price-card", 0.008);
  }

  function clearParallax() {
    parallaxEls.forEach(function (item) {
      if (item.el && item.el.style) item.el.style.removeProperty("--motion-py");
    });
    lastParallaxY = -1;
  }

  /* Light hero parallax: a few px, transform-only via the --motion-py
     custom property set directly on each element (motion.css turns it
     into translateY offsets). Runs from the shared rAF scroll frame and
     only while the hero is near the viewport. No-op off the home page. */
  function updateParallax() {
    if (!parallaxEls.length || prefersReducedMotion()) return;
    const y = window.scrollY || window.pageYOffset || 0;
    if (y === lastParallaxY) return;
    lastParallaxY = y;
    if (parallaxHeroH && y > parallaxHeroH + 400) return;
    const clamped = Math.min(y, 700);
    parallaxEls.forEach(function (item) {
      if (item.el && item.el.isConnected && item.el.style) {
        item.el.style.setProperty("--motion-py", (clamped * item.factor).toFixed(1) + "px");
      }
    });
  }

  function startHeroChoreography() {
    if (heroInEl) return heroInEl;
    const hero = document.querySelector("body[data-page=\"home\"] .home-hero") ||
      document.querySelector(".home-hero");
    if (!hero) return null;
    hero.classList.add("motion-hero-in");
    heroInEl = hero;
    collectParallax(hero);
    /* Entrance animations fill to the natural state; removing the class
       afterwards hands transforms back to the float/parallax rules. */
    heroInTimer = window.setTimeout(function () {
      hero.classList.remove("motion-hero-in");
      if (heroInEl === hero) heroInEl = null;
    }, 1700);
    return hero;
  }

  /**
   * Run the <main> page-enter animation (once per load; restartable for
   * bfcache restores). init() always calls this, even under the splash,
   * so the page is already settled when the splash clears; the
   * once-per-load guard keeps dismissSplash/removeSplash from restarting
   * it. CSS keyframes fill to the natural state, so content is never
   * left hidden if cleanup fails.
   * @returns {Element|null} The <main> element, or null (reduced/no main).
   */
  function startPageEnter(restart) {
    if (!document.body || prefersReducedMotion()) return null;
    const main = document.querySelector("#main") ||
      (document.body ? document.body.querySelector("main") : null);
    if (!main) return null;
    if (pageEnterDone && !restart) return main;

    pageEnterTimers.forEach(function (id) { window.clearTimeout(id); });
    pageEnterTimers = [];

    if (restart) {
      main.classList.remove("motion-page-enter-in", "motion-page-enter");
      if (heroInTimer) window.clearTimeout(heroInTimer);
      heroInTimer = 0;
      if (heroInEl) heroInEl.classList.remove("motion-hero-in");
      heroInEl = null;
      /* Reflow so re-adding the classes restarts the keyframes. */
      void main.offsetWidth;
    }
    pageEnterDone = true;

    /* Stagger the first five direct children via --motion-enter-i. */
    const kids = main.children || [];
    const limit = Math.min(5, kids.length);
    for (let i = 0; i < limit; i += 1) {
      kids[i].style.setProperty("--motion-enter-i", String(i));
    }

    main.classList.add("motion-page-enter");
    /* Style flush so the animation starts from its first keyframe. */
    void main.offsetWidth;

    const begin = function () { main.classList.add("motion-page-enter-in"); };
    if (typeof window.requestAnimationFrame === "function") {
      window.requestAnimationFrame(begin);
    } else {
      begin();
    }
    /* rAF may be delayed in a hidden tab; guarantee the marker class. */
    pageEnterTimers.push(window.setTimeout(begin, 120));
    pageEnterTimers.push(window.setTimeout(function () {
      main.classList.remove("motion-page-enter-in", "motion-page-enter");
      pageEnterTimers = [];
    }, 900));

    startHeroChoreography();
    return main;
  }

  /* ------------------------------------------------------------------ */
  /* 2. Page transitions                                                 */
  /* ------------------------------------------------------------------ */

  function ensureTransitionEl() {
    if (transitionEl) return transitionEl;
    if (!document.body) return null;
    const el = document.createElement("div");
    el.className = "motion-transition";
    el.setAttribute("aria-hidden", "true");
    el.setAttribute("data-no-i18n", "");

    const inner = document.createElement("div");
    inner.className = "motion-transition__inner";

    const word = document.createElement("span");
    word.className = "motion-transition__word";
    word.textContent = "verdant";

    const line = document.createElement("span");
    line.className = "motion-transition__line";
    line.setAttribute("aria-hidden", "true");
    line.appendChild(document.createElement("span"));

    const text = document.createElement("span");
    text.className = "motion-transition__text";
    text.textContent = currentLang() === "ar" ? "لحظة…" : "One moment…";

    inner.appendChild(makeLeafMark("motion-transition__mark"));
    inner.appendChild(word);
    inner.appendChild(line);
    inner.appendChild(text);
    el.appendChild(inner);

    document.body.appendChild(el);
    transitionEl = el;
    return el;
  }

  function clearTransition(force) {
    if (transitioning && !force) return;
    transitionToken += 1;
    transitioning = false;
    if (transitionEl) transitionEl.classList.remove("is-active");
  }

  function startTransition(url) {
    if (transitioning || prefersReducedMotion()) return;
    const el = ensureTransitionEl();
    if (!el) {
      window.location.href = url;
      return;
    }
    transitioning = true;
    const token = transitionToken + 1;
    transitionToken = token;
    el.classList.add("is-active");
    window.setTimeout(function () {
      if (!transitioning || transitionToken !== token) return;
      window.location.href = url;
    }, PAGE_MS);
    /* Safety net: if navigation somehow never happens, never stay covered. */
    window.setTimeout(function () {
      if (transitionToken === token && transitioning) clearTransition(true);
    }, 3000);
  }

  function onDocumentClickCapture(event) {
    if (!event || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (transitioning || prefersReducedMotion()) return;

    const target = event.target;
    if (!target || target.nodeType !== 1 || typeof target.closest !== "function") return;
    const link = target.closest("a[href]");
    if (!link) return;

    /* Language toggle reloads from i18n.js — never intercept it. */
    if (link.matches("[data-lang-toggle]") || link.closest("[data-lang-toggle]")) return;
    if (link.hasAttribute("data-no-transition")) return;
    if (link.matches(NO_TRANSITION_LINK)) return;
    if (link.hasAttribute("download")) return;
    const targetAttr = link.getAttribute("target");
    if (targetAttr && targetAttr.toLowerCase() !== "_self") return;
    if (link.closest("form")) return;

    const hrefAttr = (link.getAttribute("href") || "").trim();
    if (!hrefAttr || hrefAttr.charAt(0) === "#") return;
    if (/^(mailto|tel|sms|javascript|data|blob):/i.test(hrefAttr)) return;

    let url;
    try {
      url = new URL(link.href, window.location.href);
    } catch (err) {
      return;
    }
    if (url.origin !== window.location.origin) return;
    if (!/^(https?|file):$/i.test(url.protocol)) return;
    if (!/\.html?$/i.test(url.pathname)) return;

    /* Same page (hash-only or identical URL): let the browser handle it. */
    if (url.pathname === window.location.pathname &&
        url.search === window.location.search) return;

    event.preventDefault();
    startTransition(url.href);
  }

  /* ------------------------------------------------------------------ */
  /* 3. Scroll reveals                                                   */
  /* ------------------------------------------------------------------ */

  function isSkeleton(el) {
    return Array.prototype.some.call(el.classList || [], function (cls) {
      return cls.indexOf("skeleton") !== -1;
    });
  }

  function revealNow(el) {
    pendingSet.delete(el);
    el.classList.remove("motion-pending");
    el.classList.add("motion-in");
    /* Keep the base.css .reveal system in sync for .reveal elements. */
    if (el.classList.contains("reveal")) el.classList.add("is-visible");
  }

  function revealFromObserver(el) {
    pendingSet.delete(el);
    el.classList.add("motion-in");
    if (el.classList.contains("reveal")) el.classList.add("is-visible");
    if (observer) observer.unobserve(el);
    schedulePendingCleanup(el);
  }

  /* Safety net for instant jumps (End key, scrollbar drag, find-in-page):
     IntersectionObserver only fires for elements the viewport actually
     passes through, so an element jumped over would stay pending forever.
     On scroll (rAF-throttled, only while reveals are outstanding) reveal
     anything now in view or clearly above it. This is reveal-only — the
     scroll-progress width and back-to-top stay owned by layout.js. */
  function checkPassedPending() {
    scrollFrame = 0;
    if (!pendingSet.size || prefersReducedMotion()) return;
    const vh = window.innerHeight || 0;
    const toReveal = [];
    const stale = [];
    pendingSet.forEach(function (el) {
      if (!el.isConnected) {
        stale.push(el);
        return;
      }
      const rect = el.getBoundingClientRect();
      if (rect.height > 0 &&
          (rect.bottom < -80 || (rect.top < vh * 0.95 && rect.bottom > 0))) {
        toReveal.push(el);
      }
    });
    stale.forEach(function (el) {
      pendingSet.delete(el);
      if (observer) observer.unobserve(el);
    });
    toReveal.forEach(revealFromObserver);
  }

  function runScrollFrame() {
    scrollFrame = 0;
    checkPassedPending();
    updateParallax();
  }

  function onScrollFallback() {
    if (scrollFrame) return;
    if (!pendingSet.size && !parallaxEls.length) return;
    if (typeof window.requestAnimationFrame === "function") {
      scrollFrame = window.requestAnimationFrame(runScrollFrame);
    } else {
      runScrollFrame();
    }
  }

  function onResizeFallback() {
    lastParallaxY = -1;
    if (parallaxHeroEl) {
      parallaxHeroH = parallaxHeroEl.offsetHeight || parallaxHeroH;
    }
    onScrollFallback();
  }

  function staggerIndex(el) {
    const inline = el.style && el.style.getPropertyValue("--motion-i");
    if (inline && String(inline).trim() !== "") {
      const parsed = parseInt(inline, 10);
      if (Number.isFinite(parsed)) return Math.max(0, Math.min(8, parsed));
    }
    /* Honour the site's existing --i stagger token when present. */
    const legacy = el.style && el.style.getPropertyValue("--i");
    if (legacy && String(legacy).trim() !== "") {
      const parsed = parseInt(legacy, 10);
      if (Number.isFinite(parsed)) return Math.max(0, Math.min(8, parsed));
    }
    const parent = el.parentElement;
    if (!parent) return 0;
    let index = 0;
    const siblings = parent.children || [];
    for (let i = 0; i < siblings.length; i += 1) {
      if (siblings[i] === el) break;
      if (typeof siblings[i].matches === "function" &&
          siblings[i].matches(REVEAL_SELECTOR)) {
        index += 1;
      }
    }
    return Math.min(8, index);
  }

  function schedulePendingCleanup(el) {
    const prev = pendingTimers.get(el);
    if (prev) window.clearTimeout(prev);
    const delay = staggerIndex(el) * 70;
    const timer = window.setTimeout(function () {
      pendingTimers.delete(el);
      /* Hand the element back to its own theme transitions (hover etc.). */
      if (el.classList.contains("motion-in")) el.classList.remove("motion-pending");
    }, 700 + delay);
    pendingTimers.set(el, timer);
  }

  function ensureObserver() {
    if (observer || typeof IntersectionObserver === "undefined") return observer;
    observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) revealFromObserver(entry.target);
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -8% 0px" });
    return observer;
  }

  function observeReveals(root) {
    const scope = root && root.nodeType === 1 ? root : document.body;
    if (!scope || typeof scope.querySelectorAll !== "function") return;

    const candidates = [];
    const seen = new Set();
    function consider(el) {
      if (!el || seen.has(el)) return;
      seen.add(el);
      candidates.push(el);
    }
    if (scope.nodeType === 1 && typeof scope.matches === "function" &&
        scope.matches(REVEAL_SELECTOR)) {
      consider(scope);
    }
    qsa(REVEAL_SELECTOR, scope).forEach(consider);
    if (!candidates.length) return;

    const eligible = candidates.filter(function (el) {
      if (el.classList.contains("motion-in")) return false;
      if (isSkeleton(el)) return false;
      /* Visually-hidden headings/labels (e.g. sr-only h1s) are never
         reveal targets — hiding a 1px clipped element is meaningless
         and its near-zero box may never intersect cleanly. */
      if (el.classList.contains("sr-only")) return false;
      if (typeof el.closest === "function") {
        if (el.closest(OVERLAY_SELECTOR)) return false;
        if (el.closest(".sr-only")) return false;
        if (el.closest(".home-testimonial-track")) return false;
        if (el.closest("[aria-hidden=\"true\"]")) return false;
      }
      return true;
    });
    if (!eligible.length) return;

    /* Keep the outermost candidate only: a card inside an already-pending
       panel/section-head animates once, with the panel — no double moves. */
    const eligibleSet = new Set(eligible);
    const outermost = eligible.filter(function (el) {
      let parent = el.parentElement;
      while (parent) {
        if (eligibleSet.has(parent)) return false;
        parent = parent.parentElement;
      }
      return true;
    });

    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
      outermost.forEach(revealNow);
      return;
    }

    const obs = ensureObserver();
    if (!obs) {
      outermost.forEach(revealNow);
      return;
    }

    outermost.forEach(function (el) {
      if (el.classList.contains("is-visible")) {
        /* Already revealed by VerdantUI (or hard-coded in markup): sync
           our class without ever re-hiding it. */
        el.classList.remove("motion-pending");
        el.classList.add("motion-in");
        return;
      }
      el.style.setProperty("--motion-i", String(staggerIndex(el)));
      el.classList.add("motion-pending");
      pendingSet.add(el);
      obs.observe(el);
    });
  }

  /* ------------------------------------------------------------------ */
  /* 5. Image loading fade + shell shimmer                               */
  /* ------------------------------------------------------------------ */

  function markImageLoaded(img) {
    if (!img || img.dataset.motionImgLoaded) return;
    img.dataset.motionImgLoaded = "1";
    img.classList.add("motion-img", "is-loaded");
    const shell = img.parentElement;
    if (shell && typeof shell.matches === "function" &&
        shell.matches(IMAGE_SHELL_SELECTOR)) {
      shell.classList.remove("motion-img-shell");
    }
    /* The shell found at enhance time may differ (wrapped media links);
       also clear via the stored reference when available. */
    if (img._motionShell) img._motionShell.classList.remove("motion-img-shell");
  }

  function enhanceImage(img) {
    if (!img || img.tagName !== "IMG" || img.dataset.motionImg) return;
    img.dataset.motionImg = "1";

    const isPriority =
      (img.getAttribute("fetchpriority") || "").toLowerCase() === "high" ||
      (typeof img.fetchPriority === "string" && img.fetchPriority === "high");

    const shell = img.parentElement && typeof img.parentElement.matches === "function" &&
      img.parentElement.matches(IMAGE_SHELL_SELECTOR) ? img.parentElement : null;
    if (shell) {
      img._motionShell = shell;
      shell.classList.add("motion-img-shell");
    }

    img.addEventListener("load", function () { markImageLoaded(img); });
    img.addEventListener("error", function () { markImageLoaded(img); });

    if (isPriority) {
      /* Never hide the LCP/hero image; mark loaded so no fade is queued. */
      markImageLoaded(img);
      return;
    }
    if (img.complete && img.naturalWidth > 0) {
      markImageLoaded(img);
      return;
    }
    if (img.complete && img.naturalWidth === 0 &&
        !(img.getAttribute("src") || "").trim()) {
      markImageLoaded(img);
      return;
    }
    img.classList.add("motion-img");
    if (img.complete) {
      /* Already errored before we attached (ui.js swaps in its fallback
         src on the same element, which then fires load) — show it rather
         than leaving a permanently invisible image. */
      markImageLoaded(img);
    }
  }

  function enhanceImages(root) {
    const scope = root && root.nodeType === 1 ? root : document.body;
    if (!scope || typeof scope.querySelectorAll !== "function") return;
    if (scope.tagName === "IMG") enhanceImage(scope);
    qsa("img", scope).forEach(enhanceImage);
  }

  function onImageEventCapture(event) {
    const target = event && event.target;
    if (target && target.tagName === "IMG") markImageLoaded(target);
  }

  /* ------------------------------------------------------------------ */
  /* 6. Button loading states                                            */
  /* ------------------------------------------------------------------ */

  function formHasErrors(form) {
    if (!form || typeof form.querySelector !== "function") return false;
    if (form.querySelector(".is-invalid, [aria-invalid=\"true\"]")) return true;
    const messages = qsa(".field__error, [role=\"alert\"]", form);
    for (let i = 0; i < messages.length; i += 1) {
      const msg = messages[i];
      if (msg.classList.contains("is-success")) continue;
      if (!String(msg.textContent || "").trim()) continue;
      if (msg.getClientRects && msg.getClientRects().length) return true;
    }
    /* Promo feedback renders just outside the form on the cart page. */
    if (form.id === "promo-form") {
      const promoMsg = document.querySelector(".cart-promo-message.is-error");
      if (promoMsg && String(promoMsg.textContent || "").trim()) return true;
    }
    return false;
  }

  function stopLoading(btn) {
    const state = loadingButtons.get(btn);
    if (!state) return;
    window.clearTimeout(state.timer);
    loadingButtons.delete(btn);
    btn.classList.remove("is-loading");
    btn.removeAttribute("aria-busy");
    if (btn.isConnected !== false) btn.disabled = state.wasDisabled;
  }

  function clearAllLoading() {
    Array.from(loadingButtons.keys()).forEach(stopLoading);
  }

  function startLoading(btn, form) {
    if (!btn || typeof btn.classList === "undefined") return;
    if (loadingButtons.has(btn) || btn.classList.contains("is-loading")) return;
    if (btn.disabled) return; /* page handler already busy/disabled it */
    if (formHasErrors(form)) return;

    const state = { wasDisabled: !!btn.disabled, timer: 0 };
    loadingButtons.set(btn, state);
    btn.classList.add("is-loading");
    btn.setAttribute("aria-busy", "true");
    /* Disabled only AFTER the page's (synchronous) validation has run:
       the delayed start below guarantees ordering, and restoring the
       previous disabled state keeps double-submit impossible meanwhile. */
    try { btn.disabled = true; } catch (err) { /* non-disableable control */ }
    state.timer = window.setTimeout(function () { stopLoading(btn); }, LOADING_MS);
  }

  function recordSubmitter(event) {
    const target = event && event.target;
    if (!target || target.nodeType !== 1 || typeof target.closest !== "function") return;
    const btn = target.closest("button, input[type=\"submit\"]");
    if (!btn || !btn.closest("form")) return;
    lastSubmitter = btn;
    lastSubmitterAt = Date.now();
  }

  function findSubmitButton(form, submitter) {
    if (submitter && form && typeof form.contains === "function" &&
        form.contains(submitter)) {
      return submitter;
    }
    if (lastSubmitter && Date.now() - lastSubmitterAt < 1000 &&
        form && typeof form.contains === "function" && form.contains(lastSubmitter)) {
      return lastSubmitter;
    }
    if (!form || typeof form.querySelector !== "function") return null;
    return form.querySelector(
      "button[type=\"submit\"], input[type=\"submit\"], button:not([type])"
    );
  }

  function onFormSubmit(event) {
    const form = event && event.target;
    if (!form || form.tagName !== "FORM") return;
    const btn = findSubmitButton(form, event.submitter || null);
    if (!btn) return;
    /* Delay past the page's synchronous validation/error rendering so an
       invalid submit never flashes a spinner (and never gets disabled). */
    window.setTimeout(function () { startLoading(btn, form); }, 80);
  }

  /* ------------------------------------------------------------------ */
  /* Refresh (public) + mutation watching                                */
  /* ------------------------------------------------------------------ */

  function refresh(root) {
    const scope = root && root.nodeType === 1 ? root : document.body;
    if (!scope) return api;
    observeReveals(scope);
    enhanceImages(scope);
    return api;
  }

  function scheduleRefreshForRoots(roots) {
    roots.forEach(function (r) {
      if (r && pendingRoots.indexOf(r) === -1) pendingRoots.push(r);
    });
    if (refreshFrame) return;
    const run = function () {
      refreshFrame = 0;
      const queued = pendingRoots;
      pendingRoots = [];
      queued.forEach(function (r) {
        if (r && document.contains && document.contains(r)) refresh(r);
      });
    };
    if (typeof window.requestAnimationFrame === "function") {
      refreshFrame = window.requestAnimationFrame(run);
    } else {
      refreshFrame = window.setTimeout(run, 50);
    }
  }

  function startMutationObserver() {
    if (mutationObserver || typeof MutationObserver === "undefined" || !document.body) return;
    mutationObserver = new MutationObserver(function (mutations) {
      const roots = [];
      mutations.forEach(function (mutation) {
        Array.prototype.forEach.call(mutation.addedNodes || [], function (node) {
          if (!node || node.nodeType !== 1) return;
          if (node.classList && (node.classList.contains("motion-splash") ||
              node.classList.contains("motion-transition"))) return;
          roots.push(node);
        });
      });
      if (roots.length) scheduleRefreshForRoots(roots);
    });
    /* childList only — text/attribute churn (incl. i18n) is not observed. */
    mutationObserver.observe(document.body, { childList: true, subtree: true });
  }

  /* ------------------------------------------------------------------ */
  /* Global events (bound once)                                          */
  /* ------------------------------------------------------------------ */

  function onPageshow(event) {
    /* Back/forward (bfcache) restores the DOM as it was when left —
       including a covering transition overlay. Always clear it, then
       replay the page-enter so the restored page arrives animated
       (the fading overlay hands over to the entrance). */
    if (event && event.persisted) {
      clearTransition(true);
      removeSplash();
      startPageEnter(true);
    } else {
      clearTransition(false);
    }
    clearAllLoading();
    if (event && event.persisted && document.body) refresh(document.body);
  }

  function onWindowLoad() {
    if (!transitioning) clearTransition(false);
  }

  function onReducedMotionChange(media) {
    if (!media || !media.matches) return;
    removeSplash();
    clearTransition(true);
    clearAllLoading();
    clearParallax();
    if (document.body) refresh(document.body);
  }

  function bindEvents() {
    if (eventsBound) return;
    eventsBound = true;

    document.addEventListener("click", onDocumentClickCapture, true);
    document.addEventListener("click", recordSubmitter, false);
    document.addEventListener("submit", onFormSubmit, false);
    document.addEventListener("load", onImageEventCapture, true);
    document.addEventListener("error", onImageEventCapture, true);

    window.addEventListener("pageshow", onPageshow);
    window.addEventListener("load", onWindowLoad);
    window.addEventListener("scroll", onScrollFallback, { passive: true });
    window.addEventListener("resize", onResizeFallback, { passive: true });

    const media = safeCall(function () {
      return window.matchMedia("(prefers-reduced-motion: reduce)");
    });
    if (media) {
      if (typeof media.addEventListener === "function") {
        media.addEventListener("change", onReducedMotionChange);
      } else if (typeof media.addListener === "function") {
        media.addListener(onReducedMotionChange);
      }
    }
  }

  /* ------------------------------------------------------------------ */
  /* Public API + boot                                                   */
  /* ------------------------------------------------------------------ */

  /**
   * Initialise motion (idempotent) and optionally refresh a subtree.
   * @param {Element} [root] - Subtree to (re)scan for reveals/images.
   * @returns {{init: Function, refresh: Function, splash: Function}}
   */
  function init(root) {
    bindEvents();
    if (!initialized) {
      initialized = true;
      /* Splash first, synchronously at script execution, so it covers
         the remaining first-paint work instead of arriving after it.
         The page enter (and home hero choreography) starts immediately
         underneath the splash, never on its dismissal: the splash hides
         the first ~650ms, by which point the entrance (320ms) is done
         and the hero choreography is mid-flight. dismissSplash and
         removeSplash call startPageEnter(false) too, but its once-per-
         load guard makes those calls no-ops. Under reduced motion both
         createSplash and startPageEnter bail out. */
      createSplash(false);
      startPageEnter(false);
    }
    if (document.body) {
      refresh(root && root.nodeType === 1 ? root : document.body);
      startMutationObserver();
    }
    return api;
  }

  /**
   * Show the splash now (debug entry point; bypasses the session guard).
   * @returns {Element|null} The splash element, or null under reduced motion.
   */
  function splash() {
    bindEvents();
    return createSplash(true);
  }

  const api = { init: init, refresh: refresh, splash: splash };
  window.VerdantMotion = api;

  if (document.body) {
    init();
  } else {
    document.addEventListener("DOMContentLoaded", function () { init(); });
  }
  /* Page scripts render on DOMContentLoaded (registered before us when
     motion.js loads last); rescan once after them. */
  document.addEventListener("DOMContentLoaded", function () {
    if (initialized && document.body) refresh(document.body);
  });
})();
