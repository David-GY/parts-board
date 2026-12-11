(function () {
  var states = [
    { label: "Pending", sub: "Awaiting forms", tone: "pending", count: 1 },
    { label: "Scheduled", sub: "Clinic slot booked", tone: "active", count: 2 },
    { label: "Cleared", sub: "Verified complete", tone: "done", count: 3 },
  ];

  function reducedMotion() {
    return (
      document.documentElement.dataset.motion === "reduced" ||
      (window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    );
  }

  document.querySelectorAll(".pb-sr").forEach(function (root) {
    if (root.dataset.pbReady === "1") return;
    root.dataset.pbReady = "1";
    var index = 1;
    var pill = root.querySelector(".pb-sr-pill");
    var labelEl = root.querySelector(".pb-sr-label");
    var subEl = root.querySelector(".pb-sr-sub");
    var stepEl = root.querySelector(".pb-sr-step");
    var pips = root.querySelectorAll(".pb-sr-pip");
    var live = root.querySelector(".pb-sr-sr");

    function applyState(next) {
      var item = states[next];
      pill.dataset.tone = item.tone;
      root.dataset.done = item.tone === "done" ? "1" : "0";
      labelEl.textContent = item.label;
      subEl.textContent = item.sub;
      stepEl.textContent = "Stage " + item.count + " of 3";
      pill.setAttribute(
        "aria-label",
        "Medical packet status: " + item.label + ". Activate to cycle status.",
      );
      pips.forEach(function (pip, i) {
        pip.classList.toggle("is-on", i < item.count);
      });
      live.textContent = "Medical packet status set to " + item.label + ".";
    }

    pill.addEventListener("click", function () {
      index = (index + 1) % states.length;
      if (reducedMotion()) {
        applyState(index);
        return;
      }
      root.classList.add("is-animating");
      applyState(index);
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          root.classList.remove("is-animating");
        });
      });
    });
  });
})();
