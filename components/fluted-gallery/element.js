document.querySelectorAll(".fluted-gallery").forEach(root => {
  if (root.dataset.ready) return;
  root.dataset.ready = "true";
  const find = selector => root.querySelector(selector);
  const panes = [...root.querySelectorAll('.panes button')];
  let index = 0;
  function select(i) {
    index = (i + panes.length) % panes.length;
    panes.forEach((pane, j) => pane.setAttribute('aria-pressed', String(j === index)));
    find('strong').textContent = '0' + (index + 1) + ' / ' + panes[index].getAttribute('aria-label');
  }
  panes.forEach((pane, i) => pane.onclick = () => select(i));
  find('footer button').onclick = () => select(index - 1);
  find('.primary').onclick = () => select(index + 1);
  root.onkeydown = event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    select(index + (event.key === 'ArrowRight' ? 1 : -1));
    panes[index].focus();
  };
});
