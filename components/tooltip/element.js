let fbTipCount = 0;
document.querySelectorAll(".fb-tip-wrap").forEach((wrap) => {
  if (wrap.dataset.ready) return;
  wrap.dataset.ready = "1";
  fbTipCount += 1;
  const btn = wrap.querySelector(".fb-tip-btn");
  const tip = wrap.querySelector(".fb-tip");
  const tipId = `fb-tip-${fbTipCount}`;
  tip.id = tipId;
  btn.setAttribute("aria-describedby", tipId);
  const show = () => {
    tip.dataset.open = "true";
  };
  const hide = () => {
    tip.dataset.open = "false";
  };
  wrap.addEventListener("mouseenter", show);
  wrap.addEventListener("mouseleave", hide);
  btn.addEventListener("focus", show);
  btn.addEventListener("blur", hide);
  btn.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      hide();
    }
  });
});
