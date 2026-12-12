(() => {
  const stage = document.querySelector('.palco');
  const input = document.querySelector('[data-oraculo-input]');
  const eye = input.querySelector('horney-olho');
  const beats = input.querySelectorAll('.partitura g');
  const invitation = input.querySelector('.convite');
  const initialText = invitation.textContent;
  const count = document.querySelector('#contagem');
  const result = document.querySelector('[data-oraculo-result]');
  const heading = result.querySelector('h2');
  const song = result.querySelector('.faixa');
  const tracks = document.querySelectorAll('.faixas a');
  const actions = document.querySelector('.acoes');
  const play = document.querySelector('[data-ouvir]');
  const playLabel = play.querySelector('span');
  const error = document.querySelector('.erro');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const taps = [];
  let riff;
  let audio;

  function listen([a, b, c, d], mean) {
    const swing = Math.min(a, c) - Math.max(b, d);
    const reverse = Math.min(b, d) - Math.max(a, c);
    const change = (c + d - a - b) / (2 * mean);
    if (swing > mean * .24 || reverse > mean * .24) {
      return {
        title: swing > 0 ? 'Você espera e dispara.' : 'Você corre e espera.',
        text: 'Duas vozes disputam o mesmo microfone. Uma pede pra ficar. A outra já chamou o carro.',
        track: 1, notes: swing > 0 ? [0, 12, 7, 15, 10] : [12, 3, 10, 0, 7]
      };
    }
    if (Math.max(b, c) > Math.max(a, d) * 1.45 && Math.max(b, c) > mean * 1.35) {
      return {
        title: 'Um silêncio no meio.',
        text: 'Nesse intervalo cabia o nome de alguém. Aposto que você ouviu.',
        track: 3, notes: [3, 10, 12, 7, 3]
      };
    }
    if (change < -.25) {
      return {
        title: 'Seu pulso acelerou.',
        text: 'Você já desceu a escada de dois em dois degraus. A briga continua lá em cima.',
        track: 0, notes: [0, 3, 5, 7, 12]
      };
    }
    if (change > .25) {
      return {
        title: 'Você foi tirando o pé.',
        text: 'Tem dias em que a melhor parte da volta pra casa é ficar no carro até a música acabar.',
        track: 2, notes: [15, 12, 10, 7, 0]
      };
    }
    if (Math.max(a, b, c, d) - Math.min(a, b, c, d) > mean * .4) {
      return {
        title: 'Uma quebra no passo.',
        text: 'Você ensaiou a frase a noite inteira. Na hora, saiu outra. Era essa.',
        track: 1, notes: [0, 7, 3, 10, 5]
      };
    }
    if (mean < 340) {
      return {
        title: 'Firme e ligeiro.',
        text: 'O show acabou. No ônibus de volta, seu tênis ainda faz o papel do bumbo.',
        track: 0, notes: [0, 0, 7, 3, 0]
      };
    }
    if (mean > 720) {
      return {
        title: 'Devagar, sem desviar.',
        text: 'A rua já dormiu. Você ainda sabe de cor o barulho daquela chave no portão.',
        track: 2, notes: [0, 7, 14, 15, 12]
      };
    }
    return {
      title: 'Tudo no mesmo passo.',
      text: 'Tem gente que você reconhece só pelo jeito de bater na porta. Quem reconheceria o seu?',
      track: 3, notes: [3, 7, 10, 12, 7]
    };
  }

  function flash(el, frames, duration, delay = 0) {
    if (!reducedMotion.matches) el.animate(frames, { duration, delay, easing: 'ease-out' });
  }

  function pulse(delay = 0) {
    flash(eye, [
      { transform: 'scale(.93)', filter: 'drop-shadow(0 0 24px #ff694c)' },
      { transform: 'scale(1.05)', offset: .3 },
      { transform: 'scale(1)' }
    ], 290, delay);
  }

  function reveal() {
    const gaps = taps.slice(1).map((tap, i) => tap - taps[i]);
    const mean = (taps[4] - taps[0]) / 4;
    const reading = listen(gaps, mean);
    // Keep ordinary beats intact; compress only extremes for a playable five-note phrase.
    const unit = Math.max(215, Math.min(780, mean));
    let time = 0;
    riff = reading.notes.map((pitch, i) => {
      if (i) time += unit * Math.max(.43, Math.min(1.85, gaps[i - 1] / mean));
      const accent = i ? Math.min(1.16, .48 + gaps[i - 1] / mean * .47) : 1.12;
      return { time, pitch, accent };
    });
    beats.forEach((beat, i) => {
      beat.setAttribute('transform', `translate(${12 + 232 * riff[i].time / time} 21)`);
      beat.style.setProperty('--peso', riff[i].accent);
    });

    const track = tracks[reading.track];
    heading.textContent = reading.title;
    result.querySelector('.leitura').textContent = reading.text;
    song.href = track.href;
    song.querySelector('span').textContent = 'Ouvir ' + track.querySelector('span').firstChild.textContent.trim();
    song.setAttribute('aria-label', song.textContent.trim() + ' no Spotify');
    stage.classList.add('lido');
    input.disabled = true;
    result.hidden = false;
    actions.hidden = false;
    heading.focus({ preventScroll: true });
    input.setAttribute('aria-hidden', 'true');
    if (!reducedMotion.matches) eye.piscar();
  }

  function tap() {
    const i = taps.length;
    const now = performance.now();
    taps.push(i ? Math.max(taps[i - 1] + 1, now) : now);
    const beat = beats[i];
    beat.classList.add('batida');
    beat.style.setProperty('--peso', i ? Math.min(1.16, .55 + (now - taps[i - 1]) / 1050) : 1.12);
    pulse();
    count.textContent = `${i + 1} de 5 toques`;
    if (i === 4) reveal();
    else invitation.textContent = count.textContent;
  }

  input.addEventListener('click', tap);
  input.addEventListener('keydown', event => {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      if (!event.repeat) tap();
    }
  });

  function stop() {
    if (audio) {
      audio.close();
      audio = null;
    }
    input.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
    playLabel.textContent = 'Ouvir o riff';
  }

  function pluck(ctx, output, wave, index, start) {
    const note = riff[index];
    const at = start + note.time / 1000;
    const last = index === 4;
    const duration = last ? 1.38 : Math.min(.88, (riff[index + 1].time - note.time) / 950 + .14);
    const frequency = 146.83 * 2 ** (note.pitch / 12);
    const body = ctx.createBiquadFilter();
    body.frequency.setValueAtTime(4200 * note.accent, at);
    body.frequency.exponentialRampToValueAtTime(frequency * 1.6, at + duration * .7);
    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(0, at);
    envelope.gain.linearRampToValueAtTime(.115 * note.accent, at + .006);
    envelope.gain.exponentialRampToValueAtTime(.0001, at + duration);
    body.connect(envelope).connect(output);

    const string = ctx.createOscillator();
    string.setPeriodicWave(wave);
    string.frequency.setValueAtTime(frequency * 1.021, at);
    string.frequency.exponentialRampToValueAtTime(frequency, at + .047);
    const bass = ctx.createOscillator();
    bass.type = 'triangle';
    bass.frequency.value = frequency * .498;
    string.connect(body);
    bass.connect(body);
    string.start(at);
    bass.start(at);
    string.stop(at + duration);
    bass.stop(at + duration + (last ? .22 : 0));
    if (last) bass.onended = () => { if (audio === ctx) stop(); };

    const delay = Math.max(0, (at - ctx.currentTime) * 1000);
    pulse(delay);
    flash(beats[index], [{ opacity: .35 }, { opacity: 1, filter: 'drop-shadow(0 0 6px #fff0d6)' }, { opacity: 1, filter: 'none' }], 300, delay);
  }

  play.addEventListener('click', async () => {
    if (audio) return stop();
    error.textContent = '';
    let ctx;
    try {
      ctx = new AudioContext();
      audio = ctx;
      playLabel.textContent = 'Parar o riff';
      await ctx.resume();
      if (audio !== ctx) return;
      const amplitudes = new Float32Array([0, 1, .46, .31, .18, .09, .14, .12, .04, .08, .05, .03]);
      const wave = ctx.createPeriodicWave(new Float32Array(amplitudes.length), amplitudes);
      const output = ctx.createGain();
      output.connect(ctx.destination);
      const delay = ctx.createDelay();
      delay.delayTime.value = .19;
      const echo = ctx.createGain();
      echo.gain.value = .23;
      output.connect(delay).connect(echo).connect(ctx.destination);
      const start = ctx.currentTime + .028;
      riff.forEach((_, i) => pluck(ctx, output, wave, i, start));
    } catch (cause) {
      if (ctx && audio !== ctx) return;
      stop();
      error.textContent = 'Não deu pra tocar o riff neste navegador.';
      console.error(cause);
    }
  });

  document.querySelector('[data-oraculo-reset]').addEventListener('click', () => {
    stop();
    taps.length = 0;
    riff = null;
    beats.forEach((beat, i) => {
      beat.setAttribute('transform', `translate(${12 + 58 * i} 21)`);
      beat.classList.remove('batida');
      beat.style.removeProperty('--peso');
    });
    stage.classList.remove('lido');
    invitation.textContent = initialText;
    result.hidden = true;
    actions.hidden = true;
    error.textContent = '';
    count.textContent = 'Pronto pra ouvir outro ritmo.';
    input.disabled = false;
    input.removeAttribute('aria-hidden');
    input.focus({ preventScroll: true });
  });

  window.addEventListener('pagehide', stop);
})();
