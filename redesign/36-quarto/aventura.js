(() => {
  const room = document.querySelector('.room');
  const part = selector => room.querySelector(selector);
  const poster = part('.olho-poster');
  const headphones = part('.fone');
  const guitar = part('.guitarra');
  const door = part('.porta');
  const key = part('.chave');
  const pocket = part('.bolso');
  const status = part('.aviso');
  const scenes = { sacada: part('#sacada'), canto: part('#canto') };
  const doors = { sacada: door, canto: part('.pro-canto') };
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const pixels = (box, shapes) => `<svg viewBox="0 0 ${box}" shape-rendering="crispEdges" aria-hidden="true">${shapes}</svg>`;

  function illustration(name) {
    const image = new Image();
    image.alt = '';
    image.src = `${name}.webp?v=equilibrio`;
    return image;
  }

  const things = {
    chave: {
      name: 'Chave',
      hint: 'Chave selecionada. Clique na porta da sacada.',
      target: '.porta',
      art: pixels('13 5', '<path fill="#e8b04a" d="M1 0h3v1H1zM0 1h2v1H0zM3 1h2v1H3zM0 2h1v1H0zM4 2h9v1H4zM0 3h2v1H0zM3 3h2v1H3zM1 4h3v1H1zM10 3h1v2h-1zM12 3h1v1h-1z"/><path fill="#fff3b0" d="M1 0h2v1H1zM0 1h1v1H0zM6 2h3v1H6z"/><path fill="#a8742c" d="M3 3h2v1H3zM2 4h2v1H2zM10 4h1v1h-1z"/>'),
    },
    cogumelos: {
      name: 'Cogumelos mágicos',
      hint: 'Cogumelos selecionados. Clique no pufe.',
      target: '.pufe',
      art: illustration('cogumelos'),
    },
    baseado: {
      name: 'Baseado',
      hint: 'Baseado selecionado. Clique no pufe.',
      target: '.pufe',
      art: illustration('baseado'),
    },
  };
  const note = pixels('7 8', '<path fill="currentColor" d="M3 0h3v1h1v2H6V1H4v6H3zM1 5h2v3H1V7H0V6h1z"/>');

  const oracles = [
    'Antes de mandar “tanto faz”, lembra qual resposta tu tava torcendo pra receber.',
    'Da próxima vez que tu te olhar no espelho e ouvir uma crítica, tenta reconhecer a voz.',
    'Repara no que tentam te vender logo depois de te convencer que tem algo errado contigo.',
    'Tu lembra do beijo. Tenta lembrar também por que jurou que era o último.',
    'Quando alguém te disser que não quer nada sério, acredita. Mesmo que te dê a mão na rua.',
    'Põe no modo avião. Faz quanto tempo que tu não ouve um disco inteiro?',
    'Conta pra alguém como tu tá antes de chegar no ponto de não conseguir sair da cama.',
    'Se era sério, tira o “kkkk” do fim da mensagem.',
  ];
  // Open strings as MIDI notes; each chord is one fret per string.
  const strings = [40, 45, 50, 55, 59, 64];
  const chords = ['022000', 'x32010', '320003', 'xx0232'];

  const items = new Map();
  let selected;
  let quiet, audio, oracle = 0, strums = 0, keyFound = false;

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

  function select(item) {
    items.get(selected)?.setAttribute('aria-pressed', 'false');
    selected = item;
    room.toggleAttribute('data-usando', !!item);
    if (item) {
      items.get(item).setAttribute('aria-pressed', 'true');
      say(things[item].hint);
    } else {
      hush();
    }
  }

  room.addEventListener('click', event => {
    if (!selected) return;
    if (!event.target.closest('.stage, #canto .palco, .sacada-cena')) return;
    const target = event.target.closest('button, a, video');
    if (!target) return select();
    if (target.matches(things[selected].target) || target === door) return;
    event.stopPropagation();
    say('Não dá pra usar aqui. ' + things[selected].hint);
  }, true);

  // `from` is optional: the thing flies from that element into the pocket.
  function take(item, from) {
    if (items.has(item)) return;
    const { name, art } = things[item];
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', name);
    button.dataset.item = item;
    button.setAttribute('aria-pressed', 'false');
    if (typeof art === 'string') button.innerHTML = art;
    else button.append(art);
    button.addEventListener('click', () => select(selected === item ? undefined : item));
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
    if (selected !== item) return false;
    select();
    items.get(item).remove();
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

  [poster, headphones, guitar, door].forEach((target, i) => {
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

  const album = part('.album');
  const prints = [
    ['retrato-voz.webp', 'Duda no microfone'],
    ['retrato-guitarra.webp', 'Guitarra no palco'],
    ['retrato-palco.webp', 'Do lado de cá do palco'],
    ['retrato-plateia.webp', 'Na primeira fila'],
    ['../assets/sympla-rock-night.jpg', 'Rock Night · São Paulo'],
  ];
  let photo;
  function showPrint(index) {
    photo = (index + prints.length) % prints.length;
    const [src, caption] = prints[photo];
    const image = album.querySelector('img');
    image.alt = caption;
    image.src = src;
    album.querySelector('span').textContent = `${photo + 1}/${prints.length} · ${caption}`;
  }
  room.querySelectorAll('.retrato').forEach((button, i) => {
    button.addEventListener('click', () => {
      showPrint(i);
      album.showModal();
    });
  });
  part('.anterior').addEventListener('click', () => showPrint(photo - 1));
  part('.proxima').addEventListener('click', () => showPrint(photo + 1));
  part('.fechar').addEventListener('click', () => album.close());
  album.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') showPrint(photo - 1);
    if (event.key === 'ArrowRight') showPrint(photo + 1);
  });
  album.addEventListener('click', event => {
    if (event.target === album) album.close();
  });

  const tape = part('.fita');
  const recording = new Audio();
  recording.preload = 'none';
  recording.src = 'viagem.mp3';
  recording.addEventListener('play', () => tape.setAttribute('aria-pressed', 'true'));
  recording.addEventListener('pause', () => tape.setAttribute('aria-pressed', 'false'));
  tape.addEventListener('click', async () => {
    if (!recording.paused) {
      recording.pause();
      hush();
      return;
    }
    try {
      await recording.play();
      say('Lado B · OFF! (instrumental)');
    } catch (error) {
      if (error.name !== 'AbortError') say('A fita não tocou. Tenta de novo.');
    }
  });
  room.addEventListener('troca', () => recording.pause());
  addEventListener('pagehide', () => recording.pause());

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
    say('Você encontrou uma chave debaixo do fone');
  });

  key.addEventListener('click', () => {
    take('chave', key);
    key.hidden = true;
    headphones.focus({ preventScroll: true });
    ting();
    say('Chave no bolso. Selecione a chave e clique na porta.');
  });

  door.addEventListener('click', () => {
    if (!door.classList.contains('destrancada')) {
      if (!use('chave')) {
        tone(92, .09, 'square', .05);
        tone(80, .12, 'square', .05, .11);
        say('A porta pra sacada está trancada. Encontre a chave.');
        return;
      }
      door.classList.add('destrancada');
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
    if (selected) select();
    else go('quarto');
  });

  window.quarto = {
    say, take, use, go,
    has: item => items.has(item),
    art: item => things[item].art,
    get selected() { return selected; },
  };
})();
