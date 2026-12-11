document.querySelectorAll(".pb-button-demo").forEach((example) => {
  const status = example.querySelector('[role="status"]');
  let timer;
  example.addEventListener("click", (event) => {
    const button = event.target.closest(".pb-button");
    if (!button) return;
    status.textContent = button.textContent + " clicked.";
    clearTimeout(timer);
    timer = setTimeout(() => {
      status.textContent = "";
    }, 2200);
  });
});
