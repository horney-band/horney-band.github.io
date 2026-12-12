(() => {
  const portrait = document.querySelector('#retrato');
  const release = document.querySelector('.lancamento');
  const prompt = document.querySelector('.convite');
  const reading = document.querySelector('#leitura');
  const title = document.querySelector('#verso');
  const quote = title.querySelector('q');
  const song = document.querySelector('#canção');
  const region = document.querySelector('#regiao');
  const position = document.querySelector('#posicao');
  const editor = document.querySelector('#escrita');
  const note = document.querySelector('#recado');
  const received = document.querySelector('#recebido');
  const message = document.querySelector('#mensagem');
  const feedback = document.querySelector('#aviso');
  const address = document.querySelector('#endereco');
  const tracks = document.querySelectorAll('.album li a');
  const points = Array.from(document.querySelectorAll('[data-ponto]'), button => {
    const [x, y] = button.dataset.ponto.split(',').map(Number);
    return {x, y, button, track: tracks[button.dataset.faixa]};
  });
  const eye = points.find(point => point.button.hasAttribute('data-inicial'));
  let current = eye;

  // Units are hundredths of a percent in the original 11:10 print.
  function nearest({x, y}) {
    const distance = point => ((point.x - x) * 11) ** 2 + ((point.y - y) * 10) ** 2;
    return points.reduce((a, b) => distance(a) <= distance(b) ? a : b);
  }

  function aim({x, y}) {
    portrait.style.setProperty('--x', `${x / 100}%`);
    portrait.style.setProperty('--y', `${y / 100}%`);
  }

  function clearFeedback() {
    feedback.textContent = '';
    address.hidden = true;
    address.value = '';
  }

  function clearFragment() {
    if (location.hash.startsWith('#ponto=')) history.replaceState(null, '', location.pathname + location.search);
  }

  function reveal(point, dedication) {
    const fromLink = dedication !== undefined;
    if (!fromLink) clearFragment();
    current = point;
    aim(point);
    const {button, track} = nearest(point);
    region.textContent = `Ponto · ${button.textContent}`;
    quote.textContent = window.versoHorney(track);
    song.href = track.href;
    song.textContent = track.querySelector('span').textContent;
    message.textContent = dedication ?? '';
    received.hidden = !fromLink;
    editor.hidden = fromLink;
    release.hidden = prompt.hidden = true;
    portrait.classList.add('revelado');
    reading.hidden = false;
    clearFeedback();
    if (!fromLink) {
      title.focus({preventScroll: true});
      reading.scrollIntoView({block: 'nearest'});
    }
  }

  function reset() {
    clearFragment();
    note.value = message.textContent = position.textContent = '';
    clearFeedback();
    reading.hidden = true;
    release.hidden = prompt.hidden = false;
    portrait.classList.remove('revelado');
    current = eye;
    aim(eye);
    portrait.focus({preventScroll: true});
    portrait.scrollIntoView({block: 'nearest'});
  }

  const clamp = value => Math.max(0, Math.min(10000, Math.round(value)));
  portrait.addEventListener('click', event => {
    if (event.detail === 0) return reveal(current);
    const bounds = portrait.getBoundingClientRect();
    reveal({
      x: clamp((event.clientX - bounds.left) / bounds.width * 10000),
      y: clamp((event.clientY - bounds.top) / bounds.height * 10000),
    });
  });

  const directions = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]};
  portrait.addEventListener('keydown', event => {
    if (!Object.hasOwn(directions, event.key)) return;
    event.preventDefault();
    const [dx, dy] = directions[event.key];
    const step = event.shiftKey ? 500 : 100;
    if (!reading.hidden) {
      reading.hidden = true;
      release.hidden = prompt.hidden = false;
      portrait.classList.remove('revelado');
      clearFragment();
    }
    current = {x: clamp(current.x + dx * step), y: clamp(current.y + dy * step)};
    aim(current);
    position.textContent = `${nearest(current).button.textContent}, ${Math.round(current.x / 100)}% da esquerda e ${Math.round(current.y / 100)}% do topo. Enter para dedicar.`;
  });

  for (const point of points) {
    const button = point.button;
    button.addEventListener('click', () => reveal(point));
    button.addEventListener('focus', () => aim(point));
    button.addEventListener('blur', () => aim(current));
    button.addEventListener('pointerenter', () => aim(point));
    button.addEventListener('pointerleave', () => aim(current));
  }
  document.querySelector('[data-oraculo-reset]').addEventListener('click', reset);
  note.addEventListener('input', clearFeedback);

  function shareLink() {
    const url = new URL(location.href);
    const text = received.hidden ? note.value.trim() : message.textContent;
    const params = new URLSearchParams();
    if (text) params.set('para', text);
    url.hash = `ponto=${current.x},${current.y}` + (text ? `&${params}` : '');
    return url.href;
  }

  address.addEventListener('click', () => address.select());
  document.querySelector('#copiar').addEventListener('click', async () => {
    clearFeedback();
    const link = shareLink();
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      if (reading.hidden || link !== shareLink()) return;
      feedback.textContent = 'Selecione e copie o link abaixo:';
      address.value = link;
      address.hidden = false;
      address.focus();
      address.select();
      return;
    }
    if (!reading.hidden && link === shareLink()) feedback.textContent = 'Link copiado. Agora é só enviar.';
  });

  function openLink() {
    if (!location.hash.startsWith('#ponto=') || location.hash.length > 1600) return;
    const params = new URLSearchParams(location.hash.slice(1));
    const coords = params.get('ponto');
    if (!/^\d{1,5},\d{1,5}$/.test(coords)) return;
    const [x, y] = coords.split(',').map(Number);
    const text = params.get('para') ?? '';
    if (x > 10000 || y > 10000 || text.length > note.maxLength) return;
    reveal({x, y}, text);
    document.querySelector('.hero').scrollIntoView({block: 'start'});
  }

  aim(eye);
  prompt.hidden = false;
  window.addEventListener('hashchange', openLink);
  openLink();
})();
