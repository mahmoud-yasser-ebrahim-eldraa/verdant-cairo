#!/usr/bin/env node
/**
 * Verdant — Arabic copy inventory extractor.
 *
 * Reads the current site files (content overlay, dictionaries, legal strings,
 * and Arabic literals in page code) and regenerates:
 *   - COPY-AR.md        human-readable Arabic copy deck
 *   - COPY-UI-AR.md     exhaustive UI/pattern/attribute reference
 *   - arabic-copy.csv   machine-readable inventory (UTF-8 BOM)
 *
 * The script is deterministic: it does not write timestamps or use random
 * ordering. Run it from anywhere with:
 *
 *   node skills/verdant-brand/scripts/extract-copy.mjs
 *
 * It only reads site files. All output is written under skills/verdant-brand/.
 */

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../..");
const OUT_DIR = path.resolve(HERE, "..");

const AR_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
const AR_LETTER_RE = /[\u0621-\u064A]/;

const AREAS = [
  { n: "01", ar: "الهوية والهيدر/الفوتر", file: "identity" },
  { n: "02", ar: "الرئيسية", file: "home" },
  { n: "03", ar: "القايمة والوجبات", file: "menu" },
  { n: "04", ar: "المخطط", file: "planner" },
  { n: "05", ar: "التغذية", file: "nutrition" },
  { n: "06", ar: "الوصفات", file: "recipes" },
  { n: "07", ar: "المجلة", file: "journal" },
  { n: "08", ar: "مين إحنا", file: "about" },
  { n: "09", ar: "كلّمنا", file: "contact" },
  { n: "10", ar: "السلة والدفع", file: "cart" },
  { n: "11", ar: "الحساب", file: "account" },
  { n: "12", ar: "404", file: "404" },
  { n: "13", ar: "الخصوصية والشروط", file: "legal" },
  { n: "14", ar: "بقية الواجهة", file: "shared" }
];
const AREA_BY_N = new Map(AREAS.map((a) => [Number(a.n), a]));

const GROUPS = [
  { id: 1, ar: "الهوية والهيدر/الفوتر", en: "Global chrome: announcement, header, nav, search, drawer, footer" },
  { id: 2, ar: "الرئيسية", en: "Home" },
  { id: 3, ar: "القايمة والوجبات", en: "Menu" },
  { id: 4, ar: "المخطط", en: "Planner" },
  { id: 5, ar: "التغذية", en: "Nutrition calculator" },
  { id: 6, ar: "الوصفات", en: "Recipes" },
  { id: 7, ar: "المجلة", en: "Journal" },
  { id: 8, ar: "مين إحنا", en: "About" },
  { id: 9, ar: "كلّمنا", en: "Contact" },
  { id: 10, ar: "السلة والدفع", en: "Cart and checkout" },
  { id: 11, ar: "الحساب", en: "Login and sign-up" },
  { id: 12, ar: "لوحة التحكم", en: "Dashboard" },
  { id: 13, ar: "404 وعناوين الصفحات", en: "404, page titles, meta descriptions, shared fragments" },
  { id: 14, ar: "أعداد وتقدم المخطط", en: "Counts, planner progress and weekly totals" },
  { id: 15, ar: "أرقام ووحدات وفلوس ووقت", en: "Numbers, units, money and time" },
  { id: 16, ar: "تواريخ وتحيات", en: "Dates and greetings" },
  { id: 17, ar: "أفعال الوجبات والوصفات والسلة والمخطط", en: "Meal, recipe, basket and planner actions" },
  { id: 18, ar: "طلبات وأكواد وتوصيل مجاني", en: "Orders, promos, free delivery and search empties" },
  { id: 19, ar: "نتائج التغذية", en: "Nutrition result fragments" },
  { id: 20, ar: "احتياطيات النصوص الطويلة", en: "Unanchored fallbacks for longer meta strings" },
  { id: 21, ar: "سمات الواجهة", en: "Attributes" },
  { id: 22, ar: "الخصوصية والشروط", en: "Legal shared strings" }
];
const GROUP_BY_ID = new Map(GROUPS.map((g) => [g.id, g]));

const DATA_ORDER = [
  "brand", "testimonials", "meals", "recipes", "articles",
  "team", "values", "timeline", "stats", "faqs", "promos"
];

const DATA_CONFIG = {
  brand: {
    area: 1,
    labels: {
      tagline: "تاجلاين العلامة",
      hours: "مواعيد العمل",
      address: "عنوان المطبخ",
      deliveryZones: "منطقة توصيل"
    }
  },
  testimonials: {
    area: 2,
    labels: { name: "اسم عميل", area: "منطقة عميل", quote: "اقتباس رأي" }
  },
  meals: {
    area: 3,
    labels: {
      name: "اسم وجبة", description: "وصف وجبة", ingredients: "مكوّن وجبة",
      allergens: "مسبب حساسية", badge: "شارة وجبة"
    }
  },
  recipes: {
    area: 6,
    labels: {
      name: "اسم وصفة", description: "وصف وصفة", ingredients: "مكوّن وصفة",
      steps: "خطوة تحضير", tip: "نصيحة وصفة"
    }
  },
  articles: {
    area: 7,
    labels: {
      title: "عنوان مقال", excerpt: "مقتطف مقال", author: "كاتب مقال", body: "محتوى مقال"
    }
  },
  team: {
    area: 8,
    labels: { name: "اسم عضو فريق", role: "دور عضو فريق", bio: "نبذة عضو فريق" }
  },
  values: {
    area: 8,
    labels: { title: "عنوان قيمة", text: "شرح قيمة" }
  },
  timeline: {
    area: 8,
    labels: { title: "عنوان محطة", text: "شرح محطة" }
  },
  stats: {
    area: 8,
    labels: { label: "تسمية إحصائية" }
  },
  faqs: {
    area: 9,
    labels: { q: "سؤال شائع", a: "جواب سؤال" }
  },
  promos: {
    area: 10,
    labels: { label: "تسمية عرض" }
  }
};

const DATA_TOP_AREA = Object.fromEntries(
  Object.entries(DATA_CONFIG).map(([key, cfg]) => [key, cfg.area])
);

const PAGE_TITLE_AREAS = [
  [/^Home\s+[—-]\s+Verdant/i, 2],
  [/^Menu\s+[—-]\s+Verdant/i, 3],
  [/^Meal planner\s+[—-]\s+Verdant/i, 4],
  [/^Nutrition calculator\s+[—-]\s+Verdant/i, 5],
  [/^Recipes\s+[—-]\s+Verdant/i, 6],
  [/^Journal\s+[—-]\s+Verdant/i, 7],
  [/^Our story\s+[—-]\s+Verdant/i, 8],
  [/^Contact\s+[—-]\s+Verdant/i, 9],
  [/^Sign in\s+[—-]\s+Verdant/i, 11],
  [/^Page not found\s+[—-]\s+Verdant/i, 12]
];

const META_AREA_PREFIXES = [
  ["Verdant — Eat well", 2],
  ["Chef-crafted, balanced meals cooked fresh", 2],
  ["Browse Verdant's seasonal Cairo menu", 3],
  ["Plan a balanced week", 4],
  ["Estimate your daily calories", 5],
  ["Cook it yourself with Verdant recipes", 6],
  ["The Verdant journal", 7],
  ["Food with roots", 8],
  ["Say hello to Verdant", 9],
  ["Review your Verdant basket", 10],
  ["Sign in to Verdant", 11],
  ["Your Verdant dashboard", 11],
  ["This plate came back empty", 12],
  ["Privacy policy — Verdant", 13],
  ["Terms of service — Verdant", 13],
  ["The terms for using", 13],
  ["How the Verdant demo", 13]
];

