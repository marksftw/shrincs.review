// Progressive enhancement: combine table filters client-side. Without JavaScript the pre-built filter pages are used.
(function () {
  function init() {
    var forms = document.querySelectorAll("form[data-filter-for]");
    Array.prototype.forEach.call(forms, function (form) {
      var table = document.getElementById(form.getAttribute("data-filter-for"));
      if (!table) return;
      form.hidden = false;
      var rows = table.querySelectorAll("tbody tr[data-row]");
      var out = form.querySelector("output");
      function apply() {
        var selects = form.querySelectorAll("select");
        var shown = 0;
        Array.prototype.forEach.call(rows, function (row) {
          var ok = true;
          Array.prototype.forEach.call(selects, function (sel) {
            if (!sel.value) return;
            var have = (row.getAttribute("data-" + sel.name) || "").split(" ");
            if (have.indexOf(sel.value) < 0) ok = false;
          });
          row.hidden = !ok;
          if (ok) shown++;
        });
        if (out) out.textContent = shown + " of " + rows.length + " shown";
      }
      form.addEventListener("change", apply);
      form.addEventListener("submit", function (e) { e.preventDefault(); apply(); });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
