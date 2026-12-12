document.querySelectorAll(".dm-root:not([data-ready])").forEach((root) => {
  root.dataset.ready = "1";
  const trigger = root.querySelector(".dm-trigger");
  const current = root.querySelector(".dm-current");
  const fold = root.querySelector(".dm-fold");
  const menu = root.querySelector(".dm-menu");
  const items = Array.from(root.querySelectorAll(".dm-item"));
  const id = "pb-disclosure-" + Math.random().toString(36).slice(2, 10);
  trigger.id = id;
  menu.id = id + "-menu";
  trigger.setAttribute("aria-controls", menu.id);
  menu.setAttribute("aria-labelledby", id);
  fold.inert = true;
  function isOpen() {
    return root.dataset.open === "true";
  }
  function syncTabIndex(activeIdx) {
    items.forEach((btn, i) => {
      btn.tabIndex = isOpen() && i === activeIdx ? 0 : -1;
    });
  }
  syncTabIndex(0);
  function checkedIndex() {
    const idx = items.findIndex(
      (b) => b.getAttribute("aria-checked") === "true",
    );
    return idx >= 0 ? idx : 0;
  }
  function setOpen(next, opts = {}) {
    if (isOpen() === next) return;
    root.dataset.open = next ? "true" : "false";
    trigger.setAttribute("aria-expanded", next ? "true" : "false");
    if (next) {
      fold.inert = false;
      const targetIdx =
        typeof opts.focusIndex === "number" ? opts.focusIndex : checkedIndex();
      syncTabIndex(targetIdx);
      if (
        opts.focusMenu !== false &&
        !Object.hasOwn(document.documentElement.dataset, "partsReplaying")
      ) {
        requestAnimationFrame(() => {
          if (isOpen() && items[targetIdx]) items[targetIdx].focus();
        });
      }
    } else {
      syncTabIndex(-1);
      if (opts.restoreFocus) {
        trigger.focus();
      }
      fold.inert = true;
    }
  }
  function moveFocus(nextIdx) {
    const total = items.length;
    const idx = (nextIdx + total) % total;
    syncTabIndex(idx);
    items[idx].focus();
  }
  function selectItem(btn, restoreFocus) {
    items.forEach((item) => {
      const active = item === btn;
      item.setAttribute("aria-checked", active ? "true" : "false");
    });
    current.textContent = btn.dataset.val || "";
    root.dataset.tone = btn.dataset.tone || "accent";
    setOpen(false, { restoreFocus });
  }
  trigger.addEventListener("click", (e) => {
    const viaKeyboard =
      e.detail === 0 &&
      !Object.hasOwn(document.documentElement.dataset, "partsReplaying");
    if (isOpen()) {
      setOpen(false, { restoreFocus: viaKeyboard });
    } else {
      setOpen(true, { focusMenu: true, focusIndex: checkedIndex() });
    }
  });
  trigger.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true, { focusMenu: true, focusIndex: 0 });
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true, { focusMenu: true, focusIndex: items.length - 1 });
    } else if (e.key === "Escape" && isOpen()) {
      e.preventDefault();
      setOpen(false, { restoreFocus: true });
    }
  });
  menu.addEventListener("keydown", (e) => {
    if (!isOpen()) return;
    const cur = items.indexOf(document.activeElement);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      moveFocus(cur < 0 ? 0 : cur + 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      moveFocus(cur < 0 ? items.length - 1 : cur - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      moveFocus(0);
    } else if (e.key === "End") {
      e.preventDefault();
      moveFocus(items.length - 1);
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false, { restoreFocus: true });
    } else if (e.key === "Tab") {
      setOpen(false, { restoreFocus: false });
    }
  });
  items.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!isOpen()) return;
      selectItem(btn, true);
    });
  });
  root.addEventListener("focusout", (e) => {
    if (!isOpen()) return;
    const next = e.relatedTarget;
    if (next && !root.contains(next)) {
      setOpen(false, { restoreFocus: false });
    }
  });
  const doc = root.ownerDocument;
  doc.addEventListener("pointerdown", (e) => {
    if (!doc.contains(root)) return;
    if (isOpen() && !root.contains(e.target)) {
      setOpen(false, { restoreFocus: false });
    }
  });
});
