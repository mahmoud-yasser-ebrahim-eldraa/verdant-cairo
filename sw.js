/* ==========================================================================
   Verdant — sw.js (service worker, v5)
   --------------------------------------------------------------------------
   Minimal offline support for the static Verdant site:
   - versioned precache of the core pages, shared CSS/JS and self-hosted fonts
   - network-first for navigation requests, with a cache fallback
   - stale-while-revalidate for same-origin static assets (matched with
     ignoreSearch, and stored under query-free URLs so ?v=8 cache-busting
     variants never multiply in the cache)
   - cross-origin requests (external links, third-party embeds) are never
     cached and are left to the network / browser handling

   Registered by assets/js/pwa.js after load, only for https: contexts
   and localhost/127.0.0.1 development. This file only works over
   http(s), never file://.

   Bump CACHE_NAME whenever precached content changes so old caches are
   deleted on activate.
   ========================================================================== */

"use strict";

const CACHE_NAME = "verdant-v8.0.0";

const CORE_PAGES = [
  "/",
  "/index.html",
  "/menu.html",
  "/planner.html",
  "/nutrition.html",
  "/recipes.html",
  "/journal.html",
  "/about.html",
  "/contact.html",
  "/cart.html",
  "/login.html",
  "/dashboard.html",
  "/privacy.html",
  "/terms.html",
  "/404.html"
];

const CORE_CSS = [
  "/assets/css/fonts.css?v=8",
  "/assets/css/base.css?v=8",
  "/assets/css/layout.css?v=8",
  "/assets/css/components.css?v=8",
  "/assets/css/pages/home.css?v=8",
  "/assets/css/pages/menu.css?v=8",
  "/assets/css/pages/cart.css?v=8",
  "/assets/css/pages/planner.css?v=8",
  "/assets/css/pages/nutrition.css?v=8",
  "/assets/css/pages/recipes.css?v=8",
  "/assets/css/pages/journal.css?v=8",
  "/assets/css/pages/story.css?v=8",
  "/assets/css/pages/auth.css?v=8",
  "/assets/css/pages/dashboard.css?v=8",
  "/assets/css/motion.css?v=8",
  "/assets/css/theme-market.css?v=8",
  "/assets/css/rtl.css?v=8",
  "/assets/css/i18n.css?v=8"
];

const CORE_JS = [
  "/assets/js/data.js?v=8",
  "/assets/js/data-ar.js?v=8",
  "/assets/js/i18n-dictionary.js?v=8",
  "/assets/js/i18n-dictionary-eg.js?v=8",
  "/assets/js/i18n.js?v=8",
  "/assets/js/store.js?v=8",
  "/assets/js/ui.js?v=8",
  "/assets/js/layout.js?v=8",
  "/assets/js/legal-i18n.js?v=8",
  "/assets/js/motion.js?v=8",
  "/assets/js/pwa.js?v=8",
  "/assets/js/pages/home.js?v=8",
  "/assets/js/pages/menu.js?v=8",
  "/assets/js/pages/cart.js?v=8",
  "/assets/js/pages/planner.js?v=8",
  "/assets/js/pages/nutrition.js?v=8",
  "/assets/js/pages/recipes.js?v=8",
  "/assets/js/pages/journal.js?v=8",
  "/assets/js/pages/about.js?v=8",
  "/assets/js/pages/contact.js?v=8",
  "/assets/js/pages/auth.js?v=8",
  "/assets/js/pages/dashboard.js?v=8"
];

const CORE_FONTS = [
  "/assets/fonts/clash-display-400.woff2",
  "/assets/fonts/clash-display-500.woff2",
  "/assets/fonts/clash-display-600.woff2",
  "/assets/fonts/clash-display-700.woff2",
  "/assets/fonts/satoshi-400.woff2",
  "/assets/fonts/satoshi-500.woff2",
  "/assets/fonts/satoshi-700.woff2",
  "/assets/fonts/alexandria-arabic.woff2",
  "/assets/fonts/alexandria-latin.woff2",
  "/assets/fonts/alexandria-latin-ext.woff2"
];

const CORE_ASSETS = CORE_PAGES.concat(
  CORE_CSS,
  CORE_JS,
  CORE_FONTS,
  [
    "/manifest.webmanifest",
    "/assets/images/favicon.svg",
    "/assets/images/icon-192.png",
    "/assets/images/icon-512.png",
    "/assets/images/apple-touch-icon.png",
    "/assets/images/og-cover.jpg"
  ]
);

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then(function (cache) {
        // Cache each URL independently so one missing or redirected entry
        // does not abort the whole precache.
        return Promise.allSettled(
          CORE_ASSETS.map(function (url) {
            return cache.add(url);
          })
        );
      })
      .then(function () {
        return self.skipWaiting();
      })
  );
});

self.addEventListener("activate", function (event) {
  // Any verdant-* cache other than CACHE_NAME is deleted here, so bumping
  // CACHE_NAME to verdant-v8.0.0 removes the previous verdant-v4.0.0 cache
  // (and every older one) on activate.
  event.waitUntil(
    caches
      .keys()
      .then(function (keys) {
        return Promise.all(
          keys.map(function (key) {
            if (key.indexOf("verdant-") === 0 && key !== CACHE_NAME) {
              return caches.delete(key);
            }
            return Promise.resolve(false);
          })
        );
      })
      .then(function () {
        return self.clients.claim();
      })
  );
});

/**
 * Normalized cache key: the request URL without its query string.
 * Pages reference CSS/JS as ?v=8 cache-busting variants; storing and
 * matching under the bare URL (plus ignoreSearch on match) means one
 * cache entry serves every variant instead of one entry per version.
 */
function cacheKey(request) {
  try {
    const url = new URL(request.url);
    url.search = "";
    return url.href;
  } catch (error) {
    return request;
  }
}

/** Network-first for navigations; fall back to cache, then the 404 page. */
function handleNavigation(request) {
  return caches.open(CACHE_NAME).then(function (cache) {
    return fetch(request)
      .then(function (response) {
        if (response && response.ok) {
          cache.put(cacheKey(request), response.clone());
        }
        return response;
      })
      .catch(function () {
        return cache.match(request, { ignoreSearch: true }).then(function (cached) {
          if (cached) {
            return cached;
          }
          return cache.match("/404.html").then(function (fallback) {
            return fallback || cache.match("/index.html");
          });
        });
      });
  });
}

/** Stale-while-revalidate for same-origin static assets (CSS, JS, fonts, images). */
function handleAsset(request, event) {
  return caches.open(CACHE_NAME).then(function (cache) {
    const networkFetch = fetch(request)
      .then(function (response) {
        if (response && response.ok) {
          cache.put(cacheKey(request), response.clone());
        }
        return response;
      })
      .catch(function () {
        return null;
      });

    // Keep the cache fresh even when the cached copy is served.
    event.waitUntil(networkFetch);

    return cache.match(request, { ignoreSearch: true }).then(function (cached) {
      if (cached) {
        return cached;
      }
      return networkFetch.then(function (response) {
        return response || Response.error();
      });
    });
  });
}

self.addEventListener("fetch", function (event) {
  const request = event.request;

  if (!request || request.method !== "GET") {
    return;
  }

  let url;
  try {
    url = new URL(request.url);
  } catch (error) {
    return;
  }

  // Never intercept or cache cross-origin requests (anything off-origin).
  // Let the browser handle them with the normal network stack.
  if (url.origin !== self.location.origin) {
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(handleNavigation(request));
    return;
  }

  event.respondWith(handleAsset(request, event));
});

