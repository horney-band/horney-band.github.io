(() => {
  const room = document.querySelector('.room');
  const cena = room.querySelector('#sacada');
  const { quarto } = window;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const pixels = (box, shapes) => `<svg viewBox="0 0 ${box}" shape-rendering="crispEdges" aria-hidden="true">${shapes}</svg>`;
  const icone = d => pixels('8 8', `<path fill="currentColor" d="${d}"/>`);
  const falante = 'M0 3h2v2H0zM2 2h1v4H2zM3 1h1v6H3z';
  const icones = {
    tocar: 'M1 0h2v1h2v1h1v1h1v2H6v1H5v1H3v1H1z',
    pausar: 'M1 0h2v8H1zM5 0h2v8H5z',
    som: `${falante}M5 3h1v2H5zM7 2h1v4H7z`,
    mudo: `${falante}M5 2h1v1H5zM7 2h1v1H7zM6 3h1v2H6zM5 5h1v1H5zM7 5h1v1H7z`,
  };

  // Letras de 3×5 pixels para o cabeçalho do jornal.
  const letras = { A: '.#.#.#####.##.#', V: '#.##.##.##.#.#.', E: '####..##.#..###', R: '##.#.###.#.##.#', D: '##.#.##.##.###.' };
  const manchete = [...'A VERDADE'].map((letra, i) => [...letras[letra] ?? ''].map((ponto, j) =>
    ponto === '#' ? `M${2 + i * 4 + j % 3} ${3 + (j / 3 | 0)}h1v1h-1z` : '').join('')).join('');
  const jornal = `<svg viewBox="0 0 80 64" aria-hidden="true">
    <path fill="#211426" d="M0 5 80 1 78 62 3 64Z"/>
    <path fill="#b47b68" d="M1 3 77 1 79 59 3 61Z"/>
    <path fill="#ffe0ac" d="M1 1 39 3 77 0 78 55 39 58 3 56Z"/>
    <path fill="#be886d" opacity=".45" d="M39 3 77 0 78 55 39 58Z"/>
    <path fill="#a5363a" transform="scale(2)" d="${manchete}"/>
    <path stroke="#703b46" d="M6 19H73M6 51H72M39 23V48"/>
    <path fill="#55304a" d="M6 23H35V47H6Z"/>
    <circle cx="23" cy="34" r="7" fill="#ff9962"/>
    <path fill="#282039" d="M6 38 14 32 24 40 30 35 35 39V47H6Z"/>
    <path stroke="#714451" stroke-width="1.6" d="M43 24H72M43 28H70M43 32H72M43 36H65M43 40H72M43 44H56"/>
    <path fill="#ffeabc" d="M67 56 78 45 78 55Z"/>
  </svg>`;
  const cinzeiro = `<svg viewBox="0 0 60 52" aria-hidden="true">
    <ellipse cx="28" cy="46" rx="28" ry="5" fill="#170f24" opacity=".6"/>
    <path fill="#30203c" stroke="#160e24" d="M5 34 9 44Q30 51 51 44L55 34Z"/>
    <path fill="none" stroke="#88536a" d="M8 37 12 43 20 45M53 36 50 43 43 45"/>
    <ellipse cx="30" cy="34" rx="25" ry="6.5" fill="#956478" stroke="#ffc68e"/>
    <ellipse cx="30" cy="34" rx="20" ry="4.5" fill="#231930"/>
    <path stroke="#ae8790" stroke-width="2" d="M21 35H26M16 33H19M32 36H37"/>
  </svg>`;
  // Lâmpadas do varal que cintilam, em pixels da arte.
  const luzes = [[404, 46], [481, 72], [557, 51], [638, 19], [715, 40], [793, 26], [911, 28], [987, 57], [1066, 62], [1141, 44], [1274, 39]];

  cena.innerHTML = `
    <h2 class="sr">Sacada</h2>
    <button class="sacada-voltar" type="button" data-voltar aria-label="Voltar ao quarto"><span aria-hidden="true">←</span> Quarto</button>
    <div class="sacada-espera">
      <p role="status">Abrindo a sacada…</p>
      <button type="button" hidden>Tentar de novo</button>
    </div>
    <div class="sacada-filme" role="group" aria-label="OFF! na sacada, pt. 15">
      <div class="sacada-barra">
        <button class="sacada-tocar" type="button" aria-label="Tocar">${icone(icones.tocar)}</button>
        <input class="sacada-linha" type="range" min="0" max="1" step="1" value="0" aria-label="Posição no vídeo">
        <button class="sacada-som" type="button" aria-label="Desligar o som">${icone(icones.som)}</button>
      </div>
    </div>
    <a class="sacada-fonte" href="https://www.instagram.com/horney.band/reel/DUoblOREhz2/" target="_blank" rel="noopener" aria-label="Reel original de @horney.band no Instagram">@horney.band <span aria-hidden="true">↗</span></a>
    <div class="sacada-cena">
      <img class="sacada-arte" src="/redesign/36-quarto/sacada.webp" width="1600" height="540" loading="lazy" alt="Vista do 22º andar ao entardecer: prédios acesos, varal de luzinhas, vasos de planta e uma gata preta no parapeito.">
      <video playsinline aria-label="A HORNEY toca um verso de OFF! na sacada."></video>
      <img class="sacada-varal" src="/redesign/36-quarto/varal.webp?v=luzes" width="1600" height="250" loading="lazy" alt="">
      <div class="sacada-luzes" aria-hidden="true">${luzes.map(([x, y], i) => `<i style="--x:${x};--y:${y};animation-delay:${i * -.7}s"></i>`).join('')}</div>
      <button class="sacada-jornal" type="button" aria-label="Jornal A Verdade">${jornal}</button>
      <button class="sacada-vizinho" type="button" aria-label="Luz do vizinho" aria-pressed="true"></button>
      <button class="sacada-cinzeiro" type="button" aria-label="Cinzeiro com um baseado enrolado">${cinzeiro}<img class="sacada-baseado" src="/redesign/36-quarto/baseado.webp?v=equilibrio" alt=""><span class="sacada-brilho"></span></button>
      <button class="sacada-gato" type="button" aria-label="Gata preta"><img src="/redesign/36-quarto/gata.webp" loading="lazy" alt=""><i></i><i></i></button>
    </div>`;

  const part = selector => cena.querySelector(selector);
  const filme = part('.sacada-filme');
  const video = part('video');
  const tocar = part('.sacada-tocar');
  const linha = part('.sacada-linha');
  const som = part('.sacada-som');
  const papel = part('.sacada-jornal');
  const vizinho = part('.sacada-vizinho');
  const cinza = part('.sacada-cinzeiro');
  const gato = part('.sacada-gato');
  const espera = part('.sacada-espera p');
  const tentar = part('.sacada-espera button');
  const imagens = [...cena.querySelectorAll('.sacada-cena img')];
  let entrada = 0;

  const relogio = tempo => `${tempo / 60 | 0}:${String(tempo % 60 | 0).padStart(2, '0')}`;
  const pintar = () => linha.style.setProperty('--p', `${linha.value / linha.max * 100}%`);
  // Sem gesto o navegador recusa tocar com som; o botão de tocar fica à espera.
  const toca = () => video.play().catch(() => {});
  const alternar = () => video.paused || video.ended ? toca() : video.pause();

  function estado() {
    const tocando = !video.paused && !video.ended;
    filme.toggleAttribute('data-tocando', tocando);
    tocar.setAttribute('aria-label', tocando ? 'Pausar' : 'Tocar');
    tocar.querySelector('path').setAttribute('d', tocando ? icones.pausar : icones.tocar);
  }

  ['play', 'pause', 'ended'].forEach(tipo => video.addEventListener(tipo, estado));
  video.addEventListener('durationchange', () => { linha.max = video.duration; });
  video.addEventListener('timeupdate', () => {
    linha.value = video.currentTime;
    linha.setAttribute('aria-valuetext', `${relogio(video.currentTime)} de ${relogio(video.duration)}`);
    pintar();
  });
  video.addEventListener('volumechange', () => {
    som.setAttribute('aria-label', video.muted ? 'Ligar o som' : 'Desligar o som');
    som.querySelector('path').setAttribute('d', video.muted ? icones.mudo : icones.som);
  });
  video.addEventListener('click', alternar);
  tocar.addEventListener('click', alternar);
  som.addEventListener('click', () => { video.muted = !video.muted; });
  linha.addEventListener('input', () => {
    video.currentTime = linha.value;
    pintar();
  });

  async function entrar() {
    const vez = ++entrada;
    if (!video.src) video.src = '/redesign/36-quarto/sacada-sol.mp4#t=0.1';
    if (quarto.has('baseado')) esvaziar();
    if (cena.classList.contains('pronta')) return toca();

    tentar.hidden = true;
    espera.textContent = 'Abrindo a sacada…';
    try {
      await Promise.all(imagens.map(imagem => {
        imagem.loading = 'eager';
        return imagem.decode();
      }));
    } catch {
      if (vez !== entrada) return;
      espera.textContent = 'A sacada não carregou.';
      tentar.hidden = false;
      return;
    }
    if (vez !== entrada) return;
    cena.classList.add('pronta');
    // Paint the entire panorama once before the first frame can play.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (vez === entrada && !document.hidden) toca();
    }));
  }

  tentar.addEventListener('click', () => {
    for (const imagem of imagens) {
      if (imagem.complete && !imagem.naturalWidth) imagem.src = imagem.src;
    }
    entrar();
  });

  function esvaziar() {
    cinza.dataset.vazio = '';
    cinza.setAttribute('aria-label', 'Cinzeiro vazio');
  }

  const mexer = (alvo, quadros, duration) => calmo.matches || alvo.animate(quadros, { duration, easing: 'steps(6)' });
  const roda = falas => {
    let vez = 0;
    return () => quarto.say(falas[vez++ % falas.length]);
  };
  const miar = roda([
    'Miau.',
    'Ela lembra do Madrugadão da HORNEY: jam de composição às 4h.',
    'Ronrona no tempo de OFF!.',
  ]);
  const ler = roda([
    'A VERDADE, o jornal do reel. Manchete: “Tua distração dá lucro.”',
    'É disso que OFF! fala: distração virou negócio.',
    'Página 2: banda de Joinville, nascida em 2018, se muda pra São Paulo em 2025.',
  ]);

  gato.addEventListener('click', () => {
    for (const olho of gato.querySelectorAll('i')) {
      mexer(olho, { transform: ['scaleY(1)', 'scaleY(3)', 'scaleY(1)'], backgroundColor: ['#fffbd3', '#fffbd3', '#ffcc7600'] }, 620);
    }
    miar();
  });
  papel.addEventListener('click', () => {
    mexer(papel, { transform: ['none', 'translateY(-8%) rotate(-4deg)', 'none'] }, 280);
    ler();
  });
  vizinho.addEventListener('click', () => {
    const acesa = vizinho.getAttribute('aria-pressed') === 'false';
    vizinho.setAttribute('aria-pressed', acesa);
    quarto.say(acesa ? 'Acendeu de novo. No reel, os vizinhos também aparecem.' : 'O vizinho apagou a luz. Continua ouvindo.');
  });
  cinza.addEventListener('click', () => {
    if ('vazio' in cinza.dataset) {
      quarto.say('Só cinza. O pufe te espera.');
      return;
    }
    quarto.take('baseado', cinza);
    esvaziar();
    quarto.say('Baseado no bolso. Selecione o baseado e clique no pufe.');
  });

  room.addEventListener('troca', event => {
    if (event.detail === 'sacada') return entrar();
    entrada++;
    video.pause();
  });
  if (room.dataset.scene === 'sacada') entrar();
})();
