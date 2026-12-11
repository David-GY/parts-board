(function () {
  var roots = document.querySelectorAll(".pb-ut");
  roots.forEach(function (root) {
    if (root.dataset.pbReady === "1") return;
    root.dataset.pbReady = "1";
    var removeBtn = root.querySelector(".pb-ut-remove");
    var resetBtn = root.querySelector(".pb-ut-reset");
    var toast = root.querySelector(".pb-ut-toast");
    var undoBtn = root.querySelector(".pb-ut-undo");
    var dismissBtn = root.querySelector(".pb-ut-dismiss");
    var note = root.querySelector(".pb-ut-note");
    var live = root.querySelector(".pb-ut-sr");

    function setToastInteractive(open) {
      toast.setAttribute("aria-hidden", open ? "false" : "true");
      if ("inert" in toast) toast.inert = !open;
      undoBtn.tabIndex = open ? 0 : -1;
      dismissBtn.tabIndex = open ? 0 : -1;
    }

    setToastInteractive(false);

    removeBtn.addEventListener("click", function () {
      root.dataset.state = "removed";
      removeBtn.hidden = true;
      resetBtn.hidden = true;
      setToastInteractive(true);
      live.textContent = "Pour-Over Kettle removed. Undo available.";
      undoBtn.focus();
    });

    undoBtn.addEventListener("click", function () {
      root.dataset.state = "idle";
      removeBtn.hidden = false;
      resetBtn.hidden = true;
      note.textContent = "Undo stays available until you dismiss it.";
      live.textContent = "Restored Pour-Over Kettle.";
      removeBtn.focus();
      setToastInteractive(false);
    });

    dismissBtn.addEventListener("click", function () {
      root.dataset.state = "dismissed";
      removeBtn.hidden = true;
      resetBtn.hidden = false;
      note.textContent = "Removal confirmed. Reset sample to try again.";
      live.textContent = "Undo notification dismissed.";
      resetBtn.focus();
      setToastInteractive(false);
    });

    resetBtn.addEventListener("click", function () {
      setToastInteractive(false);
      root.dataset.state = "idle";
      resetBtn.hidden = true;
      removeBtn.hidden = false;
      note.textContent = "Undo stays available until you dismiss it.";
      live.textContent = "Sample item restored.";
      removeBtn.focus();
    });
  });
})();
