(() => {
  document
    .querySelectorAll(".pb-sf:not([data-ready])")
    .forEach((root, index) => {
      root.dataset.ready = "";
      const input = root.querySelector(".pb-sf-input");
      const clear = root.querySelector(".pb-sf-clear");
      const label = root.querySelector(".pb-sf-label");
      const count = root.querySelector(".pb-sf-count");
      const empty = root.querySelector(".pb-sf-empty");
      const items = [...root.querySelectorAll(".pb-sf-item")];
      input.id =
        "pb-sf-input-" + index + "-" + Math.random().toString(36).slice(2, 7);
      label.htmlFor = input.id;

      function filter() {
        const query = input.value
          .trim()
          .toLowerCase()
          .split(/\s+/)
          .filter(Boolean);
        let visible = 0;
        for (const item of items) {
          item.hidden = !query.every((word) => item.dataset.key.includes(word));
          if (!item.hidden) visible++;
        }
        const hasInput = input.value.length > 0;
        clear.classList.toggle("is-visible", hasInput);
        clear.tabIndex = hasInput ? 0 : -1;
        clear.setAttribute("aria-hidden", String(!hasInput));
        count.textContent = visible + " of " + items.length;
        empty.hidden = visible > 0;
      }

      function reset() {
        input.value = "";
        filter();
        input.focus();
      }

      input.addEventListener("input", filter);
      input.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && input.value) {
          event.preventDefault();
          reset();
        }
      });
      clear.addEventListener("click", reset);
      filter();
    });
})();