const CODE_EN_BY_LOCATION = {
  "assets/js/pages/planner.js:48": "Monday",
  "assets/js/pages/planner.js:49": "Tuesday",
  "assets/js/pages/planner.js:50": "Wednesday",
  "assets/js/pages/planner.js:51": "Thursday",
  "assets/js/pages/planner.js:52": "Friday",
  "assets/js/pages/planner.js:53": "Saturday",
  "assets/js/pages/planner.js:54": "Sunday",
  "assets/js/pages/planner.js:58": "Breakfast",
  "assets/js/pages/planner.js:59": "Lunch",
  "assets/js/pages/planner.js:60": "Dinner",
  "assets/js/pages/planner.js:65": "breakfast",
  "assets/js/pages/planner.js:66": "lunch",
  "assets/js/pages/planner.js:67": "dinner",
  "assets/js/pages/planner.js:213": "kcal / g",
  "assets/js/pages/planner.js:224": "Pick a … for …",
  "assets/js/pages/planner.js:355": "Remove … from …",
  "assets/js/pages/planner.js:358": " g protein",
  "assets/js/pages/planner.js:403": " of 3 meals",
  "assets/js/pages/planner.js:408": "calories: … of … kilocalories (…% of daily target)",
  "assets/js/pages/planner.js:448": " to go",
  "assets/js/pages/planner.js:449": " over target",
  "assets/js/pages/planner.js:457": "% of the daily target",
  "assets/js/pages/planner.js:501": "Saved · … of 21 meals",
  "assets/js/pages/planner.js:506": " of 21 meals planned",
  "assets/js/pages/planner.js:509": " of 21",
  "assets/js/pages/planner.js:591": " meals · … kcal a day. Your week is ready.",
  "assets/js/pages/planner.js:658": "Week saved · … of 21 meals. Plans are saved to this browser.",
  "assets/js/pages/planner.js:716": " min",
  "assets/js/pages/planner.js:720": " g protein",
  "assets/js/pages/planner.js:725": "Selected … / Choose … for …",
  "assets/js/pages/planner.js:815": "1 … meal",
  "assets/js/pages/planner.js:816": "… … meals",
  "assets/js/pages/planner.js:828": "Try a different search, or clear the filters to see every meal for this slot.",
  "assets/js/pages/planner.js:830": "Clear search and filters",
  "assets/js/pages/planner.js:871": "Search meals",
  "assets/js/pages/planner.js:872": "Search meals…",
  "assets/js/pages/planner.js:873": "Remove current meal",
  "assets/js/pages/planner.js:970": "Meal",
  "assets/js/pages/planner.js:972": "Added … for …",
  "assets/js/pages/planner.js:983": "Meal removed from …",
  "assets/js/pages/planner.js:1075": "Meal",
  "assets/js/pages/planner.js:1079": "Removed … from …",
  "assets/js/pages/planner.js:1121": "The planner is unavailable",
  "assets/js/pages/planner.js:1123": "Your saved week could not be loaded in this browser. Try reloading the page, or browse the menu in the meantime.",
  "assets/js/pages/planner.js:1125": "Browse the menu",
  "assets/js/layout.js:265": "EN",
  "assets/js/layout.js:269": "Switch to Arabic",
  "assets/js/layout.js:802": "Account for …",
  "assets/js/layout.js:803": "Your account",
  "assets/js/motion.js:253": "Setting the table…",
  "assets/js/motion.js:419": "One moment…",
  "assets/js/i18n.js:464": "Verdant"
};

const CODE_EN_BY_AR = {
  "سعرة": "kcal",
  "جم": "g",
  "الاثنين": "Monday",
  "الثلاثاء": "Tuesday",
  "الأربعاء": "Wednesday",
  "الخميس": "Thursday",
  "الجمعة": "Friday",
  "السبت": "Saturday",
  "الأحد": "Sunday",
  "الفطور": "Breakfast",
  "الغداء": "Lunch",
  "العشاء": "Dinner",
  "فطور": "breakfast",
  "غداء": "lunch",
  "عشاء": "dinner",
  "ع": "EN",
  "التبديل إلى الإنجليزية": "Switch to Arabic",
  "الحساب لـ ": "Account for …",
  "الحساب": "Your account",
  "بنحضّر السفرة…": "Setting the table…",
  "لحظة…": "One moment…",
  "فيردانت": "Verdant"
};

function sleep(ms) {
  const shared = new Int32Array(new SharedArrayBuffer(4));
  Atomics.wait(shared, 0, 0, ms);
}

function readSiteFile(rel) {
  return fs.readFileSync(path.join(ROOT, rel), "utf8");
}

function loadWindow(files) {
  const ctx = { window: {} };
  vm.createContext(ctx);
  for (const rel of files) {
    const source = readSiteFile(rel);
    vm.runInContext(source, ctx, { filename: rel });
  }
  return ctx.window;
}

function loadWithRetry(files, label) {
  let lastErr;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return loadWindow(files);
    } catch (err) {
      lastErr = err;
      sleep(500);
    }
  }
  throw new Error("Could not load " + label + ": " + lastErr.message);
}

function loadLegal() {
  const ctx = {
    window: {
      VERDANT_I18N_DICT: { strings: {}, attributes: {}, patterns: [] }
    }
  };
  vm.createContext(ctx);
  const source = readSiteFile("assets/js/legal-i18n.js");
  vm.runInContext(source, ctx, { filename: "assets/js/legal-i18n.js" });
  return ctx.window.VERDANT_I18N_LEGAL;
}

function parsePathParts(value) {
  const parts = [];
  value.replace(/([^.[\]]+)|\[(\d+)\]/g, (whole, key, index) => {
    parts.push(index !== undefined ? Number(index) : key);
    return whole;
  });
  return parts;
}

function walkLeaves(value, base, out) {
  if (typeof value === "string") {
    if (AR_RE.test(value)) out.push({ path: base, value });
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => walkLeaves(item, base + "[" + index + "]", out));
    return;
  }
  if (value && typeof value === "object") {
    Object.keys(value).forEach((key) => {
      walkLeaves(value[key], base ? base + "." + key : key, out);
    });
  }
}

function resolveEnglishPath(parts, dataAr, dataEn) {
  let arNode = dataAr;
  let enNode = dataEn;
  for (const part of parts) {
    if (typeof part === "number") {
      if (!Array.isArray(arNode) || !Array.isArray(enNode)) return undefined;
      let enIndex = part;
      const arItem = arNode[part];
      if (arItem && typeof arItem === "object" && arItem.id) {
        const match = enNode.findIndex((item) =>
          item && typeof item === "object" && String(item.id) === String(arItem.id)
        );
        if (match !== -1) enIndex = match;
      }
      arNode = arNode[part];
      enNode = enNode[enIndex];
    } else {
      arNode = arNode && typeof arNode === "object" ? arNode[part] : undefined;
      enNode = enNode && typeof enNode === "object" ? enNode[part] : undefined;
    }
  }
  return enNode;
}

function truncate(value, max) {
  const chars = Array.from(String(value));
  if (chars.length <= max) return String(value);
  return chars.slice(0, max - 1).join("") + "…";
}

function charLength(value) {
  return Array.from(String(value)).length;
}

