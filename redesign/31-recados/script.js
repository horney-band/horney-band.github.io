(() => {
  const porId = id => document.getElementById(id);
  const form = porId('escrever');
  const de = porId('de');
  const pra = porId('pra');
  const recado = porId('recado');
  const resultado = porId('dedicatoria');
  const titulo = porId('destino');
  const editar = porId('editar');
  const copiar = porId('copiar');
  const aviso = porId('aviso');
  const endereco = porId('endereco');
  const faixa = porId('faixa');
  const faixas = document.querySelectorAll('#faixas a');
  let atual;
  let recebido = false;

  const respostas = [
    [/\b(desculpa|desculpe|perdoa|perdao|errei|briga|brigamos|culpa)\b/, 1, 'Um pedido de desculpas precisa de espaço pra resposta. Deixei uma pausa aqui.'],
    [/\b(saudades?|falta|distancia|longe|volta|voltar|reencontrar)\b/, 2, 'A saudade encurta um pouco quando duas pessoas ouvem a mesma música.'],
    [/\b(ansiedade|medo|triste|doeu|dificil|pesado|chora[r]?|dor|forca|cuidado|respira[r]?)\b/, 1, 'Li devagar. Essa é pra fazer companhia quando faltam as palavras.'],
    [/\b(silencio|desligar|pausa|cansad[oa]|off|offline|dormir|sumi|sumir|sossego|descansar|celular)\b/, 0, 'Dá pra desligar o mundo sem perder a conexão com alguém.'],
    [/\b(amo|amor|teu|beijo[s]?|paixao|apaixonad[oa]|gosto|adoro|crush|lind[oa]|namorad[oa]|coracao)\b|<3/, 3, 'Tem coisa que a gente ensaia dizer e acaba mandando em forma de música.'],
    [/\b(show[s]?|palco|banda|guitarra|gritar|canta[r]?|rock|som|fone[s]?|volume|pista)\b/, 0, 'Ouvi esse recado lá da primeira fila. Pode aumentar o volume.'],
    [/\b(mar|mergulhar|fundo|chuva|oceano|olho[s]?|noite|sonho[s]?|lembra|lembrei|memoria)\b/, 2, 'Esse recado parece o começo de uma lembrança que só vocês dois conhecem.'],
    [/\b(amig[oa]s?|parceir[oa]|irmao|irma|obrigad[oa]|valeu|juntos?|comigo|abraco|apoio)\b/, 1, 'Cada um com um lado do fone. Escolhi uma música com duas vozes.'],
    [/\b(feliz|parabens|aniversario|sorte|sorriso|alegria|presente|sempre)\b/, 3, 'Guarda esse som pra tocar toda vez que der vontade de comemorar.'],
    [/\?/, 2, 'A pergunta fica no ar. A resposta pode vir em outra música.'],
    [/!|\b(vamos|bora|coragem|basta|chega)\b/, 0, 'Li em voz alta. Essa vai bem com a guitarra no talo.'],
    [/\b(nos|gente|dois|duas|voces)\b/, 1, 'Um recado no plural pede um dueto. Aqui vão Duda e Dani.'],
  ];

  function ler(texto) {
    const palavras = texto.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
    for (const [tema, indice, resposta] of respostas) {
      if (tema.test(palavras)) return {indice, resposta};
    }
    return palavras.split(/\s+/).length < 5
      ? {indice: 3, resposta: 'Poucas palavras. Escolhi a música mais curta do EP pra ir junto.'}
      : {indice: 2, resposta: 'Tem mais coisa nas entrelinhas. Essa é pra ouvir de olhos fechados.'};
  }

  function contar() {
    recado.setCustomValidity('');
    porId('letras').textContent = `${recado.value.length} / ${recado.maxLength}`;
  }

  function focar(elemento) {
    elemento.focus({preventScroll: true});
    const folha = porId('recados');
    const caixa = folha.getBoundingClientRect();
    if (caixa.top < 0 || caixa.bottom > window.innerHeight) {
      folha.scrollIntoView({block: 'start'});
      if (elemento.getBoundingClientRect().bottom > window.innerHeight) {
        elemento.scrollIntoView({block: 'center'});
      }
    }
  }

  function montar(dados, recebidoPorLink) {
    recebido = recebidoPorLink;
    atual = dados;
    const musica = faixas[dados.indice];
    titulo.textContent = `Pra ${dados.pra || 'você'}`;
    porId('mensagem').textContent = dados.recado;
    porId('assinatura').textContent = dados.de ? `— ${dados.de}` : '';
    porId('leitura').textContent = dados.resposta;
    faixa.href = musica.href;
    faixa.querySelector('q').textContent = window.versoHorney(musica);
    faixa.querySelector('strong').textContent = `HORNEY · ${musica.querySelector('b').textContent}`;
    editar.textContent = recebido ? 'Responder' : 'Editar';
    aviso.textContent = 'Quem tiver o link poderá ler o recado.';
    endereco.hidden = true;
    endereco.value = '';
    form.hidden = true;
    resultado.hidden = false;
    focar(titulo);
  }

  function escrever(acao) {
    if (recebido) history.replaceState(null, '', location.pathname + location.search);
    if (acao !== 'editar') form.reset();
    if (acao === 'responder') {
      de.value = atual.pra;
      pra.value = atual.de;
    }
    recebido = false;
    atual = null;
    resultado.hidden = true;
    form.hidden = false;
    contar();
    focar(acao === 'novo' ? de : recado);
  }

  recado.addEventListener('input', contar);
  form.addEventListener('submit', evento => {
    evento.preventDefault();
    const texto = recado.value.trim();
    if (!texto) {
      recado.setCustomValidity('Escreva um recado antes de criar a dedicatória.');
      recado.reportValidity();
      return;
    }
    montar({de: de.value.trim(), pra: pra.value.trim(), recado: texto, ...ler(texto)}, false);
  });
  editar.addEventListener('click', () => escrever(recebido ? 'responder' : 'editar'));
  document.querySelector('[data-oraculo-reset]').addEventListener('click', () => escrever('novo'));

  copiar.addEventListener('click', async () => {
    const dados = atual;
    const url = new URL(location.href);
    url.search = '';
    url.hash = new URLSearchParams({recado: dados.recado, de: dados.de, pra: dados.pra, faixa: dados.indice + 1});
    try {
      await navigator.clipboard.writeText(url.href);
      if (atual !== dados) return;
      aviso.textContent = 'Link copiado! Agora é só mandar.';
      endereco.hidden = true;
    } catch {
      if (atual !== dados) return;
      aviso.textContent = 'Selecione e copie o link abaixo:';
      endereco.value = url.href;
      endereco.hidden = false;
      endereco.focus();
      endereco.select();
    }
  });
  endereco.addEventListener('click', () => endereco.select());

  function abrirLink() {
    if (!location.hash.startsWith('#recado=')) return;
    if (location.hash.length > 2048) return;
    const partes = new URLSearchParams(location.hash.slice(1));
    const texto = partes.get('recado');
    const autor = partes.get('de') || '';
    const destino = partes.get('pra') || '';
    if (!texto.trim() || texto.length > recado.maxLength || autor.length > de.maxLength || destino.length > pra.maxLength) return;
    const leitura = ler(texto);
    if (partes.get('faixa') !== String(leitura.indice + 1)) return;
    montar({de: autor, pra: destino, recado: texto, ...leitura}, true);
  }

  for (const link of document.querySelectorAll('a[href^="#"]')) {
    link.addEventListener('click', evento => {
      if (!recebido || evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey) return;
      evento.preventDefault();
      const alvo = porId(link.hash.slice(1));
      alvo.scrollIntoView();
      alvo.tabIndex = -1;
      alvo.focus({preventScroll: true});
    });
  }
  window.addEventListener('hashchange', abrirLink);
  abrirLink();
})();