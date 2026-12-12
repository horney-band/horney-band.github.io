'use strict';

const dialog = document.querySelector('dialog');
const studio = dialog.querySelector('.studio');
const canvas = dialog.querySelector('canvas');
const ctx = canvas.getContext('2d');
const size = canvas.width;
const nib = dialog.querySelector('.nib');
const readButton = dialog.querySelector('[data-oraculo-read]');
const erase = dialog.querySelector('#erase');
const result = dialog.querySelector('[data-oraculo-result]');
const position = dialog.querySelector('#position');
const reading = dialog.querySelector('#reading');
const tracks = document.querySelectorAll('.tracks a');
const proof = dialog.querySelector('.proof');
const download = result.querySelector('.download');
const pad = dialog.querySelector('.pad');
const paper = dialog.querySelector('#paper');
const stamp = dialog.querySelector('#stamp');
const logo = document.querySelector('h1 img');
const plate = document.querySelector('.plate');
const red = '#b1361c';
let sheet;
const line = [];
let pointer = null;
let start;
let dragged = false;
let cursor;

const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = value => Math.min(size - 12, Math.max(12, value));

function dab(ctx, {x, y}, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function segment(ctx, a, b, width, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
}

function moveNib(point) {
  cursor = point;
  nib.style.left = `${point.x / size * 100}%`;
  nib.style.top = `${point.y / size * 100}%`;
}

function mark(point) {
  const last = line.at(-1);
  if (last && distance(last, point) < 4) return;
  if (last) segment(ctx, last, point, 14, red);
  dab(ctx, point, last ? 7 : 13, red);
  line.push(point);
  moveNib(point);
  erase.disabled = false;
  readButton.disabled = line.length < 2;
}

function clearDrawing() {
  discardPrint();
  pointer = null;
  line.length = 0;
  ctx.clearRect(0, 0, size, size);
  ctx.lineCap = 'round';
  studio.classList.remove('done');
  result.hidden = true;
  erase.disabled = readButton.disabled = true;
  reading.textContent = position.textContent = '';
  canvas.tabIndex = 0;
  canvas.removeAttribute('aria-hidden');
  moveNib({x: size / 2, y: size / 5});
}

function reset() {
  clearDrawing();
  canvas.focus({preventScroll: true});
}

document.querySelector('[data-oraculo-open]').addEventListener('click', () => {
  clearDrawing();
  dialog.showModal();
});
dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', discardPrint);
dialog.querySelector('[data-oraculo-reset]').addEventListener('click', reset);
erase.addEventListener('click', reset);
readButton.addEventListener('click', finish);

function locationInPad(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: clamp((event.clientX - rect.left) * size / rect.width),
    y: clamp((event.clientY - rect.top) * size / rect.height)
  };
}

canvas.addEventListener('pointerdown', event => {
  if (pointer !== null || event.button !== 0) return;
  pointer = event.pointerId;
  canvas.setPointerCapture(pointer);
  start = locationInPad(event);
  dragged = false;
  mark(start);
});

function trace(event) {
  const point = locationInPad(event);
  if (!dragged && distance(point, start) < 32) return;
  dragged = true;
  mark(point);
}
canvas.addEventListener('pointermove', event => {
  if (event.pointerId === pointer) trace(event);
});
canvas.addEventListener('pointerup', event => {
  if (event.pointerId !== pointer) return;
  trace(event);
  pointer = null;
  if (dragged) finish();
  else position.textContent = line.length === 1 ? 'Ponto marcado. Marque outro para formar um traço.' : `${line.length} pontos. Pronto para ler.`;
});
canvas.addEventListener('lostpointercapture', event => {
  if (event.pointerId === pointer) pointer = null;
});

