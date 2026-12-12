const oracle = document.querySelector('.oracle');
const field = oracle.querySelector('.field');
const canvas = field.querySelector('canvas');
const eye = field.querySelector('horney-olho');
const scale = oracle.querySelector('.scale');
const presets = scale.querySelector('.presets');
const frequency = oracle.querySelector('.frequency');
const input = oracle.querySelector('[data-oraculo-input]');
const tuning = oracle.querySelector('.tuning');
const intro = tuning.querySelector('h2 span');
const fragment = tuning.querySelector('.fragment');
const read = tuning.querySelector('[data-oraculo-read]');
const result = oracle.querySelector('[data-oraculo-result]');
const listen = result.querySelector('a');
const announcement = oracle.querySelector('[role="status"]');
const tracks = document.querySelectorAll('.record li a');

// Inner and outer crests of each fold, from the dial out to the edge.
const air = {
  colors: ['#0730b6', '#245cff', '#5eb6ff'],
  wave: [.37, .08, .55, -.62,  .75, .95, 1.02, .29,  1.16, -.68, 1.36, -.25,  1.5, .2, 1.6, .2]
};
const signals = [
  {
    position: 110, notes: [164.81, 329.63], colors: ['#4114ae', '#6f31ed', '#c191ff'],
    wave: [.34, -.12, .46, .33,  .51, .56, .63, -.6,  .74, -.52, .87, .62,  .96, .39, 1.13, -.29]
  },
  {
    position: 370, notes: [246.94, 369.99], colors: ['#a82a0b', '#f24b1c', '#ff9b36'],
    wave: [.34, -.08, .42, -.85,  .51, .89, .64, .15,  .74, -.24, .88, -.89,  1, .8, 1.1, .1]
  },
  {
    position: 630, notes: [146.83, 440], colors: ['#005e74', '#008baa', '#29cfce'],
    wave: [.57, -.94, .68, -.11,  .96, .76, 1.22, .16,  1.3, -.46, 1.55, -.1,  1.6, .2, 1.7, .3]
  },
  {
    position: 890, notes: [293.66, 369.99], colors: ['#a00853', '#da1479', '#ff83b3'],
    wave: [.36, .03, .47, .84,  .67, .66, .8, -.72,  1.04, -.34, 1.24, .91,  1.3, .2, 1.5, .3]
  }
];

function mhz(position) {
  return (88 + position / 50).toFixed(1).replace('.', ',');
}

for (const [index, signal] of signals.entries()) {
  signal.verse = window.versoHorney(tracks[index]);
  signal.phrase = signal.verse.slice(0, signal.verse.lastIndexOf(' '));
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'stop';
  button.textContent = mhz(signal.position);
  button.setAttribute('aria-label', `${button.textContent} MHz: revelar verso`);
  button.setAttribute('aria-pressed', 'false');
  button.style.left = `${signal.position / 10}%`;
  button.addEventListener('click', () => reveal(index));
  presets.append(button);
}

const sound = oracle.querySelector('.sound');
const instructions = tuning.querySelector('#instrucoes');
const silentHint = instructions.textContent;
const AudioEngine = window.AudioContext || window.webkitAudioContext;
let audio, staticBuffer, voice;
let audible = false;
sound.hidden = !AudioEngine;

function stopSound() {
  if (!voice) return;
  const now = audio.currentTime;
  voice.gate.gain.cancelScheduledValues(now);
  voice.gate.gain.setTargetAtTime(0, now, .005);
  for (const source of voice.sources) source.stop(now + .03);
  voice = null;
}

sound.addEventListener('click', async () => {
  audible = !audible;
  sound.setAttribute('aria-pressed', String(audible));
  instructions.textContent = audible ? 'Arraste a agulha e ouça o sinal ficar limpo.' : silentHint;
  if (!audible) {
    stopSound();
    return;
  }
  try {
    audio ??= new AudioEngine();
    if (audio.state !== 'running') await audio.resume();
  } catch {
    audible = false;
    sound.hidden = true;
    instructions.textContent = silentHint;
    announcement.textContent = 'Som da sintonia indisponível neste navegador.';
    input.focus();
  }
});

