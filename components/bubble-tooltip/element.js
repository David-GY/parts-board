document.querySelectorAll('.uiv-tip:not([data-bound])').forEach((tip) => {
  tip.dataset.bound = '';
  const trigger = tip.querySelector('button');
  const copy = tip.querySelector('[role="tooltip"]');
  copy.id = 'uiv-tip-' + Math.random().toString(36).slice(2, 10);
  trigger.setAttribute('aria-describedby', copy.id);
  let pinned = false;
  const show = (visible) => tip.toggleAttribute('data-open', visible);
  tip.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') show(true);
  });
  tip.addEventListener('pointerleave', () => {
    if (!pinned && document.activeElement !== trigger) show(false);
  });
  trigger.addEventListener('focus', () => show(true));
  trigger.addEventListener('blur', () => {
    if (!pinned) show(false);
  });
  trigger.addEventListener('click', () => {
    pinned = !pinned;
    show(pinned);
  });
  tip.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    pinned = false;
    show(false);
  });
});
