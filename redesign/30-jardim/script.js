(() => {
  const oracle = document.querySelector('.oraculo');
  const tape = oracle.querySelector('.fita');
  const face = tape.querySelector('.frente');
  const fold = tape.querySelector('.dobra');
  const stamp = oracle.querySelector('.carimbo');
  const prompt = oracle.querySelector('#convite');
  const result = oracle.querySelector('[data-oraculo-result]');
  const song = result.querySelector('a');
  const tracks = document.querySelectorAll('.faixas a');
  const directions = Array.from(prompt.querySelectorAll('[data-tecla]'));
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  let drag, active, frame;
  let next = 0;

  function select(index) {
    const direction = directions[index];
    if (active === direction) return;
    active?.classList.remove('alvo');
    active = direction;
    active.classList.add('alvo');
    stamp.querySelector('use').setAttribute('href', '#' + active.dataset.desenho);
    stamp.querySelector('span').textContent = '0' + (index + 1);
    stamp.classList.toggle('esquerda', index === 3 || index === 1);
    stamp.hidden = false;
    tape.classList.toggle('vertical', index === 1 || index === 2);
  }

  // O recorte da frente e a borda do avesso seguem o mesmo vinco inclinado.
  function peel(index, progress) {
    const vertical = index === 1 || index === 2;
    const sign = index < 2 ? -1 : 1;
    const edge = sign > 0 ? 130 : -30;
    const seam = (sign > 0 ? progress : 1 - progress) * 100;
    const flap = sign * Math.min(progress * .9, vertical ? .43 : .21);
    if (vertical) {
      face.style.clipPath = `polygon(-30% ${edge}%, -30% ${seam - 8}%, 130% ${seam + 8}%, 130% ${edge}%)`;
      fold.style.transform = `translateY(${seam}%) skewY(1.3deg) scaleY(${flap})`;
    } else {
      face.style.clipPath = `polygon(${edge}% -30%, ${seam + 4}% -30%, ${seam - 4}% 130%, ${edge}% 130%)`;
      fold.style.transform = `translateX(${seam}%) skewX(-12.4deg) scaleX(${flap})`;
    }
  }

  function tear(index, from) {
    tape.disabled = true;
    if (!motion.matches) {
      tape.hidden = true;
      return;
    }
    tape.classList.add('puxando');
    const start = performance.now();
    function finish(now) {
      const t = Math.min(1, (now - start) / 290);
      if (t === 1) {
        tape.hidden = true;
        return;
      }
      peel(index, from + (1.38 - from) * t * t);
      tape.style.opacity = Math.min(1, (1 - t) * 5);
      frame = requestAnimationFrame(finish);
    }
    finish(start);
  }

  function reveal(index, progress = 0) {
    if (!result.hidden) return;
    drag = null;
    select(index);
    tear(index, progress);
    if (!active.classList.contains('descoberto')) {
      active.classList.add('descoberto');
      active.setAttribute('aria-label', active.getAttribute('aria-label') + ', verso descoberto');
    }
    next = (index + 1) % tracks.length;
    const track = tracks[index];
    result.querySelector('q').textContent = window.versoHorney(track);
    song.href = track.href;
    song.querySelector('span').textContent = 'Ouvir ' + track.querySelector('span').firstChild.textContent.trim();
    prompt.hidden = true;
    result.hidden = false;
    result.querySelector('p').focus();
  }

  function replaceTape() {
    cancelAnimationFrame(frame);
    active?.classList.remove('alvo');
    active = null;
    stamp.hidden = true;
    tape.disabled = tape.hidden = false;
    tape.classList.remove('puxando', 'vertical');
    tape.style.opacity = face.style.clipPath = fold.style.transform = '';
  }

  tape.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, width: tape.offsetWidth };
    tape.setPointerCapture(event.pointerId);
  });

  function pull(event) {
    if (event.pointerId !== drag?.id) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    const distance = Math.max(Math.abs(dx), Math.abs(dy));
    if (distance < 12) {
      if (active) replaceTape();
      return;
    }
    const horizontal = Math.abs(dx) > Math.abs(dy);
    const index = horizontal ? (dx < 0 ? 0 : 3) : (dy < 0 ? 1 : 2);
    const progress = Math.min(.91, distance / (drag.width * (horizontal ? .43 : .29)));
    if (event.type === 'pointerup') {
      reveal(index, progress);
      return;
    }
    select(index);
    if (motion.matches) {
      tape.classList.add('puxando');
      peel(index, progress);
    }
  }

  tape.addEventListener('pointermove', pull);
  tape.addEventListener('pointerup', pull);
  tape.addEventListener('lostpointercapture', () => {
    if (!drag) return;
    drag = null;
    replaceTape();
  });
  oracle.addEventListener('keydown', event => {
    if (!result.hidden) return;
    const index = directions.findIndex(button => button.dataset.tecla === event.key);
    if (index === -1) return;
    event.preventDefault();
    reveal(index);
  });
  directions.forEach((button, index) => button.addEventListener('click', () => reveal(index)));
  tape.addEventListener('click', () => {
    const unseen = directions.findIndex(button => !button.classList.contains('descoberto'));
    reveal(unseen === -1 ? next : unseen);
  });
  result.querySelector('button').addEventListener('click', () => {
    replaceTape();
    result.hidden = true;
    prompt.hidden = false;
    tape.focus();
  });
  oracle.hidden = false;
})();
