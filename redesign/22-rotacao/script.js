const taro = document.querySelector('#taro');
const pergunta = taro.querySelector('.pergunta');
const resultado = taro.querySelector('[data-taro-result]');
const tirar = taro.querySelector('[data-taro-draw]');
const carta = taro.querySelector('.carta');
const frente = carta.querySelector('.frente');
const verso = carta.querySelector('.verso');
const movimento = window.matchMedia('(prefers-reduced-motion: no-preference)');
let origem;

for (const abrir of document.querySelectorAll('[data-taro-open]')) {
  abrir.addEventListener('click', () => {
    origem = abrir;
    resultado.hidden = frente.hidden = true;
    pergunta.hidden = false;
    verso.removeAttribute('hidden');
    tirar.querySelector('span').textContent = 'Tirar uma carta';
    taro.showModal();
    taro.scrollTop = 0;
  });
}

taro.querySelector('.fechar').addEventListener('click', () => taro.close());
taro.addEventListener('click', event => {
  if (event.target === taro) taro.close();
});
taro.addEventListener('close', () => origem.focus({ preventScroll: true }));

tirar.addEventListener('click', () => {
  const { numero, nome, leitura, arte } = window.Taro.tirar();
  frente.querySelector('.numero').textContent = numero;
  frente.querySelector('.gravura').innerHTML = arte;
  resultado.querySelector('h3').textContent = nome;
  resultado.querySelector('p').textContent = leitura;
  pergunta.hidden = true;
  verso.setAttribute('hidden', '');
  resultado.hidden = frente.hidden = false;
  tirar.querySelector('span').textContent = 'Tirar outra carta';

  if (movimento.matches) {
    carta.animate([
      { transform: 'translate(-8%, 8%) rotate(-13deg)', opacity: .65 },
      { transform: 'rotate(-6deg)', opacity: 1 }
    ], { duration: 290, easing: 'ease-out' });
  }
  if (taro.scrollHeight > taro.clientHeight) {
    resultado.scrollIntoView({ block: 'nearest' });
  }
});
