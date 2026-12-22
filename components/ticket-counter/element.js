document.querySelectorAll(".ticket-counter").forEach(root => {
  if (root.dataset.ready) return;
  root.dataset.ready = "true";
  const find = selector => root.querySelector(selector);
  const [minus, plus] = root.querySelectorAll('button');
  const drum = find('.wheel div');
  drum.style.whiteSpace = 'pre';
  drum.textContent = '0\n1\n2\n3\n4\n5\n6\n7\n8';
  let count = 2;
  function update(step) {
    count = Math.min(8, Math.max(0, count + step));
    drum.style.transform = 'translateY(' + (-count * 1.2) + 'em)';
    find('output').textContent = count + (count === 1 ? ' ticket' : ' tickets');
    minus.disabled = count === 0;
    plus.disabled = count === 8;
  }
  minus.onclick = () => update(-1);
  plus.onclick = () => update(1);
  root.onkeydown = e => {
    if (!['ArrowUp','ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    update(e.key === 'ArrowUp' ? 1 : -1);
    if (e.target.disabled) (plus.disabled ? minus : plus).focus();
  };
  update(0);
});
