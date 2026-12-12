(() => {
  const room = document.querySelector('.room');
  const part = selector => room.querySelector(selector);
  const poster = part('.olho-poster');
  const headphones = part('.fone');
  const guitar = part('.guitarra');
  const windowPane = part('.janela');
  const key = part('.chave');
  const pocket = part('.bolso');
  const status = part('.aviso');
  const scenes = { sacada: part('#sacada'), canto: part('#canto') };
  const doors = { sacada: windowPane, canto: part('.pro-canto') };
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const pixels = (box, shapes) => `<svg viewBox="0 0 ${box}" shape-rendering="crispEdges" aria-hidden="true">${shapes}</svg>`;

  const things = {
    chave: {
      name: 'Chave de latão',
      hint: 'Cabe no trinco da janela.',
      art: pixels('13 5', '<path fill="#e8b04a" d="M1 0h3v1H1zM0 1h2v1H0zM3 1h2v1H3zM0 2h1v1H0zM4 2h9v1H4zM0 3h2v1H0zM3 3h2v1H3zM1 4h3v1H1zM10 3h1v2h-1zM12 3h1v1h-1z"/><path fill="#fff3b0" d="M1 0h2v1H1zM0 1h1v1H0zM6 2h3v1H6z"/><path fill="#a8742c" d="M3 3h2v1H3zM2 4h2v1H2zM10 4h1v1h-1z"/>'),
    },
    cogumelos: {
      name: 'Cogumelos mágicos',
      hint: 'Senta no pufe pra comer os cogumelos.',
      art: pixels('15 11', '<path fill="#fff1bd" d="M4 5h2v3h1v3H3V8h1zM11 7h2v4h-3V9h1z"/><path fill="#aa498e" d="M0 4h10v2H0zM9 7h6v1H9z"/><path fill="#ff596e" d="M0 4h1V2h2V1h1V0h2v1h1v1h2v2h1v1H0z"/><path fill="#50ead7" d="M9 7V6h1V5h1V4h2v1h1v1h1v1z"/><path fill="#fffbd3" d="M4 1h2v1H4zM2 3h1v1H2zM7 3h1v1H7zM11 5h1v1h-1z"/>'),
    },
    baseado: {
      name: 'Baseado',
      hint: 'Pra fumar no pufe, lá no canto.',
      art: pixels('12 4', '<path fill="#fff1d0" d="M2 1h8v1H2z"/><path fill="#d9c09a" d="M0 1h2v1H0zM1 2h9v1H1z"/><path fill="#c88a58" d="M10 1h2v2h-2z"/>'),
    },
  };
  const note = pixels('7 8', '<path fill="currentColor" d="M3 0h3v1h1v2H6V1H4v6H3zM1 5h2v3H1V7H0V6h1z"/>');

  const oracles = [
    'Apaga a tela. Repara quem fica com fome.',
    'Se o espelho insistir que tu não mudou, pergunta pro rio.',
    'Diz enquanto dá pé. A maré não leva recado.',
    'Antes de pedir sorte no amor, olha quem sentou do teu lado.',
    'Lê a letra miúda. Tem pacto que se assina com o polegar.',
    'Quando o reflexo pedir socorro, estende a mão do teu lado do vidro.',
    'Não confunde pupila dilatada com sinal verde.',
    'Nunca promete “última vez” com a boca tão perto de outra.',
    'Antes de comprar a cura, confere a assinatura na receita e no veneno.',
    'Guarda a peça que sobrou. Pode ser que a foto da caixa esteja velha.',
  ];
  const locked = [
    'Trancada. O trinco é de latão, miudinho.',
    'Não cede. Falta uma chave pequena.',
    'Quem dorme de fone larga a chave por perto.',
  ];
  // Open strings as MIDI notes; each chord is one fret per string.
  const strings = [40, 45, 50, 55, 59, 64];
  const chords = ['022000', 'x32010', '320003', 'xx0232'];

  const items = new Map();
  let quiet, audio, oracle = 0, tries = 0, strums = 0, keyFound = false;

  function hush() {
    clearTimeout(quiet);
    status.classList.remove('fala');
    status.textContent = '';
  }

  function say(text) {
    clearTimeout(quiet);
    status.textContent = text;
    status.classList.add('fala');
    if (motion.matches) status.animate({ translate: ['0 .4em', '0 0'], opacity: [0, 1] }, 160);
    quiet = setTimeout(hush, 2400 + text.length * 50);
  }

  // `from` is optional: the thing flies from that element into the pocket.
  function take(item, from) {
    if (items.has(item)) return;
    const { name, hint, art } = things[item];
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', name);
    button.innerHTML = art;
    button.addEventListener('click', () => say(hint));
    pocket.append(button);
    items.set(item, button);
    if (!motion.matches) return;
    let start = 'scale(.2)';
    if (from) {
      const a = from.getBoundingClientRect();
      const b = button.getBoundingClientRect();
      start = `translate(${a.x + a.width / 2 - b.x - b.width / 2}px, ${a.y + a.height / 2 - b.y - b.height / 2}px) scale(.5)`;
    }
    button.animate(
      [{ transform: start }, { transform: 'scale(1.18)', offset: .8 }, { transform: 'none' }],
      { duration: from ? 460 : 260, easing: 'cubic-bezier(.3, .7, .3, 1)' },
    );
  }

  function use(item) {
    items.get(item)?.remove();
    return items.delete(item);
  }

  function go(scene) {
    const before = room.dataset.scene;
    if (scene === before) return;
    hush();
    room.dataset.scene = scene;
    for (const name in scenes) scenes[name].hidden = name !== scene;
    room.dispatchEvent(new CustomEvent('troca', { detail: scene }));
    const focus = scene === 'quarto' ? doors[before] : scenes[scene].querySelector('[data-voltar]');
    focus.focus({ preventScroll: true });
    if (motion.matches) room.animate({ opacity: [.25, 1] }, { duration: 300, easing: 'ease-out' });
  }

  function sound() {
    audio ??= new AudioContext();
    audio.resume();
    return audio;
  }

  function tone(frequency, length, type, volume, delay = 0) {
    const context = sound();
    const start = context.currentTime + delay;
    const oscillator = new OscillatorNode(context, { type, frequency });
    const gain = new GainNode(context);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(.001, start + length);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + length);
  }

  // Plucked strings: a burst of noise recirculates and loses its highs on every lap.
  function strum(chord, up) {
    const context = sound();
    const rate = context.sampleRate;
    const buffer = context.createBuffer(1, rate * 2.5, rate);
    const out = buffer.getChannelData(0);
    const notes = [...chord].flatMap((fret, i) => fret === 'x' ? [] : 440 * 2 ** ((strings[i] + +fret - 69) / 12));
    if (up) notes.reverse();
    notes.forEach((frequency, i) => {
      const loop = Float32Array.from({ length: Math.round(rate / frequency) }, () => Math.random() - .5);
      for (let at = Math.round(i * .024 * rate), k = 0; at < out.length; at++, k = (k + 1) % loop.length) {
        out[at] += loop[k] * .3;
        loop[k] = (loop[k] + loop[(k + 1) % loop.length]) * .497;
      }
    });
    const source = new AudioBufferSourceNode(context, { buffer });
    source.connect(context.destination);
    source.start();
  }

  function ting() {
    tone(1976, .5, 'triangle', .07);
    tone(2960, .35, 'sine', .04, .05);
  }

  [poster, headphones, guitar, windowPane].forEach((target, i) => {
    const glint = document.createElement('span');
    glint.className = 'lampejo';
    glint.style.animationDelay = `${2 + i * 1.7}s`;
    target.append(glint);
    target.addEventListener('click', () => target.classList.add('visto'), { once: true });
  });
  key.insertAdjacentHTML('beforeend', things.chave.art);
  for (const dialog of room.querySelectorAll('dialog')) dialog.addEventListener('beforetoggle', hush);

  poster.addEventListener('click', () => {
    poster.querySelector('horney-olho').piscar();
    if (motion.matches) poster.animate([
      { boxShadow: '0 0 0 0 #ffcf85aa' },
      { boxShadow: '0 0 26px 12px #ff8b5266', offset: .35 },
      { boxShadow: '0 0 40px 26px #ff8b5200' },
    ], 850);
    say(oracles[oracle++ % oracles.length]);
  });

  guitar.addEventListener('click', () => {
    strum(chords[strums % chords.length], strums % 2);
    if (++strums === chords.length) say('Quatro acordes. De madrugada isso vira música.');
    guitar.insertAdjacentHTML('beforeend', note);
    const flying = guitar.lastElementChild;
    flying.classList.add('nota');
    flying.style.setProperty('--vai', `${Math.round(Math.random() * 40 - 20)}px`);
    flying.addEventListener('animationend', () => flying.remove());
  });

  headphones.addEventListener('click', () => {
    if (keyFound) {
      say(key.hidden ? 'Só música.' : 'Pega a chave.');
      return;
    }
    keyFound = true;
    key.hidden = false;
    ting();
    say('Uma chave de latão.');
  });

  key.addEventListener('click', () => {
    take('chave', key);
    key.hidden = true;
    headphones.focus({ preventScroll: true });
    ting();
    hush();
    status.textContent = 'Chave no bolso.';
  });

  windowPane.addEventListener('click', () => {
    if (!windowPane.classList.contains('destrancada')) {
      if (!use('chave')) {
        tone(92, .09, 'square', .05);
        tone(80, .12, 'square', .05, .11);
        say(locked[Math.min(tries++, locked.length - 1)]);
        return;
      }
      windowPane.classList.add('destrancada');
      tone(1400, .03, 'square', .05);
      tone(700, .08, 'square', .06, .06);
    }
    go('sacada');
  });

  doors.canto.addEventListener('click', () => go('canto'));
  room.addEventListener('click', event => {
    if (event.target.closest('[data-voltar]')) go('quarto');
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.defaultPrevented || event.target.closest('dialog')) return;
    go('quarto');
  });

  window.quarto = { say, has: item => items.has(item), take, use, go };
})();
