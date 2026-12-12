document.querySelectorAll(".pm:not([data-ready])").forEach((r) => {
  r.dataset.ready = "";
  const t = r.querySelector(".pm-trigger"),
    s = r.querySelector(".pm-status"),
    it = [...r.querySelectorAll("[role=menuitem]")];
  const menu = r.querySelector(".pm-pop");
  const id = "pb-popover-" + Math.random().toString(36).slice(2, 10);
  t.id = id;
  menu.id = id + "-menu";
  t.setAttribute("aria-controls", menu.id);
  menu.setAttribute("aria-labelledby", id);
  menu.inert = true;
  const isOpen = () => r.classList.contains("open");
  const isReplay = () =>
    Object.hasOwn(document.documentElement.dataset, "partsReplaying");
  function open(i) {
    r.classList.add("open");
    menu.inert = false;
    t.setAttribute("aria-expanded", "true");
    if (!isReplay()) {
      it[(i + it.length) % it.length].focus();
    }
  }
  function close(f) {
    r.classList.remove("open");
    t.setAttribute("aria-expanded", "false");
    if (f) t.focus();
    menu.inert = true;
  }
  t.addEventListener("click", () => (isOpen() ? close(!isReplay()) : open(0)));
  t.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      open(0);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      open(-1);
    } else if (e.key === "Escape" && isOpen()) {
      close(true);
    }
  });
  r.addEventListener("keydown", (e) => {
    const i = it.indexOf(document.activeElement);
    if (i < 0) return;
    const k = e.key;
    if (k === "Escape" || k === "Tab") {
      if (k === "Escape") e.preventDefault();
      close(k === "Escape");
      return;
    }
    let n = null;
    if (k === "ArrowDown") n = i + 1;
    else if (k === "ArrowUp") n = i - 1;
    else if (k === "Home") n = 0;
    else if (k === "End") n = -1;
    if (n !== null) {
      e.preventDefault();
      it[(n + it.length) % it.length].focus();
    }
  });
  it.forEach((b) =>
    b.addEventListener("click", () => {
      s.textContent = "Sample action: " + b.dataset.v;
      close(true);
    }),
  );
  r.addEventListener("focusout", (e) => {
    if (isOpen() && !r.contains(e.relatedTarget)) close(false);
  });
});
