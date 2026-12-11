(() => {
  const items = [
    ["vinyl", "2026"],
    ["vinyl", "live", "2026"],
    ["vinyl", "signed", "2026"],
    ["vinyl", "live"],
    ["vinyl", "signed"],
    ["vinyl"],
    ["live", "2026"],
    ["live", "signed"],
    ["signed", "2026"],
    ["live"],
  ];
  document.querySelectorAll("[data-fc-root]").forEach((root) => {
    if (root.dataset.fcBound) return;
    root.dataset.fcBound = "1";
    const inputs = Array.from(root.querySelectorAll(".fc-input"));
    const status = root.querySelector("[data-fc-status]");
    const clearBtn = root.querySelector("[data-fc-clear]");
    const labels = {
      vinyl: "Vinyl",
      live: "Live",
      signed: "Signed",
      2026: "2026",
    };
    const update = () => {
      const active = inputs.filter((i) => i.checked).map((i) => i.value);
      const count = active.length
        ? items.filter((tags) => active.every((t) => tags.includes(t))).length
        : items.length;
      const summary = active.length
        ? active.map((t) => labels[t] || t).join(", ")
        : "All";
      if (status)
        status.textContent = `${count} of ${items.length} sample items \u00b7 ${summary}`;
      if (clearBtn) clearBtn.hidden = active.length === 0;
    };
    inputs.forEach((i) => i.addEventListener("change", update));
    if (clearBtn)
      clearBtn.addEventListener("click", () => {
        inputs.forEach((i) => {
          i.checked = false;
        });
        update();
        if (inputs[0]) inputs[0].focus();
      });
    update();
  });
})();
