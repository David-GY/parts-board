(() => {
  document.querySelectorAll("[data-bs]").forEach((root) => {
    if (root.dataset.bsInit) return;
    root.dataset.bsInit = "1";
    const btn = root.querySelector(".bs-open");
    const dlg = root.querySelector(".bs-sheet");
    const out = root.querySelector(".bs-result");
    if (!dlg || typeof dlg.showModal !== "function") {
      btn.disabled = true;
      out.textContent = "This browser does not support native dialogs.";
      return;
    }
    const id = "pb-sheet-" + Math.random().toString(36).slice(2, 10);
    const title = root.querySelector(".bs-heading");
    dlg.id = id;
    title.id = id + "-title";
    btn.setAttribute("aria-controls", id);
    dlg.setAttribute("aria-labelledby", title.id);
    btn.addEventListener("click", () => {
      dlg.returnValue = "";
      dlg.showModal();
    });
    dlg.querySelectorAll("button[value]").forEach((action) => {
      action.addEventListener("click", () => dlg.close(action.value));
    });
    dlg.addEventListener("click", (e) => {
      if (e.target !== dlg || !dlg.open) return;
      const r = dlg.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        dlg.close("");
    });
    dlg.addEventListener("close", () => {
      const v = dlg.returnValue;
      out.textContent =
        v && v !== "cancel"
          ? "Chosen (sample): " + v + "."
          : "Sheet dismissed. Nothing changed.";
      btn.focus();
    });
  });
})();
