const signals = [
  {
    title: 'O telefone',
    story: 'Um telefone tocou no fundo do mar. Ninguém correu pra atender.',
    prophecy: 'Uma noite dessas, você vai ler o nome na tela, virar o celular e voltar a dormir.'
  },
  {
    title: 'A chave',
    story: 'Um mergulhador achou uma chave entre os dentes de um peixe.',
    prophecy: 'A história que te contaram vai mudar quando você ouvir a outra voz.'
  },
  {
    title: 'O barco de papel',
    story: 'Uma criança dobrou um mapa até virar barco. A água levou os nomes das ruas.',
    prophecy: 'Você vai reconhecer seu próximo endereço pelo cheiro de café na escada.'
  },
  {
    title: 'A garrafa',
    story: 'Dentro da garrafa, uma carta de duas palavras: “Chegou bem?”',
    prophecy: 'Você ainda vai guardar uma lista de compras só por causa da letra de alguém.'
  }
];

const hero = document.querySelector('.hero');
const oracle = hero.querySelector('.oracle');
const eye = hero.querySelector('horney-olho');
const beam = hero.querySelector('#beam');
const water = hero.querySelector('.water');
const buttons = Array.from(water.querySelectorAll('[data-oraculo-input]'));
const result = oracle.querySelector('[data-oraculo-result]');
const tracks = document.querySelectorAll('.tracks a');
const listen = result.querySelector('a');
let active = 2;
let originX, originY, spread;
let drag;
let dragged = false;

function illuminate(x, y) {
  beam.setAttribute('transform', `matrix(${spread * 10} 0 ${(x - originX) * 10} ${(y - originY) * 10} ${originX * 10} ${originY * 10})`);
  signals.forEach((signal, i) => {
    const level = Math.max(0, Math.min(1, 1.55 - Math.abs(x - signal.x) * 1.85 / spread));
    buttons[i].style.setProperty('--lit', level);
  });
}

function aimAt(index) {
  active = index;
  illuminate(signals[index].x, signals[index].y);
}

function layout() {
  const style = getComputedStyle(hero);
  originX = Number(style.getPropertyValue('--beacon-x'));
  originY = Number(style.getPropertyValue('--beacon-y'));
  spread = Number(style.getPropertyValue('--width'));
  if (result.hidden) {
    buttons.forEach((button, i) => {
      const position = getComputedStyle(button);
      signals[i].x = Number(position.getPropertyValue('--x'));
      signals[i].y = Number(position.getPropertyValue('--y'));
    });
    aimAt(active);
  } else {
    illuminate(50, Number(style.getPropertyValue('--found-y')) + Number(style.getPropertyValue('--lift')));
    buttons[active].style.setProperty('--lit', 1);
  }
}

function sweep(event) {
  const rect = water.getBoundingClientRect();
  const x = 100 * (event.clientX - rect.left) / rect.width;
  const y = 100 * (event.clientY - rect.top) / rect.height;
  let nearest = 0;
  for (let i = 1; i < signals.length; i++) {
    if (Math.abs(x - signals[i].x) < Math.abs(x - signals[nearest].x)) nearest = i;
  }
  const target = signals[nearest];
  if (Math.abs(x - target.x) < spread * .34) {
    aimAt(nearest);
  } else {
    illuminate(x, Math.max(target.y - 5, Math.min(y, target.y + 5)));
  }
}

water.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  drag = { x: event.clientX, y: event.clientY };
  dragged = false;
  sweep(event);
});
water.addEventListener('pointermove', event => {
  if (!event.isPrimary) return;
  if (drag && !dragged && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > 9) dragged = true;
  sweep(event);
});
water.addEventListener('pointerup', () => { drag = null; });
water.addEventListener('pointercancel', () => {
  drag = null;
  aimAt(active);
});
water.addEventListener('pointerleave', () => {
  drag = null;
  if (result.hidden) aimAt(active);
});

function read(index) {
  const signal = signals[index];
  active = index;
  result.querySelector('#signal-title').textContent = signal.title;
  result.querySelector('#story').textContent = signal.story;
  result.querySelector('#prophecy q').textContent = signal.prophecy;
  listen.href = tracks[index].href;
  listen.querySelector('span').textContent = `Ouvir ${tracks[index].querySelector('span').firstChild.textContent.trim()}`;
  hero.classList.add('found');
  buttons[index].classList.add('selected');
  water.inert = true;
  result.hidden = false;
  layout();
  eye.piscar?.();
  result.focus({ preventScroll: true });
  hero.scrollIntoView({ block: 'start' });
}

function reset() {
  result.hidden = true;
  hero.classList.remove('found');
  buttons[active].classList.remove('selected');
  water.inert = false;
  drag = null;
  active = (active + 1) % buttons.length;
  layout();
  buttons[active].focus({ preventScroll: true });
  hero.scrollIntoView({ block: 'start' });
}

buttons.forEach((button, index) => {
  button.addEventListener('focus', () => aimAt(index));
  button.addEventListener('click', event => {
    if (!event.detail || !dragged) read(index);
  });
  button.addEventListener('keydown', event => {
    const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    buttons[(index + step + buttons.length) % buttons.length].focus({ preventScroll: true });
  });
});
result.querySelector('[data-oraculo-reset]').addEventListener('click', reset);
result.addEventListener('keydown', event => {
  if (event.key === 'Escape') reset();
});

oracle.hidden = false;
layout();
window.addEventListener('resize', layout);
