(function () {
  const roots = document.querySelectorAll('.sample[data-play-switch]');
  roots.forEach((root) => {
    if (root.dataset.psReady === 'true') return;
    root.dataset.psReady = 'true';
    const input = root.querySelector('.ps-input');
    const stateEl = root.querySelector('[data-ps-state]');
    if (!input) return;

    const sync = () => {
      const on = input.checked;
      root.dataset.active = on ? 'true' : 'false';
      input.setAttribute('aria-checked', on ? 'true' : 'false');
      if (stateEl) stateEl.textContent = on ? 'Playing' : 'Idle';
    };

    input.addEventListener('change', sync);
    sync();
  });
})();