function startVoice(notes) {
  if (!staticBuffer) {
    staticBuffer = audio.createBuffer(1, audio.sampleRate / 2, audio.sampleRate);
    const samples = staticBuffer.getChannelData(0);
    let previous = 0;
    for (let i = 0; i < samples.length; i++) {
      previous = .76 * previous + .24 * (Math.random() * 2 - 1);
      samples[i] = previous;
    }
  }
  const gate = audio.createGain();
  gate.gain.value = 0;
  gate.connect(audio.destination);
  const hiss = audio.createGain();
  const tone = audio.createGain();
  hiss.gain.value = tone.gain.value = 0;
  hiss.connect(gate);
  tone.connect(gate);
  const noise = audio.createBufferSource();
  noise.buffer = staticBuffer;
  noise.loop = true;
  noise.connect(hiss);
  const main = audio.createOscillator();
  const overtone = audio.createOscillator();
  main.frequency.value = notes[0];
  overtone.frequency.value = notes[1];
  const balance = audio.createGain();
  balance.gain.value = .36;
  main.connect(tone);
  overtone.connect(balance).connect(tone);
  const sources = [noise, main, overtone];
  for (const source of sources) source.start();
  noise.onended = () => {
    gate.disconnect();
    if (voice?.gate === gate) voice = null;
  };
  return { sources, main, overtone, hiss, tone, gate };
}

function hear(signal, distance) {
  if (!audible || audio.state !== 'running' || document.hidden) return;
  const now = audio.currentTime;
  const focus = Math.max(0, 1 - Math.abs(distance) * 1.6) ** 2;
  voice ??= startVoice(signal.notes);
  const { main, overtone, tone, hiss, gate, sources } = voice;
  main.frequency.setTargetAtTime(signal.notes[0] * (1 + distance * .09), now, .012);
  overtone.frequency.setTargetAtTime(signal.notes[1] * (1 - distance * .05), now, .012);
  tone.gain.setTargetAtTime(.046 * focus, now, .009);
  hiss.gain.setTargetAtTime(.078 * (1 - focus), now, .009);
  // The audio clock closes the gate even if the pointer stops or the tab stalls.
  gate.gain.cancelScheduledValues(now);
  gate.gain.setTargetAtTime(1, now, .012);
  gate.gain.setTargetAtTime(0, now + .09 + .09 * focus, .035);
  for (const source of sources) source.stop(now + .42);
}

const ctx = canvas.getContext('2d');
const wave = new Float64Array(air.wave);
const target = new Float64Array(air.wave);
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
let width, height, distortion = 0, frame = 0;
let selected = -1;
let nextStation = 0;

function redraw() {
  if (!frame && width && height) frame = requestAnimationFrame(draw);
}

new ResizeObserver(([entry]) => {
  ({ width, height } = entry.contentRect);
  const dpr = Math.min(devicePixelRatio, 2);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, canvas.width / 2, canvas.height / 2);
  for (const signal of [air, ...signals]) {
    const [dark, mid, light] = signal.colors;
    const ink = ctx.createLinearGradient(0, -height / 2, 0, height / 2);
    ink.addColorStop(0, dark);
    ink.addColorStop(.15, mid);
    ink.addColorStop(.35, dark);
    ink.addColorStop(.5, light);
    ink.addColorStop(.65, dark);
    ink.addColorStop(.85, mid);
    ink.addColorStop(1, dark);
    signal.ink = ink;
  }
  redraw();
}).observe(field);

function mix(a, b, t) {
  return a + (b - a) * t;
}

function draw() {
  frame = 0;
  let moving = false;
  for (let i = 0; i < wave.length; i++) {
    if (motion.matches && Math.abs(target[i] - wave[i]) > .002) {
      wave[i] = mix(wave[i], target[i], .4);
      moving = true;
    } else wave[i] = target[i];
  }
  const half = width / 2;
  const radius = height / 2;
  const narrow = Math.max(0, Math.min(1, (2.4 - width / height) / 1.5));
  const aperture = Math.min(.62, width * .45 / height);
  const lines = Math.round(Math.min(width / 14, height / 9, 48));
  ctx.clearRect(-half - 1, -radius - 1, width + 2, height + 2);
  ctx.strokeStyle = (signals[selected] ?? air).ink;

  for (let i = 0; i <= lines; i++) {
    const t = i / lines;
    const bend = Math.sin(t * Math.PI);
    const opening = radius * mix(aperture, .945, t);
    ctx.lineWidth = (i % 6 === 0 ? 2.15 : 1.4 - .5 * bend) * (1 - narrow * .32);
    ctx.globalAlpha = .98 - .18 * t;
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
          const nextY = rise * radius * Math.min(.975, Math.max(-.975, v));
          ctx.bezierCurveTo(mix(x, nextX, .44), y, mix(x, nextX, .56), nextY, nextX, nextY);
          x = nextX;
          y = nextY;
          if (Math.abs(x) >= half) break;
        }
      }
    }
    ctx.stroke();
  }
  if (moving) redraw();
}

