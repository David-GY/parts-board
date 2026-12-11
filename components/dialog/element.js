let fbDialogCount = 0;
document.querySelectorAll(".fb-dialog-demo").forEach((demo) => {
  if (demo.dataset.ready) return;
  demo.dataset.ready = "1";
  fbDialogCount += 1;
  const trigger = demo.querySelector(".fb-dialog-trigger");
  const dialog = demo.querySelector(".fb-dialog");
  const title = demo.querySelector(".fb-dialog__title");
  const desc = demo.querySelector(".fb-dialog__desc");
  const note = demo.querySelector(".fb-dialog-note");
  const titleId = `fb-dlg-title-${fbDialogCount}`;
  const descId = `fb-dlg-desc-${fbDialogCount}`;
  title.id = titleId;
  desc.id = descId;
  dialog.setAttribute("aria-labelledby", titleId);
  dialog.setAttribute("aria-describedby", descId);
  trigger.addEventListener("click", () => {
    note.textContent = "";
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
  });
  dialog.querySelectorAll("[data-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const confirmed = btn.dataset.action === "confirm";
      dialog.close(confirmed ? "confirm" : "cancel");
      note.textContent = confirmed ? "Layout pins reset." : "";
    });
  });
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      dialog.close("dismiss");
    }
  });
});
