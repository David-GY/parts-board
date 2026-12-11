(() => {
  document.querySelectorAll("[data-si]").forEach((root) => {
    if (root.dataset.siInit) return;
    root.dataset.siInit = "1";
    const steps = [...root.querySelectorAll(".si-step")];
    const panels = [...root.querySelectorAll("[data-si-panel]")];
    const list = root.querySelector(".si-steps");
    const status = root.querySelector(".si-status");
    const back = root.querySelector("[data-si-back]");
    const next = root.querySelector("[data-si-next]");
    const amount = root.querySelector("[data-si-amount]");
    const people = root.querySelector("[data-si-people]");
    const each = root.querySelector("[data-si-each]");
    const fmt = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    });
    const last = steps.length - 1;
    let i = 0;
    const render = () => {
      steps.forEach((s, k) => {
        s.classList.toggle("si-done", k < i);
        if (k === i) s.setAttribute("aria-current", "step");
        else s.removeAttribute("aria-current");
      });
      panels.forEach((p, k) => {
        p.hidden = k !== i;
      });
      list.style.setProperty("--si-p", last ? i / last : 0);
      const v = Math.max(0, parseFloat(amount.value) || 0);
      each.value = fmt.format(v / (Number(people.value) || 1));
      status.textContent =
        "Step " +
        (i + 1) +
        " of " +
        steps.length +
        ": " +
        steps[i].querySelector(".si-label").textContent;
      back.disabled = i === 0;
      next.disabled = i === last;
    };
    const go = (d, btn) => {
      const n = Math.min(last, Math.max(0, i + d));
      if (n === i) return;
      root.style.setProperty("--si-dir", d > 0 ? "8px" : "-8px");
      i = n;
      render();
      if (btn.disabled) (btn === next ? back : next).focus();
    };
    back.addEventListener("click", () => go(-1, back));
    next.addEventListener("click", () => go(1, next));
    render();
  });
})();
