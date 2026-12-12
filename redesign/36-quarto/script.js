(() => {
  const room = document.querySelector('.room');
  const stage = room.querySelector('.stage');
  const changes = room.querySelector('.changes');
  const objects = [...room.querySelectorAll('[data-oraculo-input]')];
  const songs = document.querySelectorAll('#ep li a');
  const portrait = matchMedia('(max-aspect-ratio: 6/5)');
  const dialog = room.querySelector('dialog');
  const listen = dialog.querySelector('#musica');
  const copy = dialog.querySelector('#copiar');
  const manual = dialog.querySelector('.manual');
  const status = dialog.querySelector('[role="status"]');
  const found = new Set();
  let current;

  // Coordinates of each replacement in the two pixel drawings.
  const memories = {
    tv: {
      title: 'Fita gravada por cima',
      note: 'Esperei três horas pelo clipe. Gravei em cima do último capítulo da novela da mãe.',
      wide: [133, 263, 479], tall: [225, 307, 352],
    },
    caderno: {
      title: 'Passagem de ônibus',
      note: 'Guardei a passagem do meu primeiro show. Na volta a gente perdeu o último ônibus.',
      wide: [522, 429, 256], tall: [364, 506, 202],
    },
    luz: {
      title: 'O Olho na parede',
      note: 'Recortei o Olho no papelão e prendi na luminária. De noite ele toma conta do quarto.',
      wide: [472, 75, 622], tall: [351, 154, 374],
    },
    foto: {
      title: 'No verso da foto',
      note: 'Escrevi metade da pergunta. A outra metade, tu respondeu segurando a minha mão.',
      wide: [829, 116, 118], tall: [566, 256, 91],
    },
  };

  function changeScene() {
    const key = dialog.dataset.object;
    const tall = portrait.matches;
    const [x, y, width] = tall ? memories[key].tall : memories[key].wide;
    const scale = 100 / (tall ? 960 : 1200);
    const patch = new Image();
    patch.className = 'change';
    patch.dataset.key = key;
    patch.alt = '';
    patch.style.setProperty('--x', `${x * scale}%`);
    patch.style.setProperty('--y', `${y * 100 / (tall ? 740 : 640)}%`);
    patch.style.setProperty('--w', `${width * scale}%`);
    patch.src = `${key}${tall ? '-m' : ''}.webp`;
    changes.replaceChildren(patch);
  }

  function makeSpace() {
    if (!dialog.open) return;
    const bottom = room.getBoundingClientRect().top + current.offsetTop + current.offsetHeight;
    const lift = portrait.matches ? Math.min(0, dialog.getBoundingClientRect().top - bottom - 22) : 0;
    stage.style.setProperty('--lift', `${lift}px`);
  }

  function reveal(button) {
    current = button;
    const key = button.dataset.oraculoInput;
    const song = songs[objects.indexOf(button)];
    const memory = memories[key];
    found.add(key);
    button.classList.add('found');
    room.querySelector('.progress').textContent = `${found.size} de ${objects.length}`;
    if (found.size === objects.length) {
      room.querySelector('#instrucao').textContent = 'Você encontrou as quatro músicas.';
    }
    dialog.dataset.object = key;
    dialog.querySelector('h2').textContent = memory.title;
    dialog.querySelector('#lembranca').textContent = memory.note;
    dialog.querySelector('q').textContent = window.versoHorney(song);
    listen.href = song.href;
    listen.querySelector('span').textContent = `Ouvir ${song.querySelector('span').firstChild.textContent.trim()}`;
    copy.querySelector('span').textContent = 'Copiar link';
    status.textContent = '';
    manual.hidden = true;
    room.scrollIntoView({ block: 'start' });
    changeScene();
    dialog.showModal();
    makeSpace();
  }

  function leave() {
    if (location.hash === `#${dialog.dataset.object}`) {
      history.replaceState(null, '', location.pathname + location.search);
    }
    dialog.close();
    changes.replaceChildren();
    stage.style.removeProperty('--lift');
    current.focus({ preventScroll: true });
  }

  function fromLink() {
    const button = objects.find(item => item.dataset.oraculoInput === location.hash.slice(1));
    if (button) reveal(button);
    else if (dialog.open) leave();
  }

  objects.forEach(button => button.addEventListener('click', () => {
    history.replaceState(null, '', `#${button.dataset.oraculoInput}`);
    reveal(button);
  }));
  dialog.querySelector('[data-oraculo-reset]').addEventListener('click', leave);
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    leave();
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) leave();
  });
  copy.addEventListener('click', async () => {
    const link = location.href;
    try {
      await navigator.clipboard.writeText(link);
      if (location.href !== link) return;
      copy.querySelector('span').textContent = 'Copiado!';
      status.textContent = 'Link deste objeto copiado.';
    } catch {
      if (location.href !== link) return;
      const input = manual.querySelector('input');
      input.value = link;
      manual.hidden = false;
      input.focus();
      input.select();
    }
  });
  new ResizeObserver(makeSpace).observe(dialog);
  portrait.addEventListener('change', () => {
    if (dialog.open) changeScene();
  });
  window.addEventListener('resize', makeSpace);
  window.addEventListener('hashchange', fromLink);
  fromLink();
})();
