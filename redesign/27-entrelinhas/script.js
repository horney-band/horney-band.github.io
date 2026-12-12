const readings = {
  'bolso casaco': ['Pus a mão no seu bolso.', 'Era só o casaco no varal.', 'romantica'],
  'bolso café': ['No bolso, dinheiro pra um café.', 'Pedi duas xícaras.', 'romantica'],
  'bolso chave': ['A chave furou o bolso.', 'Foi por ali que eu saí.', 'off'],
  'bolso casa': ['Virei o bolso do avesso.', 'Caiu o endereço de casa.', 'quebra'],
  'bolso noite': ['Passei a noite com a mão', 'no bolso, calando o telefone.', 'off'],
  'bolso luz': ['Do bolso vazou uma luz.', 'Dessa vez eu não olhei.', 'off'],
  'casaco café': ['O café saiu na lavagem.', 'Seu cheiro ficou no casaco.', 'romantica'],
  'casaco chave': ['Devolvi o casaco e a chave.', 'Não falei da cópia.', 'quebra'],
  'casaco casa': ['Deixei o casaco na sua casa.', 'Foi meu jeito de marcar a volta.', 'romantica'],
  'casaco noite': ['Desabotoei o casaco.', 'Queria a noite na pele.', 'mergulhar'],
  'casaco luz': ['Acendi a luz do corredor.', 'Era o casaco, não você.', 'quebra'],
  'café chave': ['Você mexia o café. Eu, a chave.', 'Ninguém sabia se eu ficava.', 'quebra'],
  'café casa': ['Errei a medida do café.', 'A casa agora é pra um.', 'quebra'],
  'café noite': ['Mandei o café de volta.', 'Queria dormir esta noite.', 'off'],
  'café luz': ['A luz do dia pegou a gente', 'na metade do primeiro café.', 'romantica'],
  'chave casa': ['A chave ainda gira.', 'Quem não cabe na casa sou eu.', 'mergulhar'],
  'chave noite': ['Esta noite, girei a chave', 'sem medo de fazer barulho.', 'off'],
  'chave luz': ['Levei a chave. Deixei a luz.', 'Também se divide o escuro.', 'quebra'],
  'casa noite': ['Fiquei em casa esta noite.', 'Dancei até o vizinho bater.', 'off'],
  'casa luz': ['A luz da casa em frente', 'me ensinou a jantar sem você.', 'mergulhar'],
  'noite luz': ['Apaguei a luz pra te dizer', 'o que a noite já sabia.', 'romantica'],

  'grade baixo': ['A grade tremeu com o baixo.', 'Minha costela achou o tom.', 'mergulhar'],
  'grade chão': ['Quando abriram a grade,', 'meu tênis ficou colado no chão.', 'quebra'],
  'grade voz': ['Você me achou na grade', 'pela parte que eu canto errado.', 'romantica'],
  'grade banda': ['Da grade, vi a banda', 'afinar o resto da tarde.', 'mergulhar'],
  'baixo chão': ['Desligaram o baixo.', 'Meu pé continuou batendo no chão.', 'off'],
  'baixo voz': ['Com o baixo daquele tamanho,', 'tive que falar na sua orelha.', 'romantica'],
  'baixo banda': ['A banda saiu pra tomar um ar.', 'Fiquei cantarolando a linha de baixo.', 'quebra'],
  'chão voz': ['Quando eu caí no chão,', 'foi a sua voz que abriu a roda.', 'quebra'],
  'chão banda': ['No chão, a lista da banda.', 'A última tava riscada. Teve bis.', 'mergulhar'],
  'voz banda': ['A banda pulou uma estrofe.', 'A gente voltou pra buscar.', 'romantica'],

  'nick música': ['Faltou espaço no meu nick.', 'Você completou a música no seu.', 'romantica'],
  'nick janela': ['Seu nick pulou no canto da tela.', 'Fechei a janela por reflexo.', 'off'],
  'nick pontos': ['Tirei os três pontos do meu nick.', 'Cansei de deixar em aberto.', 'quebra'],
  'nick madrugada': ['Na madrugada, só dois nicks verdes.', 'Um era meu. O outro também.', 'off'],
  'música janela': ['A música levou uma hora pra baixar.', 'Deixei a janela aberta só pra conversar.', 'romantica'],
  'música pontos': ['Mandei a música sem dizer nada.', 'Você respondeu com três pontos.', 'quebra'],
  'música madrugada': ['Viramos a madrugada num fone só.', 'Até hoje me falta metade da música.', 'romantica'],
  'janela pontos': ['Três pontos piscando na janela.', 'Fui ver o que piscava lá fora.', 'mergulhar'],
  'janela madrugada': ['Fechei a última janela.', 'A madrugada já tava azul.', 'off'],
  'pontos madrugada': ['Três pontos às duas da madrugada.', 'Às quatro, um ponto final.', 'quebra'],

  'serra neblina': ['O motorista sabia a serra de cor.', 'Fui de olhos fechados na neblina.', 'mergulhar'],
  'serra vidro': ['Na descida da serra,', 'meu brinco marcava as curvas no vidro.', 'mergulhar'],
  'serra mar': ['Você viu o mar primeiro.', 'Eu ainda tava enjoado da serra.', 'romantica'],
  'serra ponto': ['Meu ponto fica no pé da serra.', 'Hoje eu queria ver o outro lado.', 'mergulhar'],
  'neblina vidro': ['Limpei o vidro com a manga.', 'A neblina era toda do lado de fora.', 'quebra'],
  'neblina mar': ['Na neblina, achei o mar', 'pelo sal que grudou na boca.', 'mergulhar'],
  'neblina ponto': ['A neblina engoliu o ponto.', 'Pedi pra descer no cheiro de pão.', 'off'],
  'vidro mar': ['O mar escorreu pelo vidro.', 'Fiquei com um peixe na ponta do dedo.', 'mergulhar'],
  'vidro ponto': ['No ponto, você escreveu no vidro.', 'Aprendi a ler ao contrário.', 'romantica'],
  'mar ponto': ['O último ponto era na praia.', 'Joguei o despertador no mar.', 'off'],
};

