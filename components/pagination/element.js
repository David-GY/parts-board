document
  .querySelectorAll(".pb-pager:not([data-ready])")
  .forEach(function (root) {
    root.setAttribute("data-ready", "");
    var total = parseInt(root.getAttribute("data-total"), 10) || 1;
    var current = parseInt(root.getAttribute("data-current"), 10) || 1;
    var pages = Array.prototype.slice.call(
      root.querySelectorAll(".pb-pager__page"),
    );
    var prev = root.querySelector(".pb-pager__step--prev");
    var next = root.querySelector(".pb-pager__step--next");
    var status = root.querySelector(".pb-pager__status");
    var start;
    function render() {
      var count = pages.length;
      var previous = start;
      start = Math.max(
        1,
        Math.min(start == null ? current - Math.floor(count / 2) :
          Math.max(current - count + 1, Math.min(start, current)), total - count + 1),
      );
      pages.forEach(function (btn, i) {
        var p = start + i;
        btn.parentNode.hidden = p > total;
        if (previous != null && previous !== start) {
          var number = document.createElement("span");
          number.textContent = p;
          number.style.setProperty("--shift", start > previous ? "14px" : "-14px");
          btn.replaceChildren(number);
        } else if (previous == null) btn.textContent = p;
        btn.setAttribute("data-page", p);
        btn.setAttribute("aria-label", "Page " + p);
        if (p === current) btn.setAttribute("aria-current", "page");
        else btn.removeAttribute("aria-current");
      });
      prev.disabled = current <= 1;
      next.disabled = current >= total;
      if (status) status.textContent = "Page " + current + " of " + total;
    }
    function go(p) {
      current = Math.max(1, Math.min(total, p));
      render();
    }
    root.addEventListener("click", function (e) {
      var btn = e.target.closest("button");
      if (!btn || btn.disabled) return;
      if (btn === prev) go(current - 1);
      else if (btn === next) go(current + 1);
      else if (btn.hasAttribute("data-page")) {
        go(parseInt(btn.getAttribute("data-page"), 10));
        root.querySelector("[aria-current=page]").focus();
        return;
      }
      if (btn.disabled) root.querySelector("[aria-current=page]").focus();
    });
    render();
  });
