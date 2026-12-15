// Progressive enhancement for copy buttons. Without JavaScript the text stays visible and selectable.
(function () {
  function fallbackCopy(el) {
    var range = document.createRange();
    range.selectNodeContents(el);
    var sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    return ok;
  }
  function init() {
    var buttons = document.querySelectorAll("button[data-copy-target]");
    Array.prototype.forEach.call(buttons, function (btn) {
      var target = document.getElementById(btn.getAttribute("data-copy-target"));
      var status = document.getElementById(btn.getAttribute("data-copy-status"));
      if (!target) return;
      btn.hidden = false;
      btn.addEventListener("click", function () {
        var text = target.textContent.trim();
        var done = function (ok) {
          if (status) status.textContent = ok ? "Copied to clipboard." : "Copy failed: select the text and copy it by hand.";
          // Visual feedback lives inside the button (icon swap), so nothing beside it moves.
          // A failure stays visible until the next click: the clipboard may still hold something stale.
          btn.setAttribute("data-copy-state", ok ? "copied" : "failed");
          clearTimeout(btn._copyTimer);
          if (ok) btn._copyTimer = setTimeout(function () { btn.removeAttribute("data-copy-state"); }, 2000);
        };
        if (status) status.textContent = "";
        btn.removeAttribute("data-copy-state");
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(target)); });
        } else {
          done(fallbackCopy(target));
        }
      });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
