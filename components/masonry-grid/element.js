document.querySelectorAll('.mg-demo:not([data-bound])').forEach((demo) => {
  demo.dataset.bound = '';
  const layout = demo.querySelector('.mg-layout');
  const count = demo.querySelector('.mg-count');
  const announcement = demo.querySelector('.mg-announcement');
  const add = demo.querySelector('[data-mg-add]');
  const remove = demo.querySelector('[data-mg-remove]');
  const move = demo.querySelector('[data-mg-move]');
  const cardData = [
    ['Motion', 54], ['Palette', 76], ['Type', 42], ['Layout', 64],
    ['States', 52], ['Forms', 72], ['Cards', 54],
  ];
  const cards = cardData.map(([name, height], index) => {
    const card = document.createElement('li');
    card.className = 'mg-item';
    card.style.setProperty('--mg-card-height', height + 'px');
    if (index % 3 === 0) card.dataset.featured = '';
    card.textContent = name;
    return card;
  });
  const isTile = document.documentElement.dataset.preview === 'tile';
  layout.append(...cards.slice(0, isTile ? 3 : 5));

  let grid;
  if (!isTile && typeof window.MagicGrid === 'function') {
    layout.dataset.ready = '';
    grid = new window.MagicGrid({
      container: layout,
      static: true,
      gutter: 8,
      useMin: true,
      useTransform: true,
      center: true,
    });
  }

  function position() {
    if (grid) {
      const scale = Number(getComputedStyle(layout).getPropertyValue('--spacing-scale')) || 1;
      grid.gutter = 8 * scale;
      grid.positionItems();
    }
  }

  function update(message) {
    position();
    count.textContent = layout.childElementCount + ' cards';
    if (message) announcement.textContent = message;
    add.disabled = layout.childElementCount >= cards.length;
    remove.disabled = layout.childElementCount <= 3;
  }

  add.addEventListener('click', () => {
    const card = cards.find((item) => item.parentElement !== layout);
    if (!card) return;
    layout.append(card);
    update('Added ' + card.textContent + '. ' + layout.childElementCount + ' cards.');
  });
  remove.addEventListener('click', () => {
    if (layout.childElementCount <= 3) return;
    const card = layout.lastElementChild;
    card.remove();
    update('Removed ' + card.textContent + '. ' + layout.childElementCount + ' cards.');
  });
  move.addEventListener('click', () => {
    layout.append(layout.firstElementChild);
    update('Cards rearranged.');
  });

  if (grid && typeof ResizeObserver === 'function') {
    let scheduled;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(scheduled);
      scheduled = requestAnimationFrame(position);
    });
    observer.observe(layout);
    observer.observe(cards[0]);
  } else if (grid) {
    window.addEventListener('resize', position);
  }
  update();
});
