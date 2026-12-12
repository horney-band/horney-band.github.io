(() => {
  const garden = document.querySelector('.jardim');
  const oracle = garden.querySelector('.oraculo');
  const eye = garden.querySelector('horney-olho');
  const graft = garden.querySelector('.enxerto');
  const choices = garden.querySelector('.flores');
  const invitation = garden.querySelector('.inicio-leitura');
  const prompt = garden.querySelector('#convite');
  const initialPrompt = prompt.textContent;
  const result = garden.querySelector('[data-oraculo-result]');
  const heading = result.querySelector('h3');
  const song = result.querySelector('a');
  const tracks = document.querySelectorAll('.faixas a');
  const blooms = {
    hibisco: 'o hibisco', maracuja: 'a flor de maracujá', lirio: 'o lírio', dalia: 'a dália'
  };
  const readings = {
    'hibisco-maracuja': ['Maré vermelha', 'O vermelho furou o azul. Era só um banho de mar, até você ouvir a risada de quem não veio.', 2],
    'hibisco-lirio': ['Beijo de pólen', 'O hibisco deixou o lírio corado. Tem um “cheguei bem” no seu celular que você ainda lê sorrindo.', 3],
    'dalia-hibisco': ['Brasa dobrada', 'O hibisco acendeu cada dobra da dália. A discussão acabou faz horas e você ainda ensaia a resposta.', 0],
    'lirio-maracuja': ['Lua partida', 'As pintas do lírio viraram ilhas no azul. Cada um de vocês lembra de um jeito a mesma madrugada.', 1],
    'dalia-maracuja': ['Sol de ressaca', 'O azul engoliu o laranja. Você voltou de viagem, mas uma parte sua ainda pula onda de roupa e tudo.', 2],
    'dalia-lirio': ['Luz de cozinha', 'O lírio acendeu a dália por dentro. Você foi ficando, ficando. Hoje já sabe onde a outra pessoa guarda o café.', 3]
  };
  let first;

  function clearSelection() {
    first.setAttribute('aria-pressed', 'false');
    first = null;
    graft.replaceChildren();
    delete garden.dataset.fase;
    prompt.textContent = initialPrompt;
  }

  choices.addEventListener('click', event => {
    const flower = event.target.closest('[data-oraculo-input]');
    if (!flower) return;
    const bounds = garden.getBoundingClientRect();
    if (bounds.top < -8) garden.scrollIntoView({ block: 'start', behavior: 'instant' });
    if (flower === first) {
      clearSelection();
      return;
    }
    const chosen = flower.dataset.oraculoInput;
    eye.piscar?.();
    if (!first) {
      first = flower;
      flower.setAttribute('aria-pressed', 'true');
      garden.dataset.fase = 'escolha';
      graft.innerHTML = enxertar(chosen);
      prompt.textContent = `Combine ${blooms[chosen]} com outra flor.`;
      return;
    }
    const base = first.dataset.oraculoInput;
    const [title, text, index] = readings[[base, chosen].sort().join('-')];
    const track = tracks[index];
    graft.innerHTML = enxertar(base, chosen);
    heading.textContent = title;
    result.querySelector('p').textContent = text;
    song.href = track.href;
    song.querySelector('span').textContent = 'Ouvir ' + track.querySelector('span').firstChild.textContent.trim();
    garden.dataset.fase = 'leitura';
    invitation.hidden = true;
    result.hidden = false;
    heading.focus({ preventScroll: true });
    choices.inert = true;
  });

  result.querySelector('[data-oraculo-reset]').addEventListener('click', () => {
    const previous = first;
    clearSelection();
    choices.inert = false;
    invitation.hidden = false;
    result.hidden = true;
    previous.focus({ preventScroll: true });
  });
  oracle.hidden = false;
})();
