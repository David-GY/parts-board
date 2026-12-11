(function () {
  document.querySelectorAll(".pb-avatar-sample").forEach(function (root) {
    var out = root.querySelector("[data-pb-avatar-readout]");
    if (!out) return;
    var base = out.textContent;
    root.querySelectorAll(".pb-avatar").forEach(function (item) {
      var show = function () {
        var label = item.getAttribute("aria-label");
        if (label) out.textContent = label;
      };
      var reset = function () {
        out.textContent = base;
      };
      item.addEventListener("mouseenter", show);
      item.addEventListener("focus", show);
      item.addEventListener("mouseleave", reset);
      item.addEventListener("blur", reset);
    });
  });
})();
