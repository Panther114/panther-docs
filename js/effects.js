/**
 * Panther docs interactions.
 * Scroll reveals, nav elevation, theme toggle, scrollspy,
 * copy-to-clipboard, sidebar search, mobile docs menu, Prism highlight.
 * Browser-safe; exposes window.PantherFX.
 */
(function (global) {
  "use strict";

  function ready(fn) {
    if (typeof document === "undefined") return;
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn);
    else fn();
  }

  function prefersReducedMotion() {
    return global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  /* ---------- Scroll reveals ---------- */
  function initReveals() {
    var nodes = document.querySelectorAll("[data-reveal]");
    if (!nodes.length) return;
    if (prefersReducedMotion() || !("IntersectionObserver" in global)) {
      nodes.forEach(function (n) { n.classList.add("is-revealed"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    nodes.forEach(function (n) { io.observe(n); });
  }

  /* ---------- Sticky nav elevation ---------- */
  function initNavScroll() {
    var nav = document.querySelector("[data-site-nav]");
    if (!nav) return;
    var ticking = false;
    var onScroll = function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        if (global.scrollY > 8) nav.classList.add("is-scrolled");
        else nav.classList.remove("is-scrolled");
        ticking = false;
      });
    };
    global.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Theme toggle ---------- */
  function initTheme() {
    var toggles = document.querySelectorAll("[data-theme-toggle]");
    var root = document.documentElement;
    var setTheme = function (t, persist) {
      root.setAttribute("data-theme", t);
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute("content", t === "dark" ? "#1a1916" : "#faf9f5");
      if (persist !== false) { try { localStorage.setItem("panther-theme", t); } catch (e) {} }
    };
    toggles.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        setTheme(next);
      });
    });
    return { setTheme: setTheme };
  }

  /* ---------- Copy buttons ---------- */
  function initCopy() {
    var buttons = document.querySelectorAll("[data-copy]");
    if (!buttons.length) return;
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-copy-target");
        var el = id ? document.getElementById(id) : null;
        if (!el) return;
        var text = el.innerText.replace(/^\s+|\s+$/g, "");
        var done = function () {
          var label = btn.querySelector(".copy-label");
          btn.classList.add("is-copied");
          if (label) label.textContent = "Copied";
          setTimeout(function () {
            btn.classList.remove("is-copied");
            if (label) label.textContent = "Copy";
          }, 1800);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
        } else {
          fallbackCopy(text); done();
        }
      });
    });
  }

  function fallbackCopy(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    } catch (e) {}
  }

  /* ---------- Scrollspy sidebar ---------- */
  function initScrollSpy() {
    var sidebar = document.querySelector("[data-sidebar-nav]");
    var prose = document.querySelector("[data-docs-prose]");
    if (!sidebar || !prose) return;

    var links = Array.prototype.slice.call(sidebar.querySelectorAll(".sidebar-link"));
    var linkMap = {};
    var headings = [];

    links.forEach(function (link) {
      var href = link.getAttribute("href") || "";
      if (href.charAt(0) === "#") linkMap[href.slice(1)] = link;
    });

    Object.keys(linkMap).forEach(function (id) {
      var h = document.getElementById(id);
      if (h) headings.push({ id: id, el: h, link: linkMap[id] });
    });
    if (!headings.length) return;

    if (!("IntersectionObserver" in global)) {
      headings[0].link.classList.add("is-active");
      return;
    }

    var active = null;
    var setActive = function (id) {
      if (active === id) return;
      active = id;
      links.forEach(function (l) { l.classList.remove("is-active"); });
      var link = linkMap[id];
      if (link) {
        link.classList.add("is-active");
        if (link.scrollIntoView && link.parentElement && !isInViewport(link, sidebar)) {
          link.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion() ? "auto" : "smooth" });
        }
      }
    };

    var visible = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        visible[entry.target.id] = entry.isIntersecting ? entry.intersectionRatio : 0;
      });
      var best = null, bestRatio = 0;
      for (var i = 0; i < headings.length; i++) {
        var id = headings[i].id;
        var ratio = visible[id] || 0;
        if (ratio > bestRatio) { bestRatio = ratio; best = id; }
      }
      if (!best) {
        for (var j = 0; j < headings.length; j++) {
          var r = headings[j].el.getBoundingClientRect();
          if (r.top >= 0) { best = headings[j].id; break; }
        }
      }
      if (best) setActive(best);
    }, { rootMargin: "-20% 0px -70% 0px", threshold: [0, 0.25, 0.5, 1] });

    headings.forEach(function (h) { io.observe(h.el); });
  }

  function isInViewport(el, container) {
    var r = el.getBoundingClientRect();
    var c = container.getBoundingClientRect();
    return r.top >= c.top && r.bottom <= c.bottom;
  }

  /* ---------- Smooth scroll for in-page anchors ---------- */
  function initSmoothAnchors() {
    document.addEventListener("click", function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var href = a.getAttribute("href");
      if (!href || href === "#") return;
      var target = document.getElementById(href.slice(1));
      if (!target) return;
      e.preventDefault();
      var top = target.getBoundingClientRect().top + global.scrollY - (getNavOffset() + 12);
      global.scrollTo({ top: top, behavior: prefersReducedMotion() ? "auto" : "smooth" });
      if (history.replaceState) history.replaceState(null, "", href);
    });
  }

  function getNavOffset() {
    var nav = document.querySelector(".site-nav");
    return nav ? nav.getBoundingClientRect().height : 64;
  }

  /* ---------- Sidebar search ---------- */
  function initSidebarSearch() {
    var input = document.querySelector("[data-sidebar-search]");
    var groups = document.querySelectorAll("[data-sidebar-group]");
    if (!input || !groups.length) return;

    var allLinks = document.querySelectorAll(".sidebar-link");

    function clear() {
      allLinks.forEach(function (l) { l.classList.remove("is-hidden"); });
      groups.forEach(function (g) { g.style.display = ""; });
    }

    input.addEventListener("input", function () {
      var q = input.value.trim().toLowerCase();
      if (!q) { clear(); return; }
      groups.forEach(function (g) {
        var anyVisible = false;
        g.querySelectorAll(".sidebar-link").forEach(function (link) {
          var text = link.textContent.toLowerCase();
          var match = text.indexOf(q) !== -1;
          link.classList.toggle("is-hidden", !match);
          if (match) anyVisible = true;
        });
        g.style.display = anyVisible ? "" : "none";
      });
    });

    global.addEventListener("keydown", function (e) {
      if (e.key === "/" && document.activeElement !== input) {
        var tag = (document.activeElement && document.activeElement.tagName) || "";
        if (tag === "INPUT" || tag === "TEXTAREA") return;
        e.preventDefault();
        input.focus();
      }
      if (e.key === "Escape" && document.activeElement === input) {
        input.value = ""; clear(); input.blur();
      }
    });
  }

  /* ---------- Mobile docs menu toggle ---------- */
  function initDocsMenuToggle() {
    var toggle = document.querySelector("[data-docs-menu-toggle]");
    var sidebar = document.querySelector("[data-docs-sidebar]");
    if (!toggle || !sidebar) return;

    var open = false;
    function setOpen(v) {
      open = v;
      toggle.setAttribute("aria-expanded", String(v));
      sidebar.style.display = v ? "block" : "";
      if (v) {
        var panel = document.createElement("div");
        panel.className = "docs-backdrop";
        panel.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.4);z-index:80;";
        panel.addEventListener("click", function () { setOpen(false); });
        document.body.appendChild(panel);
        toggle._backdrop = panel;
      } else if (toggle._backdrop) {
        toggle._backdrop.remove();
        toggle._backdrop = null;
      }
    }

    toggle.addEventListener("click", function () { setOpen(!open); });
    sidebar.addEventListener("click", function (e) {
      if (e.target.closest(".sidebar-link")) setOpen(false);
    });
  }

  /* ---------- Prism highlight (after load) ---------- */
  function initPrism() {
    function highlight() {
      if (global.Prism && global.Prism.highlightAll) {
        try { global.Prism.highlightAll(); } catch (e) {}
      }
    }
    if (global.Prism) highlight();
    else global.addEventListener("load", highlight);
  }

  function init() {
    initReveals();
    initNavScroll();
    var theme = initTheme();
    initCopy();
    initScrollSpy();
    initSmoothAnchors();
    initSidebarSearch();
    initDocsMenuToggle();
    initPrism();
    global.PantherFX = { version: "2.0.0", ready: true, setTheme: theme ? theme.setTheme : null };
  }

  ready(init);
})(typeof window !== "undefined" ? window : globalThis);