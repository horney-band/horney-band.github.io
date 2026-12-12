'use strict';

const openTarot = document.querySelector('[data-taro-open]');
const dialog = document.querySelector('#taro');
const draw = dialog.querySelector('[data-taro-draw]');
const reading = dialog.querySelector('.reading');
const result = dialog.querySelector('[data-taro-result]');

openTarot.addEventListener('click', () => dialog.showModal());
dialog.addEventListener('close', () => openTarot.focus({ preventScroll: true }));
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});

draw.addEventListener('click', () => {
  const card = window.Taro.tirar();
  result.querySelector('.arcana span').textContent = card.numero;
  result.querySelector('.arcana div').innerHTML = card.arte;
  result.querySelector('h3').textContent = card.nome;
  result.querySelector('p').textContent = card.leitura;
  reading.classList.add('has-card');
  reading.scrollTop = 0;
  draw.textContent = 'Tirar outra carta';
});
