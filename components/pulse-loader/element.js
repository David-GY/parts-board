document.querySelectorAll('.pl-card:not([data-bound])').forEach((card) => {
  card.dataset.bound = '';
  const button = card.querySelector('.pl-btn');
  const status = card.querySelector('.pl-label');

  button.addEventListener('click', () => {
    const running = card.dataset.running !== 'true';
    card.dataset.running = String(running);
    button.textContent = running ? 'Stop' : 'Start';
    status.textContent = running ? 'Loading' : 'Stopped';
  });
});
