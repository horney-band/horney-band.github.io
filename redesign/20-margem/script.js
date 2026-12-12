const taro = document.querySelector('#taro');
const draw = taro.querySelector('[data-taro-draw]');
const result = taro.querySelector('[data-taro-result]');

draw.addEventListener('click', () => {
  const { numero, nome, leitura, arte } = window.Taro.tirar();
  taro.querySelector('.number').textContent = numero;
  taro.querySelector('.art').innerHTML = arte;
  result.querySelector('h3').textContent = `${numero} — ${nome}`;
  result.querySelector('p').textContent = leitura;

  if (result.hidden) {
    taro.querySelector('.invitation').hidden = true;
    taro.querySelector('.back').hidden = true;
    taro.querySelector('.front').hidden = false;
    taro.classList.add('read');
    result.hidden = false;
    draw.querySelector('span').textContent = 'Tirar outra carta';
    draw.setAttribute('data-taro-again', '');
  }

  draw.scrollIntoView({ block: 'nearest' });
});
