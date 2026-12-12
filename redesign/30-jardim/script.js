(() => {
  const oracle = document.querySelector('.oraculo');
  const tape = oracle.querySelector('.fita');
  const prompt = oracle.querySelector('#convite');
  const result = oracle.querySelector('[data-oraculo-result]');
  const song = result.querySelector('a');
  const tracks = document.querySelectorAll('.faixas a');
  const directions = ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight'];
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  let start;
  let previous = -1;

  function reveal(index) {
    previous = index;
    const track = tracks[index];
    result.querySelector('q').textContent = versoHorney(track);
    song.href = track.href;
    song.querySelector('span').textContent = 'Ouvir ' + track.querySelector('span').firstChild.textContent.trim();
    tape.hidden = prompt.hidden = true;
    result.hidden = false;
    result.querySelector('p').focus({ preventScroll: true });
  }

  function release() {
    start = null;
    tape.style.transform = '';
  }

  tape.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    start = { id: event.pointerId, x: event.clientX, y: event.clientY };
    tape.setPointerCapture(start.id);
  });
  tape.addEventListener('pointermove', event => {
    if (event.pointerId !== start?.id || !motion.matches) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    tape.style.transform = `translate(${dx * .8}px, ${dy * .8}px) rotate(${dx / 12}deg)`;
  });
  tape.addEventListener('pointerup', event => {
    if (event.pointerId !== start?.id) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    release();
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 14) return;
    const direction = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 0 : 3) : (dy < 0 ? 1 : 2);
    reveal(direction);
  });
  tape.addEventListener('lostpointercapture', release);
  tape.addEventListener('keydown', event => {
    const index = directions.indexOf(event.key);
    if (index === -1) return;
    event.preventDefault();
    reveal(index);
  });
  tape.addEventListener('click', () => {
    if (result.hidden) reveal((previous + 1) % tracks.length);
  });
  result.querySelector('button').addEventListener('click', () => {
    result.hidden = true;
    tape.hidden = prompt.hidden = false;
    tape.focus({ preventScroll: true });
  });
  oracle.hidden = false;
})();
