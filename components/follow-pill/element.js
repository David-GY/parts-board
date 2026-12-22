document.querySelectorAll(".follow-pill").forEach(root => {
  if (root.dataset.ready) return;
  root.dataset.ready = "true";
  const find = selector => root.querySelector(selector);
  const button = find('button');
  button.onclick = () => button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
});
