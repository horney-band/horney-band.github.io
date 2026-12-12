const dialog = document.querySelector('#taro');
const question = dialog.querySelector('#pergunta');
const draw = dialog.querySelector('[data-taro-draw]');
const result = dialog.querySelector('[data-taro-result]');
const number = result.querySelector('.roman');
const art = result.querySelector('.art');
const title = result.querySelector('h3');
const reading = result.querySelector('.message');
let opener;

for (const trigger of document.querySelectorAll('[data-taro-open]')) {
  trigger.addEventListener('click', () => {
    opener = trigger;
    dialog.showModal();
    dialog.scrollTop = 0;
  });
}

function reveal() {
  const card = window.Taro.tirar();
  number.textContent = card.numero;
  art.innerHTML = card.arte;
  title.textContent = card.nome;
  reading.textContent = card.leitura;
  question.hidden = true;
  result.hidden = false;
  dialog.classList.add('revealed');
  draw.removeAttribute('aria-describedby');
  draw.textContent = 'Tirar outra carta';
  dialog.scrollTop = 0;
}

draw.addEventListener('click', reveal);

dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
});

dialog.addEventListener('close', () => {
  dialog.classList.remove('revealed');
  result.hidden = true;
  question.hidden = false;
  draw.textContent = 'Tirar uma carta';
  draw.setAttribute('aria-describedby', question.id);
  opener.focus({ preventScroll: true });
});
