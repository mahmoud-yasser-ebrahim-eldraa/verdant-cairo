/**
 * Verdant Contact page — form validation, success state and FAQ accordion.
 *
 * Messages are saved through VerdantStore.messages.add() when available
 * (demo only: stored in this browser, never sent). FAQ markup is written
 * statically in contact.html mirroring VERDANT_DATA.faqs so the page
 * works without JavaScript; when the accordion container is empty it is
 * filled from VERDANT_DATA here instead.
 */
(function () {
  "use strict";

  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const MESSAGE_MIN = 20;
  const closeTimers = new WeakMap();
  const fallbackMessages = [];

  /* ------------------------------------------------------------------ */
  /* Small defensive helpers                                             */
  /* ------------------------------------------------------------------ */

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
   * Show a toast via VerdantUI when available.
   * @param {string} message - Plain-text message.
   * @param {string} type - success | error | info.
   */
  function toast(message, type) {
    const ui = window.VerdantUI;
    if (ui && typeof ui.toast === "function") ui.toast(message, type || "success");
  }

  /**
   * @returns {Object} VERDANT_DATA, or an empty object.
   */
  function getData() {
    return (window.VERDANT_DATA && typeof window.VERDANT_DATA === "object") ? window.VERDANT_DATA : {};
  }

  /**
   * @returns {boolean} True when the user prefers reduced motion.
   */
  function prefersReducedMotion() {
    try {
      return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (err) {
      return false;
    }
  }

  /**
   * Generate a demo message reference, e.g. MSG-AB12CD.
   * @returns {string} Reference string.
   */
  function makeRef() {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let ref = "MSG-";
    for (let i = 0; i < 6; i += 1) {
      ref += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return ref;
  }

  /* ------------------------------------------------------------------ */
  /* Brand details from VERDANT_DATA.brand                               */
  /* ------------------------------------------------------------------ */

  /**
   * Fill email, phone, WhatsApp, address and hours from the catalogue.
   * Static HTML carries the same values, so this only refreshes links
   * and any value that differs in the data file.
   */
  function fillBrand() {
    const brand = getData().brand;
    if (!brand || typeof brand !== "object") return;

    const digits = String(brand.whatsapp || brand.phone || "").replace(/[^\d]/g, "");
    const tel = String(brand.phone || "").replace(/[^\d+]/g, "");

    document.querySelectorAll("[data-brand-email]").forEach(function (el) {
      if (brand.email && el.tagName === "A") {
        const href = el.getAttribute("href") || "";
        if (href.indexOf("?") === -1) el.setAttribute("href", "mailto:" + brand.email);
        if (el.textContent && el.textContent.indexOf("@") !== -1) el.textContent = brand.email;
      }
    });

    document.querySelectorAll("[data-brand-phone]").forEach(function (el) {
      if (tel && el.tagName === "A") el.setAttribute("href", "tel:" + tel);
      if (brand.phone && el.textContent && /\d/.test(el.textContent) && el.textContent.indexOf("WhatsApp") === -1) {
        el.textContent = brand.phone;
      }
    });

    document.querySelectorAll("[data-brand-whatsapp]").forEach(function (el) {
      if (digits && el.tagName === "A") el.setAttribute("href", "https://wa.me/" + digits);
    });

    document.querySelectorAll("[data-brand-address]").forEach(function (el) {
      if (brand.address) el.textContent = brand.address;
    });

    document.querySelectorAll("[data-brand-hours]").forEach(function (el) {
      if (brand.hours) el.textContent = brand.hours;
    });
  }

  /* ------------------------------------------------------------------ */
  /* FAQ accordion                                                       */
  /* ------------------------------------------------------------------ */

  /**
   * Fill the accordion from VERDANT_DATA.faqs when it is empty.
   */
  function renderFaqsIfEmpty() {
    const container = document.getElementById("faq-accordion");
    if (!container || container.children.length) return;
    const faqs = getData().faqs;
    if (!Array.isArray(faqs) || !faqs.length) return;

    container.innerHTML = faqs.map(function (faq, index) {
      const n = index + 1;
      const open = index === 0;
      return '<div class="accordion__item' + (open ? " is-open" : "") + '">' +
        '<h3><button type="button" class="accordion__trigger" id="faq-trigger-' + n +
        '" aria-expanded="' + open + '" aria-controls="faq-panel-' + n + '">' + esc(faq.q) + icon("chevron-down") + "</button></h3>" +
        '<div class="accordion__panel" id="faq-panel-' + n + '" role="region" aria-labelledby="faq-trigger-' + n + '"' +
        (open ? "" : " hidden") + '><div class="accordion__panel-inner"><p>' + esc(faq.a) +
        "</p></div></div></div>";
    }).join("");
  }

  /**
   * Open one accordion item and set its ARIA state.
   * @param {Element} item - Accordion item element.
   */
  function openItem(item) {
    const trigger = item.querySelector(".accordion__trigger");
    const panel = item.querySelector(".accordion__panel");
    if (!trigger || !panel) return;
    if (closeTimers.has(panel)) {
      window.clearTimeout(closeTimers.get(panel));
      closeTimers.delete(panel);
    }
    panel.hidden = false;
    void panel.offsetHeight;
    item.classList.add("is-open");
    trigger.setAttribute("aria-expanded", "true");
  }

  /**
   * Close one accordion item, hiding its panel after the transition.
   * @param {Element} item - Accordion item element.
   */
  function closeItem(item) {
    const trigger = item.querySelector(".accordion__trigger");
    const panel = item.querySelector(".accordion__panel");
    if (!trigger || !panel) return;
    item.classList.remove("is-open");
    trigger.setAttribute("aria-expanded", "false");
    const delay = prefersReducedMotion() ? 0 : 320;
    const timer = window.setTimeout(function () {
      if (trigger.getAttribute("aria-expanded") !== "true") panel.hidden = true;
      closeTimers.delete(panel);
    }, delay);
    closeTimers.set(panel, timer);
  }

  /**
   * Toggle an item, keeping at most one item open at a time.
   * @param {Element} item - Accordion item element.
   * @param {Element} container - Accordion container.
   */
  function toggleItem(item, container) {
    const trigger = item.querySelector(".accordion__trigger");
    const isOpen = trigger && trigger.getAttribute("aria-expanded") === "true";
    container.querySelectorAll(".accordion__item").forEach(function (other) {
      if (other !== item) closeItem(other);
    });
    if (isOpen) closeItem(item);
    else openItem(item);
  }

  /**
   * Bind click and arrow-key navigation on the FAQ accordion.
   */
  function initAccordion() {
    const container = document.getElementById("faq-accordion");
    if (!container) return;

    container.addEventListener("click", function (event) {
      const trigger = event.target && typeof event.target.closest === "function"
        ? event.target.closest(".accordion__trigger")
        : null;
      if (!trigger || !container.contains(trigger)) return;
      const item = trigger.closest(".accordion__item");
      if (item) toggleItem(item, container);
    });

    container.addEventListener("keydown", function (event) {
      const keys = ["ArrowDown", "ArrowUp", "Home", "End"];
      if (keys.indexOf(event.key) === -1) return;
      const trigger = event.target && typeof event.target.closest === "function"
        ? event.target.closest(".accordion__trigger")
        : null;
      if (!trigger) return;
      const triggers = Array.prototype.slice.call(container.querySelectorAll(".accordion__trigger"));
      const index = triggers.indexOf(trigger);
      if (index === -1) return;
      let next = null;
      if (event.key === "ArrowDown") next = triggers[(index + 1) % triggers.length];
      else if (event.key === "ArrowUp") next = triggers[(index - 1 + triggers.length) % triggers.length];
      else if (event.key === "Home") next = triggers[0];
      else next = triggers[triggers.length - 1];
      if (next) {
        event.preventDefault();
        next.focus();
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Contact form                                                        */
  /* ------------------------------------------------------------------ */

  /**
   * Save a message through the store, falling back safely when needed.
   * @param {{name: string, email: string, topic: string, message: string}} payload - Form values.
   * @returns {Object} The saved message, including its `ref`.
   */
  function saveMessage(payload) {
    const store = window.VerdantStore;
    try {
      if (store && store.messages && typeof store.messages.add === "function") {
        return store.messages.add(payload);
      }
      if (store && typeof store.addMessage === "function") {
        return store.addMessage(payload);
      }
      if (store && typeof store.get === "function" && typeof store.set === "function") {
        const saved = Object.assign({}, payload, { ref: makeRef(), date: new Date().toISOString() });
        let list = store.get("messages", []);
        if (!Array.isArray(list)) list = [];
        list.push(saved);
        store.set("messages", list);
        return saved;
      }
    } catch (err) {
      /* fall through to the local fallback below */
    }
    const saved = Object.assign({}, payload, { ref: makeRef(), date: new Date().toISOString() });
    fallbackMessages.push(saved);
    return saved;
  }

  /**
   * Initialise the contact form, its validation and its success state.
   */
  function initForm() {
    const form = document.getElementById("contact-form");
    if (!form) return;

    const nameInput = document.getElementById("contact-name");
    const emailInput = document.getElementById("contact-email");
    const topicSelect = document.getElementById("contact-topic");
    const messageInput = document.getElementById("contact-message");
    const consentInput = document.getElementById("contact-consent");
    const countEl = document.getElementById("contact-message-count");
    const successPanel = document.getElementById("contact-success");
    const successRef = document.getElementById("contact-success-ref");
    const successEmail = document.getElementById("contact-success-email");
    const sendAnother = document.getElementById("contact-send-another");
    const formPanel = form.closest ? form.closest(".panel") : null;

    const fields = [
      {
        key: "name",
        input: nameInput,
        errorId: "contact-name-error",
        validate: function (value) {
          return value.trim().length >= 3 ? "" : "Please enter your full name.";
        },
      },
      {
        key: "email",
        input: emailInput,
        errorId: "contact-email-error",
        validate: function (value) {
          return EMAIL_PATTERN.test(value.trim()) ? "" : "Please enter a valid email address.";
        },
      },
      {
        key: "topic",
        input: topicSelect,
        errorId: "contact-topic-error",
        validate: function (value) {
          return value ? "" : "Please choose what this is about.";
        },
      },
      {
        key: "message",
        input: messageInput,
        errorId: "contact-message-error",
        validate: function (value) {
          const length = value.trim().length;
          if (length >= MESSAGE_MIN) return "";
          const remaining = MESSAGE_MIN - length;
          return "Please add a little more detail — " + remaining +
            (remaining === 1 ? " more character" : " more characters") + " needed.";
        },
      },
      {
        key: "consent",
        input: consentInput,
        errorId: "contact-consent-error",
        validate: function () {
          return consentInput && consentInput.checked ? "" : "Please confirm so we can store your message and reply.";
        },
      },
    ];

    /**
     * Show or clear the inline error for one field.
     * @param {Object} field - Field config.
     * @param {string} message - Error text, or "" to clear.
     */
    function setError(field, message) {
      const errorEl = document.getElementById(field.errorId);
      const wrapper = field.input ? form.querySelector('[data-field="' + field.key + '"]') : null;
      if (field.input) {
        field.input.setAttribute("aria-invalid", message ? "true" : "false");
        if (field.key !== "consent") field.input.classList.toggle("is-invalid", Boolean(message));
      }
      if (wrapper) wrapper.classList.toggle("is-invalid", Boolean(message));
      if (errorEl) errorEl.textContent = message;
    }

    /**
     * Validate one field and update its error display.
     * @param {Object} field - Field config.
     * @returns {boolean} True when valid.
     */
    function validateField(field) {
      if (!field.input) return false;
      const value = field.key === "consent" ? "" : String(field.input.value || "");
      const message = field.validate(value);
      setError(field, message);
      return !message;
    }

    /**
     * Refresh the live character count for the message field.
     */
    function updateCount() {
      if (!countEl || !messageInput) return;
      const length = String(messageInput.value || "").trim().length;
      countEl.textContent = length + (length === 1 ? " character" : " characters");
    }

    fields.forEach(function (field) {
      if (!field.input) return;
      field.input.addEventListener("blur", function () {
        validateField(field);
      });
      field.input.addEventListener("input", function () {
        const errorEl = document.getElementById(field.errorId);
        if (errorEl && errorEl.textContent) validateField(field);
        if (field.key === "message") updateCount();
      });
      field.input.addEventListener("change", function () {
        const errorEl = document.getElementById(field.errorId);
        if (errorEl && errorEl.textContent) validateField(field);
      });
    });

    updateCount();

    /* Prefill from a signed-in demo account, when there is one. */
    try {
      const store = window.VerdantStore;
      const user = store && store.auth && typeof store.auth.user === "function" ? store.auth.user() : null;
      if (user) {
        if (user.name && nameInput && !nameInput.value) nameInput.value = user.name;
        if (user.email && emailInput && !emailInput.value) emailInput.value = user.email;
      }
    } catch (err) {
      /* prefill is a nicety only; ignore failures */
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      let firstInvalid = null;
      fields.forEach(function (field) {
        const valid = validateField(field);
        if (!valid && !firstInvalid) firstInvalid = field.input;
      });

      if (firstInvalid) {
        firstInvalid.focus();
        toast("Please check the highlighted fields and try again.", "error");
        return;
      }

      const payload = {
        name: String(nameInput.value || "").trim(),
        email: String(emailInput.value || "").trim(),
        topic: String(topicSelect.value || "").trim(),
        message: String(messageInput.value || "").trim(),
      };

      const saved = saveMessage(payload);
      const ref = saved && saved.ref ? String(saved.ref) : makeRef();

      fields.forEach(function (field) { setError(field, ""); });
      form.reset();
      updateCount();

      if (formPanel) formPanel.hidden = true;
      form.hidden = true;
      if (successPanel) {
        successPanel.hidden = false;
        successPanel.classList.add("is-visible");
        if (successRef) successRef.textContent = ref;
        if (successEmail) successEmail.textContent = payload.email;
        if (typeof successPanel.focus === "function") successPanel.focus();
      }
      toast("Message received — thank you. We will reply within one working day.", "success");
    });

    if (sendAnother) {
      sendAnother.addEventListener("click", function () {
        if (successPanel) successPanel.hidden = true;
        if (formPanel) formPanel.hidden = false;
        form.hidden = false;
        if (nameInput) nameInput.focus();
      });
    }
  }

  /* ------------------------------------------------------------------ */
  /* Entry point                                                         */
  /* ------------------------------------------------------------------ */

  /**
   * Page entry point.
   */
  function init() {
    fillBrand();
    renderFaqsIfEmpty();
    initAccordion();
    initForm();
    const ui = window.VerdantUI;
    if (ui && typeof ui.observeReveals === "function") ui.observeReveals(document);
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
