(() => {
  const canto = document.querySelector('#canto');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-aspect-ratio: 7/5)');

  // canto.webp holds two drawings, one per row. Each row has three layers side by side:
  // the corner in the dark, then what the left and the right lamp light, in white.
  // Positions are in drawing pixels: lamps give the centre and top of each glass.
  const views = {
    wide: {
      w: 480, h: 256, top: 0,
      drawer: [148, 121], rug: [256, 199, 173, 35],
      lamps: [[166, 60], [370, 54]], bag: [194, 94, 135, 88], ash: [200, 209], eye: [254, 46],
      bulbs: [14, 16, 30, 21, 47, 23, 64, 24, 81, 23, 98, 19, 114, 14, 128, 15, 144, 21, 161, 25, 178, 27, 195, 27, 212, 26, 229, 22, 245, 17, 261, 10, 270, 13, 286, 19, 302, 24, 319, 27, 336, 27, 353, 25, 370, 21, 386, 15, 400, 17, 416, 22, 433, 24, 450, 23, 467, 18],
    },
    tall: {
      w: 384, h: 296, top: 256,
      drawer: [102, 154], rug: [192, 239, 149, 34],
      lamps: [[122, 92], [241, 86]], bag: [138, 152, 116, 76], ash: [117, 199], eye: [187, 58],
      bulbs: [13, 25, 30, 29, 47, 31, 64, 30, 81, 26, 104, 24, 120, 31, 137, 34, 154, 33, 170, 28, 185, 20, 199, 21, 215, 28, 231, 33, 248, 33, 265, 31, 281, 25, 296, 25, 312, 30, 329, 32, 346, 31, 363, 27, 379, 21],
    },
  };
  const scale = 3; // atlas pixels per drawing unit
  const GLASS = 40;
  const colours = [
    { name: 'rosa', hue: 330, light: 60 },
    { name: 'âmbar', hue: 32, light: 58 },
    { name: 'turquesa', hue: 172, light: 46 },
    { name: 'violeta', hue: 262, light: 66 },
  ];
  const empty = [
    'Pufe fundo, cinzeiro limpo. Falta o que acender.',
    'Sem fumaça, esse canto é só um pufe.',
  ];
  const thoughts = [
    'Vim aqui pra responder uma mensagem. Faz quarenta minutos que eu tô vendo vídeo.',
    'Pera. O que foi mesmo que eu vim fazer aqui?',
    'Eu sabia o telefone dela de cor. Ainda sei.',
    'Será que ela guardou a passagem também?',
    'Na volta daquele show a gente andou duas horas. Eu ainda dei a volta na quadra pra demorar mais.',
    'Acho que eu vou ligar.',
  ];

  canto.innerHTML = `
    <button class="voltar" type="button" data-voltar aria-label="Voltar ao quarto"><span aria-hidden="true">←</span> Quarto</button>
    <button class="viagem" type="button" hidden></button>
    <div class="palco">
      <canvas role="img" aria-label="Uma gata dorme no chão ao lado do pufe. Duas lâmpadas de lava iluminam o tapete redondo e a caixa de discos."></canvas>
      <button class="lava" type="button" aria-label="Lâmpada de lava da esquerda"><span class="lampejo" style="animation-delay: 3.4s"></span></button>
      <button class="gaveta" type="button" aria-label="Abrir gaveta" aria-expanded="false"><span class="lampejo"></span></button>
      <button class="pufe" type="button" aria-label="Pufe"><span class="lampejo" style="animation-delay: 1.2s"></span></button>
      <button class="lava" type="button" aria-label="Lâmpada de lava da direita"><span class="lampejo" style="animation-delay: 5.1s"></span></button>
    </div>`;
  const bag = canto.querySelector('.pufe');
  const drawer = canto.querySelector('.gaveta');
  const playback = canto.querySelector('.viagem');
  const lampButtons = [...canto.querySelectorAll('.lava')];
  const layer = () => document.createElement('canvas').getContext('2d');
  const stage = canto.querySelector('canvas').getContext('2d');
  const scene = layer(); // the corner before it reaches the stage
  const glow = [layer(), layer()]; // each lamp's light, in its colour of the moment
  const atlas = new Image();

  const lamps = [0, 1].map(colour => {
    const to = colours[colour];
    return { colour, to, hue: to.hue, light: to.light, stir: 0, clock: colour * 7, tinted: '' };
  });
  let view, raf, last, audio, output, seen;
  let open = false, collected = false, travelling = false;
  let recording, source, analyser, samples, patterns;
  let elapsed = 0, pulse = 0;
  let lit = false, high = 0, puff = 0, sunk = -1e4, tries = 0, thought = 0;

  function sound() {
    audio ??= new AudioContext();
    audio.resume();
    if (!output) {
      output = audio.createGain();
      output.connect(audio.destination);
    }
    return output;
  }

  function blip(from, to, length, volume = .05, delay = 0) {
    const destination = sound();
    const start = audio.currentTime + delay;
    const oscillator = new OscillatorNode(audio, { frequency: from });
    const gain = new GainNode(audio);
    oscillator.frequency.setValueAtTime(from, start);
    oscillator.frequency.exponentialRampToValueAtTime(to, start + length);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(.001, start + length);
    oscillator.connect(gain).connect(destination);
    oscillator.start(start);
    oscillator.stop(start + length);
  }

  function place(button, x, y, width, height) {
    Object.assign(button.style, {
      left: `${(x + width / 2) / view.w * 100}%`,
      top: `${y / view.h * 100}%`,
      width: `${width / view.w * 100}%`,
      height: `${height / view.h * 100}%`,
    });
  }

  function fit() {
    view = narrow.matches ? views.tall : views.wide;
    for (const ctx of [stage, scene, ...glow]) {
      ctx.canvas.width = view.w * scale;
      ctx.canvas.height = view.h * scale;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
    }
    lamps.forEach((lamp, i) => {
      lamp.tinted = '';
      place(lampButtons[i], view.lamps[i][0] - 13, view.lamps[i][1] - 9, 26, GLASS + 26);
    });
    place(bag, ...view.bag);
    place(drawer, ...view.drawer, 34, 42);
    patterns = null;
    draw();
  }

  function paintLayer(ctx, column) {
    const { w, h, top } = view;
    ctx.drawImage(atlas, column * w * scale, top * scale, w * scale, h * scale, 0, 0, w, h);
  }

  function tint(i, hue, light) {
    const colour = `hsl(${Math.round(hue)} 100% ${Math.round(light)}%)`;
    if (lamps[i].tinted === colour) return;
    lamps[i].tinted = colour;
    const context = glow[i];
    context.globalCompositeOperation = 'source-over';
    paintLayer(context, i + 1);
    context.globalCompositeOperation = 'multiply';
    context.fillStyle = colour;
    context.fillRect(0, 0, view.w, view.h);
  }

  const glass = new Path2D('M-4 1H4L8 39Q0 41 -8 39Z');
  const glint = new Path2D('M-3 4L-6.2 35 M3 5L4.3 17');
  function lava(lamp, cx, top, hue, light) {
    const time = lamp.clock;
    scene.save();
    scene.translate(cx, top);
    scene.clip(glass);
    const tint = scene.createLinearGradient(-8, 0, 8, 0);
    for (const [pos, l] of [[0, 12], [.42, 36], [.72, 26], [1, 12]]) {
      tint.addColorStop(pos, `hsl(${hue} 90% ${l}%)`);
    }
    scene.fillStyle = tint;
    scene.fillRect(-8, 0, 16, GLASS);
    // A soft, additive field lets wax droplets flow together as they pass.
    scene.globalCompositeOperation = 'lighter';
    for (let k = -2; k < 4; k++) {
      const phase = time * (.2 + k * .075) + k * 1.9;
      const y = k === -2 ? 42 : k === -1 ? -2 : GLASS * (.5 + .44 * Math.sin(phase));
      const x = k < 0 ? 0 : 2 * Math.sin(phase * .7 + k);
      const r = k === -2 ? 8 : 2.7 + 1.6 * y / GLASS + .55 * Math.sin(phase * 2.3);
      const wax = scene.createRadialGradient(x - .45, y - .7, 0, x, y, r);
      wax.addColorStop(0, `hsl(${hue + 18} 100% ${light + 12}%)`);
      wax.addColorStop(.64, `hsl(${hue} 100% ${light - 3}%)`);
      wax.addColorStop(.76, `hsl(${hue} 100% 43% / .6)`);
      wax.addColorStop(1, 'transparent');
      scene.fillStyle = wax;
      scene.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    scene.strokeStyle = '#ffeed494';
    scene.lineWidth = .63;
    scene.stroke(glint);
    scene.restore();
  }

  const tray = new Path2D('M3 3H31L36 20H-2Z');
  const mushroom = new Path2D('M-7 0Q0 -13 7 0Q0 3 -7 0Z');
  function cabinet() {
    const [x, y] = view.drawer;
    scene.save();
    scene.translate(x, y);
    scene.lineWidth = .75;
    scene.fillStyle = '#180f22';
    scene.fillRect(1, 1, 32, 28);
    if (open) {
      scene.fillStyle = '#51263b';
      scene.fill(tray);
      scene.strokeStyle = '#ef9467';
      scene.stroke(tray);
      if (!collected) {
        for (const [mx, my, colour] of [[12, 11, '#ff5365'], [23, 14, '#41daca']]) {
          scene.save();
          scene.translate(mx, my);
          scene.fillStyle = '#ffedbe';
          scene.fillRect(-1.5, 0, 3, 8);
          scene.fillStyle = colour;
          scene.fill(mushroom);
          scene.fillStyle = '#fff4c9';
          for (const [dx, dy] of [[-3, -2], [0, -4], [3, -1]]) {
            scene.beginPath();
            scene.arc(dx, dy, 1, 0, 2 * Math.PI);
            scene.fill();
          }
          scene.restore();
        }
      }
    }
    scene.translate(17, open ? 18 : 2);
    const half = open ? 19 : 15;
    const wood = scene.createLinearGradient(0, 0, 0, 25);
    wood.addColorStop(0, '#cb7453');
    wood.addColorStop(.12, '#92434a');
    wood.addColorStop(1, '#55203a');
    scene.fillStyle = wood;
    scene.fillRect(-half, 0, half * 2, 25);
    scene.strokeStyle = '#241023';
    scene.strokeRect(-half, 0, half * 2, 25);
    scene.strokeStyle = '#e58a5f';
    scene.strokeRect(2 - half, 3, half * 2 - 4, 19);
    scene.strokeStyle = '#562037';
    scene.strokeRect(3 - half, 4, half * 2 - 6, 17);
    scene.beginPath();
    scene.ellipse(0, 12, 4.7, 2.6, 0, 0, 2 * Math.PI);
    scene.fillStyle = '#dc895a';
    scene.fill();
    scene.stroke();
    scene.fillStyle = '#ffdb95';
    scene.fillRect(-3, 10.4, 6, 1);
    scene.restore();
  }

  function twinkle(time) {
    const { bulbs } = view;
    for (let i = 0; i < bulbs.length; i += 2) {
      const x = bulbs[i], y = bulbs[i + 1], n = i / 2;
      if (high > .02 || travelling) {
        scene.globalAlpha = travelling ? 1 : high * .85;
        scene.fillStyle = `hsl(${Math.round(time * 50 + n * 31) % 360} 100% 74%)`;
        scene.fillRect(x, y, 2, 2);
      }
      if (Math.sin(time * (1.1 + n % 5 * .37) + n * 1.9) > .93) {
        scene.globalAlpha = .55;
        scene.fillStyle = '#fff6d8';
        scene.fillRect(x - 1, y, 4, 2);
        scene.fillRect(x, y - 1, 2, 4);
      }
    }
    scene.globalAlpha = 1;
  }

  // Everything the smoke brings: the poster stares back, the joint burns, dust drifts up.
  function trip(time, moving) {
    const [ex, ey] = view.eye;
    const [ax, ay] = view.ash;
    const blink = moving && time % 6.5 < .16;
    if (!travelling) {
      scene.globalAlpha = blink ? 1 : high;
      scene.save();
      scene.translate(ex + 4, ey + 5);
      scene.fillStyle = '#090815';
      scene.beginPath();
      scene.ellipse(0, 0, 10, 7, 0, 0, 2 * Math.PI);
      scene.fill();
      if (!blink) {
        scene.fillStyle = `hsl(${24 + 12 * Math.sin(time)} 100% ${72 + 8 * Math.sin(time * 1.7)}%)`;
        scene.beginPath();
        scene.moveTo(-10, 0);
        scene.quadraticCurveTo(0, -11, 10, 0);
        scene.quadraticCurveTo(0, 10, -10, 0);
        scene.fill();
        scene.fillStyle = '#0d0a1f';
        scene.beginPath();
        scene.arc(Math.sin(time) * 2, -.5, 4.5, 0, 2 * Math.PI);
        scene.fill();
      }
      scene.restore();
    }

    for (let n = 0; n < 14; n++) {
      const life = (time * (.035 + n % 4 * .012) + n * .37) % 1;
      scene.globalAlpha = high * .55 * Math.sin(life * Math.PI);
      scene.fillStyle = `hsl(${Math.round(n * 47 + time * 30) % 360} 100% 80%)`;
      scene.fillRect(Math.round(n * .618 % 1 * view.w + 6 * Math.sin(time * .5 + n)), Math.round(view.h * (.74 - life * .68)), 1, 1);
    }

    // Paper, shade and filter match the one that was in the pocket.
    scene.globalAlpha = 1;
    for (let k = 0; k < 10; k++) {
      const x = ax - 3 + k, y = ay - 4 + Math.round(k * .34);
      scene.fillStyle = k > 7 ? '#c88a58' : '#fff1d0';
      scene.fillRect(x, y, 1, 1);
      scene.fillStyle = k > 7 ? '#9a6540' : '#d9c09a';
      scene.fillRect(x, y + 1, 1, 1);
    }
    const ember = .5 + .5 * Math.sin(time * 1.6) + puff;
    scene.fillStyle = '#ff5a2a';
    scene.fillRect(ax - 5, ay - 4, 2, 2);
    if (ember > .6) {
      scene.fillStyle = '#ffd27a';
      scene.fillRect(ax - 5, ay - 4, 1, 1);
    }
    scene.globalCompositeOperation = 'lighter';
    scene.globalAlpha = Math.min(1, .16 + .2 * ember);
    scene.fillStyle = '#ff7a3c';
    scene.fillRect(ax - 7, ay - 5, 6, 4);
    scene.fillRect(ax - 6, ay - 6, 4, 6);
    scene.globalCompositeOperation = 'source-over';

    const rise = Math.round(view.h * .36);
    scene.fillStyle = '#f4e9ff';
    for (let curl = 0; curl < 2; curl++) {
      for (let s = 0; s < rise; s++) {
        const k = s / rise;
        const sway = (1 + s * .1) * (1 + puff) * Math.sin(s * (.1 + curl * .035) - time * (1.2 + curl * .4) + curl * 2.6);
        const alpha = Math.round((1 - k) ** 1.3 * (.62 - curl * .2 + puff * .3) * high * 6) / 6;
        if (!alpha) continue;
        scene.globalAlpha = Math.min(1, alpha);
        scene.fillRect(Math.round(ax - 4 + sway + k * k * (curl ? -9 : 7)), ay - 6 - s, k > .45 ? 2 : 1, 1);
      }
    }
    scene.globalAlpha = 1;
  }

  // Polar coordinates stay fixed to the painting. Compress the second rosette
  // into the plane of the rug, leaving holes for the things sitting on it.
  function rosette(cx, cy, w, h, floor) {
    const tile = layer();
    tile.canvas.width = w * 2;
    tile.canvas.height = h * 2;
    const image = tile.createImageData(2 * w, 2 * h);
    const pixels = image.data;
    const radius = new Float32Array(w * h * 4);
    const angle = new Float32Array(radius.length);
    const [bx, by, bw, bh] = view.bag;
    const [ax, ay] = view.ash;
    for (let y = -h, i = 0; y < h; y++) {
      for (let x = -w; x < w; x++, i++) {
        const r = Math.hypot(x / w, y / h);
        if (r >= 1) continue;
        if (floor) {
          if (cy + y < by + bh + 4 && cx + x > bx && cx + x < bx + bw) continue;
          if (Math.hypot((cx + x - ax) / 18, (cy + y - ay) / 8) < 1) continue;
          if (Math.hypot((cx + x - bx - bw + 11) / 18, (cy + y - by - bh) / 13) < 1) continue;
          if (Math.hypot((cx + x - bx - 1.32 * bw) / (.26 * bw), (cy + y - by - .81 * bh) / (.2 * bh)) < 1) continue;
        }
        radius[i] = r;
        angle[i] = Math.atan2(y / h, x / w);
      }
    }

    return (t, strength) => {
      const turn = Math.sin(t * .43) * 1.8;
      const bloom = strength * (.84 + .055 * Math.sin(t * 1.8) + pulse * .08);
      for (let i = 0; i < radius.length; i++) {
        const r = radius[i];
        if (!r) continue;
        const a = angle[i];
        const petal = Math.cos(a * (floor ? 12 : 10) + turn + 3 * r);
        const lace = Math.cos(20 * a - turn * 1.6 - r * 6);
        const wave = r * (floor ? 27 : 21) - t * 2.2 + petal * 2 + lace * .65;
        const band = Math.sin(wave);
        const rim = floor ? .97 : bloom + petal * .11 + lace * .035;
        const edge = rim - r;
        const j = i * 4;
        if (edge < 0) {
          pixels[j + 3] = 0;
          continue;
        }
        const hue = t * .65 - r * 7 + petal + band * .7 + (floor ? 2 : 0);
        const light = edge < .02 || band > .94 ? 1 : band > .35 ? .68 : band > -.65 ? .38 : .1;
        pixels[j] = (137 + 138 * Math.cos(hue)) * light;
        pixels[j + 1] = (120 + 128 * Math.cos(hue - 2.1)) * light;
        pixels[j + 2] = (171 + 110 * Math.cos(hue + 2.1)) * light;
        pixels[j + 3] = floor ? 175 : 245;
      }
      tile.putImageData(image, 0, 0);
      scene.globalAlpha = strength;
      scene.drawImage(tile.canvas, cx - w, cy - h);
    };
  }

  function bloom(t, strength) {
    const x = view.eye[0] + 4, y = view.eye[1] + 5;
    const size = view.bag[1] - y + 4;
    patterns ??= [rosette(x, y, size, size, false), rosette(...view.rug, true)];
    scene.globalCompositeOperation = 'screen';
    const light = scene.createRadialGradient(x, y, 0, x, y, view.w * .68);
    for (let i = 0; i <= 12; i++) {
      const hue = t * 36 - i * 48;
      light.addColorStop(i / 12, `hsl(${hue} 100% ${14 + pulse * 5 + 9 * Math.cos(t * 1.7 - i * 1.5)}%)`);
    }
    scene.globalAlpha = strength;
    scene.fillStyle = light;
    scene.fillRect(0, 0, view.w, view.h);
    scene.globalCompositeOperation = 'source-over';
    for (const paint of patterns) paint(t, strength);

    // The poster opens a much bigger eye, looking from one lamp to the other.
    const gaze = Math.round(Math.sin(t * .86) * 6);
    const lid = strength * (.8 + .2 * Math.cos(t * 1.7));
    const iris = `hsl(${t * 50 + 165} 100% 52%)`;
    const ink = '#160b29';
    for (let dx = -22; dx <= 22; dx++) {
      const half = Math.round(11 * lid * (1 - (dx / 22) ** 2));
      scene.fillStyle = ink;
      scene.fillRect(x + dx, y - half - 2, 1, 2 * half + 5);
      scene.fillStyle = '#fff2bc';
      scene.fillRect(x + dx, y - half, 1, 2 * half + 1);
      for (const r of [9, 7, 4]) {
        if (Math.abs(dx - gaze) > r) continue;
        const height = Math.min(half, Math.round(Math.sqrt(r * r - (dx - gaze) ** 2)));
        scene.fillStyle = r === 7 ? iris : ink;
        scene.fillRect(x + dx, y - height, 1, height * 2 + 1);
      }
    }
    scene.fillStyle = '#fff';
    scene.fillRect(x + gaze - 3, y - 3, 3, 3);
    scene.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 64; i++) {
      const life = (t * .09 + i * .618) % 1;
      const a = i * 2.4 + .24 * Math.sin(t * .6 + i);
      const distance = size + life * view.w * .55;
      const sx = Math.round(x + distance * Math.cos(a));
      const sy = Math.round(y + distance * Math.sin(a));
      const arm = Math.round((1.6 + pulse) * Math.sin(life * Math.PI));
      scene.globalAlpha = strength * Math.sin(life * Math.PI);
      scene.fillStyle = `hsl(${i * 57 + t * 40} 100% 70%)`;
      scene.fillRect(sx - arm, sy, arm * 2 + 1, 1);
      scene.fillRect(sx, sy - arm, 1, arm * 2 + 1);
    }
    scene.globalAlpha = 1;
    scene.globalCompositeOperation = 'source-over';
  }

  function draw(now = performance.now()) {
    if (!view || !atlas.naturalWidth) return;
    const { w, h } = view;
    const moving = !calm.matches;
    const time = moving ? now / 1000 : 0;

    scene.globalCompositeOperation = 'source-over';
    scene.globalAlpha = 1;
    paintLayer(scene, 0);
    cabinet();
    const t = moving ? elapsed : 3;
    const strength = travelling ? Math.min(1, t / 1.25) : 0;
    const hues = lamps.map((lamp, i) => Math.round(lamp.hue + high * 38 * Math.sin(time * .33 + i * 2.4) + strength * (t * 44 + i * 80)));
    scene.globalCompositeOperation = 'lighter';
    lamps.forEach((lamp, i) => {
      tint(i, hues[i], lamp.light);
      scene.globalAlpha = .9 + .1 * Math.sin(time * (.9 + i * .23) + i * 2);
      scene.drawImage(glow[i].canvas, 0, 0, w, h);
      const extra = high * (.22 + .12 * Math.sin(time * .6 + i * 3)) + lamp.stir * .35 + strength * (.3 + pulse * .6);
      if (extra > .01) {
        scene.globalAlpha = Math.min(1, extra);
        scene.drawImage(glow[i].canvas, 0, 0, w, h);
      }
    });
    scene.globalCompositeOperation = 'source-over';
    scene.globalAlpha = 1;
    lamps.forEach((lamp, i) => lava(lamp, ...view.lamps[i], hues[i], Math.round(lamp.light)));
    if (travelling) bloom(t, strength);
    twinkle(time);
    if (lit) trip(time, moving);

    if (moving && (high > .02 || travelling)) {
      // Afterimages, and rows that slide a pixel or two in slow bands.
      stage.globalAlpha = 1 - .38 * Math.max(high, strength);
      for (let y = 0, from = 0, shift = 0; y <= h; y++) {
        const next = y < h ? Math.round(high * 1.5 * Math.sin(y / 14 + time * .9)
          + strength * (3 + pulse) * Math.sin(y / 22 - t * 1.6)) : NaN;
        if (next === shift) continue;
        if (y > from) stage.drawImage(scene.canvas, 0, from * scale, w * scale, (y - from) * scale, shift, from, w, y - from);
        from = y;
        shift = next;
      }
      stage.globalAlpha = 1;
    } else {
      stage.drawImage(scene.canvas, 0, 0, w, h);
    }

    // The bag gives under the weight and springs back.
    const since = (now - sunk) / 1000;
    const give = 4 * Math.exp(-6 * since) * Math.cos(13 * since);
    if (moving && since >= 0 && Math.abs(give) > .25) {
      const [x, y, width, height] = view.bag;
      stage.drawImage(scene.canvas, (x - 4) * scale, (y - 6) * scale, (width + 8) * scale, (height + 8) * scale,
        x - 4 - give / 2, y - 6 + give, width + 8 + give, height + 8 - give);
    }
  }

  function step(seconds) {
    if (travelling) {
      elapsed += seconds;
      if (source) {
        analyser.getFloatTimeDomainData(samples);
        let energy = 0;
        for (const value of samples) energy += value * value;
        const rms = Math.sqrt(energy / samples.length);
        pulse += (Math.min(1, rms * 4) - pulse) * (1 - Math.exp(-seconds * 8));
      }
    }
    high += ((lit ? 1 : 0) - high) * (1 - Math.exp(-seconds * .6));
    puff = Math.max(0, puff - seconds * .8);
    for (const lamp of lamps) {
      const ease = 1 - Math.exp(-seconds * 7);
      lamp.hue += (((lamp.to.hue - lamp.hue) % 360 + 540) % 360 - 180) * ease;
      lamp.light += (lamp.to.light - lamp.light) * ease;
      lamp.stir = Math.max(0, lamp.stir - seconds * 1.4);
      lamp.clock += seconds * (1 + 10 * lamp.stir + high);
    }
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (now - last < 48) return;
    step(Math.min(.1, (now - last) / 1000));
    last = now;
    draw(now);
  }

  // Without motion the corner is a still picture, redrawn only when something changes.
  function still() {
    high = lit ? 1 : 0;
    puff = 0;
    for (const lamp of lamps) Object.assign(lamp, { hue: lamp.to.hue, light: lamp.to.light, stir: 0 });
    draw();
  }

  function wake() {
    cancelAnimationFrame(raf);
    if (!seen) return;
    if (calm.matches) return still();
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function touched(button) {
    button.classList.add('visto');
    if (calm.matches) still();
  }

  lamps.forEach((lamp, i) => {
    lampButtons[i].addEventListener('click', () => {
      do lamp.colour = (lamp.colour + 1) % colours.length;
      while (lamp.colour === lamps[1 - i].colour);
      lamp.to = colours[lamp.colour];
      lamp.stir = 1;
      blip(190, 540, .11);
      window.quarto.say(`Lava ${lamp.to.name}.`);
      touched(lampButtons[i]);
    });
  });

  drawer.addEventListener('click', () => {
    if (open && !collected) {
      collected = true;
      window.quarto.take('cogumelos', drawer);
      window.quarto.say('Cogumelos mágicos no bolso. Senta no pufe.');
      bag.setAttribute('aria-label', 'Sentar no pufe e comer os cogumelos');
      bag.classList.remove('visto');
      blip(480, 960, .22);
    } else {
      blip(open ? 180 : 80, open ? 80 : 180, .12);
      if (!open) window.quarto.say(collected ? 'Só poeira.' : 'Cogumelos mágicos! Pega ali na gaveta.');
    }
    open = !open;
    drawer.setAttribute('aria-expanded', String(open));
    drawer.setAttribute('aria-label', !open ? 'Abrir gaveta' : collected ? 'Fechar gaveta' : 'Pegar cogumelos mágicos');
    touched(drawer);
  });

  async function instrumental() {
    const response = await fetch('viagem.mp3');
    if (!response.ok) throw new Error(`viagem.mp3: ${response.status}`);
    return audio.decodeAudioData(await response.arrayBuffer());
  }

  function journey(active) {
    travelling = active;
    elapsed = pulse = 0;
    canto.classList.toggle('viajando', active);
    playback.hidden = false;
    playback.textContent = active ? 'Parar viagem' : 'Viajar de novo';
    if (calm.matches) still();
  }

  function stop() {
    if (!travelling) return;
    source?.stop();
    source?.disconnect();
    source = null;
    journey(false);
  }

  async function play() {
    sound();
    journey(true);
    // A second click or a scene change can come before the recording is ready.
    const pending = recording ??= instrumental();
    try {
      const buffer = await pending;
      if (!travelling || source) return;
      analyser ??= audio.createAnalyser();
      samples ??= new Float32Array(analyser.fftSize);
      source = new AudioBufferSourceNode(audio, { buffer, loop: true });
      source.connect(analyser);
      source.connect(output);
      source.start();
    } catch (error) {
      if (recording !== pending) return;
      recording = null;
      if (travelling) {
        stop();
        window.quarto.say('O som não entrou. Tenta viajar de novo.');
      }
      console.error(error);
    }
  }

  playback.addEventListener('click', () => travelling ? stop() : play());

  bag.addEventListener('click', () => {
    sunk = performance.now();
    blip(150, 55, .16, .08);
    if (window.quarto.use('cogumelos')) {
      bag.setAttribute('aria-label', lit ? 'Pufe, com o baseado aceso no cinzeiro' : 'Pufe');
      window.quarto.say('O tapete tá tocando OFF! · HORNEY');
      play();
    } else if (travelling || lit) {
      if (lit) puff = 1;
      window.quarto.say(thoughts[thought++ % thoughts.length]);
    } else if (window.quarto.has('baseado')) {
      window.quarto.use('baseado');
      lit = true;
      puff = 1;
      canto.classList.add('aceso');
      bag.setAttribute('aria-label', 'Pufe, com o baseado aceso no cinzeiro');
      blip(2600, 1500, .03, .03, .12);
      blip(2600, 1500, .03, .03, .22);
      blip(96, 62, .6, .04, .3);
      window.quarto.say('Aceso. O quarto respira mais devagar.');
    } else {
      window.quarto.say(empty[Math.min(tries++, empty.length - 1)]);
    }
    touched(bag);
  });

  function leave() {
    stop();
    output?.disconnect();
    output = null;
  }

  canto.closest('.room').addEventListener('troca', event => {
    if (event.detail !== 'canto') leave();
  });
  addEventListener('pagehide', leave);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) leave();
  });

  // Hidden with the scene or scrolled away, the corner stops drawing.
  new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    if (!seen) leave();
    wake();
  }).observe(canto);
  calm.addEventListener('change', wake);
  narrow.addEventListener('change', fit);
  atlas.addEventListener('load', () => {
    draw();
    wake();
  });
  // The drawing waits for the room's own painting to arrive.
  addEventListener('load', () => atlas.src = 'canto.webp?v=porta');
  fit();
})();
