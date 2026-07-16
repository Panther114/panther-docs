/**
 * Panther docs bootstrap.
 * Sets dynamic year and exposes window.Panther.
 */
(function (global) {
  "use strict";

  function ready(fn) {
    if (typeof document === "undefined") return;
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn);
    else fn();
  }

  function initYear() {
    var nodes = document.querySelectorAll("[data-year]");
    var y = new Date().getFullYear();
    nodes.forEach(function (n) { n.textContent = String(y); });
  }

  ready(function () {
    initYear();
    global.Panther = { version: "2.0.0", ready: true };
  });
})(typeof window !== "undefined" ? window : globalThis);