(() => {
  document.querySelectorAll("[data-ut]").forEach((root) => {
    if (root.dataset.utInit) return;
    root.dataset.utInit = "1";
    const list = root.querySelector(".ut-list");
    const tabs = [...root.querySelectorAll(".ut-tab")];
    const panels = [...root.querySelectorAll('[role="tabpanel"]')];
    const id = "pb-underline-" + Math.random().toString(36).slice(2, 10);
    tabs.forEach((tab, index) => {
      tab.id = id + "-tab-" + index;
      panels[index].id = id + "-panel-" + index;
      tab.setAttribute("aria-controls", panels[index].id);
      panels[index].setAttribute("aria-labelledby", tab.id);
    });
    const place = () => {
      const t =
        tabs.find((x) => x.getAttribute("aria-selected") === "true") || tabs[0];
      list.style.setProperty("--ut-x", t.offsetLeft + "px");
      list.style.setProperty("--ut-s", t.offsetWidth / 100);
    };
    const select = (t, focus) => {
      const old = tabs.findIndex((tab) => tab.getAttribute("aria-selected") === "true");
      root.style.setProperty("--slide-from", tabs.indexOf(t) < old ? "-14px" : "14px");
      tabs.forEach((x, index) => {
        const on = x === t;
        x.setAttribute("aria-selected", String(on));
        x.tabIndex = on ? 0 : -1;
        panels[index].hidden = !on;
      });
      if (focus) t.focus();
      place();
    };
    tabs.forEach((t) => t.addEventListener("click", () => select(t)));
    list.addEventListener("keydown", (e) => {
      const i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      let n = null;
      if (e.key === "ArrowRight") n = (i + 1) % tabs.length;
      else if (e.key === "ArrowLeft") n = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") n = 0;
      else if (e.key === "End") n = tabs.length - 1;
      if (n === null) return;
      e.preventDefault();
      select(tabs[n], true);
    });
    place();
    requestAnimationFrame(() => root.classList.add("ut-ready"));
    if ("ResizeObserver" in window) new ResizeObserver(place).observe(list);
  });
})();
