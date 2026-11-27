/* ═══════════════════════════════════════════════════════════════
   RAVNEET PAL KAUR — PORTFOLIO · main.js
   Nav, scroll-spy, reveals, lightbox, Web3Forms contact form
   ═══════════════════════════════════════════════════════════════ */

(function () {
  "use strict";

  /* ───────────────────────────────────────────────────────────
     ① WEB3FORMS CONFIG
     ───────────────────────────────────────────────────────────
     HOW TO GET YOUR FREE KEY (takes 2 minutes):
       1. Go to https://web3forms.com
       2. Enter your email: ravneetkour900@gmail.com
       3. Click "Create Access Key" — they email you a key
       4. Paste the key between the quotes below, save, done!
     Until then the form shows a friendly notice instead of sending.
     ─────────────────────────────────────────────────────────── */
  const WEB3FORMS_ACCESS_KEY = "YOUR_WEB3FORMS_ACCESS_KEY"; // ← PASTE YOUR KEY HERE

  /* ── Header state ─────────────────────────────────────────── */
  const header = document.getElementById("site-header");
  const backToTop = document.getElementById("back-to-top");

  function onScroll() {
    const y = window.scrollY;
    header.classList.toggle("scrolled", y > 10);
    backToTop.classList.toggle("show", y > 600);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  backToTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ── Mobile menu ──────────────────────────────────────────── */
  const menuToggle = document.getElementById("menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");

  function closeMenu() {
    mobileMenu.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
  }

  menuToggle.addEventListener("click", function () {
    const open = mobileMenu.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });

  mobileMenu.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", closeMenu);
  });

  window.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeMenu();
  });

  /* ── Scroll-spy (active nav link) ─────────────────────────── */
  const navLinks = Array.prototype.slice.call(
    document.querySelectorAll(".site-nav a")
  );
  const sections = navLinks
    .map(function (l) { return document.querySelector(l.getAttribute("href")); })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            navLinks.forEach(function (l) {
              l.classList.toggle(
                "active",
                l.getAttribute("href") === "#" + entry.target.id
              );
            });
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ── Reveal on scroll ─────────────────────────────────────── */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var revealer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            revealer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) { revealer.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ── Lightbox ─────────────────────────────────────────────── */
  var triggers = Array.prototype.slice.call(
    document.querySelectorAll(".lightbox-trigger")
  );
  var lightbox = document.getElementById("lightbox");
  var lbImg = document.getElementById("lightbox-img");
  var lbCaption = document.getElementById("lightbox-caption");
  var lbClose = document.getElementById("lightbox-close");
  var lbPrev = document.getElementById("lightbox-prev");
  var lbNext = document.getElementById("lightbox-next");
  var current = 0;
  var lastFocus = null;

  function showLightbox(index) {
    if (!triggers.length) return;
    current = (index + triggers.length) % triggers.length;
    var trigger = triggers[current];
    var img = trigger.querySelector("img");
    lbImg.src = trigger.getAttribute("href");
    lbImg.alt = img ? img.getAttribute("alt") || "" : "";
    lbCaption.textContent = trigger.getAttribute("data-caption") || "";
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    lbClose.focus();
  }

  function hideLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }

  triggers.forEach(function (trigger, i) {
    trigger.addEventListener("click", function (e) {
      e.preventDefault();
      lastFocus = trigger;
      showLightbox(i);
    });
  });

  lbClose.addEventListener("click", hideLightbox);
  lbPrev.addEventListener("click", function () { showLightbox(current - 1); });
  lbNext.addEventListener("click", function () { showLightbox(current + 1); });

  lightbox.addEventListener("click", function (e) {
    if (e.target === lightbox) hideLightbox();
  });

  window.addEventListener("keydown", function (e) {
    if (lightbox.hidden) return;
    if (e.key === "Escape") hideLightbox();
    if (e.key === "ArrowLeft") showLightbox(current - 1);
    if (e.key === "ArrowRight") showLightbox(current + 1);
  });

  /* ── Contact form (Web3Forms) ─────────────────────────────── */
  var form = document.getElementById("contact-form");
  var statusEl = document.getElementById("form-status");
  var submitBtn = document.getElementById("cf-submit");

  if (!form || !statusEl || !submitBtn) return;

  function setStatus(type, html) {
    statusEl.className = "form-status show " + type;
    statusEl.innerHTML = html;
    statusEl.removeAttribute("aria-hidden");
  }

  function clearStatus() {
    statusEl.className = "form-status";
    statusEl.innerHTML = "";
  }

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    clearStatus();

    var name = form.name.value.trim();
    var email = form.email.value.trim();
    var message = form.message.value.trim();
    var honeypot = form.botcheck ? form.botcheck.value : "";

    /* Honeypot: bots fill the hidden field — pretend success, send nothing */
    if (honeypot) {
      setStatus("success", "Thanks " + (name || "there") + "! Your message has been sent.");
      form.reset();
      return;
    }

    /* Validation */
    var invalid = [];
    if (name.length < 2) invalid.push("name");
    if (!EMAIL_RE.test(email)) invalid.push("email");
    if (message.length < 5) invalid.push("message");

    ["name", "email", "message"].forEach(function (f) {
      form[f].classList.toggle("invalid", invalid.indexOf(f) !== -1);
    });

    if (invalid.length) {
      setStatus(
        "error",
        "Please check the highlighted " +
          (invalid.length > 1 ? "fields" : "field") +
          " and try again."
      );
      return;
    }

    /* Key not configured yet — helpful notice instead of a dead end */
    if (WEB3FORMS_ACCESS_KEY.indexOf("YOUR_WEB3FORMS_ACCESS_KEY") !== -1) {
      setStatus(
        "error",
        "The contact form is almost ready — the Web3Forms key still needs to be configured " +
          '(see <code>js/main.js</code>, line 17). Meanwhile, please email me directly at ' +
          '<a href="mailto:ravneetkour900@gmail.com">ravneetkour900@gmail.com</a> — I reply quickly!'
      );
      return;
    }

    /* Send via Web3Forms */
    submitBtn.disabled = true;
    submitBtn.classList.add("loading");
    submitBtn.querySelector("span").textContent = "Sending…";

    fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: WEB3FORMS_ACCESS_KEY,
        subject: "New portfolio message from " + name,
        from_name: "Portfolio Contact Form",
        name: name,
        email: email,
        message: message
      })
    })
      .then(function (res) { return res.json(); })
      .then(function (data) {
        if (data.success) {
          setStatus(
            "success",
            "Thank you, " + name + "! Your message has been sent — I'll get back to you within a day or two."
          );
          form.reset();
        } else {
          setStatus(
            "error",
            "Something went wrong sending your message. Please email me directly at " +
              '<a href="mailto:ravneetkour900@gmail.com">ravneetkour900@gmail.com</a>.'
          );
        }
      })
      .catch(function () {
        setStatus(
          "error",
          "Network error — please check your connection and try again, or email me at " +
            '<a href="mailto:ravneetkour900@gmail.com">ravneetkour900@gmail.com</a>.'
        );
      })
      .finally(function () {
        submitBtn.disabled = false;
        submitBtn.classList.remove("loading");
        submitBtn.querySelector("span").textContent = "Send Message";
      });
  });

  /* Clear invalid state as the user types */
  ["name", "email", "message"].forEach(function (f) {
    form[f].addEventListener("input", function () {
      form[f].classList.remove("invalid");
    });
  });

  /* ── Footer year ──────────────────────────────────────────── */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
