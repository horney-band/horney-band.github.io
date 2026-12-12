const oracle = document.querySelector('.oracle');
const field = oracle.querySelector('.field');
const canvas = field.querySelector('canvas');
const eye = field.querySelector('horney-olho');
const scale = oracle.querySelector('.scale');
const input = oracle.querySelector('[data-oraculo-input]');
const tuning = oracle.querySelector('.tuning');
const intro = tuning.querySelector('h2 span');
const fragment = tuning.querySelector('.fragment');
const instructions = tuning.querySelector('#instrucoes');
const read = tuning.querySelector('[data-oraculo-read]');
const result = oracle.querySelector('[data-oraculo-result]');
const listen = result.querySelector('a');
const announcement = oracle.querySelector('[role="status"]');
const tracks = document.querySelectorAll('.record li a');

// Each pair of coordinates sets a crest or trough on the inner and outer
// edges of the ribbon. The folds in between trace a family of standing waves.
const air = [
  .38, .08, .55, -.56,  .75, .95, 1.02, .29,
  1.16, -.68, 1.36, -.25,  1.5, .2, 1.6, .2
];
const signals = [
  {
    position: 110,
    phrase: 'A resposta ensaiada',
    message: 'no chuveiro pode ficar por lá. Deixa a água levar o “desculpa a demora”. Hoje você demorou o tempo certo.',
    wave: [.38, -.17, .48, .28,  .64, .16, .81, -.34,  1.06, -.12, 1.16, .39,  1.3, .2, 1.5, -.1]
  },
  {
    position: 370,
    phrase: 'A parte que ficou de fora',
    message: 'da história começa logo depois do seu “mas tudo bem”. Volta duas palavras. É ali que a sua voz muda.',
    wave: [.34, -.08, .42, -.73,  .51, .86, .64, .15,  .74, -.24, .88, -.89,  1, .8, 1.1, .1]
  },
  {
    position: 630,
    phrase: 'O susto de ouvir um sim',
    message: 'foi maior do que você esperava. De passagem na mão, ainda está na calçada. Sobe. A mochila vai no colo.',
    wave: [.57, -.94, .68, -.11,  .96, .76, 1.22, .16,  1.3, -.46, 1.55, -.1,  1.6, .2, 1.7, .3]
  },
  {
    position: 890,
    phrase: 'O último pedaço',
    message: 'ficou no prato. Ninguém queria pedir a conta. Da próxima vez, diz “fica” em vez de pedir outra sobremesa.',
    wave: [.36, .03, .47, .82,  .67, .66, .8, -.72,  1.04, -.34, 1.24, .91,  1.3, .2, 1.5, .3]
  }
];

for (const signal of signals) {
  const dot = document.createElement('span');
  dot.className = 'stop';
  dot.style.left = `${signal.position / 10}%`;
  scale.querySelector('.ticks').append(dot);
}

const ctx = canvas.getContext('2d');
const wave = new Float64Array(air);
let width, height, ink, distortion = 0;
let frame = 0;

function redraw() {
  if (!frame) frame = requestAnimationFrame(draw);
}

new ResizeObserver(([entry]) => {
  ({ width, height } = entry.contentRect);
  const dpr = Math.min(devicePixelRatio, 2);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, canvas.width / 2, canvas.height / 2);
  ink = ctx.createLinearGradient(0, -height / 2, 0, height / 2);
  ink.addColorStop(0, '#082cbc');
  ink.addColorStop(.16, '#245bfa');
  ink.addColorStop(.34, '#0632c5');
  ink.addColorStop(.5, '#5a96fa');
  ink.addColorStop(.66, '#0632c5');
  ink.addColorStop(.84, '#245bfa');
  ink.addColorStop(1, '#082cbc');
  redraw();
}).observe(field);

function mix(a, b, t) {
  return a + (b - a) * t;
}

function draw() {
  frame = 0;
  const half = width / 2;
  const radius = height / 2;
  const narrow = Math.max(0, Math.min(1, (2.4 - width / height) / 1.5));
  const aperture = Math.min(.63, width * .45 / height);
  const lines = Math.round(Math.min(width / 20, height / 14, 38));
  ctx.clearRect(-half - 1, -radius - 1, width + 2, height + 2);
  ctx.strokeStyle = ink;

  for (let i = 0; i <= lines; i++) {
    const t = i / lines;
    const bend = Math.sin(t * Math.PI);
    const opening = radius * mix(aperture, .945, t);
    ctx.lineWidth = (1.85 - .8 * bend) * (1 - narrow * .24);
    ctx.globalAlpha = .97 - .18 * t;
    ctx.beginPath();
    for (let side = -1; side <= 1; side += 2) {
      for (let rise = -1; rise <= 1; rise += 2) {
        const drift = distortion * side * rise;
        let x = 0, y = rise * opening;
        ctx.moveTo(x, y);
        for (let k = 0; k < wave.length; k += 4) {
          const fold = k % 8 ? -1 : 1;
          const u = mix(wave[k], wave[k + 2], t) + (.06 * bend + drift * .11) * fold;
          const v = mix(wave[k + 1], wave[k + 3], t) + (.09 * bend + drift * .15) * fold;
          const nextX = side * half * (u + .18 * narrow);
          const nextY = rise * radius * v;
          ctx.bezierCurveTo(mix(x, nextX, .44), y, mix(x, nextX, .56), nextY, nextX, nextY);
          x = nextX;
          y = nextY;
          if (Math.abs(x) >= half) break;
        }
      }
    }
    ctx.stroke();
  }
}

