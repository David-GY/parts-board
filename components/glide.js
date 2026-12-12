/* A single highlight follows the current choice, including during rapid reversals. */
document.querySelectorAll("[data-glide]").forEach((track) => {
  const menu = track.dataset.glide === "menu";
  const selected = () => track.querySelector(
    '[aria-selected="true"], [aria-current="page"], input:checked'
  );
  let current;
  function place(item) {
    if (track.dataset.glide === "segments") item = item?.closest("label");
    if (!item || !item.offsetWidth) return;
    current = item;
    const style = track.style;
    style.setProperty("--gx", item.offsetLeft + "px");
    style.setProperty("--gy", item.offsetTop + "px");
    style.setProperty("--gw", item.offsetWidth + "px");
    style.setProperty("--gh", item.offsetHeight + "px");
    track.classList.add("pb-tracking");
  }
  const refresh = () => place(menu ? current : selected());
  if (menu) {
    const follow = (event) => {
      const item = event.target.closest("button");
      if (item && current !== item) place(item);
    };
    track.addEventListener("pointerover", follow);
    track.addEventListener("focusin", follow);
    track.addEventListener("pointerleave", () => place(track.querySelector("button:focus")));
  } else {
    track.addEventListener("change", refresh);
    track.closest("form")?.addEventListener("reset", () => requestAnimationFrame(refresh));
    new MutationObserver(refresh).observe(track, {
      subtree: true, attributeFilter: ["aria-selected", "aria-current", "checked"]
    });
  }
  const observer = new ResizeObserver(refresh);
  observer.observe(track);
  track.querySelectorAll("input,button").forEach((item) => observer.observe(item));
  refresh();
});
