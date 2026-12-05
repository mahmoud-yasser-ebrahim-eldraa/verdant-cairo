/**
 * Verdant — login page (demo auth).
 *
 * Sign in / create account tabs, password visibility toggles, a 4-segment
 * strength meter, client-side validation, a demo-account shortcut and a
 * guarded ?next= redirect. All state goes through VerdantStore; this file
 * never touches localStorage directly (the "remember me" email uses
 * sessionStorage, guarded, and is cleared on sign-out).
 */
(function () {
  "use strict";

  let REMEMBER_KEY = "verdant.auth.remember";
  let ALLOWED_NEXT = [
    "dashboard.html",
    "menu.html",
    "planner.html",
    "nutrition.html",
    "recipes.html",
    "journal.html",
    "cart.html",
    "about.html",
    "contact.html",
    "index.html"
  ];

  let COPY = {
    signin: {
      eyebrow: "Welcome to Verdant",
      heading: "Welcome back.",
      subcopy: "Sign in to pick up your week where you left it.",
      switchText: "New to Verdant?",
      switchLabel: "Create an account",
      switchTarget: "signup"
    },
    signup: {
      eyebrow: "Join Verdant",
      heading: "Create your account.",
      subcopy: "A minute now, and your plan, favourites and orders follow you around the site.",
      switchText: "Already have an account?",
      switchLabel: "Sign in",
      switchTarget: "signin"
    }
  };

  /**
   * @returns {Object} VerdantUI, or an empty object when unavailable.
   */
  function ui() {
    return (typeof window !== "undefined" && window.VerdantUI) || {};
  }

  /**
   * @returns {Object} VerdantStore, or an empty object when unavailable.
   */
  function store() {
    return (typeof window !== "undefined" && window.VerdantStore) || {};
  }

  /**
   * Escape a value for HTML interpolation.
   * @param {*} value - Value to escape.
   * @returns {string} Escaped string.
   */
  function esc(value) {
    let u = ui();
    if (typeof u.escapeHtml === "function") return u.escapeHtml(value);
    return String(value === null || value === undefined ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * Render an icon by name.
   * @param {string} name - Icon name.
   * @returns {string} SVG markup.
   */
  function icon(name) {
    let u = ui();
    if (typeof u.icon === "function") return u.icon(name);
    return '<svg class="icon" aria-hidden="true" focusable="false"><use href="#i-' + esc(name) + '"></use></svg>';
  }

  /**
   * Replace every [data-icon] placeholder with a real icon.
   * @param {Element} root - Scope to search.
   */
  function hydrateIcons(root) {
    let scope = root || document;
    Array.prototype.forEach.call(scope.querySelectorAll("[data-icon]"), function (el) {
      let name = el.getAttribute("data-icon");
      if (name) el.innerHTML = icon(name);
    });
  }

  /**
   * Show a toast without assuming ui.js loaded.
   * @param {string} message - Plain-text message.
   * @param {string} [type] - success | error | info.
   */
  function toast(message, type) {
    let u = ui();
    if (typeof u.toast === "function") u.toast(message, type || "success");
  }

  /**
   * @param {string} selector - CSS selector.
   * @param {Element} [root] - Scope element.
   * @returns {Element|null} The first match, or null.
   */
  function qs(selector, root) {
    return (root || document).querySelector(selector);
  }

  /**
   * @param {string} selector - CSS selector.
   * @param {Element} [root] - Scope element.
   * @returns {Array} All matches as a plain array.
   */
  function qsa(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  /**
   * Resolve the post-auth redirect target. Only bare page filenames from
   * the allowlist are honoured; anything else falls back to the dashboard.
   * @returns {string} A safe relative page path.
   */
  function safeNext() {
    let raw = null;
    let u = ui();
    if (typeof u.getParam === "function") raw = u.getParam("next");
    if (!raw) {
      try {
        raw = new URLSearchParams(window.location.search).get("next");
      } catch (err) {
        raw = null;
      }
    }
    if (!raw) return "dashboard.html";
    let text = String(raw).trim();
    try {
      text = decodeURIComponent(text);
    } catch (err) {
      return "dashboard.html";
    }
    if (/^[a-z][a-z0-9+.-]*:/i.test(text)) return "dashboard.html";
    let base = text.replace(/\\/g, "/").split("/").pop().split("?")[0].split("#")[0].toLowerCase();
    if (base === "" || base === "login.html") return "dashboard.html";
    if (ALLOWED_NEXT.indexOf(base) !== -1) return base;
    return "dashboard.html";
  }

  /**
   * Check email syntax (mirrors the store's rule).
   * @param {string} email - Candidate email.
   * @returns {boolean} True when plausible.
   */
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || "").trim());
  }

  /**
   * Check the demo password rules (8+ chars, a letter and a number).
   * @param {string} password - Candidate password.
   * @returns {boolean} True when it passes.
   */
  function isValidPassword(password) {
    return typeof password === "string" && password.length >= 8 && /[A-Za-z]/.test(password) && /[0-9]/.test(password);
  }

  /**
   * Score a password 0–4 for the strength meter.
   * @param {string} password - Candidate password.
   * @returns {number} Score between 0 and 4.
   */
  function strengthScore(password) {
    let text = String(password || "");
    if (!text) return 0;
    let score = 0;
    if (text.length >= 8) score += 1;
    if (/[A-Za-z]/.test(text) && /[0-9]/.test(text)) score += 1;
    if (text.length >= 12) score += 1;
    if (/[a-z]/.test(text) && /[A-Z]/.test(text) && /[^A-Za-z0-9]/.test(text)) score += 1;
    return Math.min(4, score);
  }

  /**
   * @param {number} score - Strength score 0–4.
   * @returns {string} Human label for the score.
   */
  function strengthLabel(score) {
    if (score <= 0) return "Password strength";
    if (score === 1) return "Weak — add a number and more characters";
    if (score === 2) return "Fair — lengthen it or add a symbol";
    if (score === 3) return "Good";
    return "Strong";
  }

  /* Remembered email via sessionStorage (guarded; never localStorage). */
  /**
   * @returns {string} The remembered email, or "".
   */
  function rememberedEmail() {
    try {
      return window.sessionStorage.getItem(REMEMBER_KEY) || "";
    } catch (err) {
      return "";
    }
  }

  /**
   * @param {string} email - Email to remember, or "" to forget.
   */
  function setRememberedEmail(email) {
    try {
      if (email) window.sessionStorage.setItem(REMEMBER_KEY, email);
      else window.sessionStorage.removeItem(REMEMBER_KEY);
    } catch (err) {
      /* session storage unavailable — remembering is best-effort */
    }
  }

  /**
   * Initialise the login page.
   */
  function init() {
    let formsWrap = qs("#auth-forms");
    let signedWrap = qs("#auth-signed-in");
    let heading = qs("#auth-h1");
    let eyebrow = qs("#auth-eyebrow");
    let subcopy = qs("#auth-subcopy");
    let switchBtn = qs("#auth-switch-btn");
    if (!formsWrap || !signedWrap) return;

    hydrateIcons(document);

    let signinForm = qs("#signin-form");
    let signupForm = qs("#signup-form");
    let signinEmail = qs("#signin-email");
    let signinPassword = qs("#signin-password");
    let remember = qs("#signin-remember");

    /* ---------------- Tabs ---------------- */

    /**
     * Switch between the sign-in and sign-up panels.
     * @param {string} name - "signin" or "signup".
     * @param {{focus?: boolean}} [options] - Focus the first field when true.
     */
    function showTab(name, options) {
      let target = name === "signup" ? "signup" : "signin";
      let copy = COPY[target];
      qsa("[data-auth-tab]").forEach(function (tab) {
        if (tab.classList.contains("auth-tab")) {
          let selected = tab.getAttribute("data-auth-tab") === target;
          tab.classList.toggle("is-active", selected);
          tab.setAttribute("aria-selected", selected ? "true" : "false");
          tab.tabIndex = selected ? 0 : -1;
        }
      });
      let signinPanel = qs("#panel-signin");
      let signupPanel = qs("#panel-signup");
      if (signinPanel) {
        let signinOn = target === "signin";
        signinPanel.hidden = !signinOn;
        signinPanel.classList.toggle("is-active", signinOn);
      }
      if (signupPanel) {
        let signupOn = target === "signup";
        signupPanel.hidden = !signupOn;
        signupPanel.classList.toggle("is-active", signupOn);
      }
      if (heading) heading.textContent = copy.heading;
      if (eyebrow) eyebrow.textContent = copy.eyebrow;
      if (subcopy) subcopy.textContent = copy.subcopy;
      if (switchBtn) {
        switchBtn.textContent = copy.switchLabel;
        switchBtn.setAttribute("data-auth-tab", copy.switchTarget);
      }
      let switchWrap = qs("#auth-switch");
      if (switchWrap && switchWrap.firstChild) {
        switchWrap.firstChild.textContent = copy.switchText + " ";
      }
      if (options && options.focus) {
        let firstField = target === "signup" ? qs("#signup-name") : qs("#signin-email");
        if (firstField && typeof firstField.focus === "function") firstField.focus();
      }
    }

    qsa("[data-auth-tab]").forEach(function (tab) {
      tab.addEventListener("click", function () {
        showTab(tab.getAttribute("data-auth-tab"));
      });
    });

    /* Arrow-key navigation between tabs (ARIA tabs pattern). */
    qsa(".auth-tab").forEach(function (tab) {
      tab.addEventListener("keydown", function (event) {
        let order = ["signin", "signup"];
        let current = order.indexOf(tab.getAttribute("data-auth-tab"));
        let next = null;
        if (event.key === "ArrowRight") next = order[(current + 1) % order.length];
        else if (event.key === "ArrowLeft") next = order[(current + order.length - 1) % order.length];
        else if (event.key === "Home") next = order[0];
        else if (event.key === "End") next = order[order.length - 1];
        if (!next) return;
        event.preventDefault();
        showTab(next);
        let targetTab = qs('[data-auth-tab="' + next + '"].auth-tab');
        if (targetTab) targetTab.focus();
      });
    });

    /* ---------------- Password visibility ---------------- */

    qsa("[data-password-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        let input = document.getElementById(btn.getAttribute("data-password-toggle"));
        if (!input) return;
        let showing = input.type === "text";
        input.type = showing ? "password" : "text";
        btn.setAttribute("aria-pressed", showing ? "false" : "true");
        btn.setAttribute("aria-label", showing ? "Show password" : "Hide password");
        btn.innerHTML = icon(showing ? "eye" : "eye-off");
      });
    });

    /* ---------------- Field errors ---------------- */

    /**
     * Set or clear a field error and its invalid styling.
     * @param {string} inputId - Input element id.
     * @param {string} errorId - Error element id.
     * @param {string} message - Error text ("" clears).
     * @returns {boolean} True when there is no error.
     */
    function setFieldError(inputId, errorId, message) {
      let input = document.getElementById(inputId);
      let error = document.getElementById(errorId);
      if (error) error.textContent = message || "";
      if (input) {
        input.classList.toggle("is-invalid", !!message);
        if (message) input.setAttribute("aria-invalid", "true");
        else input.removeAttribute("aria-invalid");
      }
      return !message;
    }

    /**
     * Show or hide a form-level alert.
     * @param {string} alertId - Alert element id ("signin-alert"/"signup-alert").
     * @param {string} textId - Text span id.
     * @param {string} message - Message ("" hides).
     */
    function setAlert(alertId, textId, message) {
      let alertEl = document.getElementById(alertId);
      let textEl = document.getElementById(textId);
      if (!alertEl) return;
      if (textEl) textEl.textContent = message || "";
      alertEl.hidden = !message;
    }

    /**
     * Clear all errors in one form.
     * @param {"signin"|"signup"} which - Which form.
     */
    function clearErrors(which) {
      if (which === "signin") {
        setFieldError("signin-email", "signin-email-error", "");
        setFieldError("signin-password", "signin-password-error", "");
        setAlert("signin-alert", "signin-alert-text", "");
      } else {
        setFieldError("signup-name", "signup-name-error", "");
        setFieldError("signup-email", "signup-email-error", "");
        setFieldError("signup-password", "signup-password-error", "");
        setFieldError("signup-confirm", "signup-confirm-error", "");
        setFieldError("signup-terms", "signup-terms-error", "");
        setAlert("signup-alert", "signup-alert-text", "");
      }
    }

    /* ---------------- Strength meter ---------------- */

    let signupPassword = qs("#signup-password");
    let bars = qsa("[data-strength-bar]");
    let strengthWrap = qs("#strength-wrap");
    let strengthText = qs("#strength-label");

    /**
     * Refresh the strength meter from the sign-up password field.
     */
    function updateStrength() {
      let score = signupPassword ? strengthScore(signupPassword.value) : 0;
      bars.forEach(function (bar, index) {
        bar.classList.toggle("is-active", index < score);
      });
      if (strengthWrap) strengthWrap.setAttribute("data-level", String(score));
      if (strengthText) strengthText.textContent = strengthLabel(score);
    }

    if (signupPassword) {
      signupPassword.addEventListener("input", updateStrength);
      updateStrength();
    }

    /* Clear a field's error as soon as the user edits it. */
    qsa(".auth-form .input, .auth-form select, .auth-form input[type='checkbox']").forEach(function (field) {
      field.addEventListener("input", function () {
        field.classList.remove("is-invalid");
        field.removeAttribute("aria-invalid");
        let errorId = field.getAttribute("aria-describedby");
        if (errorId) {
          errorId.split(/\s+/).forEach(function (id) {
            let err = document.getElementById(id);
            if (err && err.classList.contains("field__error")) err.textContent = "";
          });
        }
      });
    });

    /* ---------------- Remember-me + demo fill ---------------- */

    let remembered = rememberedEmail();
    if (remembered && signinEmail) {
      signinEmail.value = remembered;
      if (remember) remember.checked = true;
    }

    let fillDemoBtn = qs("#fill-demo-btn");
    if (fillDemoBtn) {
      fillDemoBtn.addEventListener("click", function () {
        if (signinEmail) signinEmail.value = "demo@verdant.eg";
        if (signinPassword) signinPassword.value = "verdant123";
        clearErrors("signin");
        toast("Demo details filled in — sign in to continue.", "info");
        if (signinEmail) signinEmail.focus();
      });
    }

    let forgotBtn = qs("#forgot-btn");
    if (forgotBtn) {
      forgotBtn.addEventListener("click", function () {
        let email = signinEmail ? signinEmail.value.trim() : "";
        toast(
          email
            ? "Password reset isn’t available in this demo. Try the demo account: demo@verdant.eg / verdant123."
            : "Password reset isn’t available in this demo. Use the demo account: demo@verdant.eg / verdant123.",
          "info"
        );
      });
    }

    let googleBtn = qs("#google-btn");
    if (googleBtn) {
      googleBtn.addEventListener("click", function () {
        toast("Google sign-in is disabled in this demo. Use email, or the demo account below.", "info");
      });
    }

    /* ---------------- Signed-in state ---------------- */

    /**
     * @param {{name?: string, email?: string}} user - Signed-in user.
     */
    function showSignedIn(user) {
      formsWrap.hidden = true;
      signedWrap.hidden = false;
      let nameEl = qs("#auth-signed-name");
      let emailEl = qs("#auth-signed-email");
      let fullName = String((user && user.name) || "").trim();
      let first = fullName ? fullName.split(/\s+/)[0] : "";
      if (nameEl) nameEl.textContent = first ? ", " + first : "";
      if (emailEl) emailEl.textContent = String((user && user.email) || "");
      let go = qs("#auth-signed-in .btn--primary");
      if (go) go.setAttribute("href", safeNext());
    }

    /**
     * Restore the forms (signed out).
     */
    function showForms() {
      formsWrap.hidden = false;
      signedWrap.hidden = true;
    }

    /**
     * Sync the page with the store's current session.
     */
    function syncAuthState() {
      let s = store();
      let user = null;
      try {
        if (s.auth && typeof s.auth.user === "function") user = s.auth.user();
      } catch (err) {
        user = null;
      }
      if (user) showSignedIn(user);
      else showForms();
      return user;
    }

    let signoutBtn = qs("#auth-signout-btn");
    if (signoutBtn) {
      signoutBtn.addEventListener("click", function () {
        let s = store();
        if (s.auth && typeof s.auth.signOut === "function") s.auth.signOut();
        setRememberedEmail("");
        toast("You’ve been signed out.", "success");
        showTab("signin");
        syncAuthState();
      });
    }

    let s0 = store();
    if (s0 && typeof s0.on === "function") {
      s0.on("auth-change", function () {
        syncAuthState();
      });
    }

    /* ---------------- Submit handling ---------------- */

    /**
     * Redirect after a short beat so the toast is visible.
     */
    function redirectAfterAuth() {
      let target = safeNext();
      window.setTimeout(function () {
        window.location.href = target;
      }, 650);
    }

    if (signinForm) {
      signinForm.addEventListener("submit", function (event) {
        event.preventDefault();
        clearErrors("signin");
        let email = signinEmail ? signinEmail.value.trim() : "";
        let password = signinPassword ? signinPassword.value : "";
        let ok = true;
        if (!isValidEmail(email)) {
          setFieldError("signin-email", "signin-email-error", "Please enter a valid email address.");
          ok = false;
        }
        if (!password) {
          setFieldError("signin-password", "signin-password-error", "Please enter your password.");
          ok = false;
        }
        if (!ok) {
          if (signinEmail && !isValidEmail(email)) signinEmail.focus();
          else if (signinPassword) signinPassword.focus();
          return;
        }

        let submitBtn = qs("#signin-submit");
        if (submitBtn) submitBtn.disabled = true;

        let s = store();
        let result = null;
        if (s.auth && typeof s.auth.signIn === "function") {
          result = s.auth.signIn({ email: email, password: password });
        }
        if (submitBtn) submitBtn.disabled = false;

        if (result && result.ok) {
          if (remember && remember.checked) setRememberedEmail(email);
          else setRememberedEmail("");
          let first = String((result.user && result.user.name) || "").trim().split(/\s+/)[0];
          toast(first ? "Welcome back, " + first + "." : "Welcome back.", "success");
          redirectAfterAuth();
          return;
        }
        let message = (result && result.error) || "Email or password is incorrect. Try the demo account: demo@verdant.eg / verdant123.";
        setAlert("signin-alert", "signin-alert-text", message);
        setFieldError("signin-password", "signin-password-error", "");
        if (signinPassword) signinPassword.focus();
      });
    }

    if (signupForm) {
      signupForm.addEventListener("submit", function (event) {
        event.preventDefault();
        clearErrors("signup");

        let nameInput = qs("#signup-name");
        let emailInput = qs("#signup-email");
        let confirmInput = qs("#signup-confirm");
        let dietSelect = qs("#signup-diet");
        let termsInput = qs("#signup-terms");

        let name = nameInput ? nameInput.value.trim() : "";
        let email = emailInput ? emailInput.value.trim() : "";
        let password = signupPassword ? signupPassword.value : "";
        let confirm = confirmInput ? confirmInput.value : "";
        let diet = dietSelect ? dietSelect.value : "balanced";
        let terms = termsInput ? termsInput.checked : false;

        let firstInvalid = null;
        if (name.length < 3) {
          setFieldError("signup-name", "signup-name-error", "Please enter your full name (at least 3 characters).");
          firstInvalid = nameInput;
        }
        if (!isValidEmail(email)) {
          setFieldError("signup-email", "signup-email-error", "Please enter a valid email address.");
          if (!firstInvalid) firstInvalid = emailInput;
        }
        if (!isValidPassword(password)) {
          setFieldError("signup-password", "signup-password-error", "Password must be at least 8 characters and include a letter and a number.");
          if (!firstInvalid) firstInvalid = signupPassword;
        }
        if (confirm !== password) {
          setFieldError("signup-confirm", "signup-confirm-error", "Passwords don’t match yet.");
          if (!firstInvalid) firstInvalid = confirmInput;
        }
        if (!terms) {
          setFieldError("signup-terms", "signup-terms-error", "Please agree to the terms to create your account.");
          if (!firstInvalid) firstInvalid = termsInput;
        }
        if (firstInvalid) {
          setAlert("signup-alert", "signup-alert-text", "Please check the highlighted fields and try again.");
          if (typeof firstInvalid.focus === "function") firstInvalid.focus();
          return;
        }

        let submitBtn = qs("#signup-submit");
        if (submitBtn) submitBtn.disabled = true;

        let s = store();
        let result = null;
        if (s.auth && typeof s.auth.signUp === "function") {
          result = s.auth.signUp({ name: name, email: email, password: password, diet: diet });
        }
        if (submitBtn) submitBtn.disabled = false;

        if (result && result.ok) {
          setRememberedEmail(email);
          let first = String((result.user && result.user.name) || name).trim().split(/\s+/)[0];
          toast(first ? "Account created — welcome, " + first + "." : "Account created — welcome to Verdant.", "success");
          redirectAfterAuth();
          return;
        }
        let message = (result && result.error) || "We couldn’t create your account. Please try again.";
        setAlert("signup-alert", "signup-alert-text", message);
        if (/already exists/i.test(message) && emailInput) {
          setFieldError("signup-email", "signup-email-error", message);
          emailInput.focus();
        }
      });
    }

    /* ---------------- Initial state ---------------- */

    let mode = null;
    let u = ui();
    if (typeof u.getParam === "function") mode = u.getParam("mode") || u.getParam("tab");
    if (!mode) {
      try {
        mode = new URLSearchParams(window.location.search).get("mode");
      } catch (err) {
        mode = null;
      }
    }
    let user = syncAuthState();
    if (!user) showTab(mode === "signup" ? "signup" : "signin");
    if (u && typeof u.observeReveals === "function") {
      try {
        u.observeReveals();
      } catch (err) {
        /* reveals are decorative */
      }
    }
  }

  let u = (typeof window !== "undefined" && window.VerdantUI) || {};
  if (typeof u.onReady === "function") u.onReady(init);
  else if (document.readyState !== "loading") init();
  else document.addEventListener("DOMContentLoaded", init, { once: true });
})();
