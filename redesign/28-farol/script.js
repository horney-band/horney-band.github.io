const signals = [
  {
    title: 'O telefone toca lá no fundo.',
    story: 'Você reconhece o número. Pela primeira vez, deixa tocar até o fim. Dá pra ouvir o mar de novo.'
  },
  {
    title: 'A chave gira uma vez.',
    story: 'A porta de casa está no fundo do mar. Falta uma volta na fechadura, mas você já soltou a última bolha.'
  },
  {
    title: 'Um barco de papel te segue.',
    story: 'Você desdobra o casco. É um mapa do fundo do mar. O X fica bem debaixo dos seus pés.'
  },
  {
    title: 'A garrafa voltou.',
    story: 'Faz anos que você jogou seu número no mar. No mesmo pedaço de papel, agora tem outro ao lado do seu.'
  }
];

const hero = document.querySelector('.hero');
const oracle = hero.querySelector('.oracle');
const eye = hero.querySelector('horney-olho');
const beam = hero.querySelector('#beam');
const pool = hero.querySelector('#pool');
const water = hero.querySelector('.water');
const buttons = Array.from(water.querySelectorAll('[data-oraculo-input]'));
const preview = oracle.querySelector('#preview');
const result = oracle.querySelector('[data-oraculo-result]');
const tracks = document.querySelectorAll('.tracks a');
const listen = result.querySelector('a');
let active = 2;
let originX, originY, spread;
let drag;
let dragged = false;

function discover(index) {
  const button = buttons[index];
  button.classList.add('known');
  button.setAttribute('aria-label', `Reler a história de ${signals[index].song}`);
}

function remember(index) {
  if (buttons[index].classList.contains('known')) return;
  discover(index);
  try {
    sessionStorage.setItem(signals[index].key, '1');
  } catch (error) {
    if (!(error instanceof DOMException)) throw error;
  }
}

function nextSignal() {
  for (let step = 1; step < buttons.length; step++) {
    const index = (active + step) % buttons.length;
    if (!buttons[index].classList.contains('known')) return index;
  }
  return (active + 1) % buttons.length;
}

function illuminate(x, y) {
  beam.setAttribute('transform', `matrix(${spread * 10} 0 ${(x - originX) * 10} ${(y - originY) * 10} ${originX * 10} ${originY * 10})`);
  pool.setAttribute('transform', `translate(${x * 10} ${y * 10}) scale(${spread * 10} 81)`);
}

function shine(index, x = signals[index].x, y = signals[index].y) {
  if (active !== index || !preview.textContent) {
    active = index;
    preview.textContent = buttons[index].classList.contains('known') ? signals[index].song : signals[index].title;
  }
  illuminate(x, y);
  signals.forEach((signal, i) => {
    const light = Math.max(0, Math.min(1, 2 - Math.abs(x - signal.x) * 2.5 / spread));
    if (signal.light === light) return;
    signal.light = light;
    buttons[i].style.setProperty('--lit', light);
  });
}

function layout() {
  const style = getComputedStyle(hero);
  originX = Number(style.getPropertyValue('--beacon-x'));
  originY = Number(style.getPropertyValue('--beacon-y'));
  spread = Number(style.getPropertyValue('--width'));
  if (!result.hidden) {
    illuminate(50, Number(style.getPropertyValue('--found-y')) + Number(style.getPropertyValue('--lift')));
    return;
  }
  buttons.forEach((button, i) => {
    const position = getComputedStyle(button);
    signals[i].x = Number(position.getPropertyValue('--x'));
    signals[i].y = Number(position.getPropertyValue('--y'));
  });
  shine(active);
}

function sweep(event) {
  const rect = water.getBoundingClientRect();
  const x = Math.max(signals[0].x - 4, Math.min(signals.at(-1).x + 4, 100 * (event.clientX - rect.left) / rect.width));
  const y = 100 * (event.clientY - rect.top) / rect.height;
  let nearest = 0;
  for (let i = 1; i < signals.length; i++) {
    if (Math.abs(x - signals[i].x) < Math.abs(x - signals[nearest].x)) nearest = i;
  }
  const target = signals[nearest];
  const pull = Math.max(0, 1 - Math.abs(x - target.x) / spread);
  shine(nearest, x + (target.x - x) * pull * .65, target.y + Math.max(-6, Math.min(6, y - target.y)) * (1 - pull * .8));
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
  shine(active);
});
water.addEventListener('pointerleave', () => {
  drag = null;
  if (result.hidden) shine(active);
});

function read(index) {
  buttons[active].classList.remove('selected');
  active = index;
  remember(index);
  result.querySelector('#signal-title').textContent = signals[index].title;
  result.querySelector('#story').textContent = signals[index].story;
  result.querySelector('#prophecy q').textContent = window.versoHorney(tracks[index]);
  listen.href = tracks[index].href;
  listen.querySelector('span').textContent = `Ouvir ${signals[index].song}`;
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
  active = nextSignal();
  preview.textContent = '';
  layout();
  buttons[active].focus({ preventScroll: true });
  hero.scrollIntoView({ block: 'start' });
}

buttons.forEach((button, index) => {
  const signal = signals[index];
  signal.song = tracks[index].querySelector('span').firstChild.textContent.trim();
  signal.key = `horney:farol:${button.dataset.oraculoInput}`;
  button.setAttribute('aria-description', signal.title);
  try {
    if (sessionStorage.getItem(signal.key)) discover(index);
  } catch (error) {
    if (!(error instanceof DOMException)) throw error;
  }
  button.addEventListener('focus', () => shine(index));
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
result.querySelector('#next-story').addEventListener('click', () => read(nextSignal()));
result.addEventListener('keydown', event => {
  if (event.key === 'Escape') reset();
});

oracle.hidden = false;
layout();
window.addEventListener('resize', layout);