let selected = -1;
function tune(value, snap = false) {
  const index = signals.findIndex((s, i) => i === signals.length - 1 || value < (s.position + signals[i + 1].position) / 2);
  const signal = signals[index];
  if (snap) value = signal.position;
  const distance = (value - signal.position) / 130;
  const neighbor = signals[index + Math.sign(distance)] ?? signal;
  const blend = (1 - Math.cos(distance * Math.PI / 2)) / 2;
  for (let j = 0; j < wave.length; j++) wave[j] = mix(signal.wave[j], neighbor.wave[j], blend);
  distortion = Math.sin((value - signals[0].position) * Math.PI / 260);
  redraw();
  input.value = value;
  scale.style.setProperty('--position', `${value / 10}%`);
  fragment.style.opacity = 1 - Math.abs(distance) * .35;
  if (selected !== index) {
    selected = index;
    intro.hidden = instructions.hidden = true;
    fragment.hidden = read.hidden = false;
    fragment.textContent = `${signal.phrase}…`;
    input.setAttribute('aria-valuetext', `Sinal ${index + 1} de ${signals.length}: ${signal.phrase}`);
  }
  if (snap) announcement.textContent = `${signal.phrase}… Fixe o sinal para ler a mensagem.`;
}

input.addEventListener('input', () => tune(input.valueAsNumber));
input.addEventListener('change', () => tune(input.valueAsNumber, true));
input.addEventListener('pointerup', () => {
  if (selected < 0) tune(input.valueAsNumber, true);
});
input.addEventListener('keydown', event => {
  let index;
  switch (event.key) {
    case 'Home': index = 0; break;
    case 'End': index = signals.length - 1; break;
    case 'PageDown': case 'ArrowDown': case 'ArrowLeft':
      index = selected < 0 ? 1 : Math.max(0, selected - 1); break;
    case 'PageUp': case 'ArrowUp': case 'ArrowRight':
      index = selected < 0 ? 2 : Math.min(signals.length - 1, selected + 1); break;
    case 'Enter':
      if (selected >= 0) read.click();
      return;
    default: return;
  }
  event.preventDefault();
  tune(signals[index].position, true);
});

let pointer, startX, previous;
function drag(event, snap) {
  const x = event.clientX - field.getBoundingClientRect().left;
  tune(Math.round(Math.max(0, Math.min(1, x / width)) * 1000), snap);
}
field.addEventListener('pointerdown', event => {
  if (event.button !== 0 || !event.isPrimary || tuning.hidden) return;
  pointer = event.pointerId;
  startX = event.clientX;
  previous = selected;
  field.setPointerCapture(pointer);
});
field.addEventListener('pointermove', event => {
  if (event.pointerId === pointer && Math.abs(event.clientX - startX) > 3) drag(event, false);
});
field.addEventListener('pointerup', event => {
  if (event.pointerId !== pointer) return;
  pointer = undefined;
  drag(event, true);
});
field.addEventListener('pointercancel', event => {
  if (event.pointerId !== pointer) return;
  pointer = undefined;
  if (previous < 0) reset();
  else tune(signals[previous].position, true);
});

read.addEventListener('click', () => {
  const signal = signals[selected];
  const message = `${signal.phrase} ${signal.message}`;
  const track = tracks[selected];
  const title = track.querySelector('span').textContent;
  result.querySelector('p').textContent = message;
  listen.href = track.href;
  listen.querySelector('span').textContent = title;
  oracle.classList.add('locked');
  tuning.hidden = true;
  result.hidden = false;
  eye.piscar?.();
  listen.focus({ preventScroll: true });
  announcement.textContent = `${message} Ouça ${title} no Spotify.`;
});

function reset() {
  selected = -1;
  wave.set(air);
  distortion = 0;
  redraw();
  oracle.classList.remove('locked');
  result.hidden = fragment.hidden = read.hidden = true;
  tuning.hidden = intro.hidden = instructions.hidden = false;
  input.value = input.defaultValue;
  input.setAttribute('aria-valuetext', 'Entre sinais');
  scale.style.removeProperty('--position');
  announcement.textContent = '';
}
result.querySelector('[data-oraculo-reset]').addEventListener('click', () => {
  reset();
  input.focus({ preventScroll: true });
});
