document.querySelectorAll(".stage-agenda").forEach(root => {
  if (root.dataset.ready) return;
  root.dataset.ready = "true";
  const find = selector => root.querySelector(selector);
  const buttons = root.querySelectorAll('button');
  buttons.forEach(btn => btn.onclick = () => {
    const expand = btn.getAttribute('aria-expanded') !== 'true';
    buttons.forEach(other => {
      const on = other === btn && expand;
      other.setAttribute('aria-expanded', String(on));
      other.nextElementSibling.inert = !on;
    });
  });
});