function isSentence(value) {
  return charLength(value) >= 20 || /[.؟!](?:[»”"’')\]]*)\s*$/.test(value);
}

function normalizeBlock(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

/**
 * Parse comment blocks and key/pattern/attribute positions from a dictionary
 * source file. The files are regular enough to parse line-by-line.
 */
function parseDictionarySource(rel, kind) {
  const text = readSiteFile(rel);
  const lines = text.split(/\r?\n/);
  let block = "unassigned";
  let section = "strings";
  const strings = new Map();
  const attributes = new Map();
  const patternBlocks = [];
  let stringIndex = 0;
  let commentBuffer = [];
  let previousWasComment = false;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];

    if (/^\s*var\s+eg\s*=\s*\{/.test(line)) section = "strings";
    if (/^\s*var\s+attrs\s*=\s*\{/.test(line)) section = "attributes";
    if (/^\s*var\s+patterns\s*=\s*\[/.test(line)) section = "patterns";
    if (/^\s*strings\s*:\s*\{/.test(line)) section = "strings";
    if (/^\s*attributes\s*:\s*\{/.test(line)) section = "attributes";
    if (/^\s*patterns\s*:\s*\[/.test(line)) section = "patterns";

    const comment = line.match(/^\s*\/\*\s*(.*?)\s*\*\/\s*$/);
    if (comment) {
      const textValue = normalizeBlock(comment[1]);
      if (textValue && !/^-+$/.test(textValue)) {
        if (!previousWasComment) commentBuffer = [];
        commentBuffer.push(textValue);
        block = commentBuffer.join(" ");
      }
      previousWasComment = true;
      continue;
    }
    previousWasComment = false;

    if (section === "patterns") {
      if (/^\s*\{\s*re\s*:/.test(line)) {
        patternBlocks.push(block);
      }
      continue;
    }

    const keyMatch = line.match(/^\s*"((?:[^"\\]|\\.)*)"\s*:\s*"/);
    if (!keyMatch) continue;
    let key;
    try {
      key = JSON.parse('"' + keyMatch[1] + '"');
    } catch (err) {
      key = keyMatch[1];
    }
    const meta = { block, line: i + 1, index: stringIndex };
    stringIndex += 1;
    if (section === "attributes") {
      if (!attributes.has(key)) attributes.set(key, meta);
    } else if (!strings.has(key)) {
      strings.set(key, meta);
    }
  }

  return { strings, attributes, patternBlocks };
}

function blockToGroup(block, isEg) {
  const b = normalizeBlock(block);
  if (!b || b === "unassigned") return 13;
  if (isEg) {
    if (/^Global chrome/i.test(b)) return 1;
    if (/^Home$/i.test(b)) return 2;
    if (/^Menu$/i.test(b)) return 3;
    if (/^Planner$/i.test(b)) return 4;
    if (/^Nutrition calculator$/i.test(b)) return 5;
    if (/^Recipes$/i.test(b)) return 6;
    if (/^Journal$/i.test(b)) return 7;
    if (/^About$/i.test(b)) return 8;
    if (/^Contact$/i.test(b)) return 9;
    if (/^Cart and checkout$/i.test(b)) return 10;
    if (/^Login and sign-up$/i.test(b)) return 11;
    if (/^Dashboard$/i.test(b)) return 12;
    if (/^404, page titles/i.test(b)) return 13;
    if (/^Counts, planner progress/i.test(b)) return 14;
    if (/^Numbers, units, money/i.test(b)) return 15;
    if (/^Dates and greetings/i.test(b)) return 16;
    if (/^Meal, recipe, basket/i.test(b)) return 17;
    if (/^Orders, promos, free delivery/i.test(b)) return 18;
    if (/^Nutrition result fragments/i.test(b)) return 19;
    if (/^Unanchored fallbacks/i.test(b)) return 20;
    return 13;
  }
  if (/^Global chrome/i.test(b)) return 1;
  if (/^Home$/i.test(b)) return 2;
  if (/^Menu$/i.test(b)) return 3;
  if (/^Categories, diets, badges/i.test(b)) return 3;
  if (/^Dish and recipe names/i.test(b)) return 3;
  if (/^Planner$/i.test(b)) return 4;
  if (/^Nutrition calculator$/i.test(b)) return 5;
  if (/^Recipes$/i.test(b)) return 6;
  if (/^Journal$/i.test(b)) return 7;
  if (/^About$/i.test(b)) return 8;
  if (/^Contact$/i.test(b)) return 9;
  if (/^Cart and checkout$/i.test(b)) return 10;
  if (/^Login \/ sign-up$/i.test(b)) return 11;
  if (/^Dashboard$/i.test(b)) return 12;
  if (/^404 and remaining shared/i.test(b)) return 13;
  if (/^Page titles, fragments/i.test(b)) return 13;
  if (/^Additions from live Arabic QA/i.test(b)) return 13;
  if (/^found untranslated/i.test(b)) return 13;
  if (/^runtime post-process/i.test(b)) return 13;
  if (/^Result counts and planners/i.test(b)) return 14;
  if (/^Numbers, units and currency/i.test(b)) return 15;
  if (/^Dates$/i.test(b)) return 16;
  if (/^Greetings$/i.test(b)) return 16;
  if (/^Dish \/ recipe \/ basket action/i.test(b)) return 17;
  if (/^Orders, promos and free-delivery/i.test(b)) return 18;
  if (/^Nutrition result fragments/i.test(b)) return 19;
  if (/^Crawl-review additions/i.test(b)) return 14;
  if (/^General fallbacks for numbers/i.test(b)) return 15;
  if (/^QA additions .*cart\/planner/i.test(b)) return 14;
  if (/^QA round 2 additions .*dashboard macro/i.test(b)) return 19;
  return 13;
}

function areaForGroup(group) {
  if (group === 1) return 1;
  if (group === 2) return 2;
  if (group === 3) return 3;
  if (group === 4) return 4;
  if (group === 5) return 5;
  if (group === 6) return 6;
  if (group === 7) return 7;
  if (group === 8) return 8;
  if (group === 9) return 9;
  if (group === 10) return 10;
  if (group === 11 || group === 12) return 11;
  if (group === 13) return 14;
  if (group === 14) return 4;
  if (group === 15 || group === 16 || group === 17 || group === 20) return 14;
  if (group === 18) return 10;
  if (group === 19) return 5;
  if (group === 22) return 13;
  return 14;
}

function areaForKey(key, group) {
  if (group === 13) {
    for (const [pattern, area] of PAGE_TITLE_AREAS) {
      if (pattern.test(key)) return area;
    }
    for (const [prefix, area] of META_AREA_PREFIXES) {
      if (key.startsWith(prefix)) return area;
    }
    if (/^(Page not found|This plate came back empty|The page you were looking for|Try searching for a dish|Popular right now|Go home|Search the menu|Searching takes you|0 characters|0 items|1 item)/i.test(key)) {
      return 12;
    }
    return 14;
  }
  if (group === 12) return 11;
  return areaForGroup(group);
}

function dataSubject(parts, dataAr) {
  const top = parts[0];
  if (top === "brand") return "";
  if (top === "promos") return typeof parts[1] === "string" ? parts[1] : "";
  const index = typeof parts[1] === "number" ? parts[1] : 0;
  const list = dataAr[top];
  const item = Array.isArray(list) ? list[index] : null;
  if (!item || typeof item !== "object") return "";
  if (top === "timeline") {
    return truncate([item.year, item.title].filter(Boolean).join(" · "), 64);
  }
  return truncate(item.name || item.title || item.q || item.value || "", 64);
}

function dataLabel(parts, dataAr) {
  const top = parts[0];
  const config = DATA_CONFIG[top] || { labels: {} };
  const labels = config.labels || {};
  const last = parts[parts.length - 1];
  const prev = parts[parts.length - 2];

  if (top === "articles" && parts[2] === "body") {
    const bodyIndex = typeof parts[3] === "number" ? parts[3] : 0;
    const article = dataAr.articles[typeof parts[1] === "number" ? parts[1] : 0];
    const bodyItem = article && Array.isArray(article.body) ? article.body[bodyIndex] : null;
    if (last === "cite") return "مصدر اقتباس " + (bodyIndex + 1);
    if (last === "text") {
      const type = bodyItem && bodyItem.type;
      const map = { p: "فقرة مقال", h: "عنوان فرعي في مقال", quote: "اقتباس في مقال", list: "قائمة في مقال" };
      return (map[type] || "نص مقال") + " " + (bodyIndex + 1);
    }
    if (last === "items" || (typeof last === "number" && prev === "items")) {
      return "بند في مقال " + (bodyIndex + 1);
    }
  }

  if (last === "qty" && parts[parts.length - 3] === "ingredients") {
    const ingredientIndex = typeof parts[parts.length - 2] === "number" ? parts[parts.length - 2] : 0;
    return "كمية مكوّن " + (ingredientIndex + 1);
  }
  if (last === "item" && parts[parts.length - 3] === "ingredients") {
    const ingredientIndex = typeof parts[parts.length - 2] === "number" ? parts[parts.length - 2] : 0;
    return "مكوّن وصفة " + (ingredientIndex + 1);
  }

  if (typeof last === "number") {
    const field = prev;
    const label = labels[field] || ("نص " + top);
    return label + " " + (last + 1);
  }

  if (labels[last]) {
    if (["name", "title", "description", "excerpt", "author", "role", "bio", "tip", "badge", "q", "a", "quote"].includes(last)) {
      return labels[last];
    }
    if (last === "label" && top === "promos") return labels[last];
    return labels[last];
  }

  return "نص " + top;
}

function noteForData(parts, dataAr, english, arabic) {
  const notes = [];
  if (!english) notes.push("مفيش نص إنجليزي مقابل في data.js.");
  if (parts[0] === "articles" && parts[parts.length - 1] === "author") {
    const teamMap = new Map();
    dataAr.team.forEach((member, index) => {
      const en = dataEnTeam && dataEnTeam[index];
      if (member && member.name && en && en.name) teamMap.set(member.name, en.name);
    });
    const mapped = teamMap.get(arabic);
    if (mapped && english && mapped !== english) {
      notes.push("الاسم الإنجليزي في data.js مختلف عن العربي — راجعه.");
    } else if (!mapped) {
      notes.push("الاسم العربي مش مطابق لأي اسم في قائمة الفريق.");
    }
  }
  return notes.join(" ");
}

// Load content.
const dataWin = loadWithRetry(["assets/js/data.js", "assets/js/data-ar.js"], "data files");
const dataEn = dataWin.VERDANT_DATA;
const dataAr = dataWin.VERDANT_DATA_AR;
const dataEnTeam = Array.isArray(dataEn.team) ? dataEn.team : [];

// Load dictionaries.
const dictWin = loadWithRetry(
  ["assets/js/i18n-dictionary.js", "assets/js/i18n-dictionary-eg.js"],
  "dictionary files"
);
const dict = dictWin.VERDANT_I18N_DICT;

// Load legal strings.
const legal = loadLegal();

// Parse metadata.
const baseMeta = parseDictionarySource("assets/js/i18n-dictionary.js", "base");
const egMeta = parseDictionarySource("assets/js/i18n-dictionary-eg.js", "eg");

if (baseMeta.patternBlocks.length !== 251) {
  throw new Error("Base pattern count changed: parsed " + baseMeta.patternBlocks.length + ", expected 251.");
}
if (egMeta.patternBlocks.length !== 234) {
  throw new Error("EG pattern count changed: parsed " + egMeta.patternBlocks.length + ", expected 234.");
}
if (dict.patterns.length !== 485) {
  throw new Error("Merged pattern count changed: " + dict.patterns.length + ", expected 485.");
}

// Build attribute type map from live HTML/JS.
const attrTypes = {
  placeholder: new Set(),
  "aria-label": new Set(),
  title: new Set(),
  alt: new Set()
};

function addAttrType(type, value) {
  if (!value) return;
  const v = String(value).replace(/\s+/g, " ").trim();
  if (!v) return;
  if (attrTypes[type]) attrTypes[type].add(v);
}

function scanHtmlAttributes(rel) {
  const text = readSiteFile(rel);
  for (const match of text.matchAll(/\b(placeholder|aria-label|title|alt)="([^"]*)"/g)) {
    addAttrType(match[1], match[2]);
  }
}

function scanJsAttributes(rel) {
  const text = readSiteFile(rel);
  for (const match of text.matchAll(/\b(placeholder|aria-label|title|alt)\s*[:=]\s*["'`]([^"'`]*)["'`]/g)) {
    addAttrType(match[1], match[2]);
  }
  for (const match of text.matchAll(/setAttribute\(\s*["'](placeholder|aria-label|title|alt)["']\s*,\s*["'`]([^"'`]*)["'`]/g)) {
    addAttrType(match[1], match[2]);
  }
}

for (const file of fs.readdirSync(ROOT)) {
  if (file.endsWith(".html")) scanHtmlAttributes(file);
}
for (const dir of ["assets/js", "assets/js/pages"]) {
  const full = path.join(ROOT, dir);
  for (const file of fs.readdirSync(full)) {
    if (file.endsWith(".js")) scanJsAttributes(path.join(dir, file));
  }
}

function primaryAttrType(key) {
  if (attrTypes.placeholder.has(key)) return "placeholder";
  if (attrTypes.alt.has(key)) return "alt";
  if (attrTypes.title.has(key)) return "title";
  if (attrTypes["aria-label"].has(key)) return "aria-label";
  if (/^(Search meals|Remove current meal|Verdant home|Home|Menu|Basket|Rated |Energy:|Protein:|Carbohydrates:|Fat:|Monday calories|Tuesday calories|Wednesday calories|Thursday calories|Friday calories|Saturday calories|Sunday calories|Fruit, in its moment|Ways to reach Verdant|Orders and profile|Hide password)/i.test(key)) {
    return "aria-label";
  }
  if (/^A table of Verdant dishes/i.test(key)) return "alt";
  return "aria-label";
}

// Build records.
const records = [];
const recordByKey = new Map();
let roleOrder = 0;

function addRole(role) {
  role.order = roleOrder;
  roleOrder += 1;
  const key = String(role.english || "") + "\u0000" + role.arabic;
  let record = recordByKey.get(key);
  if (!record) {
    record = {
      key,
      english: role.english || "",
      arabic: role.arabic,
      roles: [role],
      deck: role.deck,
      kind: role.kind,
      area: role.area,
      group: role.group,
      label: role.label,
      source: role.source,
      aliases: [],
      order: role.order,
      note: role.note || ""
    };
    recordByKey.set(key, record);
    records.push(record);
    return record;
  }

  record.roles.push(role);
  if (role.source && role.source !== record.source && !record.aliases.includes(role.source)) {
    record.aliases.push(role.source);
  }
  if (role.deck === "ar") record.deck = "ar";
  if (role.kind === "محتوى") record.kind = "محتوى";
  if (!record.note && role.note) record.note = role.note;
  return record;
}

// 1) Data content.
for (const top of DATA_ORDER) {
  if (!Object.prototype.hasOwnProperty.call(dataAr, top)) continue;
  const leaves = [];
  walkLeaves(dataAr[top], top, leaves);
  for (const leaf of leaves) {
    const parts = parsePathParts(leaf.path);
    const enValue = resolveEnglishPath(parts, dataAr, dataEn);
    const english = typeof enValue === "string" ? enValue : "";
    const area = DATA_TOP_AREA[top] || 14;
    const label = dataLabel(parts, dataAr);
    const subject = dataSubject(parts, dataAr);
    addRole({
      type: "data",
      english,
      arabic: leaf.value,
      source: "data-ar.js → " + leaf.path,
      area,
      group: 0,
      kind: "محتوى",
      deck: "ar",
      label,
      subject,
      note: noteForData(parts, dataAr, english, leaf.value)
    });
  }
}

// 2) Dictionary strings — final merged values.
const dictKeyOrder = Object.keys(dict.strings);
for (const key of dictKeyOrder) {
  const arabic = dict.strings[key];
  if (typeof arabic !== "string" || !AR_RE.test(arabic)) continue;
  const isEg = egMeta.strings.has(key);
  const meta = isEg ? egMeta.strings.get(key) : baseMeta.strings.get(key);
  const block = meta ? meta.block : "unassigned";
  const group = blockToGroup(block, isEg);
  const area = areaForKey(key, group);
  const deck = isSentence(arabic) ? "ar" : "ui";
  const sourceFile = isEg ? "i18n-dictionary-eg.js" : "i18n-dictionary.js";
  addRole({
    type: "string",
    english: key,
    arabic,
    source: sourceFile + " → strings[" + JSON.stringify(key) + "]",
    area,
    group,
    kind: "واجهة",
    deck,
    label: "نص واجهة",
    subject: GROUP_BY_ID.get(group) ? GROUP_BY_ID.get(group).ar : "بقية الواجهة",
    note: ""
  });
}

// 3) Legal strings.
for (const [key, arabic] of Object.entries(legal.strings || {})) {
  if (typeof arabic !== "string" || !AR_RE.test(arabic)) continue;
  addRole({
    type: "legal",
    english: key,
    arabic,
    source: "legal-i18n.js → strings[" + JSON.stringify(key) + "]",
    area: 13,
    group: 22,
    kind: "قانوني",
    deck: "ar",
    label: "نص قانوني",
    subject: "الخصوصية والشروط",
    note: ""
  });
}

// 4) Arabic literals in page code (planner/layout/motion/i18n and any future file).
function scanJsStringLiterals(rel) {
  const text = readSiteFile(rel);
  const out = [];
  let i = 0;
  let line = 1;
  let prevToken = "";
  let prevChar = "";
  const n = text.length;

  const isRegexStart = () => {
    if (!prevToken) return true;
    if (/^(return|typeof|instanceof|in|of|new|delete|void|case|do|else|yield|await)$/.test(prevToken)) return true;
    return /[([{,;:=!&|?+\-*%^~<>]$/.test(prevChar);
  };

  while (i < n) {
    const ch = text[i];
    if (ch === "\n") {
      line += 1;
      i += 1;
      prevChar = ch;
      continue;
    }
    if (ch === "/" && text[i + 1] === "/") {
      while (i < n && text[i] !== "\n") i += 1;
      continue;
    }
    if (ch === "/" && text[i + 1] === "*") {
      i += 2;
      while (i < n && !(text[i] === "*" && text[i + 1] === "/")) {
        if (text[i] === "\n") line += 1;
        i += 1;
      }
      i += 2;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      const quote = ch;
      const startLine = line;
      let j = i + 1;
      let value = "";
      while (j < n) {
        const c = text[j];
        if (c === "\\") {
          value += c + (text[j + 1] || "");
          j += 2;
          continue;
        }
        if (c === quote) break;
        if (c === "\n") line += 1;
        value += c;
        j += 1;
      }
      if (AR_LETTER_RE.test(value)) {
        out.push({ file: rel, line: startLine, value });
      }
      i = j + 1;
      prevToken = "";
      prevChar = quote;
      continue;
    }
    if (ch === "/" && isRegexStart()) {
      let j = i + 1;
      let inClass = false;
      while (j < n) {
        const c = text[j];
        if (c === "\\") {
          j += 2;
          continue;
        }
        if (c === "[") inClass = true;
        else if (c === "]") inClass = false;
        else if (c === "/" && !inClass) break;
        else if (c === "\n") line += 1;
        j += 1;
      }
      i = j + 1;
      while (i < n && /[a-z]/i.test(text[i])) i += 1;
      prevToken = "regex";
      prevChar = "/";
      continue;
    }
    if (/[\w$]/.test(ch)) {
      let j = i;
      while (j < n && /[\w$]/.test(text[j])) j += 1;
      prevToken = text.slice(i, j);
      prevChar = text[j - 1];
      i = j;
      continue;
    }
    if (ch === " " || ch === "\t" || ch === "\r") {
      i += 1;
      continue;
    }
    prevChar = ch;
    if (!/[)\]]/.test(ch)) prevToken = "";
    i += 1;
  }

  const seen = new Set();
  return out.filter((item) => {
    if (!AR_LETTER_RE.test(item.value)) return false;
    if (/^\$?\d*و$/.test(item.value)) return false;
    const key = item.file + ":" + item.line + ":" + item.value;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

const codeFiles = [];
function collectJsFiles(dir) {
  for (const entry of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const rel = dir + "/" + entry.name;
    if (entry.isDirectory()) collectJsFiles(rel);
    else if (entry.name.endsWith(".js")) codeFiles.push(rel);
  }
}
collectJsFiles("assets/js");
const codeExcludedFiles = new Set([
  "assets/js/data-ar.js",
  "assets/js/i18n-dictionary.js",
  "assets/js/i18n-dictionary-eg.js",
  "assets/js/legal-i18n.js"
]);
const codeLiterals = [];
for (const rel of codeFiles) {
  if (codeExcludedFiles.has(rel)) continue;
  for (const item of scanJsStringLiterals(rel)) codeLiterals.push(item);
}

const arabicToEnglish = new Map();
for (const record of records) {
  if (record.english && !arabicToEnglish.has(record.arabic)) {
    arabicToEnglish.set(record.arabic, record.english);
  }
}

for (const item of codeLiterals) {
  const location = item.file + ":" + item.line;
  let english = CODE_EN_BY_LOCATION[location];
  if (!english) english = CODE_EN_BY_AR[item.value] || arabicToEnglish.get(item.value) || "";
  let area = 14;
  let group = 13;
  let label = "نص من كود الصفحة";
  if (item.file === "assets/js/pages/planner.js") {
    area = 4;
    group = 4;
    label = "نص من كود المخطط";
  } else if (item.file === "assets/js/layout.js" || item.file === "assets/js/motion.js" || item.file === "assets/js/i18n.js") {
    area = 1;
    group = 1;
    label = item.file === "assets/js/motion.js" ? "نص من كود الحركة" : "نص من كود الواجهة";
  }
  addRole({
    type: "code",
    english,
    arabic: item.value,
    source: location,
    area,
    group,
    kind: "واجهة",
    deck: isSentence(item.value) ? "ar" : "ui",
    label,
    subject: path.basename(item.file) + ":" + item.line,
    note: ""
  });
}

// 5) Patterns.
const finalPatterns = dict.patterns;
const egPatternCount = egMeta.patternBlocks.length;
for (let index = 0; index < finalPatterns.length; index += 1) {
  const pattern = finalPatterns[index];
  if (!pattern || !pattern.re || typeof pattern.replace !== "string") continue;
  if (!AR_RE.test(pattern.replace)) continue;
  let sourceFile;
  let sourceIndex;
  let block;
  if (index < egPatternCount) {
    sourceFile = "i18n-dictionary-eg.js";
    sourceIndex = index;
    block = egMeta.patternBlocks[index];
  } else {
    sourceFile = "i18n-dictionary.js";
    sourceIndex = index - egPatternCount;
    block = baseMeta.patternBlocks[sourceIndex];
  }
  const isEg = sourceFile === "i18n-dictionary-eg.js";
  const group = blockToGroup(block, isEg);
  const area = areaForGroup(group);
  addRole({
    type: "pattern",
    english: pattern.re.toString(),
    arabic: pattern.replace,
    source: sourceFile + " → patterns[" + sourceIndex + "]",
    area,
    group,
    kind: "واجهة",
    deck: "ui",
    label: "نمط واجهة",
    subject: GROUP_BY_ID.get(group) ? GROUP_BY_ID.get(group).ar : "بقية الواجهة",
    note: "",
    re: pattern.re
  });
}

// 6) Dictionary attributes.
for (const key of Object.keys(dict.attributes)) {
  const arabic = dict.attributes[key];
  if (typeof arabic !== "string" || !AR_RE.test(arabic)) continue;
  const isEg = egMeta.attributes.has(key);
  const meta = isEg ? egMeta.attributes.get(key) : baseMeta.attributes.get(key);
  const block = meta ? meta.block : "unassigned";
  const group = blockToGroup(block, isEg);
  const area = areaForKey(key, group);
  const sourceFile = isEg ? "i18n-dictionary-eg.js" : "i18n-dictionary.js";
  const attrType = primaryAttrType(key);
  addRole({
    type: "attr",
    english: key,
    arabic,
    source: sourceFile + " → attributes[" + JSON.stringify(key) + "]",
    area,
    group,
    kind: "واجهة",
    deck: "ui",
    label: "سمة واجهة",
    subject: attrType,
    note: "",
    attrType
  });
}

// 7) Legal attributes.
for (const [key, arabic] of Object.entries(legal.attributes || {})) {
  if (typeof arabic !== "string" || !AR_RE.test(arabic)) continue;
  addRole({
    type: "attr",
    english: key,
    arabic,
    source: "legal-i18n.js → attributes[" + JSON.stringify(key) + "]",
    area: 13,
    group: 22,
    kind: "واجهة",
    deck: "ui",
    label: "سمة قانونية",
    subject: "aria-label",
    note: "",
    attrType: "aria-label"
  });
}

// Sort and assign stable IDs.
function recordSort(a, b) {
  const areaA = Number(a.area);
  const areaB = Number(b.area);
  if (areaA !== areaB) return areaA - areaB;
  const kindOrder = { "محتوى": 0, "قانوني": 1, "واجهة": 2 };
  const kindA = kindOrder[a.kind] !== undefined ? kindOrder[a.kind] : 3;
  const kindB = kindOrder[b.kind] !== undefined ? kindOrder[b.kind] : 3;
  if (kindA !== kindB) return kindA - kindB;
  return a.order - b.order;
}

records.sort(recordSort);
records.forEach((record, index) => {
  record.id = "AR-" + String(index + 1).padStart(4, "0");
});

function recordSources(record) {
  return [record.source].concat(record.aliases);
}

function findRecordBySource(source) {
  return records.find((record) => record.roles.some((role) => role.source === source));
}

function findRecordByEnglish(english) {
  return records.find((record) => record.english === english);
}

// Coverage sets from source files.
const allArabicValues = new Set();
const allPairs = new Set();

for (const top of DATA_ORDER) {
  if (!Object.prototype.hasOwnProperty.call(dataAr, top)) continue;
  const leaves = [];
  walkLeaves(dataAr[top], top, leaves);
  for (const leaf of leaves) {
    allArabicValues.add(leaf.value);
    const parts = parsePathParts(leaf.path);
    const enValue = resolveEnglishPath(parts, dataAr, dataEn);
    const english = typeof enValue === "string" ? enValue : "";
    allPairs.add(english + "\u0000" + leaf.value);
  }
}
for (const key of Object.keys(dict.strings)) {
  const value = dict.strings[key];
  if (typeof value === "string" && AR_RE.test(value)) {
    allArabicValues.add(value);
    allPairs.add(key + "\u0000" + value);
  }
}
for (const pattern of dict.patterns) {
  if (pattern && typeof pattern.replace === "string" && AR_RE.test(pattern.replace)) {
    allArabicValues.add(pattern.replace);
    allPairs.add(pattern.re.toString() + "\u0000" + pattern.replace);
  }
}
for (const [key, value] of Object.entries(dict.attributes)) {
  if (typeof value === "string" && AR_RE.test(value)) {
    allArabicValues.add(value);
    allPairs.add(key + "\u0000" + value);
  }
}
for (const [key, value] of Object.entries(legal.strings || {})) {
  if (typeof value === "string" && AR_RE.test(value)) {
    allArabicValues.add(value);
    allPairs.add(key + "\u0000" + value);
  }
}
for (const [key, value] of Object.entries(legal.attributes || {})) {
  if (typeof value === "string" && AR_RE.test(value)) {
    allArabicValues.add(value);
    allPairs.add(key + "\u0000" + value);
  }
}
for (const item of codeLiterals) {
  allArabicValues.add(item.value);
  const location = item.file + ":" + item.line;
  const english = CODE_EN_BY_LOCATION[location] || CODE_EN_BY_AR[item.value] || arabicToEnglish.get(item.value) || "";
  allPairs.add(english + "\u0000" + item.value);
}

const recordKeys = new Set(records.map((record) => record.key));
const missingPairs = Array.from(allPairs).filter((key) => !recordKeys.has(key));
const renderedArabic = new Set(records.map((record) => record.arabic));
const unaccounted = Array.from(allArabicValues).filter((value) => !renderedArabic.has(value));

// Report helpers.
function mdCell(value) {
  return String(value === undefined || value === null ? "" : value)
    .replace(/\r?\n/g, "<br>")
    .replace(/\|/g, "&#124;")
    .replace(/`/g, "&#96;");
}

function mdCode(value) {
  return "`" + String(value === undefined || value === null ? "" : value)
    .replace(/\|/g, "\\|")
    .replace(/`/g, "&#96;") + "`";
}

function sourceCell(record, source) {
  const extra = record.aliases.length ? " · +" + record.aliases.length : "";
  return mdCode(source + extra);
}

function headingFor(record) {
  const role = record.roles[0];
  const label = role.label || "نص";
  const subject = role.subject || "";
  if (role.type === "string" && role.english) {
    return label + " — " + subject + " · " + truncate(role.english, 52);
  }
  if (subject) return label + " — " + subject;
  return label;
}

function aliasLine(record) {
  if (!record.aliases.length) return "";
  const shown = record.aliases.slice(0, 3).map(mdCode).join("، ");
  const more = record.aliases.length > 3 ? "، +" + (record.aliases.length - 3) + " مواضع" : "";
  return "- **كمان في:** " + shown + more;
}

// Counts.
const byArea = new Map();
const byKind = new Map();
for (const record of records) {
  byArea.set(record.area, (byArea.get(record.area) || 0) + 1);
  byKind.set(record.kind, (byKind.get(record.kind) || 0) + 1);
}
const arRecords = records.filter((record) => record.deck === "ar");
const uiRecords = records.filter((record) => record.deck === "ui");

// "Start here" selection.
const START_SELECTORS = [
  { label: "التاجلاين", find: () => findRecordByEnglish("Eat well. Live rooted.") },
  { label: "الإيبَرو/سطر التموضع", find: () => findRecordByEnglish("Seasonal · Local · Chef-crafted") },
  { label: "الهيرو ليد", find: () => findRecordByEnglish("Chef-crafted meals, balanced by a nutritionist and delivered across Cairo. Real food, thoughtfully grown.") },
  { label: "عنوان الرئيسية", find: () => findRecordByEnglish("Food with its feet on the ground") },
  { label: "رأي عميل 1", find: () => findRecordBySource("data-ar.js → testimonials[0].quote") },
  { label: "رأي عميل 2", find: () => findRecordBySource("data-ar.js → testimonials[1].quote") },
  { label: "رأي عميل 3", find: () => findRecordBySource("data-ar.js → testimonials[2].quote") },
  { label: "شرح المخطط", find: () => findRecordByEnglish("Tell the planner your daily target and it will build a balanced week from these dishes, with room to swap anything you fancy.") },
  { label: "شرح التغذية", find: () => findRecordByEnglish("Slide the target below to see how a day adds up, then make it properly personal in the calculator.") },
  { label: "مانيفستو مين إحنا", find: () => findRecordByEnglish("Verdant began with weekly lunches cooked for neighbours in Maadi. It still begins the same way every morning: with what is in season nearby, and with the question of whether a meal will leave you properly fed, not just full.") },
  { label: "جملة التموضع", find: () => findRecordByEnglish("We believe food should be rooted — in season, in place, and in the people who grow and cook it.") },
  { label: "ملخص النسخة التجريبية", find: () => findRecordByEnglish("Verdant is a demonstration website for a fictional Cairo food company. This policy explains, in plain terms, what the demo stores, where it stores it, and what never leaves your browser.") },
  { label: "شرح التخزين في المتصفح", find: () => findRecordByEnglish("This website runs entirely in your browser. There is no account database, no ordering system and no payment processor behind it. When you browse the menu, build a basket or a meal plan, create a demo account, place a demo order or subscribe to the newsletter, the result is saved in your own browser’s local storage. Nothing is sent to Verdant servers, because there are none to receive it.") },
  { label: "قيمة الموسم أولًا", find: () => findRecordBySource("data-ar.js → values[0].text") },
  { label: "نبذة المؤسسة", find: () => findRecordBySource("data-ar.js → team[0].bio") },
  { label: "نشرة البريد", find: () => findRecordByEnglish("One thoughtful email a week. No spam.") },
  { label: "شرح المطبخ في الرئيسية", find: () => findRecordByEnglish("Chef-crafted meals balanced by our nutritionist, cooked fresh in Maadi and delivered across Cairo. Plan the week once, in minutes, then get on with your life.") },
  { label: "خطوات الطلب", find: () => findRecordByEnglish("Pick your meals") },
  { label: "أول وصف وصفة", find: () => findRecordBySource("data-ar.js → recipes[0].description") },
  { label: "أول وصف وجبة", find: () => findRecordBySource("data-ar.js → meals[0].description") },
  { label: "أول مقتطف مقال", find: () => findRecordBySource("data-ar.js → articles[0].excerpt") }
];

const startHere = [];
const seenStartIds = new Set();
for (const item of START_SELECTORS) {
  const record = item.find();
  if (record && record.deck === "ar" && !seenStartIds.has(record.id)) {
    startHere.push({ label: item.label, record });
    seenStartIds.add(record.id);
  }
}
if (startHere.length < 15) {
  for (const record of arRecords) {
    if (startHere.length >= 15) break;
    if (seenStartIds.has(record.id)) continue;
    if (record.kind !== "محتوى") continue;
    startHere.push({ label: headingFor(record), record });
    seenStartIds.add(record.id);
  }
}
const startHereFinal = startHere.slice(0, 25);

// Generate COPY-AR.md.
const arLines = [];
arLines.push("# مرجع النصوص العربية — Verdant");
arLines.push("");
arLines.push("> نسخة مراجعة للعميل. كل نص هنا منسوخ حرفيًا من ملفات الموقع الحالية، من غير أي تحسين أو إعادة صياغة. البنود مرتّبة بترتيب الصفحات، وكل بند له رقم ثابت تقدر تشاور عليه.");
arLines.push("");
arLines.push("**إجمالي البنود في المرجع:** " + arRecords.length + " بند · **قيم عربية فريدة في الموقع:** " + allArabicValues.size + " · **أزواج (إنجليزي/عربي) فريدة:** " + records.length + ".");
arLines.push("");
arLines.push("## إزاي تراجع");
arLines.push("");
arLines.push("قول **رقم البند + البديل اللي عايزه**، أو استخدم واحد من التوجيهات دي:");
arLines.push("");
arLines.push("- «امسح» — البند مش عايزينه.");
arLines.push("- «قصّر» — نفس المعنى في عدد كلمات أقل.");
arLines.push("- «غيّر النبرة» — عايز النبرة أهدى/أدفأ/أوضح.");
arLines.push("- «وضّح» — الجملة مش مفهومة أو فيها لبس.");
arLines.push("- «ثبّت» — النص عاجبنا ومش عايزين نلمسه.");
arLines.push("");
arLines.push("بعد أي تعديل، غيّر **القيمة العربية فقط** في الملف المصدر المكتوب في البند. متغيّرش المفاتيح أو الـ ids أو الـ regex أو الـ placeholders أو الأرقام أو الأسعار. راجع النسختين الإنجليزية والعربية على 360 px قبل ما تعتبر التعديل خلص.");
arLines.push("");
arLines.push("## ابدأ من هنا");
arLines.push("");
arLines.push("أهم 20 سطر بيحددوا شخصية العلامة. لو هتراجع حاجة واحدة بس، ابدأ من دول:");
arLines.push("");
for (const item of startHereFinal) {
  arLines.push("- **" + item.record.id + "** · " + item.label + " — «" + truncate(item.record.arabic, 150) + "»");
}
arLines.push("");
arLines.push("## إحصاء سريع");
arLines.push("");
arLines.push("| المنطقة | بنود فريدة | محتوى | واجهة | قانوني |");
arLines.push("| --- | ---: | ---: | ---: | ---: |");
for (const area of AREAS) {
  const list = records.filter((record) => Number(record.area) === Number(area.n));
  if (!list.length) continue;
  const content = list.filter((record) => record.kind === "محتوى").length;
  const ui = list.filter((record) => record.kind === "واجهة").length;
  const legalCount = list.filter((record) => record.kind === "قانوني").length;
  arLines.push("| " + area.n + " · " + area.ar + " | " + list.length + " | " + content + " | " + ui + " | " + legalCount + " |");
}
arLines.push("");
arLines.push("**ملاحظات التوليد:**");
arLines.push("");
arLines.push("- المصادر: `data-ar.js`، `i18n-dictionary.js`، `i18n-dictionary-eg.js`، `legal-i18n.js`، وكود `planner.js` / `layout.js` / `motion.js` / `i18n.js`.");
arLines.push("- الإنجليزي بيتقابل من `data.js` بنفس المسار، مع مطابقة `id` الأول لو المصفوفة فيها ids؛ ولو مفيش مقابل بيظهر `—`.");
arLines.push("- النصوص الطويلة من الواجهة (20 حرف وأكتر، أو المنتهية بنقطة/سؤال/تعجب) موجودة هنا. النصوص القصيرة والأنماط والسمات في `COPY-UI-AR.md`.");
arLines.push("- المكوّنات والأسماء المتكررة بنفس الإنجليزي والعربي تظهر مرة واحدة، وكل مواضعها في سطر «كمان في».");
arLines.push("- اسم `Verdant` في النثر العربي بيتحوّل وقت التشغيل لـ «فيردانت» عن طريق `i18n.js`؛ القيمة المخزنة في القاموس تفضل `Verdant`، وده اللي بيظهر هنا.");
arLines.push("- ملف CSV الكامل: `arabic-copy.csv`. المرجع المختصر للواجهة: `COPY-UI-AR.md`.");
arLines.push("");
arLines.push("---");
arLines.push("");

for (const area of AREAS) {
  const list = arRecords
    .filter((record) => Number(record.area) === Number(area.n))
    .sort(recordSort);
  if (!list.length) continue;
  arLines.push("## " + area.n + ". " + area.ar);
  arLines.push("");
  for (const record of list) {
    arLines.push("### " + record.id + " · " + headingFor(record));
    arLines.push("- **عربي:** «" + record.arabic + "»");
    arLines.push("- **إنجليزي:** " + (record.english || "—"));
    arLines.push("- **المصدر:** " + mdCode(record.source));
    arLines.push("- **النوع:** " + record.kind);
    const aliases = aliasLine(record);
    if (aliases) arLines.push(aliases);
    if (record.note) arLines.push("- **ملاحظة:** " + record.note);
    arLines.push("");
  }
}

arLines.push("---");
arLines.push("");
arLines.push("_تم توليد الملف بواسطة `skills/verdant-brand/scripts/extract-copy.mjs`. لإعادة التوليد: `node skills/verdant-brand/scripts/extract-copy.mjs`._");
arLines.push("");

// Generate COPY-UI-AR.md.
const uiLines = [];
uiLines.push("# مرجع الواجهة العربية — Verdant");
uiLines.push("");
uiLines.push("> المرجع الكامل لكل نص واجهة قصير، وكل نمط ترجمة، وكل سمة (`placeholder` / `aria-label` / `title` / `alt`) في النسخة العربية. الجمل الطويلة موجودة في `COPY-AR.md` ومش مكررة هنا.");
uiLines.push("");
uiLines.push("**بنود الواجهة الأساسية:** " + uiRecords.length + " · **الأنماط:** " + records.filter((record) => record.roles.some((role) => role.type === "pattern")).length + " · **السمات:** " + records.filter((record) => record.roles.some((role) => role.type === "attr")).length + ".");
uiLines.push("");
uiLines.push("## إزاي تستخدم المرجع");
uiLines.push("");
uiLines.push("- رقم البند في الجدول هو نفسه في `arabic-copy.csv` وفي `COPY-AR.md`. قول الرقم والبديل.");
uiLines.push("- العمود الإنجليزي هو **مفتاح القاموس** الحرفي، مش ترجمة؛ غيّر القيمة العربية بس.");
uiLines.push("- `+N` بعد المصدر معناه إن نفس النص موجود في N مواضع تانية؛ البند نفسه مش مكرر.");
uiLines.push("- النمط الإنجليزي مكتوب كـ regex في العمود الأول. **متغيّرش الـ regex**؛ غيّر البديل العربي بس، وحافظ على `$1` و`$2` و`{count}` كما هي.");
uiLines.push("- السمات متجمعة حسب النوع: `placeholder` ثم `aria-label` ثم `title` ثم `alt`.");
uiLines.push("- «مثال» في جدول الأنماط بيتولّد من أقرب نص إنجليزي مطابق للنمط، ولو مفيش مثال بيظهر `—`.");
uiLines.push("- اسم `Verdant` في النثر العربي بيتحوّل وقت التشغيل لـ «فيردانت» عن طريق `i18n.js`؛ القيمة المخزنة في القاموس تفضل `Verdant`.");
uiLines.push("");
uiLines.push("---");
uiLines.push("");

const uiGroupsWithContent = new Set();
for (const record of uiRecords) {
  for (const role of record.roles) {
    if (role.type === "string" || role.type === "pattern" || role.type === "code") {
      uiGroupsWithContent.add(role.group);
    }
  }
}

const renderedUiStringIds = new Set();
const renderedUiPatternIds = new Set();
const renderedUiCodeIds = new Set();
const renderedAttrIds = new Set();

function uiStringRolesForGroup(group) {
  const rows = [];
  for (const record of records) {
    if (renderedUiStringIds.has(record.id)) continue;
    const role = record.roles.find((item) => item.type === "string" && item.group === group && item.deck === "ui");
    if (role) {
      rows.push({ record, role });
      renderedUiStringIds.add(record.id);
    }
  }
  rows.sort((a, b) => a.role.order - b.role.order);
  return rows;
}

function uiPatternRolesForGroup(group) {
  const rows = [];
  for (const record of records) {
    if (renderedUiPatternIds.has(record.id)) continue;
    const role = record.roles.find((item) => item.type === "pattern" && item.group === group);
    if (role) {
      rows.push({ record, role });
      renderedUiPatternIds.add(record.id);
    }
  }
  rows.sort((a, b) => a.role.order - b.role.order);
  return rows;
}

function uiCodeRolesForGroup(group) {
  const rows = [];
  for (const record of records) {
    if (renderedUiCodeIds.has(record.id)) continue;
    const role = record.roles.find((item) => item.type === "code" && item.group === group);
    if (role) {
      rows.push({ record, role });
      renderedUiCodeIds.add(record.id);
    }
  }
  rows.sort((a, b) => {
    if (a.role.source < b.role.source) return -1;
    if (a.role.source > b.role.source) return 1;
    return a.role.order - b.role.order;
  });
  return rows;
}

function renderUiStrings(group) {
  const rows = uiStringRolesForGroup(group);
  if (!rows.length) return;
  uiLines.push("### نصوص الواجهة");
  uiLines.push("");
  uiLines.push("| ID | English | عربي | المصدر |");
  uiLines.push("| --- | --- | --- | --- |");
  for (const { record, role } of rows) {
    uiLines.push("| " + record.id + " | " + mdCell(role.english) + " | " + mdCell(record.arabic) + " | " + sourceCell(record, role.source) + " |");
  }
  uiLines.push("");
}

function renderUiPatterns(group) {
  const rows = uiPatternRolesForGroup(group);
  if (!rows.length) return;
  uiLines.push("### أنماط الترجمة");
  uiLines.push("");
  uiLines.push("| ID | النمط الإنجليزي | البديل العربي | مثال | المصدر |");
  uiLines.push("| --- | --- | --- | --- | --- |");
  for (const { record, role } of rows) {
    const example = renderedPatternExample(role.re, record.arabic);
    uiLines.push("| " + record.id + " | " + mdCode(role.english) + " | " + mdCell(record.arabic) + " | " + mdCell(example) + " | " + sourceCell(record, role.source) + " |");
  }
  uiLines.push("");
}

function renderUiCode(group) {
  const rows = uiCodeRolesForGroup(group);
  if (!rows.length) return;
  uiLines.push("### نصوص مباشرة من كود الصفحة");
  uiLines.push("");
  uiLines.push("| ID | English | عربي | الموضع | ملاحظة |");
  uiLines.push("| --- | --- | --- | --- | --- |");
  for (const { record, role } of rows) {
    const noteParts = [];
    if (record.deck === "ar") noteParts.push("في COPY-AR.md");
    else if (!isSentence(record.arabic)) noteParts.push("جزء جملة يُركّب في المتصفح");
    if (record.roles.some((item) => item.type === "string")) noteParts.push("مشترك مع القاموس");
    uiLines.push("| " + record.id + " | " + mdCell(role.english || "—") + " | " + mdCell(record.arabic) + " | " + mdCode(role.source) + " | " + mdCell(noteParts.join(" · ")) + " |");
  }
  uiLines.push("");
}

for (const group of GROUPS) {
  if (!uiGroupsWithContent.has(group.id)) continue;
  uiLines.push("## " + group.id + ". " + group.ar + " — " + group.en);
  uiLines.push("");
  renderUiStrings(group.id);
  renderUiPatterns(group.id);
  renderUiCode(group.id);
}

// Attributes section.
const attrRecords = records.filter((record) => record.roles.some((role) => role.type === "attr"));
if (attrRecords.length) {
  uiLines.push("## السمات");
  uiLines.push("");
  uiLines.push("> الأنواع مشتقة من استخدام السمة في HTML/JS. لو سمة مستخدمة في أكتر من نوع، بتظهر تحت النوع الأساسي مع ملاحظة.");
  uiLines.push("");
  const attrOrder = ["placeholder", "aria-label", "title", "alt"];
  for (const type of attrOrder) {
    const rows = [];
    for (const record of attrRecords) {
      if (renderedAttrIds.has(record.id)) continue;
      const attrRoles = record.roles.filter((role) => role.type === "attr" && role.attrType === type);
      if (!attrRoles.length) continue;
      rows.push({ record, role: attrRoles[0] });
      renderedAttrIds.add(record.id);
    }
    if (!rows.length) continue;
    rows.sort((a, b) => a.role.order - b.role.order);
    uiLines.push("### " + type);
    uiLines.push("");
    uiLines.push("| ID | English | عربي | ملاحظة | المصدر |");
    uiLines.push("| --- | --- | --- | --- | --- |");
    for (const { record, role } of rows) {
      const noteParts = [];
      const otherTypes = Array.from(new Set(record.roles.filter((item) => item.type === "attr").map((item) => item.attrType))).filter((item) => item !== type);
      if (otherTypes.length) noteParts.push("أيضًا: " + otherTypes.join("، "));
      if (record.roles.some((item) => item.type === "string")) noteParts.push("نص واجهة كذلك");
      uiLines.push("| " + record.id + " | " + mdCell(role.english) + " | " + mdCell(record.arabic) + " | " + mdCell(noteParts.join(" · ")) + " | " + sourceCell(record, role.source) + " |");
    }
    uiLines.push("");
  }
}

uiLines.push("---");
uiLines.push("");
uiLines.push("_تم توليد الملف بواسطة `skills/verdant-brand/scripts/extract-copy.mjs`. لإعادة التوليد: `node skills/verdant-brand/scripts/extract-copy.mjs`._");
uiLines.push("");

// Generate CSV.
const csvRows = [["id", "area", "kind", "source", "english", "arabic", "length"]];
for (const record of records) {
  const area = AREA_BY_N.get(Number(record.area));
  csvRows.push([
    record.id,
    (area ? area.n + " · " + area.ar : String(record.area)),
    record.kind,
    record.source,
    record.english,
    record.arabic,
    String(charLength(record.arabic))
  ]);
}

function csvEscape(value) {
  const text = String(value === undefined || value === null ? "" : value);
  if (/[",\r\n]/.test(text)) return '"' + text.replace(/"/g, '""') + '"';
  return text;
}

const csv = "\uFEFF" + csvRows.map((row) => row.map(csvEscape).join(",")).join("\r\n") + "\r\n";

// Pattern example renderer: try the English corpus first, then synthetic
// values, and show a real rendered output where one exists.
function renderedPatternExample(re, replacement) {
  if (!re) return "—";
  const candidates = [];
  const addCandidate = (value) => {
    if (typeof value !== "string" || !value.trim()) return;
    if (value.length > 140) return;
    candidates.push(value);
  };
  for (const key of Object.keys(dict.strings)) addCandidate(key);
  for (const key of Object.keys(dict.attributes)) addCandidate(key);
  for (const top of DATA_ORDER) {
    const leaves = [];
    walkLeaves(dataEn[top], top, leaves);
    for (const leaf of leaves) addCandidate(leaf.value);
  }
  for (const key of Object.keys(legal.strings || {})) addCandidate(key);
  const synthetic = [
    "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday",
    "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December",
    "Jan", "Feb", "Mar", "Apr", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    "0 items", "1 item", "2 items", "21 meals", "0 characters", "1 character", "20 characters",
    "1 dish", "2 dishes", "1 story", "2 stories", "1 recipe", "2 recipes", "1 result", "2 results",
    "1,527 kcal", "2,000 kcal", "480 kcal", "1,200 kcal", "3,600 kcal",
    "1,200 and 3,600 kcal", "2,000 kcal target", "1,527 kcal per day, 76 percent of your 2,000 kcal target",
    "35 EGP", "EGP 35", "EGP 500", "EGP 1,000", "185 EGP", "EGP 35 each",
    "20% off", "10% off", "20% off your first order", "10% off weekly orders", "1% off",
    "150 g", "38 g protein", "1 g", "14 g", "14 g for every 1,000 kcal", "150 g protein/day",
    "12 min", "25 min", "1 min", "1 min read", "12 min read", "1 hour", "2 hours",
    "2 servings", "4 servings", "1 serving", "1 tbsp", "2 tbsp", "1 tsp", "1 clove", "1 pinch", "1 kg", "2 kg",
    "35 ml", "1 L", "0 percent", "76 percent", "100 percent",
    "12:00", "18:00", "12:00 to 15:00", "5 December 2026", "Monday 5 December 2026",
    "Showing 1 of 16 dishes", "Showing 1 of 16 dish", "Showing 1 of 16 results",
    "Showing 1 of 16 stories", "Showing 1 of 16 recipes", "Showing 1 of 16 meals",
    "Showing 1 result", "Showing 16 of 16 dishes", "Showing 1 of 16",
    "Monday calories: 0 of 2,000 kilocalories (0% of daily target)",
    "1 of 21 meals planned", "21 of 21 meals planned", "1 item in your basket", "2 items in your basket",
    "Rated 4.5 out of 5", "Rated 5 out of 5", "1 review", "1 order",
    "Search meals…", "· Made in Cairo."
  ];
  for (const value of synthetic) addCandidate(value);
  const unique = Array.from(new Set(candidates));
  unique.sort((a, b) => a.length - b.length || a.localeCompare(b));
  for (const candidate of unique) {
    try {
      re.lastIndex = 0;
      if (!re.test(candidate)) continue;
      re.lastIndex = 0;
      const output = candidate.replace(re, replacement);
      if (output && output !== candidate && AR_RE.test(output)) return truncate(output, 90);
    } catch (err) {
      continue;
    }
  }
  return "—";
}

const uiText = uiLines.join("\n") + "\n";
const arText = arLines.join("\n") + "\n";
const deckText = arText + "\n" + uiText;
const missingDeckIds = records.filter((record) => !deckText.includes(record.id));
const missingDeckArabic = Array.from(allArabicValues).filter((value) => !deckText.includes(value));

// Write outputs.
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(path.join(OUT_DIR, "COPY-AR.md"), arText, "utf8");
fs.writeFileSync(path.join(OUT_DIR, "COPY-UI-AR.md"), uiText, "utf8");
fs.writeFileSync(path.join(OUT_DIR, "arabic-copy.csv"), csv, "utf8");

// Print coverage report.
const unpaired = records.filter((record) => !record.english);
const noArabicStrings = Object.entries(dict.strings)
  .filter(([, value]) => typeof value === "string" && !AR_RE.test(value))
  .map(([key, value]) => ({ key, value }));
const noArabicPatterns = dict.patterns.filter((pattern) => pattern && typeof pattern.replace === "string" && !AR_RE.test(pattern.replace));

console.log("");
console.log("Verdant Arabic copy inventory");
console.log("=============================");
console.log("Source files:");
console.log("  assets/js/data.js + data-ar.js");
console.log("  assets/js/i18n-dictionary.js + i18n-dictionary-eg.js");
console.log("  assets/js/legal-i18n.js");
console.log("  Arabic literals in assets/js/**/*.js");
console.log("");
console.log("Counts:");
console.log("  Data Arabic leaves:        " + (() => {
  let count = 0;
  for (const top of DATA_ORDER) {
    const leaves = [];
    walkLeaves(dataAr[top], top, leaves);
    count += leaves.length;
  }
  return count;
})());
console.log("  Dictionary strings (AR):   " + Object.values(dict.strings).filter((value) => typeof value === "string" && AR_RE.test(value)).length);
console.log("  Dictionary patterns (AR):  " + dict.patterns.filter((pattern) => pattern && typeof pattern.replace === "string" && AR_RE.test(pattern.replace)).length);
console.log("  Dictionary attributes:     " + Object.values(dict.attributes).filter((value) => typeof value === "string" && AR_RE.test(value)).length);
console.log("  Legal strings:             " + Object.values(legal.strings || {}).filter((value) => typeof value === "string" && AR_RE.test(value)).length);
console.log("  Legal attributes:          " + Object.values(legal.attributes || {}).filter((value) => typeof value === "string" && AR_RE.test(value)).length);
console.log("  Code Arabic literals:      " + codeLiterals.length);
console.log("");
console.log("Inventory:");
console.log("  Unique Arabic values:      " + allArabicValues.size);
console.log("  Unique (English, Arabic):  " + records.length);
console.log("  COPY-AR.md items:          " + arRecords.length);
console.log("  COPY-UI-AR.md records:     " + uiRecords.length);
console.log("  CSV rows (incl. header):   " + (records.length + 1));
console.log("");
console.log("By area:");
for (const area of AREAS) {
  const count = byArea.get(Number(area.n)) || 0;
  if (count) console.log("  " + area.n + " " + area.ar + ": " + count);
}
console.log("");
console.log("By kind:");
for (const [kind, count] of byKind) console.log("  " + kind + ": " + count);
console.log("");
console.log("Coverage:");
console.log("  unaccounted Arabic strings = " + unaccounted.length);
console.log("  missing (English, Arabic) pairs = " + missingPairs.length);
console.log("  records missing from both decks = " + missingDeckIds.length);
console.log("  Arabic values missing from both decks = " + missingDeckArabic.length);
console.log("  records without English = " + unpaired.length);
console.log("  dictionary strings with no Arabic (excluded on purpose) = " + noArabicStrings.length);
console.log("  dictionary patterns with no Arabic (excluded on purpose) = " + noArabicPatterns.length);
if (unaccounted.length) {
  console.log("  UNACCOUNTED EXAMPLES:");
  for (const value of unaccounted.slice(0, 10)) console.log("    " + JSON.stringify(value));
}
if (missingPairs.length) {
  console.log("  MISSING PAIR EXAMPLES:");
  for (const value of missingPairs.slice(0, 10)) console.log("    " + JSON.stringify(value));
}
if (unpaired.length) {
  console.log("  UNPAIRED EXAMPLES:");
  for (const record of unpaired.slice(0, 15)) console.log("    " + record.id + " " + record.source + " " + JSON.stringify(record.arabic));
}
if (noArabicStrings.length) {
  console.log("  NO-ARABIC KEYS:");
  for (const item of noArabicStrings) console.log("    " + JSON.stringify(item.key) + " => " + JSON.stringify(item.value));
}
if (noArabicPatterns.length) {
  console.log("  NO-ARABIC PATTERNS: " + noArabicPatterns.map((pattern) => pattern.re.toString()).join(" | "));
}
console.log("");
for (const [name, content] of [["COPY-AR.md", arText], ["COPY-UI-AR.md", uiText], ["arabic-copy.csv", csv]]) {
  const hash = crypto.createHash("sha256").update(content, "utf8").digest("hex").slice(0, 16);
  console.log("  " + name + " sha256:" + hash);
}
console.log("");
console.log("Output directory: " + OUT_DIR);

if (unaccounted.length || missingPairs.length || missingDeckIds.length || missingDeckArabic.length) {
  process.exitCode = 1;
}
