document.querySelectorAll('.rb-demo:not([data-bound])').forEach((demo) => {
  demo.dataset.bound = '';
  const button = demo.querySelector('.rb-btn');
  const status = demo.querySelector('.rb-status');
  let count = 0;

  button.addEventListener('click', () => {
    const { width, height } = button.getBoundingClientRect();
    button.style.setProperty('--rb-diameter', Math.hypot(width, height) + 'px');
    button.classList.remove('is-rippling');
    button.getBoundingClientRect();
    button.classList.add('is-rippling');
    status.textContent = 'Preview activated ×' + ++count;
  });
  button.addEventListener('animationend', () => button.classList.remove('is-rippling'));
});
