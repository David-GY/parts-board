(function () {
  document.querySelectorAll(".pb-table [data-pb-sort]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var th = btn.closest("th");
      var tbody = btn.closest("table").querySelector("tbody");
      if (!th || !tbody) return;
      var next =
        th.getAttribute("aria-sort") === "ascending"
          ? "descending"
          : "ascending";
      th.setAttribute("aria-sort", next);
      var rows = Array.prototype.slice.call(tbody.querySelectorAll("tr"));
      rows.sort(function (a, b) {
        var av = a.cells[0].textContent.trim();
        var bv = b.cells[0].textContent.trim();
        return next === "ascending"
          ? av.localeCompare(bv)
          : bv.localeCompare(av);
      });
      rows.forEach(function (r) {
        tbody.appendChild(r);
      });
    });
  });
})();
