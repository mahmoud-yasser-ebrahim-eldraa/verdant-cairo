/*
 * Verdant — pwa.js (v5 service-worker registration)
 *
 * Registers sw.js only after the page has fully loaded *and* the
 * browser reports idle time. The delay is deliberate: sw.js install
 * immediately precaches every page, stylesheet, script and font
 * (~1.4 MB), which used to race the hero/LCP resources on a first
 * mobile visit. Deferring the registration keeps that background
 * download out of the critical path; the offline cache still builds
 * a few seconds later, and returning visitors are served from the
 * cache registered on their previous visit.
 *
 * Registration happens only in contexts where a service worker can
 * actually run: secure contexts (https:) plus local development
 * (localhost / 127.0.0.1 over http). Never on file:// or plain-http
 * production. All failures are swallowed silently — the site works
 * exactly the same without the offline cache.
 *
 * Load last on every page (after motion.js), deferred like every
 * other shared script. No globals are leaked.
 */
(function () {
  "use strict";

  /* Longest the browser may hold the registration while busy. */
  const IDLE_TIMEOUT_MS = 3000;
  /* Fallback delay where requestIdleCallback is unavailable (Safari). */
  const FALLBACK_DELAY_MS = 2000;

  function isRegisterableContext() {
    try {
      if (typeof window === "undefined" || !("serviceWorker" in navigator)) return false;
      const protocol = window.location && window.location.protocol;
      const hostname = window.location && window.location.hostname;
      if (protocol === "https:") return true;
      return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]";
    } catch (err) {
      return false;
    }
  }

  function registerServiceWorker() {
    if (!isRegisterableContext()) return;
    try {
      const registration = navigator.serviceWorker.register("sw.js");
      if (registration && typeof registration.catch === "function") {
        registration.catch(function () { /* silent: offline is a bonus */ });
      }
    } catch (err) { /* silent: unsupported or blocked */ }
  }

  /**
   * Queue registration for the first idle slot after load, so the
   * precache never competes with hero images, fonts or first paint.
   * Falls back to a plain timer where requestIdleCallback is missing.
   */
  function scheduleRegistration() {
    if (!isRegisterableContext()) return;

    if (typeof window.requestIdleCallback === "function") {
      try {
        window.requestIdleCallback(registerServiceWorker, { timeout: IDLE_TIMEOUT_MS });
        return;
      } catch (err) { /* fall through to the timer */ }
    }

    window.setTimeout(registerServiceWorker, FALLBACK_DELAY_MS);
  }

  if (typeof document !== "undefined" && document.readyState === "complete") {
    scheduleRegistration();
  } else if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
    window.addEventListener("load", scheduleRegistration);
  }
})();
