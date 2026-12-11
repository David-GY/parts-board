document.querySelectorAll(".pb-seg:not([data-ready])").forEach(function (root) {
  root.setAttribute("data-ready", "");
  var name = "pb-seg-" + Math.random().toString(36).slice(2, 8);
  var note = root.querySelector(".pb-seg__note");
  var copy = {
    list: "Showing parts as a compact list.",
    grid: "Showing parts as preview tiles.",
    board: "Showing parts grouped in columns.",
  };
  root.querySelectorAll("input[type=radio]").forEach(function (r) {
    r.name = name;
  });
  root.addEventListener("change", function (e) {
    if (e.target.type === "radio" && note)
      note.textContent = copy[e.target.value] || "";
  });
});
