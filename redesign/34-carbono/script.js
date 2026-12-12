(() => {
  const prova = document.querySelector('.prova');
  const arte = document.querySelector('.arte');
  const trilho = document.querySelector('.trilho');
  const marcas = [...trilho.querySelectorAll('button')];
  const faixas = document.querySelectorAll('.musicas a');
  const convite = document.querySelector('.convite');
  const leitura = document.querySelector('[data-oraculo-result]');
  const verso = leitura.querySelector('q');
  const ouvir = leitura.querySelector('a');
  const baixar = document.querySelector('#baixar');
  const aviso = document.querySelector('#aviso');
  const papel = new Image();
  papel.src = 'fibra.webp';

  // Coordenadas em frações da área impressa. A lâmina é mais estreita que o papel.
  const largura = 1380 / 1800;
  const altura = .9;
  const registros = [
    { x: -.119, y: .018, angulo: -3.8 },
    { x: -.04, y: -.012, angulo: 2.9 },
    { x: .04, y: .014, angulo: -3 },
    { x: .119, y: -.005, angulo: 3.9 }
  ];
  const centro = { x: 0, y: 0, angulo: -2.5 };
  let matriz = centro;
  let indice = -1;
  let gesto;
  let arrastou = false;

  function mover(posicao, { x, y, angulo }) {
    prova.style.setProperty('--marca', `${12.5 + 25 * posicao}%`);
    prova.style.setProperty('--x', `${100 * x / largura}%`);
    prova.style.setProperty('--y', `${100 * y / altura}%`);
    prova.style.setProperty('--angulo', `${angulo}deg`);
  }

  function escolher(i, desvio = 0) {
    indice = i;
    const registro = registros[i];
    // O Olho encaixa na marca, mas o ponto de soltura fica impresso na segunda cor.
    matriz = {
      x: registro.x + desvio * .009,
      y: registro.y + desvio * .006,
      angulo: registro.angulo + desvio * 1.25
    };
    mover(i, matriz);
    marcas.forEach((botao, n) => botao.setAttribute('aria-pressed', n === i));
    const faixa = faixas[i];
    const titulo = faixa.querySelector('b').textContent;
    verso.textContent = window.versoHorney(faixa);
    ouvir.href = faixa.href;
    ouvir.querySelector('span').textContent = titulo;
    ouvir.setAttribute('aria-label', `Ouvir ${titulo} no Spotify`);
    aviso.textContent = '';
    convite.hidden = true;
    leitura.hidden = false;
  }

  function restaurar() {
    mover(indice === -1 ? 1.5 : indice, matriz);
  }

  document.querySelector('[data-oraculo-reset]').addEventListener('click', () => {
    indice = -1;
    matriz = centro;
    restaurar();
    marcas.forEach(botao => botao.setAttribute('aria-pressed', 'false'));
    leitura.hidden = true;
    convite.hidden = false;
    arte.focus({ preventScroll: true });
  });

  function teclado(evento) {
    const proximos = {
      ArrowRight: indice === -1 ? 2 : (indice + 1) % 4,
      ArrowLeft: indice === -1 ? 1 : (indice + 3) % 4,
      Home: 0,
      End: 3
    };
    if (!Object.hasOwn(proximos, evento.key)) return;
    evento.preventDefault();
    const i = proximos[evento.key];
    if (evento.currentTarget === trilho) marcas[i].focus({ preventScroll: true });
    escolher(i);
  }

  function iniciar(evento) {
    if (!evento.isPrimary || evento.button !== 0 || gesto) return;
    const alvo = evento.target.closest('button') || evento.currentTarget;
    alvo.setPointerCapture(evento.pointerId);
    arrastou = false;
    const caixa = evento.currentTarget.getBoundingClientRect();
    gesto = {
      id: evento.pointerId, x: evento.clientX, y: evento.clientY,
      inicio: indice === -1 ? 1.5 : indice,
      largura: caixa.width, esquerda: caixa.left, sobreArte: alvo === arte
    };
  }

  function deslizar(evento) {
    if (evento.pointerId !== gesto?.id) return;
    const dx = evento.clientX - gesto.x;
    if (!arrastou && Math.abs(dx) < 4) return;
    arrastou = true;
    prova.classList.add('arrastando');
    const posicao = gesto.sobreArte
      ? gesto.inicio + dx / (gesto.largura * .079)
      : (evento.clientX - gesto.esquerda) * 4 / gesto.largura - .5;
    gesto.posicao = Math.max(0, Math.min(3, posicao));
    const i = Math.min(2, Math.floor(gesto.posicao));
    const t = gesto.posicao - i;
    const entre = chave => registros[i][chave] * (1 - t) + registros[i + 1][chave] * t;
    gesto.desvio = Math.max(-1, Math.min(1, (evento.clientY - gesto.y) / 65));
    mover(gesto.posicao, { x: entre('x'), y: entre('y') + .006 * gesto.desvio, angulo: entre('angulo') + 1.25 * gesto.desvio });
  }

  function soltar(evento) {
    if (evento.pointerId !== gesto?.id) return;
    prova.classList.remove('arrastando');
    if (arrastou && evento.type === 'pointerup') {
      const i = Math.round(gesto.posicao);
      escolher(i, gesto.posicao - i + gesto.desvio * .5);
    } else {
      restaurar();
    }
    gesto = null;
  }

  for (const superficie of [arte, trilho]) {
    superficie.addEventListener('keydown', teclado);
    superficie.addEventListener('pointerdown', iniciar);
    superficie.addEventListener('pointermove', deslizar);
    superficie.addEventListener('pointerup', soltar);
    superficie.addEventListener('pointercancel', soltar);
    superficie.addEventListener('lostpointercapture', soltar);
  }

  arte.addEventListener('click', evento => {
    if (!evento.detail || !arrastou) escolher((indice + 1) % 4);
  });
  marcas.forEach((botao, i) => botao.addEventListener('click', evento => {
    if (evento.detail && arrastou) return;
    const caixa = botao.getBoundingClientRect();
    const desvio = evento.detail ? 2 * (evento.clientX - caixa.left) / caixa.width - 1 : 0;
    escolher(i, desvio);
  }));

  const logo = document.querySelector('#logo');
  const carimbo = document.querySelector('#carimbo');
  const grafite = document.querySelector('#preto');
  const ferrugem = document.querySelector('#laranja');

  function imprimir({ x, y, angulo }, numero, titulo, frase) {
    const tela = document.createElement('canvas');
    tela.width = 1800;
    tela.height = 2250;
    const ctx = tela.getContext('2d');
    ctx.fillStyle = ctx.createPattern(papel, 'repeat');
    ctx.fillRect(0, 0, tela.width, tela.height);
    ctx.globalCompositeOperation = 'multiply';
    function passagem(imagem, cx, cy, graus, w, h) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(graus * Math.PI / 180);
      ctx.drawImage(imagem, -w / 2, -h / 2, w, h);
      ctx.restore();
    }
    passagem(logo, 515, 208, -2, 784, 315);
    passagem(carimbo, 1375, 210, -7, 554, 134);
    passagem(ferrugem, 900 + x * 1800, 1140 + y * 1500, angulo, largura * 1800, altura * 1500);
    passagem(grafite, 900, 1140, 0, 1800, 1500);
    ctx.fillStyle = '#151512';
    ctx.fillRect(100, 1890, 1600, 4);
    ctx.font = 'bold 94px Arial, sans-serif';
    ctx.fillText(`“${frase}”`, 100, 2035, 1600);
    ctx.font = 'bold 46px monospace';
    ctx.fillText(`HORNEY / ${titulo}`, 100, 2144);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#b0380b';
    ctx.fillText(`0${numero} / 04`, 1700, 2144);
    return tela;
  }

  baixar.addEventListener('click', async () => {
    const numero = indice + 1;
    const registro = matriz;
    const titulo = ouvir.querySelector('span').textContent;
    const frase = verso.textContent;
    baixar.disabled = true;
    aviso.textContent = '';
    try {
      await Promise.all([papel, logo, carimbo, grafite, ferrugem].map(imagem => imagem.decode()));
      const tela = imprimir(registro, numero, titulo, frase);
      const png = await new Promise(resolve => tela.toBlob(resolve, 'image/png'));
      if (!png) {
        aviso.textContent = 'Não foi possível gerar o PNG. Tente de novo.';
        return;
      }
      const arquivo = document.createElement('a');
      arquivo.download = `horney-anti-raso-0${numero}.png`;
      arquivo.href = URL.createObjectURL(png);
      arquivo.click();
      setTimeout(() => URL.revokeObjectURL(arquivo.href), 30000);
    } catch (erro) {
      if (!(erro instanceof DOMException)) throw erro;
      aviso.textContent = 'Não foi possível carregar as imagens da estampa. Recarregue a página e tente de novo.';
    } finally {
      baixar.disabled = false;
    }
  });
})();
