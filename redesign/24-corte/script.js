const sheet = document.querySelector('#taro');
const draw = sheet.querySelector('[data-taro-draw]');
const result = sheet.querySelector('[data-taro-result]');
const question = sheet.querySelector('.question');
const back = sheet.querySelector('.back');
const art = sheet.querySelector('.illustration');
const corners = sheet.querySelectorAll('.corner');
let opener;

for (const button of document.querySelectorAll('[data-taro-open]')) {
  button.addEventListener('click', () => {
    opener = button;
    sheet.showModal();
  });
}

sheet.addEventListener('click', event => {
  if (event.target === sheet) sheet.close();
});

sheet.addEventListener('close', () => {
  opener.focus({ preventScroll: true });
});

draw.addEventListener('click', () => {
  const { numero, nome, leitura, arte } = window.Taro.tirar();
  question.hidden = true;
  back.setAttribute('hidden', '');
  for (const corner of corners) corner.textContent = numero;
  art.innerHTML = arte;
  result.querySelector('h3').textContent = nome;
  result.querySelector('p').textContent = leitura;
  result.hidden = false;
  draw.textContent = 'Tirar outra carta';
  draw.scrollIntoView({ block: 'nearest' });
});
