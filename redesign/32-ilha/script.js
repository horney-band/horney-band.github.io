(() => {
  const ilha = document.querySelector('.ilha');
  const photos = [...document.querySelectorAll('.photos img')];
  const bank = document.querySelector('.bank');
  const keys = [...bank.querySelectorAll('button')];
  const cameras = keys.map(button => ({
    name: button.querySelector('.cap span').textContent,
    image: button.querySelector('img').src,
  }));
  const tracks = document.querySelectorAll('.tracks li a');
  const soundtrack = [tracks[1], tracks[0], tracks[3], tracks[2]];
  const compose = document.querySelector('#compose');
  const review = document.querySelector('#review');
  const undo = document.querySelector('#undo');
  const replay = document.querySelector('#replay');
  const share = document.querySelector('#share');
  const manual = document.querySelector('#manual');
  const slots = document.querySelectorAll('.progress li');
  const status = document.querySelector('[role="status"]');
  const title = document.querySelector('h1');
  const result = document.querySelector('[data-oraculo-result]');
  const song = result.querySelector('a');
  const quote = result.querySelector('q');
  const clock = document.querySelector('#clock');
  const tally = document.querySelector('.tally');
  const angle = document.querySelector('#angle');
  const cuts = [];
  const pad = n => String(n).padStart(2, '0');
  const duration = 1500;
  let timer;

  function show(camera, key, time) {
    ilha.classList.toggle('editing', cuts.length > 0);
    photos.forEach((photo, i) => { photo.hidden = camera !== i; });
    keys.forEach((button, i) => button.setAttribute('aria-pressed', String(key === i)));
    tally.textContent = `CAM ${pad(camera + 1)}`;
    angle.textContent = cameras[camera].name;
    // Código de tempo da montagem: minutos, segundos e quadros a 24 fps.
    clock.textContent = `00:${pad(Math.floor(time / 1000))}:${pad(time % 1000 * 24 / 1000)}`;
  }

  function updateCuts() {
    slots.forEach((slot, i) => {
      slot.classList.toggle('filled', i < cuts.length);
      slot.textContent = i < cuts.length ? cuts[i] + 1 : '–';
    });
    undo.disabled = !cuts.length;
    const last = cuts.at(-1) ?? 0;
    show(last, last, cuts.length * duration);
    status.textContent = cuts.length ? `Corte ${cuts.length} de 4: ${cameras[last].name}.` : 'Escolha a primeira foto.';
  }

  function switchBank(finished) {
    bank.setAttribute('aria-label', finished ? 'Rever cena da montagem' : 'Escolher foto');
    bank.setAttribute('aria-describedby', finished ? 'review-help' : 'how');
    keys.forEach((button, i) => {
      const camera = cameras[finished ? cuts[i] : i];
      button.querySelector('img').src = camera.image;
      button.querySelector('.cap span').textContent = camera.name;
    });
    compose.inert = finished;
    review.hidden = !finished;
    title.classList.toggle('sr', finished);
    result.hidden = !finished;
  }

  function finish(focus) {
    const last = cuts.at(-1);
    const track = soundtrack[last];
    const name = track.querySelector('span').firstChild.textContent.trim();
    result.querySelector('.final-cut').textContent = `Último corte / ${cameras[last].name}`;
    song.href = track.href;
    song.querySelector('strong').textContent = name;
    quote.textContent = window.versoHorney(track);
    switchBank(true);
    show(last, 3, cuts.length * duration);
    status.textContent = `Montagem pronta. ${quote.textContent}. HORNEY, ${name}.`;
    if (focus) replay.focus({preventScroll: true});
  }

  function stop() {
    clearTimeout(timer);
    timer = undefined;
    ilha.classList.remove('playing');
    replay.querySelector('span').textContent = 'Rever';
    show(cuts.at(-1), 3, cuts.length * duration);
    status.textContent = 'Fim da reprodução.';
  }

  function play(i) {
    if (i === cuts.length) return stop();
    show(cuts[i], i, i * duration);
    timer = setTimeout(() => play(i + 1), duration);
  }

  replay.addEventListener('click', () => {
    if (timer) return stop();
    ilha.classList.add('playing');
    replay.querySelector('span').textContent = 'Parar';
    status.textContent = `Reproduzindo: ${cuts.map(i => cameras[i].name).join(', ')}.`;
    play(0);
  });

  function select(index) {
    if (cuts.length === 4) {
      if (timer) stop();
      show(cuts[index], index, index * duration);
      status.textContent = `Cena ${index + 1}: ${cameras[cuts[index]].name}.`;
      return;
    }
    cuts.push(index);
    if (cuts.length === 4) finish(true);
    else updateCuts();
  }

  keys.forEach((button, i) => button.addEventListener('click', () => select(i)));
  undo.addEventListener('click', () => {
    cuts.pop();
    updateCuts();
    if (!cuts.length) keys[0].focus({preventScroll: true});
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && timer) return stop();
    if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.target.matches('input')) return;
    if (/^[1-4]$/.test(event.key) && bank.getBoundingClientRect().bottom > 0) select(Number(event.key) - 1);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && timer) stop();
  });

  function fragment() {
    return `#corte=${cuts.map(index => index + 1).join('')}`;
  }

  share.addEventListener('click', async () => {
    const url = new URL(location.href);
    url.hash = fragment();
    try {
      await navigator.clipboard.writeText(url.href);
      if (fragment() === url.hash) share.textContent = 'Copiado!';
    } catch {
      if (fragment() !== url.hash) return;
      manual.hidden = false;
      const input = manual.querySelector('input');
      input.value = url.href;
      input.focus();
      input.select();
    }
  });

  function reset() {
    if (timer) stop();
    cuts.length = 0;
    manual.hidden = true;
    share.textContent = 'Copiar link';
    switchBank(false);
    updateCuts();
  }

  document.querySelector('[data-oraculo-reset]').addEventListener('click', () => {
    reset();
    if (location.hash.startsWith('#corte=')) history.replaceState(null, '', location.pathname + location.search);
    keys[0].focus({preventScroll: true});
  });

  function openLink() {
    const match = /^#corte=([1-4]{4})$/.exec(location.hash);
    if (!match) return;
    reset();
    for (const digit of match[1]) cuts.push(Number(digit) - 1);
    finish(false);
    ilha.scrollIntoView();
  }

  openLink();
  window.addEventListener('hashchange', openLink);
})();
