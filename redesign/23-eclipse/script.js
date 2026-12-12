const oracle = document.querySelector('#taro');
const draw = oracle.querySelector('[data-taro-draw]');
const reading = oracle.querySelector('.reading');
const result = reading.querySelector('[data-taro-result]');
const illustration = result.querySelector('.symbol');
const number = result.querySelector('.number');
const title = result.querySelector('#arcano');
const text = result.querySelector('#leitura');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function showReading() {
  const card = window.Taro.tirar();
  illustration.innerHTML = card.arte;
  number.textContent = card.numero;
  title.textContent = card.nome;
  text.textContent = card.leitura;
  draw.hidden = true;
  reading.hidden = false;
  result.focus({ preventScroll: true });
  reading.scrollIntoView({ block: 'nearest' });
  if (!reducedMotion.matches) {
    illustration.animate([
      { opacity: .25, transform: 'scale(.88)' },
      { opacity: 1, transform: 'scale(1)' }
    ], { duration: 320, easing: 'ease-out' });
  }
}

draw.addEventListener('click', showReading);
reading.querySelector('[data-taro-again]').addEventListener('click', showReading);
reading.querySelector('.return').addEventListener('click', () => {
  reading.hidden = true;
  draw.hidden = false;
  draw.focus({ preventScroll: true });
  draw.scrollIntoView({ block: 'nearest' });
});
