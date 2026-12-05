/**
 * Verdant cart page — basket line items, promo codes, delivery slots,
 * inline checkout and order confirmation.
 *
 * All money maths goes through VerdantStore.cart.totals(code); this file
 * never computes prices itself. Cart mutations dispatch verdant:cart-change,
 * which drives the re-render so qty, promo and totals always stay in sync.
 */
(function () {
  "use strict";

  var PROMO_STORAGE_KEY = "verdant.cart.promo";
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var PHONE_RE = /^(\+20|20|0)1[0125]\d{8}$/;

  var appliedPromo = null;
  var promoMessage = null; /* { type: "error"|"success"|"info", text: string } */
  var pendingFocus = null; /* { id, action: "increase"|"decrease"|"remove" } */
  var placingOrder = false;
  var orderSuccessVisible = false;

  /* ------------------------------------------------------------------ */
  /* Small helpers                                                       */
  /* ------------------------------------------------------------------ */

  function ui() {
    return (typeof window !== "undefined" && window.VerdantUI) || {};
  }

  function store() {
    return (typeof window !== "undefined" && window.VerdantStore) || null;
  }

  function qs(selector, root) {
    var scope = root || document;
    return scope ? scope.querySelector(selector) : null;
  }

  function qsa(selector, root) {
    var scope = root || document;
    return scope ? Array.prototype.slice.call(scope.querySelectorAll(selector)) : [];
  }

  function esc(value) {
    var u = ui();
    if (typeof u.escapeHtml === "function") return u.escapeHtml(value);
    return String(value === null || value === undefined ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function icon(name) {
    var u = ui();
    if (typeof u.icon === "function") return u.icon(name);
    return '<svg class="icon" aria-hidden="true" focusable="false"><use href="#i-' + esc(name) + '"></use></svg>';
  }

  function formatEGP(amount) {
    var u = ui();
    if (typeof u.formatEGP === "function") return u.formatEGP(amount);
    return "EGP " + Math.round(Number(amount) || 0);
  }

  function toast(message, type) {
    var u = ui();
    if (typeof u.toast === "function") u.toast(message, type || "success");
  }

  function prefersReducedMotion() {
    try {
      return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (err) {
      return false;
    }
  }

  function scrollToEl(el) {
    if (!el || typeof el.scrollIntoView !== "function") return;
    el.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start"
    });
  }

  function focusEl(el) {
    if (!el || typeof el.focus !== "function") return;
    try {
      el.focus({ preventScroll: true });
    } catch (err) {
      el.focus();
    }
  }

  function cartDetailed() {
    var s = store();
    if (s && s.cart && typeof s.cart.detailed === "function") return s.cart.detailed();
    return [];
  }

  function cartTotals() {
    var s = store();
    if (s && s.cart && typeof s.cart.totals === "function") return s.cart.totals(appliedPromo);
    return {
      subtotal: 0,
      delivery: 0,
      discount: 0,
      total: 0,
      promo: null,
      freeThreshold: 500,
      remainingForFree: 500
    };
  }

  function validatePromoWithStore(code, subtotal) {
    var s = store();
    if (s && s.cart && typeof s.cart.validatePromo === "function") {
      return s.cart.validatePromo(code, subtotal);
    }
    if (s && typeof s.validatePromo === "function") return s.validatePromo(code, subtotal);
    return { ok: false, promo: null, error: "Promo codes are not available right now." };
  }

  function readStoredPromo() {
    try {
      var value = window.sessionStorage.getItem(PROMO_STORAGE_KEY);
      return value ? String(value).trim().toUpperCase() : null;
    } catch (err) {
      return null;
    }
  }

  function saveStoredPromo(code) {
    try {
      if (code) window.sessionStorage.setItem(PROMO_STORAGE_KEY, code);
      else window.sessionStorage.removeItem(PROMO_STORAGE_KEY);
    } catch (err) {
      /* session storage is optional */
    }
  }

  function pluralItems(count) {
    return count === 1 ? "1 item" : count + " items";
  }

  function deliveryValueText(totals) {
    if (!totals || totals.subtotal <= 0) return formatEGP(0);
    if (totals.delivery <= 0) return "Free";
    return formatEGP(totals.delivery);
  }

  function selectedSlotInput() {
    return document.querySelector('input[name="deliverySlot"]:checked');
  }

  function selectedSlotLabel() {
    var input = selectedSlotInput();
    if (input && input.getAttribute("data-slot-label")) return input.getAttribute("data-slot-label");
    return "Today, 12:00–15:00";
  }

  /* ------------------------------------------------------------------ */
  /* Rendering                                                           */
  /* ------------------------------------------------------------------ */

  function lineHtml(line) {
    var id = String(line.id || "");
    var name = String(line.name || "Meal");
    var qty = Math.min(10, Math.max(1, Math.round(Number(line.qty) || 1)));
    var unitPrice = Math.round(Number(line.price) || 0);
    var lineTotal = Math.round(Number(line.lineTotal) || unitPrice * qty);
    var meta = formatEGP(unitPrice) + " each";
    if (line.kcal) meta += " · " + esc(line.kcal) + " kcal";

    var media = line.image
      ? '<div class="cart-line__media"><img src="' + esc(line.image) + '" alt="' + esc(name) + '" width="180" height="180" loading="lazy" decoding="async"></div>'
      : '<div class="cart-line__media cart-line__media--empty" aria-hidden="true">' + icon("bowl") + "</div>";

    return (
      '<article class="cart-line" data-cart-line="' + esc(id) + '">' +
      media +
      '<div class="cart-line__body">' +
      '<h3 class="cart-line__title"><button type="button" class="cart-line__name" data-open-meal="' + esc(id) + '" aria-label="' + esc("View details for " + name) + '">' + esc(name) + "</button></h3>" +
      '<p class="cart-line__meta muted">' + meta + "</p>" +
      '<div class="cart-line__actions">' +
      '<div class="qty" role="group" aria-label="Quantity for ' + esc(name) + '">' +
      '<button type="button" class="qty__btn" data-cart-qty-action="decrease" data-id="' + esc(id) + '" aria-label="Decrease quantity of ' + esc(name) + '"' + (qty <= 1 ? " disabled" : "") + ">" + icon("minus") + "</button>" +
      '<span class="qty__value" aria-live="polite">' + esc(qty) + "</span>" +
      '<button type="button" class="qty__btn" data-cart-qty-action="increase" data-id="' + esc(id) + '" aria-label="Increase quantity of ' + esc(name) + '"' + (qty >= 10 ? " disabled" : "") + ">" + icon("plus") + "</button>" +
      "</div>" +
      '<span class="price cart-line__total">' + esc(formatEGP(lineTotal)) + "</span>" +
      '<button type="button" class="cart-line__remove" data-remove-id="' + esc(id) + '" aria-label="Remove ' + esc(name) + ' from basket">' + icon("trash") + "<span>Remove</span></button>" +
      "</div>" +
      "</div>" +
      "</article>"
    );
  }

  function restorePendingFocus(lines) {
    if (!pendingFocus) return;
    var target = null;
    var id = pendingFocus.id;
    var action = pendingFocus.action;

    if (action === "increase" || action === "decrease") {
      target = qs('[data-cart-qty-action="' + action + '"][data-id="' + id + '"]');
      if (target && target.hasAttribute("disabled")) target = null;
      if (!target) {
        var sameLine = qsa('[data-cart-qty-action][data-id="' + id + '"]');
        for (var i = 0; i < sameLine.length; i += 1) {
          if (!sameLine[i].hasAttribute("disabled")) {
            target = sameLine[i];
            break;
          }
        }
      }
    }

    if (!target) {
      var index = -1;
      lines.forEach(function (line, i) {
        if (String(line.id) === id) index = i;
      });
      var neighbours = [];
      if (index !== -1) {
        if (lines[index + 1]) neighbours.push(lines[index + 1]);
        if (lines[index - 1]) neighbours.push(lines[index - 1]);
      }
      neighbours = neighbours.concat(lines);
      for (var j = 0; j < neighbours.length; j += 1) {
        var candidate = qs('[data-cart-qty-action="increase"][data-id="' + neighbours[j].id + '"]');
        if (candidate && !candidate.hasAttribute("disabled")) {
          target = candidate;
          break;
        }
        candidate = qs('[data-cart-qty-action][data-id="' + neighbours[j].id + '"]');
        if (candidate && !candidate.hasAttribute("disabled")) {
          target = candidate;
          break;
        }
      }
    }

    if (!target && lines.length) {
      target = qs("[data-cart-qty-action]:not([disabled])") || qs("[data-remove-id]");
    }
    if (!target && !lines.length) {
      target = document.getElementById("cart-empty-title");
    }
    if (target) focusEl(target);
  }

  function renderHero(count) {
    qsa("[data-cart-hero-count]").forEach(function (el) {
      el.textContent = pluralItems(count);
    });
    qsa("[data-cart-hero-summary]").forEach(function (el) {
      el.textContent = count === 0 ? "Your basket is empty." : pluralItems(count) + " in your basket.";
    });
  }

  function renderPromo(totals) {
    var appliedBox = document.getElementById("promo-applied");
    var appliedCodeEl = document.getElementById("promo-applied-code");
    var messageEl = document.getElementById("promo-message");
    var input = document.getElementById("promo-code");

    if (appliedBox) {
      var hasPromo = !!appliedPromo;
      appliedBox.hidden = !hasPromo;
      if (hasPromo && appliedCodeEl) appliedCodeEl.textContent = appliedPromo;
    }

    var pausedError = null;
    if (appliedPromo && !totals.promo && totals.subtotal > 0) {
      var check = validatePromoWithStore(appliedPromo, totals.subtotal);
      if (!check.ok && check.error) pausedError = check.error;
    }

    if (messageEl) {
      if (pausedError) {
        messageEl.textContent = appliedPromo + " is paused: " + pausedError;
        messageEl.className = "cart-promo-message is-info";
      } else if (promoMessage) {
        messageEl.textContent = promoMessage.text;
        messageEl.className = "cart-promo-message is-" + promoMessage.type;
      } else {
        messageEl.textContent = "";
        messageEl.className = "cart-promo-message";
      }
    }

    if (input) {
      var methodInvalid = !pausedError && promoMessage && promoMessage.type === "error";
      input.classList.toggle("is-invalid", !!methodInvalid);
      if (methodInvalid) input.setAttribute("aria-invalid", "true");
      else input.removeAttribute("aria-invalid");
    }
  }

  function renderSummary(totals) {
    var subtotalEl = document.getElementById("summary-subtotal");
    var deliveryEl = document.getElementById("summary-delivery");
    var discountEl = document.getElementById("summary-discount");
    var discountLabelEl = document.getElementById("summary-discount-label");
    var totalEl = document.getElementById("summary-total");
    var freeTextEl = document.getElementById("free-ship-text");
    var freeTrackEl = document.getElementById("free-ship-track");
    var freeFillEl = document.getElementById("free-ship-fill");
    var slotTextEl = document.getElementById("summary-slot-text");

    if (subtotalEl) subtotalEl.textContent = formatEGP(totals.subtotal);
    if (deliveryEl) {
      deliveryEl.textContent = totals.promo === "FREEDEL" && totals.subtotal > 0 && totals.delivery <= 0
        ? "Free (FREEDEL)"
        : deliveryValueText(totals);
    }
    if (discountEl) {
      discountEl.textContent = totals.discount > 0 ? "−" + formatEGP(totals.discount) : formatEGP(0);
    }
    if (discountLabelEl) {
      discountLabelEl.textContent = totals.promo && totals.discount > 0 ? "Discount (" + totals.promo + ")" : "Discount";
    }
    if (totalEl) totalEl.textContent = formatEGP(totals.total);

    var threshold = Number(totals.freeThreshold) || 500;
    var remaining = typeof totals.remainingForFree === "number"
      ? totals.remainingForFree
      : Math.max(0, threshold - totals.subtotal);
    var percent = threshold > 0 ? Math.min(100, Math.max(0, Math.round((totals.subtotal / threshold) * 100))) : 0;

    if (freeTextEl) {
      freeTextEl.textContent = remaining > 0
        ? "Add " + formatEGP(remaining) + " more for free delivery"
        : "Free delivery unlocked";
    }
    if (freeTrackEl) freeTrackEl.setAttribute("aria-valuenow", String(percent));
    if (freeFillEl) freeFillEl.style.setProperty("--progress", percent + "%");

    if (slotTextEl) {
      var label = selectedSlotLabel();
      slotTextEl.textContent = "Delivering " + label.charAt(0).toLowerCase() + label.slice(1);
    }
  }

  function renderCheckoutSummary(lines, totals) {
    var listEl = document.getElementById("checkout-items");
    if (listEl) {
      listEl.innerHTML = lines.map(function (line) {
        var qty = Math.round(Number(line.qty) || 1);
        return (
          '<li><span>' + esc(line.name || "Meal") +
          ' <span class="checkout-item__qty">× ' + esc(qty) + "</span></span>" +
          '<span class="price">' + esc(formatEGP(line.lineTotal)) + "</span></li>"
        );
      }).join("");
    }

    var subtotalEl = document.getElementById("checkout-subtotal");
    var discountEl = document.getElementById("checkout-discount");
    var discountLabelEl = document.getElementById("checkout-discount-label");
    var deliveryEl = document.getElementById("checkout-delivery");
    var totalEl = document.getElementById("checkout-total");
    var slotEl = document.getElementById("checkout-slot-summary");

    if (subtotalEl) subtotalEl.textContent = formatEGP(totals.subtotal);
    if (discountEl) discountEl.textContent = totals.discount > 0 ? "−" + formatEGP(totals.discount) : formatEGP(0);
    if (discountLabelEl) {
      discountLabelEl.textContent = totals.promo && totals.discount > 0 ? "Discount (" + totals.promo + ")" : "Discount";
    }
    if (deliveryEl) {
      deliveryEl.textContent = totals.promo === "FREEDEL" && totals.subtotal > 0 && totals.delivery <= 0
        ? "Free (FREEDEL)"
        : deliveryValueText(totals);
    }
    if (totalEl) totalEl.textContent = formatEGP(totals.total);
    if (slotEl) slotEl.textContent = selectedSlotLabel();
  }

  function renderAll() {
    var lines = cartDetailed();
    var count = lines.reduce(function (sum, line) { return sum + (Number(line.qty) || 0); }, 0);
    var totals = cartTotals();

    renderHero(count);

    var emptyEl = document.getElementById("cart-empty");
    var layoutEl = document.getElementById("cart-layout");
    var successEl = document.getElementById("order-success");

    if (orderSuccessVisible && successEl && !successEl.hidden) {
      return;
    }

    if (!lines.length) {
      if (emptyEl) emptyEl.hidden = false;
      if (layoutEl) layoutEl.hidden = true;
      var checkoutElEmpty = document.getElementById("checkout");
      if (checkoutElEmpty) checkoutElEmpty.hidden = true;
      if (successEl) successEl.hidden = true;
      orderSuccessVisible = false;
      restorePendingFocus(lines);
      pendingFocus = null;
      return;
    }

    if (emptyEl) emptyEl.hidden = true;
    if (layoutEl) layoutEl.hidden = false;

    var itemsEl = document.getElementById("cart-items");
    if (itemsEl) itemsEl.innerHTML = lines.map(lineHtml).join("");

    renderPromo(totals);
    renderSummary(totals);

    var checkoutEl = document.getElementById("checkout");
    if (checkoutEl && !checkoutEl.hidden) renderCheckoutSummary(lines, totals);

    restorePendingFocus(lines);
    pendingFocus = null;
  }

  /* ------------------------------------------------------------------ */
  /* Checkout open / close + deep link                                   */
  /* ------------------------------------------------------------------ */

  function setHash(hash) {
    try {
      var url = window.location.pathname + window.location.search + (hash || "");
      window.history.replaceState(window.history.state, "", url);
    } catch (err) {
      /* hash sync is a nicety only */
    }
  }

  function prefillFromUser() {
    var s = store();
    if (!s || !s.auth || typeof s.auth.user !== "function") return null;
    var user = null;
    try {
      user = s.auth.user();
    } catch (err) {
      user = null;
    }
    if (!user) return null;

    var fields = [
      ["contact-name", user.name],
      ["contact-email", user.email],
      ["contact-phone", user.phone]
    ];
    fields.forEach(function (pair) {
      var input = document.getElementById(pair[0]);
      if (input && !input.value.trim() && typeof pair[1] === "string" && pair[1].trim()) {
        input.value = pair[1].trim();
      }
    });

    var note = document.getElementById("checkout-user-note");
    if (note) {
      var firstName = String(user.name || "").trim().split(/\s+/).filter(Boolean)[0];
      note.textContent = firstName
        ? "Signed in as " + firstName + " — we have filled in your contact details. Guest checkout is also welcome."
        : "You are signed in — we have filled in your contact details. Guest checkout is also welcome.";
    }
    return user;
  }

  function openCheckout(options) {
    var opts = options || {};
    if (!cartDetailed().length) {
      toast("Your basket is empty. Add a meal first, then check out.", "info");
      return;
    }
    var checkoutEl = document.getElementById("checkout");
    if (!checkoutEl) return;

    checkoutEl.hidden = false;
    prefillFromUser();
    renderCheckoutSummary(cartDetailed(), cartTotals());
    setHash("#checkout");

    if (opts.focusHeading !== false) {
      focusEl(document.getElementById("checkout-heading"));
    }
    scrollToEl(checkoutEl);
  }

  function closeCheckout(restoreFocusToContinue) {
    var checkoutEl = document.getElementById("checkout");
    if (checkoutEl) checkoutEl.hidden = true;
    setHash("");
    if (restoreFocusToContinue) {
      focusEl(document.getElementById("continue-checkout"));
    }
  }

  function checkHashDeepLink() {
    if (window.location.hash === "#checkout" && cartDetailed().length) {
      openCheckout({ focusHeading: false });
    }
  }

  /* ------------------------------------------------------------------ */
  /* Validation                                                          */
  /* ------------------------------------------------------------------ */

  function setFieldError(input, message) {
    if (!input) return;
    var errorEl = document.getElementById(input.id + "-error");
    if (errorEl) errorEl.textContent = message || "";
    input.classList.toggle("is-invalid", !!message);
    if (message) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
  }

  function cleanPhone(value) {
    return String(value || "").trim().replace(/[\s\-().]/g, "");
  }

  function normalisePhone(value) {
    var cleaned = cleanPhone(value);
    if (cleaned.indexOf("+20") === 0) return cleaned;
    if (cleaned.indexOf("20") === 0 && cleaned.length === 12) return "+" + cleaned;
    if (cleaned.indexOf("0") === 0) return "+20" + cleaned.slice(1);
    return cleaned;
  }

  function validateField(input) {
    if (!input) return true;
    var value = input.value.trim();
    var message = "";

    if (input.id === "contact-name" && value.length < 3) {
      message = "Please enter your full name.";
    } else if (input.id === "contact-phone") {
      if (!value) message = "Please enter your phone number.";
      else if (!PHONE_RE.test(cleanPhone(value))) {
        message = "Enter an Egyptian mobile number, for example 0101 234 5678 or +20 101 234 5678.";
      }
    } else if (input.id === "contact-email") {
      if (!value) message = "Please enter your email address.";
      else if (!EMAIL_RE.test(value)) message = "Please enter a valid email address.";
    } else if (input.id === "address-street" && value.length < 3) {
      message = "Please enter your street.";
    } else if (input.id === "address-building" && !value) {
      message = "Please enter your building.";
    } else if (input.id === "address-area" && !value) {
      message = "Please choose your area.";
    }

    setFieldError(input, message);
    return !message;
  }

  function validatePayment() {
    var errorEl = document.getElementById("payment-error");
    var card = document.getElementById("payment-card");
    var isCard = !!(card && card.checked);
    if (errorEl) {
      errorEl.textContent = isCard
        ? "Card payments are not available in this demo yet. Please choose cash on delivery."
        : "";
    }
    return !isCard;
  }

  function validateCheckoutForm() {
    var ids = [
      "contact-name",
      "contact-phone",
      "contact-email",
      "address-street",
      "address-building",
      "address-area"
    ];
    var firstInvalid = null;

    ids.forEach(function (id) {
      var input = document.getElementById(id);
      var ok = validateField(input);
      if (!ok && !firstInvalid) firstInvalid = input;
    });

    var paymentOk = validatePayment();
    if (!paymentOk && !firstInvalid) firstInvalid = document.getElementById("payment-cash");

    return firstInvalid;
  }

  /* ------------------------------------------------------------------ */
  /* Order placement                                                     */
  /* ------------------------------------------------------------------ */

  function showSuccess(order, lines, totals) {
    var successEl = document.getElementById("order-success");
    if (!successEl) return;

    var layoutEl = document.getElementById("cart-layout");
    var emptyEl = document.getElementById("cart-empty");
    if (layoutEl) layoutEl.hidden = true;
    if (emptyEl) emptyEl.hidden = true;

    var count = lines.reduce(function (sum, line) { return sum + (Number(line.qty) || 0); }, 0);
    var isCard = order.payment === "card";

    var numberEl = document.getElementById("success-order-number");
    if (numberEl) numberEl.textContent = String(order.id || "VRD-XXXXXX");

    var etaEl = document.getElementById("success-eta");
    if (etaEl) etaEl.textContent = order.deliverySlotLabel || selectedSlotLabel();

    var totalEl = document.getElementById("success-total");
    if (totalEl) {
      totalEl.textContent = formatEGP(typeof order.total === "number" ? order.total : totals.total);
    }

    var paymentEl = document.getElementById("success-payment");
    if (paymentEl) paymentEl.textContent = isCard ? "Card (demo)" : "Cash on delivery";

    var areaEl = document.getElementById("success-area");
    if (areaEl) areaEl.textContent = (order.address && order.address.area) || "Cairo";

    var itemsEl = document.getElementById("success-items");
    if (itemsEl) itemsEl.textContent = pluralItems(count);

    successEl.hidden = false;
    orderSuccessVisible = true;
    renderHero(0);
    setHash("");

    focusEl(document.getElementById("success-heading"));
    scrollToEl(successEl);
  }

  function placeOrder(event) {
    event.preventDefault();
    if (placingOrder) return;

    var lines = cartDetailed();
    if (!lines.length) {
      toast("Your basket is empty. Add a meal first, then place your order.", "info");
      return;
    }

    var firstInvalid = validateCheckoutForm();
    var formErrorEl = document.getElementById("checkout-form-error");
    if (firstInvalid) {
      if (formErrorEl) {
        formErrorEl.hidden = false;
        formErrorEl.textContent = "Please check the highlighted fields and try again.";
      }
      toast("Please check the highlighted fields.", "error");
      scrollToEl(firstInvalid.closest(".field") || firstInvalid);
      focusEl(firstInvalid);
      return;
    }
    if (formErrorEl) {
      formErrorEl.hidden = true;
      formErrorEl.textContent = "";
    }

    var s = store();
    if (!s || !s.orders || typeof s.orders.add !== "function") {
      toast("Checkout is not available right now. Please try again.", "error");
      return;
    }

    var paymentInput = document.querySelector('input[name="payment"]:checked');
    var payment = paymentInput ? paymentInput.value : "cash";
    var totals = cartTotals();

    var orderInput = {
      items: lines.map(function (line) {
        return {
          id: String(line.id || ""),
          name: String(line.name || "Meal"),
          price: Math.round(Number(line.price) || 0),
          qty: Math.round(Number(line.qty) || 1),
          lineTotal: Math.round(Number(line.lineTotal) || 0)
        };
      }),
      totals: {
        subtotal: totals.subtotal,
        delivery: totals.delivery,
        discount: totals.discount,
        total: totals.total,
        promo: totals.promo
      },
      total: totals.total,
      promo: totals.promo,
      deliverySlot: (selectedSlotInput() && selectedSlotInput().value) || "today-12-15",
      deliverySlotLabel: selectedSlotLabel(),
      deliveryNote: (document.getElementById("delivery-note") || {}).value.trim() || "",
      contact: {
        name: (document.getElementById("contact-name") || {}).value.trim() || "",
        phone: normalisePhone((document.getElementById("contact-phone") || {}).value || ""),
        email: (document.getElementById("contact-email") || {}).value.trim() || ""
      },
      address: {
        street: (document.getElementById("address-street") || {}).value.trim() || "",
        building: (document.getElementById("address-building") || {}).value.trim() || "",
        apartment: (document.getElementById("address-apartment") || {}).value.trim() || "",
        area: (document.getElementById("address-area") || {}).value.trim() || "",
        notes: (document.getElementById("address-notes") || {}).value.trim() || ""
      },
      payment: payment,
      status: "confirmed"
    };

    placingOrder = true;
    var savedOrder = null;
    try {
      savedOrder = s.orders.add(orderInput);
    } catch (err) {
      placingOrder = false;
      toast("We could not save your order. Please try again.", "error");
      return;
    }

    appliedPromo = null;
    promoMessage = null;
    saveStoredPromo(null);
    var promoInput = document.getElementById("promo-code");
    if (promoInput) promoInput.value = "";
    pendingFocus = null;

    if (s.cart && typeof s.cart.clear === "function") {
      try {
        s.cart.clear();
      } catch (err) {
        /* cart clear failure must not lose the saved order */
      }
    }

    placingOrder = false;
    showSuccess(savedOrder || orderInput, orderInput.items, totals);
    toast("Order " + ((savedOrder && savedOrder.id) || "") + " confirmed. Thank you.", "success");

    var form = document.getElementById("checkout-form");
    if (form) form.reset();
    var cashRadio = document.getElementById("payment-cash");
    if (cashRadio) cashRadio.checked = true;
    updatePaymentFields();
  }

  /* ------------------------------------------------------------------ */
  /* Payment field toggle                                                */
  /* ------------------------------------------------------------------ */

  function updatePaymentFields() {
    var cardRadio = document.getElementById("payment-card");
    var fieldsEl = document.getElementById("card-fields");
    if (fieldsEl) fieldsEl.hidden = !(cardRadio && cardRadio.checked);
    if (cardRadio && !cardRadio.checked) validatePayment();
  }

  /* ------------------------------------------------------------------ */
  /* Delivery slot day labels                                            */
  /* ------------------------------------------------------------------ */

  function formatDayLabel(date, prefix) {
    try {
      var formatted = new Intl.DateTimeFormat("en-GB", {
        weekday: "short",
        day: "numeric",
        month: "short"
      }).format(date);
      return prefix + " · " + formatted;
    } catch (err) {
      return prefix;
    }
  }

  function updateSlotDayLabels() {
    var now = new Date();
    var tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    var todayLabel = formatDayLabel(now, "Today");
    var tomorrowLabel = formatDayLabel(tomorrow, "Tomorrow");
    qsa('[data-slot-day="today"]').forEach(function (el) {
      el.textContent = todayLabel;
    });
    qsa('[data-slot-day="tomorrow"]').forEach(function (el) {
      el.textContent = tomorrowLabel;
    });
  }

  /* ------------------------------------------------------------------ */
  /* Event wiring                                                        */
  /* ------------------------------------------------------------------ */

  function bindEvents() {
    var itemsEl = document.getElementById("cart-items");
    if (itemsEl) {
      itemsEl.addEventListener("click", function (event) {
        var target = event.target;
        if (!target || typeof target.closest !== "function") return;

        var qtyBtn = target.closest("[data-cart-qty-action]");
        var removeBtn = target.closest("[data-remove-id]");
        var s = store();
        if (!s || !s.cart) return;

        if (qtyBtn) {
          var id = qtyBtn.getAttribute("data-id");
          var action = qtyBtn.getAttribute("data-cart-qty-action");
          var line = null;
          cartDetailed().forEach(function (entry) {
            if (String(entry.id) === id) line = entry;
          });
          if (!line) return;
          var nextQty = Math.round(Number(line.qty) || 1) + (action === "increase" ? 1 : -1);
          nextQty = Math.min(10, Math.max(1, nextQty));
          if (nextQty === Math.round(Number(line.qty) || 1)) return;
          pendingFocus = { id: id, action: action };
          s.cart.setQty(id, nextQty);
          return;
        }

        if (removeBtn) {
          var removeId = removeBtn.getAttribute("data-remove-id");
          var removedLine = null;
          cartDetailed().forEach(function (entry) {
            if (String(entry.id) === removeId) removedLine = entry;
          });
          pendingFocus = { id: removeId, action: "remove" };
          if (typeof s.cart.remove === "function") s.cart.remove(removeId);
          if (removedLine) {
            toast(String(removedLine.name || "Meal") + " removed from your basket.", "info");
          }
        }
      });
    }

    var promoForm = document.getElementById("promo-form");
    if (promoForm) {
      promoForm.addEventListener("submit", function (event) {
        event.preventDefault();
        var input = document.getElementById("promo-code");
        var code = input ? input.value.trim().toUpperCase() : "";
        var totals = cartTotals();

        if (!code) {
          promoMessage = { type: "error", text: "Enter a promo code, then tap Apply." };
          renderPromo(totals);
          if (input) focusEl(input);
          return;
        }

        var check = validatePromoWithStore(code, totals.subtotal);
        if (!check.ok) {
          promoMessage = { type: "error", text: check.error || "That promo code isn't valid." };
          renderPromo(totals);
          toast(check.error || "That promo code isn't valid.", "error");
          if (input) focusEl(input);
          return;
        }

        appliedPromo = code;
        saveStoredPromo(code);
        var label = (check.promo && check.promo.label) || "Discount applied";
        promoMessage = { type: "success", text: code + " applied — " + label + "." };
        if (input) input.value = code;
        renderAll();
        toast(code + " applied.", "success");
      });
    }

    var promoRemoveBtn = document.getElementById("promo-remove");
    if (promoRemoveBtn) {
      promoRemoveBtn.addEventListener("click", function () {
        appliedPromo = null;
        saveStoredPromo(null);
        promoMessage = { type: "info", text: "Promo code removed. Totals have been recalculated." };
        var input = document.getElementById("promo-code");
        if (input) input.value = "";
        renderAll();
        focusEl(document.getElementById("promo-code"));
      });
    }

    var deliveryForm = document.getElementById("delivery-form");
    if (deliveryForm) {
      deliveryForm.addEventListener("change", function (event) {
        if (event.target && event.target.name === "deliverySlot") {
          renderSummary(cartTotals());
          var checkoutEl = document.getElementById("checkout");
          if (checkoutEl && !checkoutEl.hidden) {
            renderCheckoutSummary(cartDetailed(), cartTotals());
          }
        }
      });
      deliveryForm.addEventListener("submit", function (event) {
        event.preventDefault();
      });
    }

    var continueBtn = document.getElementById("continue-checkout");
    if (continueBtn) {
      continueBtn.addEventListener("click", function () {
        openCheckout();
      });
    }

    var backBtn = document.getElementById("checkout-back");
    if (backBtn) {
      backBtn.addEventListener("click", function () {
        closeCheckout(true);
      });
    }

    var checkoutForm = document.getElementById("checkout-form");
    if (checkoutForm) {
      checkoutForm.addEventListener("submit", placeOrder);

      checkoutForm.addEventListener("input", function (event) {
        var input = event.target;
        if (input && input.classList && input.classList.contains("is-invalid")) {
          validateField(input);
        }
      });

      checkoutForm.addEventListener("change", function (event) {
        var input = event.target;
        if (input && input.id === "address-area") validateField(input);
        if (input && input.name === "payment") {
          updatePaymentFields();
          if (input.value === "cash") validatePayment();
        }
      });

      checkoutForm.addEventListener("focusout", function (event) {
        var input = event.target;
        if (input && ["contact-name", "contact-phone", "contact-email", "address-street", "address-building", "address-area"].indexOf(input.id) !== -1) {
          validateField(input);
        }
      });
    }

    window.addEventListener("hashchange", function () {
      if (window.location.hash === "#checkout") {
        if (cartDetailed().length) openCheckout({ focusHeading: false });
      }
    });

    var s = store();
    if (s && typeof s.on === "function") {
      s.on("cart-change", function () {
        if (placingOrder) return;
        if (orderSuccessVisible) {
          /* A new item after success starts a fresh basket. */
          if (cartDetailed().length) {
            orderSuccessVisible = false;
            var successEl = document.getElementById("order-success");
            if (successEl) successEl.hidden = true;
          } else {
            return;
          }
        }
        renderAll();
      });
      s.on("auth-change", function () {
        var checkoutEl = document.getElementById("checkout");
        if (checkoutEl && !checkoutEl.hidden) prefillFromUser();
      });
    } else if (typeof document.addEventListener === "function") {
      document.addEventListener("verdant:cart-change", function () {
        if (!placingOrder) renderAll();
      });
    }
  }

  /* ------------------------------------------------------------------ */
  /* Init                                                                */
  /* ------------------------------------------------------------------ */

  function init() {
    var storedPromo = readStoredPromo();
    if (storedPromo) appliedPromo = storedPromo;

    updateSlotDayLabels();
    bindEvents();
    renderAll();
    prefillFromUser();
    updatePaymentFields();
    checkHashDeepLink();

    var u = ui();
    if (typeof u.observeReveals === "function") {
      try {
        u.observeReveals(document);
      } catch (err) {
        /* reveals are decorative */
      }
    }
  }

  var uApi = ui();
  if (typeof uApi.onReady === "function") {
    uApi.onReady(init);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
