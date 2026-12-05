/*
 * Verdant — i18n runtime (i18n.js)
 *
 * EN/AR language switch + runtime translation layer for the static site.
 * Load order (deferred, after data.js):
 *   data.js -> data-ar.js -> i18n-dictionary.js -> i18n.js
 *   -> store.js -> ui.js -> layout.js -> page script
 *
 * Behaviour:
 *   - Current language lives in localStorage["verdant.lang"] ("en" default).
 *   - There is no live re-translation back to English: switching language
 *     saves the choice, updates <html lang dir>, then reloads the page so
 *     every script re-renders from the correct data. Cart, favourites,
 *     planner and auth persist through localStorage across the reload.
 *   - In Arabic, VERDANT_DATA is rebuilt from the pristine English data
 *     overlaid with VERDANT_DATA_AR *before* store/ui/layout/page scripts
 *     run, so cards, modals, planner and search render Arabic content.
 *   - Static and dynamically-added DOM text is translated with the exact
 *     strings, then the ordered patterns in VERDANT_I18N_DICT (an anchored
 *     pattern that fires is followed by the trailing unanchored patterns:
 *     weekday/month single words and the general EGP/kcal fallbacks).
 *     Long prose whose dictionary entries are source-line fragments is
 *     handled by longest-prefix segmentation over those fragments.
 *   - Works from file:// — no fetch, no modules, no external libraries.
 */
