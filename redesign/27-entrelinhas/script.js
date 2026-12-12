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
};

const oracle = document.querySelector('#entrelinhas');
const eye = oracle.querySelector('horney-olho');
const poem = oracle.querySelector('.poem');
const words = [...poem.querySelectorAll('[data-oraculo-input]')];
const instruction = oracle.querySelector('#instrucao');
const initial = instruction.textContent;
const status = oracle.querySelector('[role="status"]');
const answer = oracle.querySelector('[data-oraculo-result]');
const verse = answer.querySelector('.verse');
const song = answer.querySelector('a');

function reveal(pair) {
  const [first, last, track] = readings[pair];
  const link = document.getElementById(track);
  const title = link.querySelector('span').firstChild.textContent.trim();
  song.href = link.href;
  song.querySelector('span').textContent = `Ouvir ${title}`;
  verse.replaceChildren(first, document.createElement('br'), last);
  const trecho = versoHorney(link);
  answer.querySelector('q').textContent = trecho;
  answer.hidden = false;
  oracle.classList.add('read');
  verse.focus({ preventScroll: true });
  poem.inert = true;
  status.textContent = `HORNEY, ${title}: ${trecho}.`;
}

for (const word of words) {
  word.addEventListener('click', () => {
    word.ariaPressed = word.ariaPressed === 'true' ? 'false' : 'true';
    const kept = words.filter(button => button.ariaPressed === 'true');
    eye.piscar?.();
    if (kept.length === 2) {
      reveal(kept.map(button => button.textContent).join(' '));
    } else {
      instruction.textContent = kept.length
        ? `Escolha mais uma palavra. Para trocar a primeira, selecione “${word.textContent}” de novo.`
        : initial;
      status.textContent = instruction.textContent;
    }
    oracle.scrollIntoView({ block: 'nearest' });
  });
}

oracle.querySelector('[data-oraculo-reset]').addEventListener('click', () => {
  for (const word of words) word.ariaPressed = 'false';
  instruction.textContent = initial;
  oracle.classList.remove('read');
  poem.inert = false;
  answer.hidden = true;
  words[0].focus({ preventScroll: true });
  status.textContent = initial;
  oracle.scrollIntoView({ block: 'nearest' });
});