const oracle = document.querySelector('#entrelinhas');
const eye = oracle.querySelector('horney-olho');
const poems = oracle.querySelectorAll('.poem');
const editions = [...oracle.querySelectorAll('.editions button')];
const instruction = oracle.querySelector('#instrucao');
const initial = instruction.textContent;
const status = oracle.querySelector('.sr[role="status"]');
const answer = oracle.querySelector('[data-oraculo-result]');
const verse = answer.querySelector('.verse');
const song = answer.querySelector('a');
const note = answer.querySelector('.note');
const input = note.querySelector('input');
const dedication = answer.querySelector('.dedication');
const feedback = answer.querySelector('.feedback');
const address = answer.querySelector('.address');
let active = 0;
let ticket;

function clearCopy() {
  address.hidden = true;
  address.value = '';
  feedback.textContent = '';
}

function choose(index) {
  for (const word of poems[active].querySelectorAll('[aria-pressed="true"]')) {
    word.ariaPressed = 'false';
  }
  poems[active].inert = false;
  poems[active].hidden = true;
  editions[active].ariaPressed = 'false';
  active = index;
  editions[active].ariaPressed = 'true';
  poems[active].hidden = false;
  instruction.textContent = initial;
  oracle.classList.remove('read');
  answer.hidden = true;
  input.value = '';
  clearCopy();
}

