(() => {
  document.querySelectorAll("[data-pr-root]").forEach((root) => {
    if (root.dataset.prBound) return;
    root.dataset.prBound = "1";
    const bar = root.querySelector("[data-pr-bar]");
    const arc = root.querySelector(".pr-arc");
    const pct = root.querySelector("[data-pr-pct]");
    const note = root.querySelector("[data-pr-note]");
    const decBtn = root.querySelector('[data-pr-step="-15"]');
    const incBtn = root.querySelector('[data-pr-step="15"]');
    const resetBtn = root.querySelector('[data-pr-set="0"]');
    const initial = Number(root.dataset.prValue);
    let value = Number.isFinite(initial) ? initial : 65;
    const render = (next) => {
      value = Math.max(0, Math.min(100, next));
      // The SVG path is normalized to 100 units. Use a length for CSS interpolation.
      if (arc) arc.style.strokeDashoffset = (100 - value) + "px";
      root.dataset.prValue = String(value);
      root.dataset.prComplete = value === 100 ? "true" : "false";
      if (bar) bar.setAttribute("aria-valuenow", String(value));
      if (pct) pct.textContent = `${value}%`;
      if (note)
        note.textContent =
          value === 100
            ? "$1,000 of $1,000 \u00b7 Complete"
            : `$${value * 10} of $1,000`;
      if (decBtn) decBtn.disabled = value <= 0;
      if (incBtn) incBtn.disabled = value >= 100;
      if (resetBtn) resetBtn.disabled = value <= 0;
    };
    root.querySelectorAll("[data-pr-step]").forEach((btn) => {
      btn.addEventListener("click", () =>
        render(value + Number(btn.dataset.prStep)),
      );
    });
    root.querySelectorAll("[data-pr-set]").forEach((btn) => {
      btn.addEventListener("click", () => render(Number(btn.dataset.prSet)));
    });
    render(value);
  });
})();
