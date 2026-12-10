// Theme preference: "system" (default, follows prefers-color-scheme), "light", or "dark".
// Loaded synchronously from <head> to prevent flash of the wrong theme under strict CSP (no inline scripts).
(function () {
  var KEY = "shrincs-theme";

  function readPref() {
    try {
      var v = window.localStorage.getItem(KEY);
      if (v === "light" || v === "dark") return v;
    } catch {
      // Storage unavailable (e.g. private browsing restrictions).
    }
    return "system";
  }

  function applyTheme(mode) {
    var root = document.documentElement;
    if (mode === "light" || mode === "dark") {
      root.setAttribute("data-theme", mode);
    } else {
      root.removeAttribute("data-theme");
    }
  }

  function savePref(mode) {
    try {
      if (mode === "light" || mode === "dark") {
        window.localStorage.setItem(KEY, mode);
      } else {
        window.localStorage.removeItem(KEY);
      }
    } catch {
      // Storage unavailable; keep in-memory DOM attribute for this page load.
    }
  }

  function syncControls(mode) {
    var buttons = document.querySelectorAll("[data-theme-set]");
    Array.prototype.forEach.call(buttons, function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-theme-set") === mode ? "true" : "false");
    });
  }

  // Apply before first paint.
  var current = readPref();
  applyTheme(current);

  function init() {
    var group = document.querySelector("[data-theme-switch]");
    if (!group) return;
    group.hidden = false;
    syncControls(current);

    group.addEventListener("click", function (e) {
      var btn = e.target && e.target.closest ? e.target.closest("[data-theme-set]") : null;
      if (!btn) return;
      var next = btn.getAttribute("data-theme-set");
      if (next !== "system" && next !== "light" && next !== "dark") return;
      current = next;
      applyTheme(current);
      savePref(current);
      syncControls(current);
    });

    window.addEventListener("storage", function (e) {
      if (e.key !== null && e.key !== KEY) return;
      current = readPref();
      applyTheme(current);
      syncControls(current);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
