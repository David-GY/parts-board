(function () {
  document.querySelectorAll("[data-pb-empty]").forEach(function (box) {
    var btn = box.querySelector("[data-pb-empty-btn]");
    var title = box.querySelector("[data-pb-empty-title]");
    var text = box.querySelector("[data-pb-empty-text]");
    if (!btn || !title || !text) return;
    var filled = false;
    btn.addEventListener("click", function () {
      filled = !filled;
      box.classList.toggle("pb-empty--filled", filled);
      title.textContent = filled ? "Sample added" : "No saved items";
      text.textContent = filled
        ? "Header card pinned to your board."
        : "Pin components here for quick reuse.";
      btn.textContent = filled ? "Reset" : "Add sample";
    });
  });
})();