function reveal(shared = false, message = '') {
  const poem = poems[active];
  const words = [...poem.querySelectorAll('[data-oraculo-input]')];
  const kept = words.filter(word => word.ariaPressed === 'true');
  const pair = kept.map(word => word.textContent).join(' ');
  const [first, last, track] = readings[pair];
  const link = document.getElementById(track);
  const title = link.querySelector('span').firstChild.textContent.trim();
  ticket = [editions[active].value, ...kept.map(word => words.indexOf(word) + 1)].join('.');
  note.hidden = shared;
  dedication.hidden = !message;
  dedication.textContent = message;
  song.href = link.href;
  song.querySelector('span').textContent = `Ouvir ${title}`;
  const caption = document.createElement('span');
  caption.className = 'sr';
  caption.textContent = `Bilhete do Olho para ${pair}: `;
  verse.replaceChildren(caption, first, document.createElement('br'), last);
  const trecho = window.versoHorney(link);
  answer.querySelector('q').textContent = trecho;
  answer.hidden = false;
  oracle.classList.add('read');
  poem.inert = true;
  verse.focus({ preventScroll: true });
  status.textContent = `HORNEY, ${title}: ${trecho}.`;
}

editions.forEach((edition, index) => {
  edition.addEventListener('click', () => {
    choose(index);
    poems[active].querySelector('button').focus({ preventScroll: true });
    status.textContent = `Poema ${edition.textContent}. ${initial}`;
    oracle.scrollIntoView({ block: 'nearest' });
  });
});

for (const word of oracle.querySelectorAll('[data-oraculo-input]')) {
  word.addEventListener('click', () => {
    word.ariaPressed = word.ariaPressed === 'true' ? 'false' : 'true';
    const kept = poems[active].querySelectorAll('[aria-pressed="true"]');
    eye.piscar?.();
    if (kept.length === 2) {
      reveal();
    } else {
      instruction.textContent = kept.length
        ? `Escolha mais uma palavra. Pra trocar a primeira, selecione “${word.textContent}” de novo.`
        : initial;
      status.textContent = instruction.textContent;
    }
    oracle.scrollIntoView({ block: 'nearest' });
  });
}

oracle.querySelector('[data-oraculo-reset]').addEventListener('click', () => {
  if (location.hash.startsWith('#bilhete=')) history.replaceState(null, '', location.pathname + location.search);
  choose(active);
  poems[active].querySelector('button').focus({ preventScroll: true });
  status.textContent = initial;
  oracle.scrollIntoView({ block: 'nearest' });
});

input.addEventListener('input', clearCopy);
address.addEventListener('click', () => address.select());
answer.querySelector('.copy').addEventListener('click', async () => {
  const url = new URL(location.href);
  const params = new URLSearchParams({ bilhete: ticket });
  const message = note.hidden ? dedication.textContent : input.value.trim();
  if (message) params.set('recado', message);
  url.hash = params.toString();
  address.value = url.href;
  try {
    await navigator.clipboard.writeText(url.href);
    if (address.value !== url.href) return;
    address.hidden = true;
    feedback.textContent = 'Link copiado!';
  } catch {
    if (address.value !== url.href) return;
    feedback.textContent = 'Copie o link selecionado abaixo.';
    address.hidden = false;
    address.focus();
    address.select();
  }
});

function openTicket() {
  const hash = location.hash;
  if (!hash.startsWith('#bilhete=') || hash.length > 800) return;
  const params = new URLSearchParams(hash.slice(1));
  const match = /^([a-z]+)\.([1-7])\.([1-7])$/.exec(params.get('bilhete'));
  const message = params.get('recado') || '';
  if (!match || message.length > input.maxLength || /[\r\n]/.test(message)) return;
  const [, name, a, b] = match;
  const index = editions.findIndex(edition => edition.value === name);
  if (index < 0 || a >= b) return;
  const words = poems[index].querySelectorAll('[data-oraculo-input]');
  if (b > words.length) return;
  choose(index);
  words[a - 1].ariaPressed = words[b - 1].ariaPressed = 'true';
  reveal(true, message);
  oracle.scrollIntoView({ block: 'center' });
}

window.addEventListener('hashchange', openTicket);
openTicket();
