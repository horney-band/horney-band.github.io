(() => {
  const room = document.querySelector('.room');
  const stage = room.querySelector('.stage');
  const changes = room.querySelector('.changes');
  const lamp = stage.querySelector('.luz');
  const objects = [...room.querySelectorAll('[data-oraculo-input]')];
  const songs = document.querySelectorAll('#ep li a');
  const tall = matchMedia('(max-aspect-ratio: 157/100)');
  const sheet = matchMedia('(max-aspect-ratio: 6/5)');
  const dialog = room.querySelector('.papel');
  const listen = dialog.querySelector('#musica');
  const copy = dialog.querySelector('#copiar');
  const manual = dialog.querySelector('.manual');
  const status = dialog.querySelector('[role="status"]');
  const found = new Set();
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  let current, turn;

  // Painting coordinates: left, top, width, and frame height for the page strip.
  const memories = {
    tv: {
      title: 'Fita gravada por cima',
      note: 'Esperei três horas pelo clipe. Gravei em cima do último capítulo da novela da mãe.',
      wide: [640, 152, 384], tall: [447, 220, 364],
    },
    caderno: {
      title: 'Passagem de ônibus',
      note: 'Guardei a passagem do meu primeiro show. Na volta a gente perdeu o último ônibus.',
      wide: [734, 356, 228, 196], tall: [484, 410, 224, 214],
    },
    poster: {
      title: 'A porta no mar',
      note: 'A gente dividia o fone no ônibus. Uma vez tu passou dois pontos só pra ouvir MERGULHAR até o fim.',
      wide: [467, 64, 266], tall: [371, 107, 206],
    },
    foto: {
      title: 'No verso da foto',
      note: 'Escrevi metade da pergunta. A outra metade, tu respondeu segurando a minha mão.',
      wide: [877, 109, 137], tall: [688, 140, 103],
    },
  };

  function changeScene() {
    const key = dialog.dataset.object;
    const [x, y, width, height] = tall.matches ? memories[key].tall : memories[key].wide;
    turn?.cancel();
    turn = null;
    const scale = 100 / (tall.matches ? 960 : 1200);
    const patch = new Image();
    patch.className = 'change';
    patch.dataset.key = key;
    patch.alt = '';
    patch.style.setProperty('--x', `${x * scale}%`);
    patch.style.setProperty('--y', `${y * 100 / (tall.matches ? 740 : 640)}%`);
    patch.style.setProperty('--w', `${width * scale}%`);
    if (key === 'caderno') {
      // One vertical strip, from the set list to the ticket. Reverse the same
      // motion on close, even if the page is only halfway over the binding.
      patch.style.aspectRatio = `${width} / ${height}`;
      patch.onload = () => {
        if (!patch.isConnected || !motion.matches) return;
        turn = patch.animate({ objectPosition: ['50% 0%', '50% 100%'] }, {
          duration: 820, easing: 'steps(24)', fill: 'both',
        });
      };
    }
    patch.src = `/redesign/36-quarto/${key}${tall.matches ? '-m' : ''}.webp?v=mar`;
    changes.replaceChildren(patch);
  }

  function makeSpace() {
    if (!dialog.open) return;
    const bottom = room.getBoundingClientRect().top + stage.offsetTop + current.offsetTop + current.offsetHeight;
    const lift = sheet.matches ? Math.min(0, dialog.getBoundingClientRect().top - bottom - 22) : 0;
    stage.style.setProperty('--lift', `${lift}px`);
  }

  function reveal(button) {
    if (room.dataset.scene !== 'quarto') window.quarto.go('quarto');
    current = button;
    const key = button.dataset.oraculoInput;
    const song = songs[objects.indexOf(button)];
    const memory = memories[key];
    found.add(key);
    button.classList.add('found');
    room.querySelector('.progress').textContent = `${found.size} de ${objects.length}`;
    room.querySelector('#conclusao').hidden = found.size !== objects.length;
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
    if (turn && motion.matches && turn.currentTime > 0) {
      const page = changes.firstElementChild;
      turn.onfinish = () => page.remove();
      turn.playbackRate = -1.4;
      turn = null;
    } else {
      changes.replaceChildren();
    }
    stage.style.removeProperty('--lift');
    current.focus({ preventScroll: true });
  }

  const rotate = document.querySelector('.girar');
  const upright = matchMedia('(orientation: portrait) and (max-width: 767px), (orientation: portrait) and (pointer: coarse)');
  function fromLink() {
    if (upright.matches) return;
    const button = objects.find(item => item.dataset.oraculoInput === location.hash.slice(1));
    if (button && (!dialog.open || current !== button)) reveal(button);
    else if (!button && dialog.open) leave();
  }

  function orient() {
    if (upright.matches) {
      rotate.showModal();
    } else {
      rotate.close();
      fromLink();
    }
  }

  lamp.addEventListener('click', () => {
    lamp.setAttribute('aria-pressed', lamp.getAttribute('aria-pressed') === 'false');
  });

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
  rotate.addEventListener('cancel', event => event.preventDefault());
  upright.addEventListener('change', orient);
  new ResizeObserver(makeSpace).observe(dialog);
  tall.addEventListener('change', () => {
    if (dialog.open) changeScene();
  });
  window.addEventListener('resize', makeSpace);
  window.addEventListener('hashchange', fromLink);
  orient();
})();
