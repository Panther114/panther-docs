/**
 * Navigation chrome for Panther docs.
 * Dropdowns + mobile menu. Browser-safe, no dependencies.
 * Exposes window.PantherNav.
 */
(function (global) {
  "use strict";

  var OPEN_CLASS = "is-open";
  var MOBILE_OPEN = "is-mobile-open";
  var LOCK = "is-locked";

  function openDropdown(el) {
    if (!el) return false;
    closeAllDropdowns(el.ownerDocument || document, el);
    el.classList.add(OPEN_CLASS);
    el.setAttribute("aria-expanded", "true");
    var t = el.querySelector("[data-nav-trigger]");
    if (t) t.setAttribute("aria-expanded", "true");
    return true;
  }

  function closeDropdown(el) {
    if (!el) return false;
    el.classList.remove(OPEN_CLASS);
    el.setAttribute("aria-expanded", "false");
    var t = el.querySelector("[data-nav-trigger]");
    if (t) t.setAttribute("aria-expanded", "false");
    return false;
  }

  function closeAllDropdowns(doc, except) {
    var list = (doc || document).querySelectorAll("[data-nav-dropdown]." + OPEN_CLASS);
    for (var i = 0; i < list.length; i++) {
      if (except && list[i] === except) continue;
      closeDropdown(list[i]);
    }
  }

  function toggleDropdown(el) {
    if (!el) return false;
    return el.classList.contains(OPEN_CLASS) ? closeDropdown(el) : openDropdown(el);
  }

  function openMobileMenu(navRoot) {
    if (!navRoot) return false;
    navRoot.classList.add(MOBILE_OPEN);
    var toggle = navRoot.querySelector("[data-mobile-toggle]");
    if (toggle) toggle.setAttribute("aria-expanded", "true");
    var panel = navRoot.querySelector("[data-mobile-panel]");
    if (panel) { panel.hidden = false; panel.setAttribute("aria-hidden", "false"); }
    var doc = navRoot.ownerDocument || document;
    if (doc.body) doc.body.classList.add(LOCK);
    return true;
  }

  function closeMobileMenu(navRoot) {
    if (!navRoot) return false;
    navRoot.classList.remove(MOBILE_OPEN);
    var toggle = navRoot.querySelector("[data-mobile-toggle]");
    if (toggle) toggle.setAttribute("aria-expanded", "false");
    var panel = navRoot.querySelector("[data-mobile-panel]");
    if (panel) { panel.hidden = true; panel.setAttribute("aria-hidden", "true"); }
    var doc = navRoot.ownerDocument || document;
    if (doc.body) doc.body.classList.remove(LOCK);
    closeAllDropdowns(doc);
    return false;
  }

  function toggleMobileMenu(navRoot) {
    if (!navRoot) return false;
    return navRoot.classList.contains(MOBILE_OPEN) ? closeMobileMenu(navRoot) : openMobileMenu(navRoot);
  }

  function initNav(navRoot) {
    if (!navRoot) return { destroy: function () {} };
    var doc = navRoot.ownerDocument || document;

    function onTriggerClick(e) {
      var trigger = e.target.closest("[data-nav-trigger]");
      if (!trigger || !navRoot.contains(trigger)) return;
      e.preventDefault();
      toggleDropdown(trigger.closest("[data-nav-dropdown]"));
    }

    function onMobileToggle(e) {
      var btn = e.target.closest("[data-mobile-toggle]");
      if (!btn || !navRoot.contains(btn)) return;
      e.preventDefault();
      toggleMobileMenu(navRoot);
    }

    function onDocClick(e) {
      if (!navRoot.contains(e.target)) closeAllDropdowns(doc);
    }

    function onKey(e) {
      if (e.key === "Escape") {
        closeAllDropdowns(doc);
        closeMobileMenu(navRoot);
      }
    }

    navRoot.addEventListener("click", onTriggerClick);
    navRoot.addEventListener("click", onMobileToggle);
    doc.addEventListener("click", onDocClick);
    doc.addEventListener("keydown", onKey);

    closeMobileMenu(navRoot);

    return {
      destroy: function () {
        navRoot.removeEventListener("click", onTriggerClick);
        navRoot.removeEventListener("click", onMobileToggle);
        doc.removeEventListener("click", onDocClick);
        doc.removeEventListener("keydown", onKey);
      },
    };
  }

  var api = {
    openDropdown: openDropdown,
    closeDropdown: closeDropdown,
    toggleDropdown: toggleDropdown,
    closeAllDropdowns: closeAllDropdowns,
    openMobileMenu: openMobileMenu,
    closeMobileMenu: closeMobileMenu,
    toggleMobileMenu: toggleMobileMenu,
    initNav: initNav,
  };

  global.PantherNav = api;

  if (typeof document !== "undefined") {
    var init = function () {
      var root = document.querySelector("[data-site-nav]");
      if (root) initNav(root);
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();
  }
})(typeof window !== "undefined" ? window : globalThis);