(function () {
  "use strict";

  const LANG_KEY = "verdant.lang";
  const STORAGE_FALLBACK = "en";
  const ATTR_NAMES = ["placeholder", "aria-label", "title", "alt"];
  const OBSERVE_ATTRS = ["placeholder", "aria-label", "title", "alt", "value"];
  const DEFAULT_SKIP = [
    "script", "style", "code", "pre", "textarea",
    ".brand__word", ".footer-wordmark", "[data-no-i18n]", "[data-lang-toggle]"
  ];

  let currentLang = STORAGE_FALLBACK;
  let warned = false;
  let applying = false;
  let observer = null;
  let observerStarted = false;
  let refreshScheduled = false;
  let refreshTimer = null;
  let pendingRoots = [];
  let originalData = null;
  let dataAppliedFor = null;
  let originalTitle = null;
  let originalDescription = null;
  let listeners = [];

  /* ------------------------------------------------------------------ */
  /* Dictionary indexes (built once)                                     */
  /* ------------------------------------------------------------------ */

  let dictReady = false;
  let stringsMap = new Map();
  let attributesMap = new Map();
  let prefixMap = new Map();
  let prefixKeys = [];
  let patterns = [];
  let trailingStart = 0;
  let skipSelectors = DEFAULT_SKIP.slice();

  function warnOnce(message) {
    if (warned) return;
    warned = true;
    try {
      if (typeof console !== "undefined" && console.warn) console.warn(message);
    } catch (err) { /* console unavailable */ }
  }

  function normalizeSpace(value) {
    return String(value === null || value === undefined ? "" : value).replace(/\s+/g, " ").trim();
  }

  function apostropheVariants(key) {
    const out = [];
    if (key.indexOf("’") !== -1 || key.indexOf("‘") !== -1) {
      out.push(key.replace(/[’‘]/g, "'"));
    }
    if (key.indexOf("'") !== -1) out.push(key.replace(/'/g, "’"));
    if (key.indexOf("“") !== -1 || key.indexOf("”") !== -1) {
      out.push(key.replace(/[“”]/g, '"'));
    }
    if (key.indexOf('"') !== -1) out.push(key.replace(/"/g, "“"));
    return out;
  }

  function addToMap(map, source, overwrite) {
    if (!source || typeof source !== "object") return;
    Object.keys(source).forEach(function (key) {
      const value = source[key];
      if (typeof value !== "string") return;
      const normKey = normalizeSpace(key);
      if (!normKey) return;
      if (overwrite || !map.has(normKey)) map.set(normKey, value);
      apostropheVariants(normKey).forEach(function (variant) {
        if (!map.has(variant)) map.set(variant, value);
      });
    });
  }

  function buildIndexes() {
    if (dictReady) return;
    dictReady = true;
    const dict = (typeof window !== "undefined" && window.VERDANT_I18N_DICT) || null;
    if (!dict) {
      warnOnce("VerdantI18n: VERDANT_I18N_DICT is missing; Arabic UI strings cannot be translated.");
      return;
    }
    addToMap(stringsMap, dict.strings, false);
    addToMap(attributesMap, dict.attributes, false);
    if (Array.isArray(dict.patterns)) patterns = dict.patterns.filter(function (p) { return p && p.re; });
    // Follow-up trailing patterns start at the first weekday single-word
    // pattern; anchored patterns appended after that block (e.g. planner
    // aria labels capturing a weekday) still need those follow-ups.
    trailingStart = patterns.length;
    for (let i = 0; i < patterns.length; i += 1) {
      const source = patterns[i].re && patterns[i].re.source ? patterns[i].re.source : "";
      if (source.indexOf("Monday") !== -1 && source.charAt(0) !== "^") { trailingStart = i; break; }
    }
    if (Array.isArray(dict.skipSelectors) && dict.skipSelectors.length) {
      skipSelectors = DEFAULT_SKIP.concat(dict.skipSelectors.filter(function (s) {
        return DEFAULT_SKIP.indexOf(s) === -1;
      }));
    }
    // Longest-prefix segmentation sources: dictionary fragments that came
    // from wrapped source lines. Short keys are not used for segmentation
    // (they are still honoured as exact whole-string matches above).
    stringsMap.forEach(function (value, key) {
      if (key.length >= 12 && key.indexOf(" ") !== -1) prefixMap.set(key, value);
    });
    attributesMap.forEach(function (value, key) {
      if (key.length >= 12 && key.indexOf(" ") !== -1 && !prefixMap.has(key)) prefixMap.set(key, value);
    });
    prefixKeys = Array.from(prefixMap.keys()).sort(function (a, b) { return b.length - a.length; });
  }

  /* ------------------------------------------------------------------ */
  /* Language state                                                      */
  /* ------------------------------------------------------------------ */

  function readLang() {
    try {
      const stored = window.localStorage && window.localStorage.getItem(LANG_KEY);
      return stored === "ar" ? "ar" : STORAGE_FALLBACK;
    } catch (err) {
      return STORAGE_FALLBACK;
    }
  }

  function saveLang(lang) {
    try {
      if (window.localStorage) window.localStorage.setItem(LANG_KEY, lang);
    } catch (err) { /* storage unavailable; language holds for this view */ }
  }

  function lang() {
    return currentLang === "ar" ? "ar" : "en";
  }

  function isRTL() {
    return lang() === "ar";
  }

  function applyHtmlLang() {
    const root = document.documentElement;
    if (!root) return;
    const ar = isRTL();
    root.setAttribute("lang", lang());
    root.setAttribute("dir", ar ? "rtl" : "ltr");
    root.setAttribute("data-lang", lang());
    if (root.classList) root.classList.toggle("lang-ar", ar);
  }

  function onChange(handler) {
    if (typeof handler === "function") listeners.push(handler);
  }

  function offChange(handler) {
    listeners = listeners.filter(function (fn) { return fn !== handler; });
  }

  function notifyChange() {
    listeners.slice().forEach(function (fn) {
      try { fn(lang()); } catch (err) { /* listener errors must not break the switch */ }
    });
  }

  function setLang(next, options) {
    const target = next === "ar" ? "ar" : "en";
    const opts = options && typeof options === "object" ? options : {};
    const shouldReload = opts.reload !== false;
    currentLang = target;
    saveLang(target);
    applyHtmlLang();
    notifyChange();
    if (shouldReload && typeof window.location.reload === "function") {
      window.location.reload();
    } else if (target === "ar") {
      applyData();
      if (document.body) refresh(document.body);
    }
    return target;
  }

  function toggle() {
    return setLang(lang() === "ar" ? "en" : "ar");
  }

  /* ------------------------------------------------------------------ */
  /* Data overlay: English VERDANT_DATA + VERDANT_DATA_AR                */
  /* ------------------------------------------------------------------ */

  function clone(value) {
    if (value === undefined) return undefined;
    return JSON.parse(JSON.stringify(value));
  }

  function mergeById(enList, arList) {
    if (!Array.isArray(enList)) return clone(enList);
    const byId = new Map();
    if (Array.isArray(arList)) {
      arList.forEach(function (item) {
        if (item && typeof item === "object" && item.id) byId.set(String(item.id), item);
      });
    }
    return enList.map(function (item) {
      const out = clone(item);
      if (!item || typeof item !== "object" || !item.id) return out;
      const arItem = byId.get(String(item.id));
      if (arItem) {
        Object.keys(arItem).forEach(function (key) {
          if (key === "id") return;
          out[key] = clone(arItem[key]);
        });
      }
      return out;
    });
  }

  function mergeByIndex(enList, arList) {
    if (!Array.isArray(enList)) return clone(enList);
    return enList.map(function (item, index) {
      const out = clone(item);
      const arItem = Array.isArray(arList) ? arList[index] : null;
      if (arItem && typeof arItem === "object" && out && typeof out === "object") {
        Object.keys(arItem).forEach(function (key) {
          if (key === "id") return;
          out[key] = clone(arItem[key]);
        });
      }
      return out;
    });
  }

  function mergeObject(enObj, arObj) {
    const out = clone(enObj) || {};
    if (arObj && typeof arObj === "object") {
      Object.keys(arObj).forEach(function (key) { out[key] = clone(arObj[key]); });
    }
    return out;
  }

  function mergePromos(enPromos, arPromos) {
    const out = clone(enPromos) || {};
    if (arPromos && typeof arPromos === "object") {
      Object.keys(arPromos).forEach(function (code) {
        if (out[code] && typeof out[code] === "object") {
          const arPromo = arPromos[code];
          if (arPromo && typeof arPromo === "object" && typeof arPromo.label === "string") {
            out[code].label = arPromo.label;
          }
        } else if (arPromos[code]) {
          out[code] = clone(arPromos[code]);
        }
      });
    }
    return out;
  }

  function buildMergedData() {
    const en = originalData || (typeof window !== "undefined" ? window.VERDANT_DATA : null);
    const ar = (typeof window !== "undefined" && window.VERDANT_DATA_AR) || null;
    if (!en) {
      warnOnce("VerdantI18n: VERDANT_DATA is missing; data overlay skipped.");
      return en;
    }
    if (!ar) {
      warnOnce("VerdantI18n: VERDANT_DATA_AR is missing; Arabic data overlay skipped.");
      return clone(en);
    }
    const merged = {};
    Object.keys(en).forEach(function (key) {
      const enValue = en[key];
      const arValue = ar[key];
      if (key === "meta") {
        merged[key] = clone(enValue);
      } else if (key === "brand") {
        // Overlay tagline/hours/address/deliveryZones; keep name, contact
        // details and socials from the English brand record.
        merged[key] = mergeObject(enValue, arValue);
      } else if (key === "meals" || key === "recipes" || key === "articles") {
        merged[key] = mergeById(enValue, arValue);
      } else if (key === "testimonials" || key === "team" || key === "faqs" ||
                 key === "values" || key === "timeline" || key === "stats") {
        merged[key] = mergeByIndex(enValue, arValue);
      } else if (key === "promos") {
        merged[key] = mergePromos(enValue, arValue);
      } else if (Array.isArray(enValue)) {
        const first = enValue[0];
        merged[key] = first && typeof first === "object" && first.id
          ? mergeById(enValue, arValue)
          : mergeByIndex(enValue, arValue);
      } else if (enValue && typeof enValue === "object") {
        merged[key] = mergeObject(enValue, arValue);
      } else {
        merged[key] = clone(enValue);
      }
    });
    // Keep any Arabic-only collections the English data does not know.
    Object.keys(ar).forEach(function (key) {
      if (!Object.prototype.hasOwnProperty.call(merged, key)) merged[key] = clone(ar[key]);
    });
    return merged;
  }

  function applyData() {
    if (!originalData && typeof window !== "undefined") originalData = window.VERDANT_DATA || null;
    if (lang() !== "ar") {
      if (originalData) window.VERDANT_DATA = originalData;
      dataAppliedFor = "en";
      return window.VERDANT_DATA;
    }
    if (dataAppliedFor === "ar" && window.VERDANT_DATA && window.VERDANT_DATA !== originalData) {
      return window.VERDANT_DATA;
    }
    const merged = buildMergedData();
    if (merged) window.VERDANT_DATA = merged;
    dataAppliedFor = "ar";
    return window.VERDANT_DATA;
  }

  function data() {
    if (lang() === "ar") return applyData();
    return (typeof window !== "undefined" && window.VERDANT_DATA) || originalData || null;
  }

  /* ------------------------------------------------------------------ */
  /* Translation engine                                                  */
  /* ------------------------------------------------------------------ */

  function isSkippable(text) {
    if (!text) return true;
    if (text === "Verdant" || text === "verdant") return true;
    if (!/[A-Za-z]/.test(text)) return true;
    if (/^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(text)) return true;
    if (/^\+?[\d][\d\s().-]*$/.test(text)) return true;
    if (/^(https?:)?\/\//i.test(text)) return true;
    if (!/\s/.test(text) && /^[^\s]+\.[a-z]{2,}(\/\S*)?$/i.test(text) &&
        !/(kcal|EGP)/i.test(text)) return true;
    if (!/\s/.test(text) && /[A-Z]/.test(text) && /\d/.test(text) &&
        /^[A-Z][A-Z0-9-]*$/.test(text)) return true;
    return false;
  }

  function runPattern(text, pattern) {
    if (!pattern || !pattern.re || typeof pattern.replace !== "string") return text;
    try { pattern.re.lastIndex = 0; } catch (err) { /* ignore */ }
    return text.replace(pattern.re, pattern.replace);
  }

  function isAnchored(pattern) {
    return !!(pattern && pattern.re && pattern.re.source && pattern.re.source.charAt(0) === "^");
  }

  function applyTrailing(text, fromIndex) {
    let out = text;
    for (let i = fromIndex; i < patterns.length; i += 1) {
      if (isAnchored(patterns[i])) continue;
      out = runPattern(out, patterns[i]);
    }
    return out;
  }

  function applyPatterns(text, anchoredOnly) {
    let out = text;
    for (let i = 0; i < patterns.length; i += 1) {
      const pattern = patterns[i];
      if (anchoredOnly && !isAnchored(pattern)) continue;
      const next = runPattern(out, pattern);
      if (next === out) continue;
      out = next;
      if (isAnchored(pattern)) {
        // Follow-up trailing replacements (weekday/month single words and
        // the general EGP/kcal fallbacks) run inside the partly
        // translated string, e.g. "Today · Sat 5 Dec". Start at the
        // earlier of the next pattern and the trailing block so anchored
        // patterns appended after the trailing block are covered too.
        return applyTrailing(out, Math.min(i + 1, trailingStart));
      }
      // Unanchored fragment patterns keep scanning so later patterns
      // (including the trailing fallbacks) can finish the string.
    }
    return out;
  }

  function isPrefixBoundary(ch) {
    return ch === "" || ch === " " || ch === "." || ch === "," || ch === ":" ||
      ch === ";" || ch === "؟" || ch === "?" || ch === "!" || ch === "·" ||
      ch === "،" || ch === "؛" || ch === ")";
  }

  function translateByPrefixes(text) {
    let result = "";
    let rest = text;
    let guard = 0;
    while (rest && guard < 80) {
      guard += 1;
      rest = rest.replace(/^\s+/, "");
      if (!rest) break;
      let hit = null;
      for (let i = 0; i < prefixKeys.length; i += 1) {
        const key = prefixKeys[i];
        if (rest.length < key.length) continue;
        if (rest.slice(0, key.length) !== key) continue;
        const boundary = rest.length === key.length ? "" : rest.charAt(key.length);
        if (isPrefixBoundary(boundary)) { hit = key; break; }
      }
      if (hit) {
        result += (result ? " " : "") + prefixMap.get(hit);
        rest = rest.slice(hit.length);
        continue;
      }
      const sentenceEnd = rest.indexOf(". ");
      const segment = sentenceEnd === -1 ? rest : rest.slice(0, sentenceEnd + 1);
      const segmentOut = applyPatterns(segment);
      if (segmentOut !== segment) {
        result += (result ? " " : "") + segmentOut;
        rest = rest.slice(segment.length);
        continue;
      }
      const spaceAt = rest.indexOf(" ");
      if (spaceAt === -1) {
        result += (result ? " " : "") + rest;
        rest = "";
      } else {
        result += (result ? " " : "") + rest.slice(0, spaceAt);
        rest = rest.slice(spaceAt + 1);
      }
    }
    return applyTrailing(result, 0);
  }

  // Brand name in prose becomes فيردانت in Arabic output. The Latin
  // wordmark itself never reaches here (skip selectors), and emails /
  // URLs are unaffected: they are lowercase ("hello@verdant.eg") and
  // are returned untouched by the skippable check below. This runs as
  // a post-process because exact dictionary values also contain the
  // Latin brand (e.g. "لماذا Verdant") and bypass the pattern engine.
  function brandify(text) {
    if (typeof text !== "string") return text;
    return text.replace(/\bVERDANT\b/g, "فيردانت").replace(/\bVerdant\b/g, "فيردانت");
  }

  // Arabic conjunction spacing: segmentation joins fragments with spaces,
  // which can leave «و» standing alone ("سعراتك اليومية و أهداف الماكروز").
  // In Arabic the conjunction always attaches to the following word, so
  // when و is followed by whitespace + an Arabic letter, drop the space.
  // Guarded to Arabic-containing text only: pure Latin/number/email/URL
  // strings never reach the regex, "و" before a Latin word or a digit
  // keeps its meaningful space, and skipped subtrees (code/pre/
  // [data-no-i18n]) never reach the translator at all. Also collapses
  // accidental double spaces left by fragment joins.
  function normalizeArabicConjunctions(text) {
    if (typeof text !== "string" || !text) return text;
    if (!/[\u0600-\u06FF]/.test(text)) return text;
    return text
      .replace(/(^|[\s([{])و\s+(?=[\u0600-\u06FF])/g, "$1و")
      .replace(/ {2,}/g, " ");
  }

  function translateCore(core, mode) {
    const norm = normalizeSpace(core);
    if (!norm) return core;
    buildIndexes();
    if (mode === "attr" && attributesMap.has(norm)) return brandify(attributesMap.get(norm));
    if (stringsMap.has(norm)) return brandify(stringsMap.get(norm));
    if (mode === "text" && attributesMap.has(norm)) return brandify(attributesMap.get(norm));
    if (isSkippable(norm)) return core;
    // Anchored whole-string patterns first. Unanchored trailing patterns
    // (weekday/month words, kcal/EGP fallbacks) must not fire on a longer
    // sentence before fragment segmentation has had a chance to translate
    // the whole sentence — they run as follow-ups inside anchored results
    // and inside segmentation segments instead.
    const patterned = applyPatterns(norm, true);
    if (patterned !== norm) return brandify(patterned);
    const segmented = translateByPrefixes(norm);
    return segmented === norm ? brandify(core) : brandify(segmented);
  }

  function translateString(text, mode) {
    if (text === null || text === undefined) return text;
    if (lang() !== "ar") return text;
    const raw = String(text);
    const match = raw.match(/^(\s*)([\s\S]*?)(\s*)$/);
    const lead = match ? match[1] : "";
    const core = match ? match[2] : raw;
    const trail = match ? match[3] : "";
    if (!core) return raw;
    return lead + normalizeArabicConjunctions(translateCore(core, mode)) + trail;
  }

  function translate(text) {
    return translateString(text, "text");
  }

  function translateAttribute(text) {
    return translateString(text, "attr");
  }

  function t(text, vars) {
    let out = translate(text);
    if (vars && typeof vars === "object" && typeof out === "string") {
      out = out.replace(/\{(\w+)\}/g, function (whole, name) {
        return Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : whole;
      });
    }
    return normalizeArabicConjunctions(out);
  }

  /* ------------------------------------------------------------------ */
  /* DOM translation                                                     */
  /* ------------------------------------------------------------------ */

  function elementOf(node) {
    if (!node) return null;
    return node.nodeType === 1 ? node : node.parentElement;
  }

  function isSkippedNode(node) {
    const el = elementOf(node);
    if (!el || typeof el.closest !== "function") return true;
    for (let i = 0; i < skipSelectors.length; i += 1) {
      try {
        if (el.closest(skipSelectors[i])) return true;
      } catch (err) { /* invalid selector in dictionary; ignore it */ }
    }
    return false;
  }

  // A textarea is skipped so the translator never rewrites what the visitor
  // typed, but its placeholder / aria-label / title are interface copy and
  // must still be translated. Ancestor skip rules ([data-no-i18n], code, …)
  // always win.
  function isSkippedElementAttributes(el) {
    if (!isSkippedNode(el)) return false;
    if (!el || el.tagName !== "TEXTAREA") return true;
    const parent = el.parentElement;
    return !parent || isSkippedNode(parent);
  }

  function processTextNode(node) {
    if (!node || node.nodeType !== 3 || isSkippedNode(node)) return;
    const current = node.nodeValue;
    if (!current || !/[A-Za-z]/.test(current)) return;
    const translated = translate(current);
    if (translated !== current) node.nodeValue = translated;
  }

  function processElement(el) {
    if (!el || el.nodeType !== 1 || isSkippedElementAttributes(el)) return;
    ATTR_NAMES.forEach(function (attr) {
      if (!el.hasAttribute(attr)) return;
      const current = el.getAttribute(attr);
      if (!current || !/[A-Za-z]/.test(current)) return;
      const translated = translateAttribute(current);
      if (translated !== current) el.setAttribute(attr, translated);
    });
    const tag = el.tagName;
    if (tag === "INPUT") {
      const type = String(el.type || "").toLowerCase();
      if (type === "submit" || type === "button" || type === "reset") {
        const current = el.value;
        if (current && /[A-Za-z]/.test(current)) {
          const translated = translate(current);
          if (translated !== current) el.value = translated;
        }
      }
    } else if (tag === "BUTTON" && el.hasAttribute("value")) {
      const current = el.getAttribute("value");
      if (current && /[A-Za-z]/.test(current)) {
        const translated = translateAttribute(current);
        if (translated !== current) el.setAttribute("value", translated);
      }
    }
  }

  function descriptionMeta() {
    return document.querySelector ? document.querySelector('meta[name="description"]') : null;
  }

  function translateTitle() {
    if (lang() !== "ar") return;
    buildIndexes();
    if (originalTitle === null) originalTitle = document.title || "";
    if (originalTitle) {
      const source = stringsMap.has(normalizeSpace(originalTitle))
        ? originalTitle
        : document.title;
      const translated = translate(source);
      if (translated && translated !== document.title) document.title = translated;
    }
    const meta = descriptionMeta();
    if (meta) {
      if (originalDescription === null) originalDescription = meta.getAttribute("content") || "";
      if (originalDescription) {
        const source = stringsMap.has(normalizeSpace(originalDescription))
          || attributesMap.has(normalizeSpace(originalDescription))
          ? originalDescription
          : meta.getAttribute("content");
        const translated = translate(source);
        if (translated && translated !== meta.getAttribute("content")) {
          meta.setAttribute("content", translated);
        }
      }
    }
  }

  function pageTitle() {
    if (lang() !== "ar") return document.title;
    buildIndexes();
    const norm = normalizeSpace(originalTitle || document.title || "");
    if (stringsMap.has(norm)) {
      document.title = normalizeArabicConjunctions(brandify(stringsMap.get(norm)));
      return document.title;
    }
    translateTitle();
    return document.title;
  }

  function refresh(root) {
    if (applying) return;
    applyHtmlLang();
    if (lang() !== "ar") return;
    buildIndexes();
    let scope = root || document.body;
    if (!scope) return;
    if (scope === document) scope = document.body;
    if (!scope) return;
    applying = true;
    try {
      translateTitle();
      if (scope.nodeType === 3) {
        processTextNode(scope);
        const parent = elementOf(scope);
        if (parent) processElement(parent);
        return;
      }
      if (scope.nodeType !== 1) return;
      processElement(scope);
      if (typeof document.createTreeWalker === "function") {
        const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, null);
        const textNodes = [];
        let node = walker.nextNode();
        while (node) {
          textNodes.push(node);
          node = walker.nextNode();
        }
        textNodes.forEach(processTextNode);
      }
      if (typeof scope.querySelectorAll === "function") {
        const elements = scope.querySelectorAll(
          "[placeholder], [aria-label], [title], [alt], input[type=\"submit\"], input[type=\"button\"], button[value]"
        );
        Array.prototype.forEach.call(elements, processElement);
      }
    } catch (err) {
      // A single untranslatable subtree must never break the page.
    } finally {
      applying = false;
    }
  }

  function scheduleRefresh(root) {
    pendingRoots.push(root || document.body);
    if (refreshScheduled) return;
    refreshScheduled = true;
    refreshTimer = window.setTimeout(function () {
      refreshScheduled = false;
      refreshTimer = null;
      const roots = pendingRoots;
      pendingRoots = [];
      roots.forEach(function (pending) {
        try {
          if (pending === document.body || (pending && document.contains && document.contains(pending))) {
            refresh(pending);
          }
        } catch (err) { /* detached subtree; skip it */ }
      });
    }, 40);
  }

  function startObserver() {
    if (observerStarted || lang() !== "ar" || !document.body) return;
    if (typeof MutationObserver === "undefined") return;
    observerStarted = true;
    observer = new MutationObserver(function (mutations) {
      if (applying || lang() !== "ar") return;
      mutations.forEach(function (mutation) {
        if (mutation.type === "childList") {
          Array.prototype.forEach.call(mutation.addedNodes || [], function (added) {
            if (added && (added.nodeType === 1 || added.nodeType === 3)) scheduleRefresh(added);
          });
        } else if (mutation.type === "characterData") {
          if (mutation.target) scheduleRefresh(mutation.target);
        } else if (mutation.type === "attributes") {
          if (mutation.target) scheduleRefresh(mutation.target);
        }
      });
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: OBSERVE_ATTRS
    });
  }

  function onToggleClick(event) {
    const target = event && event.target;
    if (!target || target.nodeType !== 1 || typeof target.closest !== "function") return;
    const toggleEl = target.closest("[data-lang-toggle]");
    if (!toggleEl) return;
    if (event.preventDefault) event.preventDefault();
    toggle();
  }

  function onDomReady() {
    applyHtmlLang();
    if (lang() === "ar") {
      applyData();
      if (document.body) refresh(document.body);
      startObserver();
      translateTitle();
    }
  }

  /* ------------------------------------------------------------------ */
  /* Public API + init (synchronous so store/ui/layout see merged data)  */
  /* ------------------------------------------------------------------ */

  window.VerdantI18n = {
    lang: lang,
    isRTL: isRTL,
    setLang: setLang,
    toggle: toggle,
    t: t,
    translate: translate,
    refresh: refresh,
    data: data,
    applyData: applyData,
    onChange: onChange,
    offChange: offChange,
    pageTitle: pageTitle
  };

  currentLang = readLang();
  if (typeof window !== "undefined") originalData = window.VERDANT_DATA || null;
  applyHtmlLang();
  buildIndexes();
  if (lang() === "ar") applyData();
  if (document.body) {
    if (lang() === "ar") {
      refresh(document.body);
      startObserver();
    }
  }
  document.addEventListener("click", onToggleClick);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", onDomReady);
  } else {
    onDomReady();
  }
  window.addEventListener("load", function () {
    if (lang() === "ar") refresh(document.body);
  });
})();
