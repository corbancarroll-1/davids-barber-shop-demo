/* David's Barber Shop behaviour (from the project starter). No dependencies, no inline handlers (CSP-safe). */
(function () {
  "use strict";
  document.documentElement.classList.add("js");

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  document.addEventListener("DOMContentLoaded", function () {
    initHeader();
    initNav();
    initReveals();
    initCounters();
    initStatus();
    var y = document.querySelector("[data-year]");
    if (y) y.textContent = String(new Date().getFullYear());
  });

  /* Header gets a glass background once you scroll */
  function initHeader() {
    var header = document.querySelector("[data-header]");
    if (!header) return;
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 12); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* Mobile menu: aria-expanded, Escape to close, closes on link click */
  function initNav() {
    var toggle = document.querySelector("[data-nav-toggle]");
    var nav = document.querySelector("[data-nav]");
    if (!toggle || !nav) return;
    var setOpen = function (open) {
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-open", open);
    };
    toggle.addEventListener("click", function () { setOpen(toggle.getAttribute("aria-expanded") !== "true"); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") { setOpen(false); toggle.focus(); }
    });
  }

  /* Scroll-triggered reveals, staggered within each parent */
  function initReveals() {
    var items = document.querySelectorAll(".reveal");
    var groups = new Map();
    items.forEach(function (el) {
      var p = el.parentElement;
      var n = groups.get(p) || 0;
      el.style.setProperty("--i", String(n));
      groups.set(p, n + 1);
    });
    if (reduceMotion.matches || !("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    // Clipped headline lines have no visible area, so watch their parent heading instead.
    var watchers = new Map();
    items.forEach(function (el) {
      var target = el.matches(".display .line") ? el.parentElement : el;
      if (!watchers.has(target)) watchers.set(target, []);
      watchers.get(target).push(el);
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        watchers.get(entry.target).forEach(function (el) { el.classList.add("is-in"); });
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
    watchers.forEach(function (_, target) { io.observe(target); });
  }

  /* Count-up numbers: 0 -> data-count when scrolled into view.
     The real value is in the HTML, so screen readers and no-JS users get it. */
  function initCounters() {
    var els = document.querySelectorAll("[data-count]");
    if (!els.length) return;
    var format = function (el, v) {
      var d = parseInt(el.dataset.decimals || "0", 10);
      var n = v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
      if (el.dataset.pad) n = n.padStart(parseInt(el.dataset.pad, 10), "0");
      return (el.dataset.prefix || "") + n +
        (el.dataset.suffix || "");
    };
    if (reduceMotion.matches || !("IntersectionObserver" in window)) return;

    var run = function (el) {
      var target = parseFloat(el.dataset.count);
      var duration = parseInt(el.dataset.duration || "1800", 10);
      var start = null;
      var step = function (t) {
        if (start === null) start = t;
        var p = Math.min((t - start) / duration, 1);
        var eased = 1 - Math.pow(1 - p, 4); // easeOutQuart
        el.textContent = format(el, target * eased);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { run(entry.target); io.unobserve(entry.target); }
      });
    }, { threshold: 0.6 });
    els.forEach(function (el) {
      // Screen readers get the final value once; the animating digits are hidden from them.
      var sr = document.createElement("span");
      sr.className = "visually-hidden";
      sr.textContent = format(el, parseFloat(el.dataset.count));
      el.after(sr);
      el.setAttribute("aria-hidden", "true");
      el.textContent = format(el, 0);
      io.observe(el);
    });
  }

  /* Open / closed pill and today's row, always in shop time (America/Chicago) */
  function initStatus() {
    var pill = document.querySelector("[data-status]");
    var text = document.querySelector("[data-status-text]");
    // day: [open hour, close hour] in 24h; null = closed
    var hours = { 0: null, 1: null, 2: [7, 17], 3: [7, 17], 4: [7, 17], 5: [7, 17], 6: [7, 12] };
    var names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    var fmt = function (h) { return h === 12 ? "noon" : (h > 12 ? h - 12 : h) + (h >= 12 ? " PM" : " AM"); };
    var now;
    try {
      var parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
      var get = function (t) { return (parts.find(function (p) { return p.type === t; }) || {}).value; };
      now = { day: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday")), h: parseInt(get("hour"), 10) % 24 + parseInt(get("minute"), 10) / 60 };
    } catch (e) { return; }
    var row = document.querySelector('[data-hours] tr[data-day="' + now.day + '"]');
    if (row) row.classList.add("is-today");
    if (!pill || !text) return;
    var today = hours[now.day];
    if (today && now.h >= today[0] && now.h < today[1]) {
      pill.classList.add("is-open");
      text.textContent = "Open now · walk-ins until " + fmt(today[1]);
      return;
    }
    pill.classList.add("is-closed");
    for (var i = 0; i < 7; i++) {
      var d = (now.day + i) % 7, hrs = hours[d];
      if (!hrs || (i === 0 && now.h >= hrs[0])) continue;
      var when = i === 0 ? "today" : i === 1 ? "tomorrow" : names[d];
      text.textContent = "Closed now · opens " + when + " at " + fmt(hrs[0]);
      return;
    }
  }
})();
