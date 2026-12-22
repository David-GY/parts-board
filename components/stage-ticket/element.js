document.querySelectorAll(".stage-ticket").forEach(root => {
  if (root.dataset.ready) return;
  root.dataset.ready = "true";
  const find = selector => root.querySelector(selector);
  const button = find('button');
  button.onclick = () => {
    const back = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(back));
    update(back);
  };
  function update(back) {
    const face = find(back ? '.back' : '.face');
    button.setAttribute('aria-label', [...face.children].map(node => node.textContent).join(', '));
  }
  update(false);
});
