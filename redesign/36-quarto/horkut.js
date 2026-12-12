(() => {
  const dialogo = document.getElementById('horkut');
  const notebook = document.querySelector('.room .notebook');
  const CHAVE = 'horney:quarto:horkut';
  const EU = 'anti-raso';

  // Fotos e recortes repetem os quatro amigos desenhados na tela do quarto.
  const AMIGOS = {
    horney: {
      nome: 'HORNEY', linha: 'rock alternativo',
      img: 'ig-post-1.jpg', corte: '150%', pos: '50% 100%',
      eu: '“Ser anti-raso é ser profundo ao ponto de não ser tão fácil de controlar.” — Duda',
      campos: [['cidade natal', 'Joinville, SC · 2018'], ['mora em', 'São Paulo · desde 2025'], ['humor', 'ANTI-RASO']],
      link: ['perfil completo ↗', '/redesign/13-horkut/'],
    },
    off: {
      nome: 'OFF!', linha: 'ausente',
      img: 'ig-post-2.jpg', corte: '150%', pos: '30% 30%',
      eu: 'Tua distração vira dólar. Eu desligo.',
      campos: [['status', 'ausente'], ['paixões', 'sacada, pt. 15'], ['odeio', 'notificação']],
      link: ['ouvir OFF! ↗', 'https://open.spotify.com/track/7KteAUfbNB4CtxnbMudBad'],
    },
    madrugadao: {
      nome: 'Madrugadão', linha: 'online às 04:00',
      img: 'ig-post-3.jpg', corte: 'auto 200%', pos: '0% 30%',
      eu: 'Jam das quatro da manhã. Entro sem bater, saio com música.',
      campos: [['horário', '04:00'], ['paixões', 'café frio, refrão novo'], ['odeio', 'despertador']],
    },
    vizinha: {
      nome: 'Vizinha', linha: 'ao lado da sacada',
      img: 'ig-post-4.jpg', corte: '140%', pos: '0% 0%',
      eu: 'Reclamei na pt. 1. Na pt. 15 já cantava junto.',
      campos: [['lendo', 'A Verdade'], ['paixões', 'silêncio depois das 22h'], ['humor', 'decorando o refrão']],
    },
  };
  const ids = Object.keys(AMIGOS);
  const RECADOS = [
    { de: 'vizinha', quando: 'ontem', texto: 'OFF! na sacada de novo? Aumenta. Já sei o refrão.' },
    { de: 'madrugadao', quando: '04:00', texto: 'Cadê a chave da sacada? Já olhou debaixo do fone?' },
  ];
  const SORTES = [
    'desligue.',
    'notificação não é recado.',
    'às 4h a música acha quem tá acordado.',
    'vizinho que reclama já decorou a letra.',
    'match bom aguenta silêncio.',
  ];
  const HUMORES = ['anti-raso', 'OFF!', 'mergulhando', 'quebrando a cabeça', 'romântica'];

  // meus: recados que eu deixei, por amigo. Mora só neste navegador.
  const estado = { lidos: false, humor: 0, fa: [], meus: {} };
  try {
    Object.assign(estado, JSON.parse(localStorage.getItem(CHAVE)));
  } catch {}
  let sorte = 0;
  let fora = false;

  function guardar() {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(estado));
    } catch {}
  }

  function el(tag, props, ...filhos) {
    const no = document.createElement(tag);
    for (const k in props) {
      if (k in no) no[k] = props[k];
      else no.setAttribute(k, props[k]);
    }
    no.append(...filhos.filter(Boolean));
    return no;
  }

  const botao = (props, ...filhos) => el('button', { type: 'button', ...props }, ...filhos);
  const ligar = (texto, destino) => botao({ className: 'hk-link', 'data-ir': destino }, texto);
  const foto = ({ img, corte = 'cover', pos = '50%' }) => el('span', {
    className: 'hk-av',
    'aria-hidden': 'true',
    style: `background-image:url(/redesign/assets/${img});background-size:${corte};background-position:${pos}`,
  });
  const campos = pares => el('dl', { className: 'hk-campos' },
    ...pares.map(([nome, valor]) => el('div', null, el('dt', null, nome), el('dd', null, valor))));
  const trocavel = (qual, texto) => botao({ className: 'hk-troca', 'data-troca': qual },
    el('span', { className: 'hk-vira' }, texto),
    el('span', { className: 'sr' }, ', trocar'),
    el('span', { 'aria-hidden': 'true' }, '↻'));
  const meu = texto => el('li', null,
    el('span', null, el('b', null, `${EU}: `), texto),
    botao({ className: 'hk-link', 'data-apagar': '' }, 'apagar'));
  const meus = id => el('ul', { className: 'hk-meus', 'data-de': id }, ...(estado.meus[id] || []).map(meu));
  const escrever = (id, hidden) => el('form', { className: 'hk-form', 'data-para': id, autocomplete: 'off', hidden },
    el('input', {
      type: 'text', maxLength: 140, enterKeyHint: 'send',
      placeholder: 'escreve um recado', 'aria-label': `Recado para ${AMIGOS[id].nome}`,
    }),
    el('button', { className: 'hk-botao hk-vai' }, 'enviar'));

  const vistas = {
    inicio: () => [
      el('section', { className: 'hk-caixa hk-miolo' },
        el('h2', { className: 'hk-oi', tabIndex: -1 }, `oi, ${EU}!`),
        el('p', null, ligar(`${RECADOS.length} recados`, 'recados'), ' · ', ligar(`${ids.length} amigos`, 'amigos')),
        el('p', { className: 'hk-sorte' }, 'sorte de hoje: ', trocavel('sorte', SORTES[sorte]))),
      el('section', { className: 'hk-caixa' },
        el('h3', { className: 'hk-cab' }, `meus amigos (${ids.length})`),
        el('div', { className: 'hk-miolo hk-grade' }, ...ids.map(id =>
          botao({ className: 'hk-amigo', 'data-ir': `amigo:${id}` }, foto(AMIGOS[id]), AMIGOS[id].nome)))),
    ],
    perfil: () => [
      el('section', { className: 'hk-caixa' },
        el('h2', { className: 'hk-cab', tabIndex: -1 }, EU),
        campos([
          ['quem sou eu', 'Não fico na superfície.'],
          ['relacionamento', 'saí dos apps'],
          ['humor', trocavel('humor', HUMORES[estado.humor])],
          ['cidade', 'Joinville, SC'],
          ['paixões', 'OFF! na sacada, Madrugadão, vizinho que canta junto'],
        ])),
    ],
    recados: () => [
      el('section', { className: 'hk-caixa' },
        el('h2', { className: 'hk-cab', tabIndex: -1 }, `meus recados (${RECADOS.length})`),
        el('ul', { className: 'hk-lista' }, ...RECADOS.map(({ de, quando, texto }) =>
          el('li', { className: 'hk-recado' },
            foto(AMIGOS[de]),
            el('div', null,
              el('p', null, ligar(AMIGOS[de].nome, `amigo:${de}`), el('span', { className: 'hk-quando' }, ` · ${quando}`)),
              el('p', null, texto),
              meus(de),
              botao({ className: 'hk-link', 'data-responder': '', 'aria-expanded': 'false' }, 'responder'),
              escrever(de, true)))))),
    ],
    amigos: () => [
      el('section', { className: 'hk-caixa' },
        el('h2', { className: 'hk-cab', tabIndex: -1 }, `meus amigos (${ids.length})`),
        el('ul', { className: 'hk-lista' }, ...ids.map(id => el('li', null,
          botao({ className: 'hk-fila', 'data-ir': `amigo:${id}` },
            foto(AMIGOS[id]),
            el('span', null, el('b', null, AMIGOS[id].nome), el('small', null, AMIGOS[id].linha)),
            estado.fa.includes(id) && el('span', { className: 'hk-estrela' },
              el('span', { 'aria-hidden': 'true' }, '★'), el('span', { className: 'sr' }, 'sou fã'))))))),
    ],
    amigo: id => {
      const amigo = AMIGOS[id];
      return [
        el('section', { className: 'hk-caixa hk-miolo' },
          el('div', { className: 'hk-ficha' },
            foto(amigo),
            el('div', null, el('h2', { tabIndex: -1 }, amigo.nome), el('p', { className: 'hk-quando' }, amigo.linha)),
            botao({ className: 'hk-botao', 'data-fa': id, 'aria-pressed': String(estado.fa.includes(id)) },
              el('span', { className: 'hk-estrela', 'aria-hidden': 'true' }, '★'), 'fã')),
          el('p', { className: 'hk-sou' }, amigo.eu),
          campos(amigo.campos),
          amigo.link && el('p', null,
            el('a', { className: 'hk-link', href: amigo.link[1], target: '_blank', rel: 'noopener' }, amigo.link[0]))),
        el('section', { className: 'hk-caixa' },
          el('h3', { className: 'hk-cab' }, `recados pra ${amigo.nome}`),
          el('div', { className: 'hk-miolo' }, meus(id), escrever(id, false))),
      ];
    },
  };

  const novo = el('b', { className: 'hk-novo', hidden: estado.lidos }, String(RECADOS.length));
  const abas = [
    botao({ className: 'hk-aba', 'data-ir': 'inicio' }, 'início'),
    botao({ className: 'hk-aba', 'data-ir': 'recados' }, 'recados', novo),
    botao({ className: 'hk-aba', 'data-ir': 'amigos' }, 'amigos'),
  ];
  const meuHumor = el('span', null, HUMORES[estado.humor]);
  const vista = el('div', { className: 'hk-vista' });
  const aviso = el('p', { className: 'sr', role: 'status' });

  dialogo.setAttribute('aria-label', `horkut de ${EU}`);
  notebook.setAttribute('aria-haspopup', 'dialog');
  dialogo.append(el('div', { className: 'hk-tela' },
    el('div', { className: 'hk-aro' },
      botao({ className: 'hk-fechar', 'data-sair': '', 'aria-label': 'Fechar o notebook' },
        'Fechar ', el('span', { 'aria-hidden': 'true' }, '×'))),
    el('div', { className: 'hk-pagina' },
      el('div', { className: 'hk-topo' },
        el('span', { className: 'hk-logo', 'aria-hidden': 'true' },
          'h', el('img', { src: '/redesign/assets/eye-sun.png', alt: '', width: 300, height: 300 }), 'rkut'),
        el('nav', { 'aria-label': 'horkut' }, ...abas),
        botao({ className: 'hk-sair', 'data-sair': '' }, 'sair')),
      el('div', { className: 'hk-corpo' },
        el('div', { className: 'hk-caixa hk-eu' },
          botao({ className: 'hk-meu', 'data-ir': 'perfil', 'aria-label': `${EU}, meu perfil` },
            foto({ img: 'cover-anti-raso.jpg' }), EU),
          el('p', { className: 'hk-humor' }, 'humor: ', meuHumor)),
        vista),
      aviso)));

  function ir(destino) {
    const [nome, id] = destino.split(':');
    vista.replaceChildren(...vistas[nome](id));
    for (const aba of abas) {
      if (aba.dataset.ir === (id ? 'amigos' : nome)) aba.setAttribute('aria-current', 'page');
      else aba.removeAttribute('aria-current');
    }
    vista.scrollTop = 0;
    vista.querySelector('h2').focus({ preventScroll: true });
    if (nome === 'recados' && !estado.lidos) {
      estado.lidos = novo.hidden = true;
      guardar();
    }
  }

  function trocar(alvo) {
    const humor = alvo.dataset.troca === 'humor';
    const lista = humor ? HUMORES : SORTES;
    const i = ((humor ? estado.humor : sorte) + 1) % lista.length;
    alvo.firstChild.replaceWith(el('span', { className: 'hk-vira' }, lista[i]));
    aviso.textContent = lista[i];
    if (humor) {
      estado.humor = i;
      meuHumor.textContent = lista[i];
      guardar();
    } else sorte = i;
  }

  function abrir() {
    dialogo.showModal();
    // O notebook é a origem do zoom; offsetWidth ignora a animação em curso.
    const { left, top, width, height } = notebook.getBoundingClientRect();
    const { clientWidth, clientHeight } = document.documentElement;
    dialogo.style.setProperty('--hk-ox', `${left + width / 2 - (clientWidth - dialogo.offsetWidth) / 2}px`);
    dialogo.style.setProperty('--hk-oy', `${top + height / 2 - (clientHeight - dialogo.offsetHeight) / 2}px`);
    ir('inicio');
  }

  function fechar() {
    dialogo.classList.add('hk-fechando');
    if (getComputedStyle(dialogo).animationName === 'none') dialogo.close();
  }

  notebook.addEventListener('click', abrir);
  dialogo.addEventListener('animationend', event => {
    if (event.animationName === 'hk-fecha') dialogo.close();
  });
  dialogo.addEventListener('close', () => {
    dialogo.classList.remove('hk-fechando');
    notebook.focus({ preventScroll: true });
  });
  dialogo.addEventListener('cancel', event => {
    event.preventDefault();
    fechar();
  });
  // Só fecha se o toque começou e terminou fora da tela: arrastar uma seleção pra fora não conta.
  dialogo.addEventListener('pointerdown', event => {
    fora = event.target === dialogo;
  });
  dialogo.addEventListener('click', ({ target }) => {
    if (target === dialogo) {
      if (fora) fechar();
      return;
    }
    const alvo = target.closest('button');
    if (!alvo) return;
    const dados = alvo.dataset;
    if ('sair' in dados) fechar();
    else if (dados.ir) ir(dados.ir);
    else if (dados.troca) trocar(alvo);
    else if (dados.fa) {
      const i = estado.fa.indexOf(dados.fa);
      if (i < 0) estado.fa.push(dados.fa);
      else estado.fa.splice(i, 1);
      guardar();
      alvo.setAttribute('aria-pressed', i < 0);
      alvo.classList.toggle('hk-pop', i < 0);
    } else if ('responder' in dados) {
      const form = alvo.nextElementSibling;
      form.hidden = !form.hidden;
      alvo.setAttribute('aria-expanded', !form.hidden);
      if (!form.hidden) form.elements[0].focus();
    } else if ('apagar' in dados) {
      const item = alvo.parentNode;
      const lista = item.parentNode;
      estado.meus[lista.dataset.de].splice([...lista.children].indexOf(item), 1);
      guardar();
      item.remove();
      lista.parentNode.querySelector('[data-responder], input').focus();
      aviso.textContent = 'Recado apagado.';
    }
  });
  dialogo.addEventListener('submit', event => {
    event.preventDefault();
    const form = event.target;
    const campo = form.elements[0];
    const texto = campo.value.trim();
    const para = form.dataset.para;
    if (!texto) return campo.focus();
    (estado.meus[para] ||= []).push(texto);
    guardar();
    const item = meu(texto);
    item.className = 'hk-chegou';
    form.parentNode.querySelector('.hk-meus').append(item);
    campo.value = '';
    const responder = form.parentNode.querySelector('[data-responder]');
    if (responder) {
      form.hidden = true;
      responder.setAttribute('aria-expanded', 'false');
      responder.focus({ preventScroll: true });
    }
    item.scrollIntoView({ block: 'nearest' });
    aviso.textContent = `Recado enviado para ${AMIGOS[para].nome}.`;
  });
})();