function positionDial(index, value) {
  const signal = signals[index] ?? air;
  const distance = index < 0 ? 0 : (value - signal.position) / 130;
  const neighbor = signals[index + Math.sign(distance)] ?? signal;
  const blend = (1 - Math.cos(distance * Math.PI / 2)) / 2;
  for (let j = 0; j < target.length; j++) target[j] = mix(signal.wave[j], neighbor.wave[j], blend);
  distortion = index < 0 ? 0 : Math.sin((value - signals[0].position) * Math.PI / 260);
  redraw();
  if (index !== selected) {
    presets.children[selected]?.setAttribute('aria-pressed', 'false');
    presets.children[index]?.setAttribute('aria-pressed', 'true');
    oracle.style.setProperty('--signal', signal.colors[0]);
    selected = index;
  }
  const label = mhz(value);
  frequency.textContent = label;
  input.value = value;
  input.setAttribute('aria-valuetext', `${label} MHz, ${index < 0 ? 'entre sinais' : `sinal ${index + 1} de ${signals.length}`}`);
  scale.style.setProperty('--position', `${value / 10}%`);
  oracle.style.setProperty('--rotation', `${(value - 500) * .27}deg`);
  oracle.style.setProperty('--strength', index < 0 ? '10%' : `${100 - 90 * Math.abs(distance)}%`);
  return distance;
}

function tune(value, snap = false) {
  const index = signals.findIndex((s, i) => i === signals.length - 1 || value < (s.position + signals[i + 1].position) / 2);
  const signal = signals[index];
  if (index !== selected || tuning.hidden) {
    oracle.classList.remove('locked');
    result.hidden = intro.hidden = true;
    fragment.hidden = tuning.hidden = false;
    fragment.textContent = `${signal.phrase}…`;
  }
  const distance = positionDial(index, snap ? signal.position : value);
  hear(signal, distance);
  if (snap) announcement.textContent = `${signal.phrase}… Use Enter ou o botão Revelar verso.`;
}

function reveal(index) {
  stopSound();
  const signal = signals[index];
  positionDial(index, signal.position);
  nextStation = (index + 1) % signals.length;
  const track = tracks[index];
  const title = track.querySelector('span').textContent;
  result.querySelector('q').textContent = signal.verse;
  listen.href = track.href;
  listen.querySelector('span').textContent = title;
  oracle.classList.add('locked');
  tuning.hidden = true;
  result.hidden = false;
  eye.piscar?.();
  listen.focus({ preventScroll: true });
  announcement.textContent = `HORNEY, ${title}: ${signal.verse}.`;
}

function reset() {
  stopSound();
  positionDial(-1, Number(input.defaultValue));
  oracle.classList.remove('locked');
  result.hidden = fragment.hidden = true;
  tuning.hidden = intro.hidden = false;
  announcement.textContent = '';
}

read.addEventListener('click', () => reveal(selected < 0 ? nextStation : selected));
result.querySelector('[data-oraculo-reset]').addEventListener('click', () => {
  reset();
  input.focus({ preventScroll: true });
});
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
      event.preventDefault();
      reveal(selected < 0 ? nextStation : selected);
      return;
    default: return;
  }
  event.preventDefault();
  tune(signals[index].position, true);
});

let pointer, startX, previous, wasLocked;
function drag(event, snap) {
  const x = event.clientX - field.getBoundingClientRect().left;
  tune(Math.round(Math.max(0, Math.min(1, x / width)) * 1000), snap);
}
field.addEventListener('pointerdown', event => {
  if (event.button !== 0 || !event.isPrimary) return;
  pointer = event.pointerId;
  startX = event.clientX;
  previous = selected;
  wasLocked = !result.hidden;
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
  stopSound();
  if (wasLocked) {
    positionDial(previous, signals[previous].position);
    oracle.classList.add('locked');
    tuning.hidden = true;
    result.hidden = false;
  } else if (previous < 0) reset();
  else {
    positionDial(previous, signals[previous].position);
    fragment.textContent = `${signals[previous].phrase}…`;
  }
});
input.addEventListener('blur', stopSound);
input.addEventListener('pointercancel', stopSound);
window.addEventListener('blur', () => {
  pointer = undefined;
  stopSound();
});
window.addEventListener('pagehide', stopSound);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopSound();
});