const offsets = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]};
canvas.addEventListener('keydown', event => {
  const {key} = event;
  if (pointer !== null || !result.hidden) return;
  if (key === 'Enter') {
    event.preventDefault();
    finish();
    return;
  }
  if (key === ' ') {
    event.preventDefault();
    mark(cursor);
  } else if (offsets[key]) {
    event.preventDefault();
    const [dx, dy] = offsets[key];
    const step = event.shiftKey ? 24 : 72;
    moveNib({x: clamp(cursor.x + step * dx), y: clamp(cursor.y + step * dy)});
  } else return;
  const percent = n => Math.round(n / size * 100);
  position.textContent = `Pincel: ${percent(cursor.x)}% da esquerda, ${percent(cursor.y)}% do topo. Pontos: ${line.length}.`;
});

// Equal distances give a finger, a pen and a path made of taps the same weight.
function resample(points, count) {
  const lengths = [0];
  for (let i = 1; i < points.length; i++) {
    lengths.push(lengths[i - 1] + distance(points[i - 1], points[i]));
  }
  const length = lengths.at(-1);
  let end = 1;
  const path = Array.from({length: count + 1}, (_, i) => {
    const target = length * (i / count);
    while (lengths[end] < target) end++;
    const fraction = (target - lengths[end - 1]) / (lengths[end] - lengths[end - 1]);
    const a = points[end - 1], b = points[end];
    return {x: a.x + (b.x - a.x) * fraction, y: a.y + (b.y - a.y) * fraction};
  });
  return {path, length};
}

function side(a, b, p) {
  return (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
}

function crossing(path) {
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i];
    for (let j = i + 3; j < path.length; j++) {
      const c = path[j - 1], d = path[j];
      if (side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0) return true;
    }
  }
  return false;
}

function interpret(path, length) {
  const first = path[0], last = path.at(-1);
  const gap = distance(first, last);
  const eye = {x: size / 2, y: size / 2};
  let turn = 0, winding = 0, area = 0, span = 0;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i];
    span = Math.max(span, distance(first, b));
    area += side(first, a, b);
    winding += Math.atan2(side(eye, a, b), (a.x - eye.x) * (b.x - eye.x) + (a.y - eye.y) * (b.y - eye.y));
    if (i % 4 === 0 && i < path.length - 4) {
      const u = path[i - 4], v = path[i + 4];
      turn += Math.abs(Math.atan2(side(u, b, v), (b.x - u.x) * (v.x - b.x) + (b.y - u.y) * (v.y - b.y)));
    }
  }
  const closed = gap < span * .22;
  const dy = last.y - first.y;
  if (gap > length * .96) {
    if (dy < -gap * .55) return [0, 'Fôlego', 'Seu risco sobe sem desviar. Quanto tempo faz que você não aumenta o volume só pra ouvir a própria voz por cima da música?'];
    if (dy > gap * .55) return [2, 'De cabeça', 'Você riscou o papel de cima pra baixo. Tem coisa que só sai quando a voz falha. Pode começar a conversa mesmo assim.'];
    return [0, 'Ponto final', 'Você foi direto de um ponto ao outro. Experimente acabar a mensagem naquele primeiro “não”, antes de começar a se explicar.'];
  }
  if (Math.abs(winding) > 3 * Math.PI) return [1, 'Refrão', 'Seu traço dá mais de uma volta no Olho. De tanto repetir a conversa na cabeça, você já está respondendo pelas duas pessoas.'];
  if (closed && Math.abs(winding) > 1.65 * Math.PI && turn < 8) return [3, 'Por dentro', 'Você fechou o traço em volta do Olho. Quem ainda tem a chave da sua casa, mesmo depois de tanto tempo sem aparecer?'];
  if (crossing(path)) return [1, 'Nó', 'Seu traço cruza o próprio caminho. Dá pra sentir saudade de alguém e, ainda assim, não querer que essa pessoa volte.'];
  if (closed && Math.abs(area) > span * span * .13) return [3, 'Volta', 'Você voltou ao ponto de partida. Às vezes a saudade é de quem você era naquela cozinha, não de quem sentava do outro lado da mesa.'];
  if (turn > 5.2 || gap < length * .26) return [0, 'Ruído', 'Seu traço muda de rumo e volta atrás. Tem dia em que até o barulho de uma mensagem chegando pede demais da gente.'];
  if (Math.abs(winding) > Math.PI) return [2, 'Maré', 'Seu traço contorna o Olho e deixa uma saída. Na próxima vez que perguntarem como você está, demore um pouco antes de dizer “tudo bem”.'];
  if (area > 0) return [3, 'Entre dois', 'Seu traço faz uma curva e fica em aberto. Tem um “fica mais um pouco” escondido naquela oferta de mais um café.'];
  return [2, 'Correnteza', 'Você saiu da linha reta. Quando foi que o caminho mais longo pra casa virou o único pedaço do dia só seu?'];
}

