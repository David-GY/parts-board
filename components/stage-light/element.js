document.querySelectorAll(".stage-light").forEach(root => {
  if (root.dataset.ready) return;
  root.dataset.ready = "true";
  const find = selector => root.querySelector(selector);
  const title = find('h2');
  title.setAttribute('aria-label', title.textContent);
  title.replaceChildren(...Array.from(title.textContent, (letter, i) => {
    const span = document.createElement('span');
    span.setAttribute('aria-hidden','true');
    span.textContent = letter === ' ' ? '\u00a0' : letter;
    span.style.setProperty('--i', i);
    return span;
  }));
  find('button').onclick = () => {
    find('button').textContent = root.classList.toggle('lit') ? 'Dim lights' : 'Raise lights';
  };
});
