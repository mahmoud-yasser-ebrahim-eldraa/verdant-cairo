/**
 * Journal page — editorial masthead, category/search filtering, a featured
 * story, an article grid and a deep-linkable article reader modal.
 *
 * Data comes from VERDANT_DATA.articles. All dynamic strings are escaped
 * with VerdantUI.escapeHtml before reaching innerHTML. No inline handlers,
 * no console output, no globals besides the documented namespaces used.
 */
(function () {
  "use strict";

  var CATEGORIES = ["All", "Nutrition", "Habits", "Sustainability", "Kitchen"];

  var state = {
    category: "All",
    query: ""
  };

  var articles = [];
  var featuredArticle = null;
  var reader = null;
  var readerId = null;
  var switchingReader = false;

  var els = {};

  /**
   * Escape a value for HTML text/attribute interpolation.
   * @param {*} value - Value to escape.
   * @returns {string} Escaped string.
   */
  function esc(value) {
    var ui = window.VerdantUI;
    if (ui && typeof ui.escapeHtml === "function") return ui.escapeHtml(value);
    return String(value === null || value === undefined ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * Translate a single English source string via VerdantI18n when loaded.
   * @param {string} text - English source text.
   * @returns {string} Translated text, or the source text unchanged.
   */
  function tr(text) {
    return (window.VerdantI18n && typeof window.VerdantI18n.t === "function")
      ? window.VerdantI18n.t(text)
      : text;
  }

  /**
   * Render a shared icon, with a safe fallback if UI is unavailable.
   * @param {string} name - Icon name.
   * @returns {string} SVG markup.
   */
  function icon(name) {
    var ui = window.VerdantUI;
    if (ui && typeof ui.icon === "function") return ui.icon(name);
    return '<svg class="icon" aria-hidden="true" focusable="false"><use href="#i-' + esc(name) + '"></use></svg>';
  }

  /**
   * Format an ISO date for display, e.g. "18 Nov 2026".
   * @param {*} value - Date value from the catalogue.
   * @returns {string} Human-readable date, or the raw string.
   */
  function formatDate(value) {
    if (!value) return "";
    var text = String(value);
    var parsed = /^\d{4}-\d{2}-\d{2}$/.test(text) ? new Date(text + "T00:00:00") : new Date(text);
    if (Number.isNaN(parsed.getTime())) return text;
    return parsed.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }

  /**
   * Initials for an author avatar fallback.
   * @param {string} name - Person name.
   * @returns {string} One or two initials.
   */
  function initialsOf(name) {
    var parts = String(name || "").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "V";
    return parts.slice(0, 2).map(function (part) { return part.charAt(0); }).join("").toUpperCase();
  }

  /**
   * Find a team record matching an article author, when available.
   * @param {string} authorName - Author name from the article.
   * @returns {Object|null} Team member, or null.
   */
  function teamMemberFor(authorName) {
    var data = window.VERDANT_DATA || {};
    var team = Array.isArray(data.team) ? data.team : [];
    for (var i = 0; i < team.length; i += 1) {
      if (team[i] && team[i].name === authorName) return team[i];
    }
    return null;
  }

  /**
   * Find an article by id.
   * @param {string} id - Article id.
   * @returns {Object|null} Article, or null.
   */
  function findArticle(id) {
    for (var i = 0; i < articles.length; i += 1) {
      if (articles[i] && String(articles[i].id) === String(id)) return articles[i];
    }
    return null;
  }

  /**
   * Plain text searchable for an article, including body copy.
   * @param {Object} article - Article record.
   * @returns {string} Lower-case haystack.
   */
  function articleHaystack(article) {
    var parts = [article.title, article.excerpt, article.author, article.category, article.id];
    var body = Array.isArray(article.body) ? article.body : [];
    body.forEach(function (block) {
      if (!block || typeof block !== "object") return;
      parts.push(block.text, block.h, block.p, block.cite);
      if (Array.isArray(block.items)) parts.push.apply(parts, block.items);
    });
    return parts.filter(Boolean).join(" ").toLowerCase();
  }

  /**
   * Whether an article matches the active category and search query.
   * @param {Object} article - Article record.
   * @returns {boolean} True when it should be shown.
   */
  function matchesFilters(article) {
    if (state.category !== "All") {
      var category = String(article.category || "").trim().toLowerCase();
      if (category !== state.category.toLowerCase()) return false;
    }
    var query = state.query.trim().toLowerCase();
    if (!query) return true;
    var haystack = articleHaystack(article);
    return query.split(/\s+/).filter(Boolean).every(function (token) {
      return haystack.indexOf(token) !== -1;
    });
  }

  /**
   * Author row used on the featured card.
   * @param {Object} article - Article record.
   * @returns {string} HTML markup.
   */
  function authorRowMarkup(article) {
    var member = teamMemberFor(article.author);
    var role = member && member.role ? String(member.role) : "";
    return '<div class="journal-featured__author">' +
      '<span class="journal-avatar" aria-hidden="true">' + esc(initialsOf(article.author)) + "</span>" +
      '<span class="journal-featured__author-text">' +
        "<strong>" + esc(article.author || "Verdant kitchen") + "</strong>" +
        (role ? '<span class="muted">' + esc(role) + "</span>" : "") +
      "</span>" +
    "</div>";
  }

  /**
   * Large split featured-story card.
   * @param {Object} article - Featured article.
   * @returns {string} HTML markup.
   */
  function featuredMarkup(article) {
    var id = String(article.id || "");
    var href = "journal.html#article-" + encodeURIComponent(id);
    var meta = [];
    if (article.category) {
      meta.push('<span class="badge badge--forest">' + esc(article.category) + "</span>");
    }
    if (article.date) {
      meta.push('<time datetime="' + esc(article.date) + '">' + esc(formatDate(article.date)) + "</time>");
    }
    if (article.readTime !== null && article.readTime !== undefined) {
      meta.push('<span class="journal-meta-item">' + icon("clock") + "<span>" + esc(String(article.readTime)) + " min read</span></span>");
    }

    var ui = window.VerdantUI;
    var imageSrc = article.image ? String(article.image) : ui && ui.FALLBACK_IMAGE ? String(ui.FALLBACK_IMAGE) : "";

    return '<article class="journal-featured reveal" data-article-id="' + esc(id) + '">' +
      '<a class="journal-featured__media" href="' + esc(href) + '" data-open-article="' + esc(id) + '" aria-label="' + esc("Read featured story: " + (article.title || "Article")) + '">' +
        '<img src="' + esc(imageSrc) + '" alt="' + esc(article.title || "") + '" width="1200" height="800" loading="lazy" decoding="async">' +
        '<span class="badge badge--sun journal-featured__badge">Featured story</span>' +
      "</a>" +
      '<div class="journal-featured__body">' +
        (meta.length ? '<div class="journal-featured__meta">' + meta.join("") + "</div>" : "") +
        '<h2 class="journal-featured__title"><a href="' + esc(href) + '" data-open-article="' + esc(id) + '">' + esc(article.title || "Article") + "</a></h2>" +
        (article.excerpt ? '<p class="journal-featured__excerpt">' + esc(article.excerpt) + "</p>" : "") +
        authorRowMarkup(article) +
        '<a class="btn btn--primary journal-featured__cta" href="' + esc(href) + '" data-open-article="' + esc(id) + '">' +
          "<span>Read the story</span>" + icon("arrow-right") +
        "</a>" +
      "</div>" +
    "</article>";
  }

  /**
   * Designed empty state for the current filter combination.
   * @returns {string} HTML markup.
   */
  function emptyMarkup() {
    var title = "No stories here yet";
    var text = "There is nothing to read under this filter just yet. Try another topic — the journal has more to offer.";
    if (state.category === "Kitchen" && !state.query) {
      title = "The Kitchen notebook is still being written";
      text = "We have no Kitchen stories yet. Our kitchen notes are taking shape — in the meantime, Nutrition and Sustainability are a good place to start.";
    } else if (state.query) {
      title = "No stories match that search";
      text = "Nothing in the journal matches \u201C" + state.query + "\u201D yet. Try a shorter word, an author\u2019s name, or browse by topic.";
    }
    var ui = window.VerdantUI;
    if (ui && typeof ui.emptyState === "function") {
      return ui.emptyState({
        icon: "leaf",
        title: title,
        text: text,
        actionLabel: "View all stories",
        actionHref: "journal.html"
      });
    }
    return '<div class="empty-state"><span class="empty-state__icon" aria-hidden="true">' + icon("leaf") + "</span>" +
      '<h3 class="empty-state__title">' + esc(title) + "</h3>" +
      '<p class="empty-state__text">' + esc(text) + "</p>" +
      '<a class="btn btn--primary" href="journal.html">View all stories</a></div>';
  }

  /**
   * Update category chip pressed/active states.
   */
  function syncChips() {
    var chips = document.querySelectorAll("[data-journal-category]");
    chips.forEach(function (chip) {
      var active = chip.getAttribute("data-journal-category") === state.category;
      chip.classList.toggle("is-active", active);
      chip.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  /**
   * Render the featured story, grid, empty state and counts for the
   * active category/search combination.
   */
  function render() {
    if (!els.featured || !els.grid) return;

    var filtered = articles.filter(matchesFilters);
    var featured = null;
    if (featuredArticle) {
      for (var i = 0; i < filtered.length; i += 1) {
        if (filtered[i] && String(filtered[i].id) === String(featuredArticle.id)) {
          featured = filtered[i];
          break;
        }
      }
    }
    var gridArticles = featured
      ? filtered.filter(function (article) { return String(article.id) !== String(featuredArticle.id); })
      : filtered;

    els.featuredSection.hidden = !featured;
    els.featured.innerHTML = featured ? featuredMarkup(featured) : "";

    els.gridSection.hidden = gridArticles.length === 0;
    var ui = window.VerdantUI;
    els.grid.innerHTML = gridArticles.map(function (article, index) {
      if (ui && typeof ui.articleCard === "function") return ui.articleCard(article, { index: index });
      return "";
    }).join("");

    els.emptyWrap.hidden = filtered.length !== 0;
    els.emptyWrap.innerHTML = filtered.length === 0 ? emptyMarkup() : "";

    if (els.gridTitle) {
      els.gridTitle.textContent = featured
        ? "More to read"
        : state.category !== "All"
          ? state.category + " stories"
          : "Latest stories";
    }

    if (els.count) {
      var label = filtered.length + (filtered.length === 1 ? " story" : " stories");
      if (state.category !== "All") label += " in " + state.category;
      if (state.query) label += " matching \u201C" + state.query + "\u201D";
      els.count.textContent = label;
    }

    if (els.clear) {
      els.clear.hidden = !(state.category !== "All" || state.query);
    }

    syncChips();

    if (ui && typeof ui.observeReveals === "function") {
      try { ui.observeReveals(document); } catch (err) { /* reveals are decorative */ }
    }
  }

  /**
   * Set the active category and re-render.
   * @param {string} category - Category label, or "All".
   */
  function setCategory(category) {
    state.category = CATEGORIES.indexOf(category) !== -1 ? category : "All";
    render();
  }

  /**
   * Clear category and search, returning focus somewhere sensible.
   */
  function clearFilters() {
    state.category = "All";
    state.query = "";
    if (els.search) els.search.value = "";
    render();
    var active = document.activeElement;
    if (active && active.hidden) {
      var allChip = document.querySelector('[data-journal-category="All"]');
      if (allChip && typeof allChip.focus === "function") allChip.focus();
    }
  }

  /**
   * Render one article-body block.
   * @param {Object} block - Body block from the catalogue.
   * @returns {string} HTML markup.
   */
  function bodyBlockMarkup(block) {
    if (!block || typeof block !== "object") return "";

    // Legacy shape documented in PAGE-SPECS: { h, p }.
    if (block.h) {
      var legacy = "<h3>" + esc(block.h) + "</h3>";
      if (block.p) legacy += "<p>" + esc(block.p) + "</p>";
      return legacy;
    }

    var type = String(block.type || "").toLowerCase();
    var text = block.text !== null && block.text !== undefined ? String(block.text) : "";

    if (type === "h" || type === "heading" || type === "h2" || type === "h3") {
      return text ? "<h3>" + esc(text) + "</h3>" : "";
    }
    if (type === "p" || type === "paragraph") {
      return text ? "<p>" + esc(text) + "</p>" : "";
    }
    if (type === "quote" || type === "blockquote") {
      if (!text) return "";
      return "<blockquote><p>" + esc(text) + "</p>" +
        (block.cite ? "<footer><cite>" + esc(block.cite) + "</cite></footer>" : "") +
        "</blockquote>";
    }
    if (type === "list" || Array.isArray(block.items)) {
      var items = Array.isArray(block.items) ? block.items : [];
      if (!items.length) return "";
      return "<ul>" + items.map(function (item) {
        var label = item && typeof item === "object" ? String(item.text || item.item || "") : String(item);
        return "<li>" + esc(label) + "</li>";
      }).join("") + "</ul>";
    }
    if (block.p) return "<p>" + esc(block.p) + "</p>";
    return text ? "<p>" + esc(text) + "</p>" : "";
  }

  /**
   * Two related articles: same category first, then the rest of the journal.
   * @param {Object} article - Current article.
   * @returns {Array} Up to two related articles.
   */
  function relatedArticles(article) {
    var same = articles.filter(function (item) {
      return item.category === article.category && String(item.id) !== String(article.id);
    });
    var others = articles.filter(function (item) {
      return String(item.id) !== String(article.id) && same.indexOf(item) === -1;
    });
    return same.concat(others).slice(0, 2);
  }

  /**
   * Author card for the foot of the reader.
   * @param {Object} article - Article record.
   * @returns {string} HTML markup.
   */
  function authorCardMarkup(article) {
    var member = teamMemberFor(article.author);
    var name = article.author || "Verdant kitchen";
    var avatar = member && member.image
      ? '<img class="journal-author-card__img" src="' + esc(member.image) + '" alt="' + esc(name) + '" width="112" height="112" loading="lazy" decoding="async">'
      : '<span class="journal-avatar journal-author-card__initials" aria-hidden="true">' + esc(initialsOf(name)) + "</span>";
    var role = member && member.role ? String(member.role) : "Verdant contributor";
    var bio = member && member.bio
      ? String(member.bio)
      : "Writing for the Verdant journal from our kitchen in Maadi, Cairo.";

    return '<section class="journal-author-card" aria-label="About the author">' +
      avatar +
      '<div class="journal-author-card__body">' +
        '<p class="journal-author-card__kicker">Written by</p>' +
        "<h3>" + esc(name) + "</h3>" +
        '<p class="muted journal-author-card__role">' + esc(role) + "</p>" +
        "<p>" + esc(bio) + "</p>" +
      "</div>" +
    "</section>";
  }

  /**
   * Full reader markup for the modal body.
   * @param {Object} article - Article record.
   * @returns {string} HTML markup.
   */
  function readerMarkup(article) {
    var meta = [];
    if (article.category) meta.push('<span class="badge badge--forest">' + esc(article.category) + "</span>");
    if (article.date) {
      meta.push('<time datetime="' + esc(article.date) + '">' + esc(formatDate(article.date)) + "</time>");
    }
    if (article.readTime !== null && article.readTime !== undefined) {
      meta.push('<span class="journal-meta-item">' + icon("clock") + "<span>" + esc(String(article.readTime)) + " min read</span></span>");
    }
    if (article.author) {
      meta.push('<span class="journal-meta-item">' + icon("user") + "<span>" + esc(tr("By")) + " " + esc(article.author) + "</span></span>");
    }

    var body = (Array.isArray(article.body) ? article.body : []).map(bodyBlockMarkup).join("");
    if (!body && article.excerpt) body = "<p>" + esc(article.excerpt) + "</p>";

    var ui = window.VerdantUI;
    var related = relatedArticles(article);
    var relatedMarkup = related.length
      ? '<section class="journal-related" aria-labelledby="journal-related-title">' +
          '<h3 id="journal-related-title" class="journal-related__title">Keep reading</h3>' +
          '<div class="journal-related__grid">' +
            related.map(function (item, index) {
              return ui && typeof ui.articleCard === "function" ? ui.articleCard(item, { index: index }) : "";
            }).join("") +
          "</div>" +
        "</section>"
      : "";

    return '<article class="journal-reader" data-article-id="' + esc(article.id || "") + '">' +
      (meta.length ? '<div class="journal-reader__meta">' + meta.join("") + "</div>" : "") +
      (article.excerpt ? '<p class="lede journal-reader__excerpt">' + esc(article.excerpt) + "</p>" : "") +
      (article.image
        ? '<figure class="journal-reader__hero"><img src="' + esc(article.image) + '" alt="' + esc(article.title || "") + '" width="1200" height="800" loading="lazy" decoding="async"></figure>'
        : "") +
      '<div class="prose journal-reader__prose">' + body + "</div>" +
      authorCardMarkup(article) +
      relatedMarkup +
      '<div class="journal-reader__actions">' +
        '<button type="button" class="btn btn--secondary" data-close>' + icon("arrow-left") + "<span>Back to journal</span></button>" +
        '<a class="btn btn--ghost" href="menu.html">Browse the menu</a>' +
      "</div>" +
    "</article>";
  }

  /**
   * Point the URL at an article without adding a history entry.
   * @param {string} id - Article id.
   */
  function setHashForArticle(id) {
    try {
      var url = new URL(window.location.href);
      url.hash = "article-" + encodeURIComponent(String(id));
      window.history.replaceState(window.history.state, "", url.toString());
    } catch (err) {
      try { window.location.hash = "article-" + encodeURIComponent(String(id)); } catch (err2) { /* hash is decorative */ }
    }
  }

  /**
   * Remove the article hash without adding a history entry.
   */
  function clearHash() {
    try {
      if (window.location.hash.indexOf("#article-") !== 0) return;
      var url = new URL(window.location.href);
      url.hash = "";
      var next = url.toString();
      if (next.charAt(next.length - 1) === "#") next = next.slice(0, -1);
      window.history.replaceState(window.history.state, "", next);
    } catch (err) { /* hash is decorative */ }
  }

  /**
   * Handle the reader modal closing (Escape, backdrop, close, back button).
   */
  function handleReaderClose() {
    reader = null;
    readerId = null;
    if (!switchingReader) clearHash();
  }

  /**
   * Open an article in the reader modal and update the hash.
   * @param {string} id - Article id.
   * @returns {boolean} True when the article was opened.
   */
  function openArticle(id) {
    var article = findArticle(id);
    var ui = window.VerdantUI;
    if (!article) {
      if (ui && typeof ui.toast === "function") ui.toast("We could not find that story.", "error");
      return false;
    }
    if (!ui || typeof ui.openModal !== "function") return false;
    if (reader && readerId === String(article.id)) return true;

    if (reader) {
      switchingReader = true;
      try { reader.close(); } catch (err) { /* replaced below */ }
      switchingReader = false;
      reader = null;
      readerId = null;
    }

    setHashForArticle(article.id);

    var controller = ui.openModal({
      title: article.title ? String(article.title) : "Article",
      content: readerMarkup(article),
      className: "modal--wide journal-reader-modal",
      onClose: handleReaderClose
    });

    reader = controller;
    readerId = String(article.id);
    if (controller && controller.el) {
      // Shared modal CSS keys visibility off .is-open; UI does not add it.
      controller.el.classList.add("is-open");
      controller.el.setAttribute("data-journal-reader", String(article.id));
      var body = controller.el.querySelector(".modal__body");
      if (body) body.scrollTop = 0;
    }
    return true;
  }

  /**
   * Close the reader, if one is open.
   */
  function closeReader() {
    if (!reader) return;
    var current = reader;
    try { current.close(); } catch (err) { /* onClose still clears hash when close runs */ }
  }

  /**
   * Article id named by the current hash, e.g. #article-a02.
   * @returns {string|null} Article id, or null.
   */
  function articleIdFromHash() {
    var hash = window.location.hash || "";
    var match = hash.match(/^#article-(.+)$/);
    if (!match) return null;
    try { return decodeURIComponent(match[1]); } catch (err) { return match[1]; }
  }

  /**
   * React to hash changes (deep links, pasted URLs, history navigation).
   */
  function handleHashChange() {
    var id = articleIdFromHash();
    if (id) {
      if (reader && readerId === id) return;
      if (findArticle(id)) openArticle(id);
      return;
    }
    if (reader) closeReader();
  }

  /**
   * Extract an article id from a clicked article link, if any.
   * @param {Element} link - Anchor element.
   * @returns {string|null} Article id, or null.
   */
  function articleIdFromLink(link) {
    var explicit = link.getAttribute("data-open-article");
    if (explicit) return explicit;
    var href = link.getAttribute("href") || "";
    var match = href.match(/#article-([^/?#]+)/);
    if (!match) return null;
    try { return decodeURIComponent(match[1]); } catch (err) { return match[1]; }
  }

  /**
   * Single delegated click handler for chips, clear and article links.
   * @param {Event} event - Click event.
   */
  function onDocumentClick(event) {
    var target = event.target;
    if (!target || typeof target.closest !== "function") return;

    var chip = target.closest("[data-journal-category]");
    if (chip) {
      setCategory(chip.getAttribute("data-journal-category") || "All");
      return;
    }

    var clear = target.closest("[data-journal-clear]");
    if (clear) {
      clearFilters();
      return;
    }

    var link = target.closest("a[data-open-article], a[href*='#article-']");
    if (!link) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    var id = articleIdFromLink(link);
    if (!id || !findArticle(id)) return;
    event.preventDefault();
    openArticle(id);
  }

  /**
   * Initialise the page.
   */
  function init() {
    els.featured = document.querySelector("[data-journal-featured]");
    els.featuredSection = document.querySelector("[data-journal-featured-section]");
    els.grid = document.querySelector("[data-journal-grid]");
    els.gridSection = document.querySelector("[data-journal-grid-section]");
    els.gridTitle = document.getElementById("journal-grid-title");
    els.emptyWrap = document.querySelector("[data-journal-empty]");
    els.count = document.querySelector("[data-journal-count]");
    els.clear = document.querySelector("[data-journal-clear]");
    els.search = document.querySelector("[data-journal-search]");
    els.total = document.querySelector("[data-journal-total]");

    if (!els.featured || !els.grid || !els.emptyWrap) return;

    var data = window.VERDANT_DATA || {};
    articles = Array.isArray(data.articles) ? data.articles.slice() : [];
    featuredArticle = null;
    for (var i = 0; i < articles.length; i += 1) {
      if (articles[i] && articles[i].featured) { featuredArticle = articles[i]; break; }
    }
    if (!featuredArticle && articles.length) featuredArticle = articles[0];

    if (els.total) els.total.textContent = String(articles.length);

    document.addEventListener("click", onDocumentClick);
    window.addEventListener("hashchange", handleHashChange);

    if (els.search) {
      var applySearch = function () {
        state.query = els.search.value.trim();
        render();
      };
      var ui = window.VerdantUI;
      var debounced = ui && typeof ui.debounce === "function" ? ui.debounce(applySearch, 150) : applySearch;
      els.search.addEventListener("input", debounced);
    }

    render();

    var deepId = articleIdFromHash();
    if (deepId && findArticle(deepId)) openArticle(deepId);
  }

  if (window.VerdantUI && typeof window.VerdantUI.onReady === "function") {
    window.VerdantUI.onReady(init);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
