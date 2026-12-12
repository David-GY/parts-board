document
  .querySelectorAll(".pb-menu:not([data-ready])")
  .forEach(function (root) {
    root.setAttribute("data-ready", "");
    var uid = "pb-menu-" + Math.random().toString(36).slice(2, 8);
    var trigger = root.querySelector(".pb-menu__trigger");
    var list = root.querySelector(".pb-menu__list");
    var value = trigger.querySelector("strong");
    var items = Array.prototype.slice.call(
      list.querySelectorAll("[role=menuitemradio]"),
    );
    trigger.id = uid + "-btn";
    list.id = uid + "-list";
    trigger.setAttribute("aria-controls", list.id);
    list.setAttribute("aria-labelledby", trigger.id);
    const isOpen = () => root.dataset.open === "true";
    const isReplay = () =>
      Object.hasOwn(document.documentElement.dataset, "partsReplaying");
    function open(index) {
      root.dataset.open = "true";
      list.inert = false;
      trigger.setAttribute("aria-expanded", "true");
      var i =
        typeof index === "number"
          ? index
          : Math.max(
              0,
              items.findIndex(function (it) {
                return it.getAttribute("aria-checked") === "true";
              }),
            );
      if (!isReplay()) items[i].focus();
    }
    function close(refocus) {
      if (!isOpen()) return;
      root.dataset.open = "false";
      trigger.setAttribute("aria-expanded", "false");
      if (refocus) trigger.focus();
      list.inert = true;
    }
    function choose(item) {
      items.forEach(function (it) {
        it.setAttribute("aria-checked", String(it === item));
      });
      value.textContent = item.textContent;
      close(true);
    }
    trigger.addEventListener("click", function () {
      if (!isOpen()) open();
      else close(!isReplay());
    });
    trigger.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        open(0);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        open(items.length - 1);
      } else if (e.key === "Escape") {
        close(true);
      }
    });
    list.addEventListener("click", function (e) {
      var item = e.target.closest("[role=menuitemradio]");
      if (item) choose(item);
    });
    list.addEventListener("keydown", function (e) {
      var i = items.indexOf(e.target),
        n = items.length;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        items[(i + 1) % n].focus();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        items[(i - 1 + n) % n].focus();
      } else if (e.key === "Home") {
        e.preventDefault();
        items[0].focus();
      } else if (e.key === "End") {
        e.preventDefault();
        items[n - 1].focus();
      } else if (e.key === "Escape") {
        e.preventDefault();
        close(true);
      } else if (e.key === "Tab") {
        trigger.focus();
        close(false);
      }
    });
    root.addEventListener("focusout", function (e) {
      if (!e.relatedTarget || !root.contains(e.relatedTarget)) close(false);
    });
    document.addEventListener("pointerdown", function (e) {
      if (!root.contains(e.target)) close(false);
    });
  });
