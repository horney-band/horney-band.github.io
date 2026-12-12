(() => {
  // Contorno vetorizado de eye-tight.png. A pupila e o reflexo se movem juntos.
  const desenho = document.createElement('template');
  desenho.innerHTML = `
    <style>
      :host { display: block; aspect-ratio: 458 / 418; }
      svg { width: 100%; height: 100%; display: block; overflow: visible; fill: var(--tinta, #111); }
      .luz { fill: var(--luz, #fff4df); }
      .olho { transform-origin: 225px 212px; }
      @media (prefers-reduced-motion: no-preference) {
        .pupila { transition: transform 95ms ease-out; }
      }
    </style>
    <svg viewBox="0 0 458 418" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <path d="M391 30 380 30 372 36 365 52 356 62 352 72 340 89 318 105 312 104 304 94 300 80 300 69 297 65 297 36 300 20 300 6 297 1 287 1 284 5 282 12 277 19 277 26 274 32 273 41 271 42 268 50 268 56 264 61 261 71 248 83 241 81 234 74 231 68 223 41 218 31 214 12 206 5 199 5 191 14 191 25 188 30 188 55 185 63 184 81 174 100 172 100 167 94 165 88 161 85 160 80 152 70 150 53 144 33 141 30 129 30 122 38 124 42 122 50 125 58 124 102 122 104 123 107 119 116 120 118 118 119 118 124 112 131 94 119 92 113 78 100 72 90 63 81 54 81 48 90 50 94 49 97 54 105 55 112 58 115 61 125 66 130 67 139 73 147 76 159 80 164 80 172 73 179 66 179 60 176 54 176 50 173 42 172 35 167 25 167 21 163 13 160 5 160 1 163 1 178 6 180 17 191 25 196 31 197 36 204 47 213 48 217 54 223 54 229 52 231 26 242 17 242 8 246 4 251 4 257 11 263 40 260 39 267 42 271 33 285 32 292 26 298 23 307 14 317 15 319 9 328 9 336 15 342 22 342 59 315 75 309 80 309 86 305 92 309 90 312 92 315 92 322 87 336 87 345 83 350 85 354 80 362 80 369 77 375 77 386 79 390 84 393 89 393 94 390 95 386 101 380 107 365 125 340 136 332 143 331 146 336 147 346 149 347 149 353 147 355 146 384 144 385 146 388 144 405 146 409 153 414 153 416 157 416 158 413 163 413 168 409 196 358 209 346 212 346 217 351 220 359 222 360 226 385 232 395 230 397 232 400 232 406 236 410 245 410 251 407 253 404 252 394 254 383 256 381 256 372 262 356 262 349 266 339 271 335 271 331 278 324 280 324 292 336 299 349 308 357 327 385 331 387 339 384 342 379 342 374 336 356 335 327 333 324 333 320 335 318 334 315 338 309 343 305 353 312 356 312 362 320 370 323 378 330 387 329 392 324 391 315 387 307 383 289 377 279 377 264 391 264 400 269 417 274 426 272 431 266 431 262 427 254 416 247 401 233 393 222 392 217 416 216 456 197 456 195 446 188 428 189 419 195 411 194 399 196 395 194 409 159 418 149 418 146 424 140 428 131 444 112 444 105 441 101 435 99 429 100 420 109 413 112 386 135 381 137 376 143 370 143 361 147 357 146 357 133 362 122 364 108 367 103 367 96 379 76 382 66 396 44 396 36Z"/>
      <defs>
        <clipPath id="palpebra"><path d="M85 229 117 188 139 171Q222 103 312 166L333 182 362 214 333 239 292 262 273 268 265 273 221 280 197 279 195 277 168 273 131 258 104 241 95 238 92 233Z"/></clipPath>
      </defs>
      <g class="olho">
        <g clip-path="url(#palpebra)">
          <rect class="luz" x="80" y="110" width="290" height="175"/>
          <g class="pupila">
            <path d="M139 172C143 79 310 61 315 183Q312 222 286 243 253 271 209 266 153 259 140 215L137 202 136 186Z"/>
            <path class="luz" d="M173 146 169 150 163 161 163 170 165 172 165 175 175 185 191 185 200 178 208 166 206 154 202 150 193 146Z"/>
          </g>
        </g>
      </g>
    </svg>`;

  const movimento = matchMedia('(prefers-reduced-motion: no-preference)');
  const visiveis = new Set();
  let alvoX, alvoY, quadro;

  function olhar() {
    quadro = 0;
    for (const olho of visiveis) {
      const caixa = olho.getBoundingClientRect();
      const dx = alvoX - caixa.left - caixa.width / 2;
      const dy = alvoY - caixa.top - caixa.height / 2;
      const escala = Math.hypot(dx, dy, Math.max(50, caixa.width * .5));
      olho.pupila.style.transform = `translate(${43 * dx / escala}px, ${24 * dy / escala}px)`;
    }
  }

  function agendar() {
    if (visiveis.size && !quadro && alvoX !== undefined) quadro = requestAnimationFrame(olhar);
  }

  function mirar(evento) {
    alvoX = evento.clientX;
    alvoY = evento.clientY;
    agendar();
  }

  const observador = new IntersectionObserver(entradas => {
    for (const entrada of entradas) {
      if (entrada.isIntersecting) visiveis.add(entrada.target);
      else visiveis.delete(entrada.target);
    }
    agendar();
  });

  class Olho extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({mode: 'open'}).append(desenho.content.cloneNode(true));
      this.pupila = this.shadowRoot.querySelector('.pupila');
      this.olho = this.shadowRoot.querySelector('.olho');
    }

    connectedCallback() { observador.observe(this); }
    disconnectedCallback() {
      observador.unobserve(this);
      visiveis.delete(this);
    }

    piscar() {
      if (movimento.matches) this.olho.animate({transform: ['scaleY(1)', 'scaleY(.025)', 'scaleY(1)']}, 190);
    }
  }

  customElements.define('horney-olho', Olho);
  document.addEventListener('pointerdown', mirar, {capture: true, passive: true});
  document.addEventListener('pointermove', evento => {
    if (movimento.matches) mirar(evento);
  }, {capture: true, passive: true});
  document.addEventListener('focusin', ({target}) => {
    if (target.matches(':focus-visible')) {
      const caixa = target.getBoundingClientRect();
      alvoX = caixa.left + caixa.width / 2;
      alvoY = caixa.top + caixa.height / 2;
      agendar();
    }
  });
  document.addEventListener('scroll', agendar, {capture: true, passive: true});
  window.addEventListener('resize', agendar);
  movimento.addEventListener('change', () => {
    if (!movimento.matches) {
      alvoX = undefined;
      cancelAnimationFrame(quadro);
      quadro = 0;
      for (const olho of document.querySelectorAll('horney-olho')) olho.pupila.style.transform = '';
    }
  });
})();