function inkblot(ctx, path) {
  const xs = path.map(p => p.x), ys = path.map(p => p.y);
  const left = Math.min(...xs), right = Math.max(...xs), top = Math.min(...ys), bottom = Math.max(...ys);
  const scale = Math.min(390 / (right - left), 545 / (bottom - top));
  let seed = 19;
  for (const p of path) seed = (seed * 31 + Math.round(p.x * 101 + p.y)) >>> 0;
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const blue = '#063e7b', black = '#101b23';
  const wing = path.map((p, i) => ({
    x: (p.x - (left + right) / 2) * scale + 309,
    y: (p.y - (top + bottom) / 2) * scale - 125,
    width: (10 + 22 * Math.sin(Math.PI * i / (path.length - 1)) + random() * 11)
  }));
  ctx.save();
  ctx.translate(size / 2, size / 2);
  ctx.lineCap = 'round';
  function printWing(angle, scaleX, scaleY, color, opacity, weight) {
    ctx.save();
    ctx.scale(scaleX, scaleY);
    ctx.rotate(angle);
    ctx.globalAlpha = opacity;
    for (let i = 1; i < wing.length; i++) segment(ctx, wing[i - 1], wing[i], weight * wing[i].width, color);
    ctx.restore();
  }
  for (const side of [1, -1]) {
    ctx.save();
    ctx.scale(side, 1);
    for (let i = 1; i <= 12; i++) {
      printWing(-.048 * i, 1 - .042 * i, 1, blue, .09, 1.15);
      printWing(-.074 * i, .94 - .046 * i, -.94, black, .08, .85);
    }
    printWing(-.45, .74, 1, black, .8, .21);
    printWing(-.17, .94, -.98, black, .85, .71);
    printWing(-.10, .99, -.98, blue, .87, .11);
    printWing(0, 1, 1, blue, 1, 1);
    printWing(.085, 1.036, 1, black, .9, .1);
    ctx.restore();
  }
  for (let i = 0; i < 270; i++) {
    const point = wing[Math.floor(random() * wing.length)];
    const x = point.x + (random() - .5) * 140;
    const y = (point.y + (random() - .5) * 180) * (random() < .5 ? -1 : 1);
    const radius = .8 + random() ** 5 * 10;
    const color = random() < .4 ? black : blue;
    ctx.globalAlpha = .25 + .74 * random();
    dab(ctx, {x, y}, radius, color);
    dab(ctx, {x: -x, y}, radius, color);
  }
  ctx.restore();
}

function discardPrint() {
  sheet = null;
  if (proof.hasAttribute('src')) {
    URL.revokeObjectURL(proof.src);
    proof.removeAttribute('src');
  }
  proof.hidden = true;
  pad.hidden = false;
  download.removeAttribute('href');
}

function printDrawing(ink, path) {
  ink.save();
  ink.translate(60, 184);
  ink.scale(.9, .9);
  ink.drawImage(plate, 0, 0, size, size);
  ink.globalCompositeOperation = 'source-over';
  inkblot(ink, path);
  ink.drawImage(stamp, 450, 463, 300, 274);

  // The wings use equal-distance samples. Preserve every original mark on top.
  ink.strokeStyle = '#fff8e4';
  ink.lineWidth = 20;
  ink.lineJoin = ink.lineCap = 'round';
  ink.beginPath();
  ink.moveTo(line[0].x, line[0].y);
  for (let i = 1; i < line.length; i++) ink.lineTo(line[i].x, line[i].y);
  ink.stroke();
  ink.drawImage(canvas, 0, 0);
  const end = line.at(-1);
  ink.strokeStyle = red;
  ink.lineWidth = 3;
  ink.beginPath();
  ink.arc(end.x, end.y, 18, 0, Math.PI * 2);
  ink.stroke();
  ink.restore();
}

