document.querySelectorAll(".fb-alert-slot").forEach((slot) => {
  if (slot.dataset.ready) return;
  slot.dataset.ready = "1";
  const alertEl = slot.querySelector(".fb-alert");
  const closeBtn = slot.querySelector(".fb-alert__close");
  const restoreBtn = slot.querySelector(".fb-alert-restore");
  closeBtn.addEventListener("click", () => {
    alertEl.hidden = true;
    restoreBtn.hidden = false;
    restoreBtn.focus();
  });
  restoreBtn.addEventListener("click", () => {
    restoreBtn.hidden = true;
    alertEl.hidden = false;
    closeBtn.focus();
  });
});
