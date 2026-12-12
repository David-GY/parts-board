document
  .querySelectorAll(".pb-tabs:not([data-ready])")
  .forEach(function (root) {
    root.setAttribute("data-ready", "");
    var uid = "pb-tabs-" + Math.random().toString(36).slice(2, 8);
    var tabs = Array.prototype.slice.call(root.querySelectorAll("[role=tab]"));
    var panels = root.querySelectorAll("[role=tabpanel]");
    tabs.forEach(function (tab, i) {
      tab.id = uid + "-t" + i;
      panels[i].id = uid + "-p" + i;
      tab.setAttribute("aria-controls", panels[i].id);
      panels[i].setAttribute("aria-labelledby", tab.id);
      panels[i].tabIndex = 0;
    });
    function select(i, focus) {
      const old = tabs.findIndex((tab) => tab.getAttribute("aria-selected") === "true");
      root.style.setProperty("--slide-from", i < old ? "-14px" : "14px");
      tabs.forEach(function (tab, j) {
        var on = j === i;
        tab.setAttribute("aria-selected", String(on));
        tab.tabIndex = on ? 0 : -1;
        panels[j].hidden = !on;
      });
      if (focus) tabs[i].focus();
    }
    root.addEventListener("click", function (e) {
      var tab = e.target.closest("[role=tab]");
      if (tab && tabs.indexOf(tab) > -1) select(tabs.indexOf(tab), false);
    });
    root
      .querySelector("[role=tablist]")
      .addEventListener("keydown", function (e) {
        var i = tabs.indexOf(e.target);
        if (i < 0) return;
        var n = tabs.length,
          next = null;
        if (e.key === "ArrowRight") next = (i + 1) % n;
        else if (e.key === "ArrowLeft") next = (i - 1 + n) % n;
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = n - 1;
        if (next === null) return;
        e.preventDefault();
        select(next, true);
      });
  });