async function makePrint(path, index, title, song, lyric) {
  const page = document.createElement('canvas');
  sheet = page;
  const label = download.querySelector('span');
  label.textContent = 'Preparando o pôster…';
  await Promise.all([paper, logo, plate, stamp].map(image => image.decode()));
  if (sheet !== page) return;

  page.width = 1800;
  page.height = 2250;
  const ink = page.getContext('2d', {alpha: false});
  ink.scale(1.5, 1.5);
  ink.fillStyle = '#fff9e9';
  ink.fillRect(0, 0, 1200, 1500);
  ink.globalCompositeOperation = 'multiply';
  ink.globalAlpha = .68;
  ink.fillStyle = ink.createPattern(paper, 'repeat');
  ink.fillRect(0, 0, 1200, 1500);
  ink.globalAlpha = 1;
  ink.drawImage(logo, 46, 39, 378, 143);

  const number = String(index + 1).padStart(2, '0');
  ink.textAlign = 'right';
  ink.fillStyle = red;
  ink.font = 'bold 25px monospace';
  ink.fillText(`ANTI-RASO   /   ${number}`, 1132, 82);
  ink.fillStyle = '#093c76';
  ink.font = 'italic 64px Georgia, serif';
  ink.fillText(title, 1132, 151);
  printDrawing(ink, path);
  ink.textAlign = 'center';
  ink.fillStyle = '#111c27';
  ink.font = 'italic 68px Georgia, serif';
  ink.fillText(`“${lyric}”`, 600, 1354, 1080);
  ink.font = 'bold 29px monospace';
  ink.fillStyle = '#093c76';
  ink.fillText(`HORNEY  /  ${song}`, 600, 1424);
  ink.strokeStyle = red;
  ink.lineWidth = 3;
  ink.beginPath();
  ink.moveTo(509, 1451);
  ink.quadraticCurveTo(611, 1442, 706, 1448);
  ink.lineTo(546, 1456);
  ink.stroke();

  page.toBlob(blob => {
    if (sheet !== page) return;
    sheet = null;
    if (!blob) {
      label.textContent = 'Não foi possível gerar o PNG.';
      return;
    }
    const url = URL.createObjectURL(blob);
    proof.alt = `${title}: seu traço em vermelho sobre o Olho e duas asas de tinta azul e preta.`;
    proof.src = url;
    proof.hidden = false;
    pad.hidden = true;
    download.href = url;
    download.download = `HORNEY-ANTI-RASO-${number}-${song}.png`;
    label.textContent = 'Baixar pôster (PNG)';
  }, 'image/png');
}

function finish() {
  if (line.length < 2 || !result.hidden) return;
  const {path, length} = resample(line, 96);
  const [index, title, text] = interpret(path, length);
  const track = tracks[index];
  const song = track.querySelector('.track').textContent;
  const heading = result.querySelector('h2');
  heading.textContent = title;
  result.querySelector('p').textContent = text;
  const trecho = window.versoHorney(track);
  result.querySelector('q').textContent = trecho;
  const link = result.querySelector('a.brush');
  link.href = track.href;
  link.querySelector('span').textContent = `Ouvir ${song}`;
  makePrint(path, index, title, song, trecho);
  studio.classList.add('done');
  result.hidden = false;
  canvas.tabIndex = -1;
  heading.focus({preventScroll: true});
  canvas.setAttribute('aria-hidden', 'true');
  reading.textContent = `${title}. ${text} HORNEY, ${song}: ${trecho}.`;
}
