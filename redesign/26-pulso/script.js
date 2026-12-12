(() => {
  const stage = document.querySelector('.palco');
  const lights = stage.querySelectorAll('.luzes i');
  const input = document.querySelector('[data-oraculo-input]');
  const eye = input.querySelector('horney-olho');
  const beats = input.querySelectorAll('.partitura g');
  const cursor = input.querySelector('.cursor');
  const invitation = input.querySelector('.convite');
  const initialText = invitation.textContent;
  const hint = document.querySelector('#como');
  const initialHint = hint.textContent;
  const count = document.querySelector('#contagem');
  const result = document.querySelector('[data-oraculo-result]');
  const heading = result.querySelector('h2');
  const song = result.querySelector('.faixa');
  const tracks = document.querySelectorAll('.faixas a');
  const monitor = document.querySelector('[data-monitor]');
  const play = document.querySelector('[data-ouvir]');
  const playLabel = play.querySelector('span');
  const reset = document.querySelector('[data-oraculo-reset]');
  const error = document.querySelector('.erro');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  const taps = [];
  const timers = [];
  let pressedAt;
  let riff;
  let audio;
  let playing = false;

  function listen(first, second) {
    if (Math.max(first, second) > 2 * Math.min(first, second)) {
      return first > second
        ? { title: 'Uma pausa antes do ataque.', track: 1, notes: [0, 12, 7] }
        : { title: 'Uma pausa antes do final.', track: 1, notes: [12, 3, 0] };
    }
    if (first > second * 1.25) return { title: 'Você acelerou.', track: 0, notes: [0, 3, 12] };
    if (second > first * 1.25) return { title: 'Você tirou o pé.', track: 2, notes: [15, 7, 0] };
    if (first + second < 680) return { title: 'Firme e ligeiro.', track: 0, notes: [0, 0, 7] };
    if (first + second > 1440) return { title: 'Devagar, sem desviar.', track: 2, notes: [0, 7, 14] };
    return { title: 'No mesmo passo.', track: 3, notes: [3, 7, 10] };
  }

  function pulse(index) {
    beats.forEach((beat, i) => beat.classList.toggle('atual', i === index));
    if (reducedMotion.matches) return;
    lights[index].animate({ opacity: [1, 0] }, { duration: 380, easing: 'ease-out' });
    eye.animate({ transform: ['scale(.91)', 'scale(1.045)', 'scale(1)'] }, { duration: 220, easing: 'ease-out' });
    beats[index].animate({ filter: ['drop-shadow(0 0 5px #fff0d6)', 'none'] }, 280);
  }

  function reveal() {
    const first = taps[1] - taps[0];
    const second = taps[2] - taps[1];
    const duration = taps[2] - taps[0];
    const reading = listen(first, second);
    riff = reading.notes.map((pitch, i) => ({ pitch, offset: taps[i] - taps[0] }));
    const middle = duration ? 24 + 252 * first / duration : 150;
    beats[1].setAttribute('transform', `translate(${middle} 22)`);
    result.querySelector('.tempos').textContent = `${Math.round(first)} ms  /  ${Math.round(second)} ms`;
    const track = tracks[reading.track];
    heading.textContent = reading.title;
    result.querySelector('.leitura q').textContent = window.versoHorney(track);
    song.href = track.href;
    song.querySelector('span').textContent = 'Ouvir ' + track.querySelector('span').firstChild.textContent.trim();
    song.setAttribute('aria-label', song.textContent.trim() + ' no Spotify');
    stage.classList.add('lido');
    input.disabled = true;
    result.hidden = false;
    monitor.hidden = true;
    play.hidden = false;
    heading.focus({ preventScroll: true });
    input.setAttribute('aria-hidden', 'true');
    if (audio) timers.push(setTimeout(mute, 240));
  }

  function strike() {
    pulse(taps.length);
    if (audio?.state !== 'running') return;
    const now = audio.currentTime;
    const kick = audio.createOscillator();
    const level = audio.createGain();
    kick.type = 'triangle';
    kick.frequency.setValueAtTime(520, now);
    kick.frequency.exponentialRampToValueAtTime(145, now + .012);
    kick.frequency.exponentialRampToValueAtTime(52, now + .11);
    level.gain.setValueAtTime(.001, now);
    level.gain.linearRampToValueAtTime(.26, now + .002);
    level.gain.exponentialRampToValueAtTime(.0001, now + .22);
    kick.connect(level).connect(audio.destination);
    kick.start(now);
    kick.stop(now + .22);
  }

  function tap(time) {
    taps.push(time);
    beats[taps.length - 1].classList.add('batida');
    reset.hidden = false;
    count.textContent = `${taps.length} de 3 toques`;
    if (taps.length === 3) return reveal();
    invitation.textContent = taps.length === 1 ? 'Mais dois toques' : 'Só mais um toque';
    hint.textContent = taps.length === 1 ? '1 de 3' : `2 de 3  ·  ${Math.round(time - taps[0])} ms`;
  }

  // O ataque é imediato, mas arrastar a página não confirma uma batida.
  input.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || input.disabled) return;
    pressedAt = event.timeStamp;
    strike();
  });
  input.addEventListener('pointercancel', () => { pressedAt = undefined; });
  input.addEventListener('click', event => {
    if (!event.detail || pressedAt === undefined) {
      strike();
      tap(event.timeStamp);
    } else {
      tap(pressedAt);
    }
    pressedAt = undefined;
  });
  input.addEventListener('keydown', event => {
    if (event.key !== ' ' && event.key !== 'Enter') return;
    event.preventDefault();
    if (event.repeat) return;
    strike();
    tap(event.timeStamp);
  });

  function mute() {
    monitor.setAttribute('aria-pressed', 'false');
    if (audio) audio.close();
    audio = null;
  }

  function stop() {
    timers.forEach(clearTimeout);
    timers.length = 0;
    mute();
    playing = false;
    playLabel.textContent = monitor.disabled ? 'Ver o ritmo' : 'Ouvir o riff';
    stage.querySelector('.luzes').getAnimations({ subtree: true }).forEach(animation => animation.cancel());
    input.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
    beats.forEach(beat => beat.classList.remove('atual'));
  }

  function unavailable() {
    mute();
    monitor.disabled = true;
    monitor.querySelector('span:last-child').textContent = 'Som indisponível';
    playLabel.textContent = playing ? 'Parar' : 'Ver o ritmo';
    if (playing) follow(0);
  }

  async function enableSound() {
    let ctx;
    try {
      ctx = new AudioEngine({ latencyHint: 'interactive' });
      audio = ctx;
      await ctx.resume();
    } catch {
      if (ctx && ctx !== audio) return;
      unavailable();
      error.textContent = 'Sem áudio neste navegador. A luz acompanha os toques.';
      return;
    }
    if (ctx === audio && playing) playRiff(ctx);
  }

  if (!AudioEngine) unavailable();
  monitor.addEventListener('click', () => {
    if (audio) return mute();
    monitor.setAttribute('aria-pressed', 'true');
    enableSound();
  });

  const release = 1.18;
  function pluck(ctx, wave, start, { pitch, offset }, i) {
    const at = start + offset / 1000;
    const next = riff[i + 1];
    const duration = next ? Math.min(.84, (next.offset - offset) / 1000 + .06) : release;
    const frequency = 146.83 * 2 ** (pitch / 12);
    const body = ctx.createBiquadFilter();
    body.frequency.setValueAtTime(4300, at);
    body.frequency.exponentialRampToValueAtTime(frequency * 1.65, at + duration * .7);
    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(0, at);
    envelope.gain.linearRampToValueAtTime(i === 1 ? .104 : .14, at + .004);
    envelope.gain.exponentialRampToValueAtTime(.0001, at + duration);
    body.connect(envelope).connect(ctx.destination);
    const string = ctx.createOscillator();
    string.setPeriodicWave(wave);
    string.frequency.setValueAtTime(frequency * 1.024, at);
    string.frequency.exponentialRampToValueAtTime(frequency, at + .04);
    const bass = ctx.createOscillator();
    bass.type = 'triangle';
    bass.frequency.value = frequency * .498;
    string.connect(body);
    bass.connect(body);
    string.start(at);
    bass.start(at);
    string.stop(at + duration);
    bass.stop(at + duration);
  }

  function playRiff(ctx) {
    const harmonics = new Float32Array([0, 1, .46, .31, .18, .09, .14, .12, .04, .08, .05, .03]);
    const wave = ctx.createPeriodicWave(new Float32Array(harmonics.length), harmonics);
    const start = ctx.currentTime + .02;
    riff.forEach((note, i) => pluck(ctx, wave, start, note, i));
    follow(Math.max(0, start - ctx.currentTime + (ctx.outputLatency || 0)) * 1000);
  }

  function follow(delay) {
    const duration = riff[2].offset;
    riff.forEach(({ offset }, i) => timers.push(setTimeout(() => pulse(i), delay + offset)));
    if (!reducedMotion.matches && duration) {
      cursor.animate({ transform: ['translateX(0)', 'translateX(252px)'], opacity: [1, 1] }, { delay, duration });
    }
    timers.push(setTimeout(stop, delay + duration + release * 1000));
  }

  play.addEventListener('click', () => {
    if (playing) return stop();
    stop();
    playing = true;
    if (monitor.disabled) {
      playLabel.textContent = 'Parar';
      follow(0);
    } else {
      playLabel.textContent = 'Parar o riff';
      enableSound();
    }
  });

  function restart() {
    stop();
    taps.length = 0;
    pressedAt = undefined;
    riff = null;
    beats[1].setAttribute('transform', 'translate(150 22)');
    beats.forEach(beat => beat.classList.remove('batida'));
    stage.classList.remove('lido');
    invitation.textContent = initialText;
    hint.textContent = initialHint;
    result.hidden = true;
    monitor.hidden = false;
    reset.hidden = true;
    play.hidden = true;
    error.textContent = '';
    count.textContent = 'Pronto pra outro ritmo.';
    input.disabled = false;
    input.removeAttribute('aria-hidden');
  }

  reset.addEventListener('click', () => {
    restart();
    input.focus({ preventScroll: true });
  });
  function pause() {
    if (riff) stop();
    else restart();
  }
  window.addEventListener('pagehide', pause);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
  });
})();
