document.querySelectorAll(".fb-toast-stage").forEach((stage) => {
  if (stage.dataset.ready) return;
  stage.dataset.ready = "1";
  const trigger = stage.querySelector(".fb-toast-trigger");
  const toast = stage.querySelector(".fb-toast");
  const msg = stage.querySelector(".fb-toast__msg");
  const closeBtn = stage.querySelector(".fb-toast__close");
  let count = 0;
  trigger.addEventListener("click", () => {
    count += 1;
    msg.textContent =
      count > 1 ? `Tokens copied (${count}x)` : "10 design tokens copied.";
    toast.hidden = false;
  });
  closeBtn.addEventListener("click", () => {
    toast.hidden = true;
    msg.textContent = "";
    trigger.focus();
  });
});
