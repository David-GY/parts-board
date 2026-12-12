document.querySelectorAll(".sm-root:not([data-ready])").forEach((root) => {
  root.dataset.ready = "";
  const trigger = root.querySelector(".sm-trigger");
  const valueEl = root.querySelector(".sm-value");
  const menu = root.querySelector(".sm-menu");
  const items = Array.from(root.querySelectorAll(".sm-item"));
  const id = "pb-staggered-" + Math.random().toString(36).slice(2, 10);
  trigger.id = id;
  menu.id = id + "-menu";
  trigger.setAttribute("aria-controls", menu.id);
  menu.setAttribute("aria-labelledby", id);
  menu.inert = true;
  const isOpen = () => root.dataset.open === "true";
  const onOutside = (e) => {
    if (!root.contains(e.target)) setOpen(false, false);
  };
  const setOpen = (next, restoreFocus) => {
    if (isOpen() === next) return;
    root.dataset.open = next ? "true" : "false";
    trigger.setAttribute("aria-expanded", String(next));
    if (next) {
      menu.inert = false;
      document.addEventListener("pointerdown", onOutside, true);
    } else {
      document.removeEventListener("pointerdown", onOutside, true);
      if (restoreFocus) trigger.focus();
      menu.inert = true;
    }
  };
  const focusItem = (idx) => {
    const len = items.length;
    items[((idx % len) + len) % len].focus();
  };
  const selectItem = (btn) => {
    items.forEach((el) => el.setAttribute("aria-checked", String(el === btn)));
    valueEl.textContent = btn.dataset.value || btn.textContent.trim();
    setOpen(false, true);
  };
  trigger.addEventListener("click", () => {
    const next = !isOpen();
    setOpen(next, false);
    if (
      next &&
      !Object.hasOwn(document.documentElement.dataset, "partsReplaying")
    ) {
      const active = items.findIndex(
        (el) => el.getAttribute("aria-checked") === "true",
      );
      focusItem(active >= 0 ? active : 0);
    }
  });
  trigger.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true, false);
      focusItem(e.key === "ArrowDown" ? 0 : items.length - 1);
    } else if (e.key === "Escape" && isOpen()) {
      e.preventDefault();
      setOpen(false, true);
    }
  });
  menu.addEventListener("keydown", (e) => {
    const i = items.indexOf(document.activeElement);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      focusItem(i + 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      focusItem(i - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      focusItem(0);
    } else if (e.key === "End") {
      e.preventDefault();
      focusItem(items.length - 1);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false, true);
    } else if (e.key === "Tab") {
      setOpen(false, false);
    }
  });
  items.forEach((btn) => btn.addEventListener("click", () => selectItem(btn)));
  root.addEventListener("focusout", (event) => {
    if (isOpen() && !root.contains(event.relatedTarget)) setOpen(false, false);
  });
});
