document.querySelectorAll(".pb-acc:not([data-ready])").forEach(function (root) {
  root.setAttribute("data-ready", "");
  var items = root.querySelectorAll(".pb-acc__item");
  items.forEach(function (d) {
    d.addEventListener("toggle", function () {
      if (!d.open) return;
      items.forEach(function (o) {
        if (o !== d) o.open = false;
      });
    });
  });
});
