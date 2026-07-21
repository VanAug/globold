(function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------------------
     Sticky header: transparent -> solid on scroll
     --------------------------------------------------------------------- */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScrollHeader = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 24);
    };
    onScrollHeader();
    window.addEventListener("scroll", onScrollHeader, { passive: true });
  }

  /* ---------------------------------------------------------------------
     Mobile menu
     --------------------------------------------------------------------- */
  var toggle = document.querySelector(".nav-toggle");
  var menu = document.querySelector(".mobile-menu");
  if (toggle && menu) {
    var closeMenu = function () {
      toggle.setAttribute("aria-expanded", "false");
      menu.classList.remove("is-open");
      document.body.style.overflow = "";
    };
    var openMenu = function () {
      toggle.setAttribute("aria-expanded", "true");
      menu.classList.add("is-open");
      document.body.style.overflow = "hidden";
      var firstLink = menu.querySelector("a");
      if (firstLink) firstLink.focus();
    };
    toggle.addEventListener("click", function () {
      var isOpen = toggle.getAttribute("aria-expanded") === "true";
      isOpen ? closeMenu() : openMenu();
    });
    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeMenu);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        closeMenu();
        toggle.focus();
      }
    });
  }

  /* ---------------------------------------------------------------------
     Scroll reveals
     --------------------------------------------------------------------- */
  var revealEls = document.querySelectorAll(".reveal, .reveal-stagger");
  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -60px 0px" }
    );
    revealEls.forEach(function (el, i) {
      el.style.setProperty("--i", i % 6);
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ---------------------------------------------------------------------
     Process — scroll-linked progress line (desktop) + active step state
     --------------------------------------------------------------------- */
  var track = document.querySelector(".process-track");
  if (track) {
    var fill = track.querySelector(".process-line-fill");
    var steps = track.querySelectorAll(".process-step");

    var updateProcess = function () {
      var rect = track.getBoundingClientRect();
      var vh = window.innerHeight;
      var total = rect.height + vh * 0.5;
      var passed = vh * 0.75 - rect.top;
      var progress = Math.max(0, Math.min(1, passed / total));

      if (fill) fill.style.width = progress * 100 + "%";

      var activeCount = Math.round(progress * steps.length);
      steps.forEach(function (step, i) {
        step.classList.toggle("is-active", i < activeCount);
      });
    };

    var ticking = false;
    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          requestAnimationFrame(function () {
            updateProcess();
            ticking = false;
          });
          ticking = true;
        }
      },
      { passive: true }
    );
    updateProcess();
  }

  /* ---------------------------------------------------------------------
     Metric count-up
     --------------------------------------------------------------------- */
  var metrics = document.querySelectorAll(".metric .num");
  if (metrics.length && "IntersectionObserver" in window) {
    var counted = new WeakSet();
    var metricIO = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !counted.has(entry.target)) {
            counted.add(entry.target);
            animateMetric(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    metrics.forEach(function (m) {
      metricIO.observe(m);
    });
  }

  function animateMetric(el) {
    var target = parseFloat(el.getAttribute("data-value") || "0");
    var valueSpan = el.querySelector(".value");
    if (!valueSpan) return;
    if (reducedMotion || !target) {
      valueSpan.textContent = el.getAttribute("data-display") || target;
      return;
    }
    var duration = 1400;
    var start = null;
    function frame(ts) {
      if (!start) start = ts;
      var progress = Math.min(1, (ts - start) / duration);
      var eased = 1 - Math.pow(1 - progress, 3);
      var current = Math.round(target * eased);
      valueSpan.textContent = current;
      if (progress < 1) {
        requestAnimationFrame(frame);
      } else {
        valueSpan.textContent = el.getAttribute("data-display") || target;
      }
    }
    requestAnimationFrame(frame);
  }

  /* ---------------------------------------------------------------------
     Contact form — validation + simulated submit states
     (Static hosting note: wire the fetch() call below to your endpoint,
     e.g. Formspree, Netlify Forms, or a custom API route.)
     --------------------------------------------------------------------- */
  var form = document.getElementById("contact-form");
  if (form) {
    var statusBox = document.getElementById("form-status");
    var submitBtn = form.querySelector('button[type="submit"]');

    var validators = {
      name: function (v) { return v.trim().length > 1; },
      email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); },
      message: function (v) { return v.trim().length > 9; },
    };

    function setFieldError(field, hasError) {
      var wrap = field.closest(".field");
      if (!wrap) return;
      wrap.classList.toggle("has-error", hasError);
      field.setAttribute("aria-invalid", hasError ? "true" : "false");
    }

    function validateField(field) {
      var rule = validators[field.name];
      if (!rule) return true;
      var ok = rule(field.value);
      setFieldError(field, !ok);
      return ok;
    }

    ["name", "email", "message"].forEach(function (key) {
      var field = form.elements[key];
      if (field) {
        field.addEventListener("blur", function () { validateField(field); });
      }
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      var valid = true;
      ["name", "email", "message"].forEach(function (key) {
        var field = form.elements[key];
        if (field && !validateField(field)) valid = false;
      });

      statusBox.className = "form-status";
      statusBox.innerHTML = "";

      if (!valid) {
        var firstInvalid = form.querySelector(".has-error input, .has-error textarea");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      submitBtn.setAttribute("data-loading", "true");
      submitBtn.disabled = true;

      // Simulated network request. Replace this timeout with a real
      // fetch() call to your form-handling endpoint.
      setTimeout(function () {
        submitBtn.removeAttribute("data-loading");
        submitBtn.disabled = false;

        var success = true; // demo always succeeds; a real integration
                             // should branch on the response here.

        if (success) {
          statusBox.classList.add("is-success");
          statusBox.innerHTML =
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6 9 17l-5-5"/></svg>' +
            "<span>Thank you for contacting GLOBOLD Group. Your inquiry has been received, and a member of our team will be in touch soon.</span>";
          form.reset();
        } else {
          statusBox.classList.add("is-error");
          statusBox.innerHTML =
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v5M12 16h.01"/></svg>' +
            '<span>We couldn\u2019t send your message. Please try again or email us directly at info@globoldgroup.com.</span>';
          // Per spec: never clear user-entered information after an error.
        }
        statusBox.setAttribute("tabindex", "-1");
        statusBox.focus();
      }, 1100);
    });
  }

  /* ---------------------------------------------------------------------
     Current year in footer
     --------------------------------------------------------------------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
