(() => {
  const faixas = document.querySelectorAll('#faixas a');
  const [off, quebra, mergulhar, romantica] = faixas;
  const formulario = document.querySelector('#pergunta');
  const entrada = document.querySelector('#mensagem');
  const papel = document.querySelector('.papel');
  const historico = document.querySelector('#historico');
  const status = document.querySelector('.status');
  const frase = document.querySelector('#frase');
  const guardado = document.querySelector('#guardado');
  const aviso = document.querySelector('#aviso');
  const hora = document.querySelector('#hora');
  const chave = 'horney.ausente.status';

  function relogio() {
    const agora = new Date();
    hora.textContent = agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    setTimeout(relogio, 60000 - agora.getSeconds() * 1000 - agora.getMilliseconds());
  }
  relogio();

  // Regra, faixa, primeira resposta e continuação. Só o verso vem da letra.
  const assuntos = [
    [/suicid|me matar|tirar (a |minha )?vida|quero morrer|me machucar|nao quero (mais )?viver|acabar com (a |minha )?vida/, quebra,
      ['Se você corre perigo agora, ligue 192 (SAMU) ou vá a uma emergência. Peça a alguém de confiança que fique com você. O CVV atende pelo 188, de graça, dia e noite.', 'Preciso de companhia. Pode ficar comigo?'],
      ['Você pode mandar só isto a alguém de confiança: “Não estou em segurança. Pode vir ficar comigo agora?” Em emergência, ligue 192. Para conversar, 188 (CVV).', 'Queria conversar com alguém agora.']],
    [/violencia|me bate|me agred|ameac|abus[oai]|assedio/, quebra,
      ['Se você corre perigo, tente chegar a um lugar seguro e ligue 190. Conte o que aconteceu a alguém de confiança. Você não tem culpa da violência.', 'Preciso de uma mão, sem perguntas.'],
      ['Combine uma palavra com alguém de confiança pra pedir ajuda sem precisar explicar tudo. Em perigo imediato, ligue 190.', 'Por perto, de preferência com amigos.']],
    [/\bluto\b|faleceu|morreu|perdi (meu|minha) (pai|mae|irma|avo|filh|amig|marido|esposa)|perda de alguem/, mergulhar,
      ['Que frase dessa pessoa você ainda escuta na voz dela? Anota do jeito que ela falava, com as pausas e tudo.', 'Tem voz que a memória guarda em estéreo.'],
      ['Se der vontade, liga pra alguém que também conheceu essa pessoa. Pede pra ouvir uma história que você ainda não sabe.', 'Hoje eu queria ouvir uma história antiga.']],
    [/trai[urdc]|traicao|mentir|enganou|confianc/, quebra,
      ['Quando a confiança quebra, quem quebrou também precisa pegar na cola. O que essa pessoa mudou depois de pedir desculpa?', 'Promessa eu já ouvi. Tô esperando o gesto.'],
      ['Pensa numa coisa concreta que precisaria acontecer pra você se sentir em paz. Se nem dá pra pedir isso, aí tem uma pista.', 'Ausente até a palavra combinar com o gesto.']],
    [/perdo|desculp|culpa|errei|arrepend/, quebra,
      ['Troca o “foi mal se” por “eu fiz isso e sei que doeu”. Deixa um espaço depois do ponto pra outra pessoa falar.', 'Aprendendo a pôr um ponto antes do “mas”.'],
      ['O que ainda dá pra consertar mesmo se a resposta for “não te perdoo”? Começa por aí.', 'Em manutenção. Dessa vez por minha conta.']],
    [/\bex\b|termin(ar|ei|ou|o)\b|separar|voltar com|reata|recaida|esquecer (ele|ela|alguem)|superar/, off,
      ['Antes de reabrir uma conversa antiga, lê o final também. O motivo que fez vocês pararem de se falar mudou?', 'Histórico salvo. Conversa fechada.'],
      ['Faz duas listas: do que sente falta e do que não quer de volta. A segunda também tem direito a voto.', 'Saudade sem pedido de volta.']],
    [/vacuo|visualiz|responde|respost[a]|ignor|bloque|sumiu|ghosting/, off,
      ['Só dá pra saber que a resposta ainda não veio. O resto é a cabeça preenchendo o balão vazio. Fecha a janela por uma música inteira.', 'Saí da fila de espera. Volto quando der.'],
      ['Se a dúvida continua, pergunta uma vez, sem indireta. Depois deixa a próxima linha da conversa pra outra pessoa escrever.', 'Minha parte da conversa já foi.']],
    [/\b(mand[aoe]|envi[aoe])|mensagem|\boi\b.*(ele|ela)|me declar|cham(ar|o)\b|falo com|dizer que|contar (pra|para)/, romantica,
      ['Lê a mensagem sem imaginar a resposta. Ainda quer mandar? Então corta o “desculpa incomodar” e começa pelo que você queria dizer.', 'Apaguei três parágrafos. Ficou um “oi”.'],
      ['Tenta um convite que caiba numa linha e aceite um “não”. “Quer ouvir uma música comigo?” já serve.', 'Se eu te mandar uma música, escuta até o fim?']],
    [/amig|amizade|amizades|turma|galera/, romantica,
      ['Qual foi a última coisa que fez você pensar “isso é muito a cara dessa pessoa”? Manda isso. É um jeito bom de retomar o fio.', 'Vi uma coisa e lembrei da gente.'],
      ['Experimenta trocar o “a gente precisa se ver” por dia, hora e lugar. Amizade também precisa caber na agenda.', 'Quinta, depois das seis, no lugar de sempre?']],
    [/saudade|sinto falta|distancia|longe|nostalgi|passado/, mergulhar,
      ['Às vezes a saudade vem com cenário e trilha sonora. Se você voltasse lá hoje, queria ver aquela pessoa ou ser quem você era?', 'Ouvindo uma época no fone.'],
      ['Escolhe uma música daquela época e toca num caminho novo. É um jeito de dar duas lembranças à mesma faixa.', 'Dando uma rua nova a um refrão antigo.']],
    [/\bam[ao]r?\b|apaixon|namor|crush|\bgost[aou]|beij|casar|coracao|relacionamento|ficar com|me quer|romantic|sentimento/, romantica,
      ['Repara no que acontece depois do frio na barriga. Dá pra contar uma coisa boba e ficar em silêncio sem ensaiar a próxima frase?', 'Meu tipo de amor sabe dividir o silêncio.'],
      ['Uma pista vale mais que dez indiretas: quando você para de puxar assunto, a outra pessoa também tem vontade de te procurar?', 'Quem quiser me achar também sabe o caminho.']],
    [/emprego|trabalh|carreira|demiss|demit|chef[eia]|salario|dinheiro|grana|profiss/, off,
      ['Se amanhã você ganhasse o mesmo em outro lugar, o que faria questão de deixar pra trás? A resposta ajuda a ler a próxima vaga.', 'Fora do expediente, de verdade.'],
      ['Antes de mudar tudo, pergunta a alguém que já faz o trabalho que você quer como é uma terça-feira ruim por lá.', 'Pesquisando como são as terças do outro lado.']],
    [/prova|enem|estud|faculdade|vestibular|curso|escol[a]|passar de ano|formatura/, quebra,
      ['Fecha o caderno e tenta explicar em voz alta o que estudou. Onde a voz travar, marca o ponto de partida de amanhã.', 'Revendo só o pedaço em que a voz travou.'],
      ['E se hoje a matéria fosse uma faixa de três minutos? Escolhe uma pergunta só. Quando der o tempo, faz uma pausa.', 'Intervalo entre uma dúvida e outra.']],
    [/insonia|dormir|sono|madrugada|acordad|noite/, off,
      ['De madrugada, até um “talvez” parece urgente. Escreve pra você de amanhã e deixa a decisão do outro lado do travesseiro.', 'O resto eu resolvo de dia.'],
      ['Deixa o celular fora do alcance da mão. Se precisar guardar um pensamento, papel e caneta não acendem o quarto.', 'Última janela acesa da rua. Fechando.']],
    [/ansie|panico|nervos|angustia|aflit|preocup|acelerad|pensar demais/, quebra,
      ['Tem quantas conversas imaginárias abertas aí? Escolhe uma coisa que está mesmo na sua frente e descreve a cor, a textura e o peso.', 'Fechando uma aba de cada vez.'],
      ['Dobra uma folha no meio. De um lado, o que já aconteceu. Do outro, o que você teme. O que dá pra cuidar do primeiro lado hoje?', 'Hoje só atendo o que já aconteceu.']],
    [/sozinh|solidao|ninguem|solitari|invisivel|abandon/, mergulhar,
      ['Se explicar tudo parece demais, pede só companhia. “Pode ficar na linha enquanto eu faço o jantar?” também é um pedido inteiro.', 'Aceito companhia até pra lavar a louça.'],
      ['Pensa em quem costuma ouvir até o fim. Se uma ligação pesa, começa perguntando se a pessoa tem cinco minutos.', 'Tem cinco minutos pra mim?']],
    [/cans|descans|pausa|sumir|deslig|fugir|esgot|exaust|aguent|desist|parar|limite|dizer nao/, off,
      ['Se você marcasse uma hora de descanso com a mesma tinta dos outros compromissos, o que teria que sair da agenda?', 'Tenho hora marcada comigo.'],
      ['Você pode responder “hoje não consigo” e parar no ponto final. O relatório de tudo o que te cansou é opcional.', 'Ausente, sem relatório de ausência.']],
    [/raiva|odio|odeio|briga|discut|gritar|irrit/, quebra,
      ['Escreve a resposta com o caps lock ligado, mas deixa nos rascunhos. Depois procura a frase que você ainda diria sem gritar.', 'CAPS LOCK desligado por enquanto.'],
      ['Separa o que te feriu do que você queria devolver na mesma moeda. Leva só a primeira parte pra conversa.', 'Tirando o eco da discussão.']],
    [/triste|chor|feliz|felicidade|vazio|\bdoi\b|\bdor\b|sofr|melhorar|depre|ficar bem/, quebra,
      ['Qual foi a última coisa pequena que te deu algum alívio? Vale banho demorado ou café na calçada. Começa pelo tamanho que dá.', 'Hoje eu vou no volume que aguento.'],
      ['Vale contar pra alguém que o dia tá difícil antes mesmo de entender por quê. Você não precisa levar a explicação pronta.', 'Sem legenda pra hoje. Aceito um abraço.']],
    [/familia|\bmae\b|\bpai\b|meus pais|irma[os]|casa/, quebra,
      ['Qual parte dessa história é sua e qual te entregaram junto com o sobrenome? Dá pra amar alguém e devolver uma expectativa.', 'Desfazendo um nó de família.'],
      ['Escolhe uma coisa que você quer fazer do seu jeito. Começa contando como decisão, sem transformar a frase num pedido de licença.', 'Em casa, mas do meu jeito.']],
    [/medo|falh|fracass|errar|errado|coragem|arrisca|tent[ao]|vergonha|insegur|dar certo|consig|conseguir/, mergulhar,
      ['Qual seria a versão de ensaio disso? Faz uma tentativa pequena, sem plateia. Você pode errar a entrada e contar até quatro de novo.', 'Primeira tentativa, sem plateia.'],
      ['Se der errado, o que você consegue desfazer? Começa pelo passo que tem volta. O resto você decide com mais pista.', 'Testando a profundidade com a ponta do pé.']],
    [/horney|anti.?raso|duda|banda|show|musica|guitarra|cantar|tocar|rock|compor|cancao/, mergulhar,
      ['A HORNEY veio de Joinville. Em ANTI-RASO, tenta ouvir uma vez seguindo só o baixo. Depois me diz onde seu corpo entrou no ritmo.', 'Se precisar de mim, tô entre o baixo e a bateria.'],
      ['Em QUEBRA-CABEÇA, a Dani Buarque canta com a Duda Maiolini. Escuta a troca das duas como se fosse uma conversa.', 'Dividindo o fone e o refrão.', quebra]],
    [/mud[ao]|recomec|escolh|decis|decid|futuro|caminho|viaja|destino|sonho|\bvida\b|amanha|sentido|comec/, mergulhar,
      ['Imagina uma terça-feira qualquer depois da mudança. Onde você acorda, com quem almoça, do que sente falta? Decide olhando pra esse dia.', 'Montando uma terça-feira diferente.'],
      ['Agora imagina a mesma terça se tudo continuar igual. Qual das duas você quer repetir por um ano?', 'Ensaiando o dia seguinte.']],
    [/^(oi+|ola|oie+|e ai|tudo bem|bom dia|boa tarde|boa noite|salve|quem e voce|quem e o olho)\b/, romantica,
      ['Oi! Sou a mensagem de ausência do Olho. Se você pudesse receber um “oi” de qualquer pessoa agora, de quem seria?', 'Um “oi” já muda a noite.'],
      ['Eu deixaria uma música no lugar do segundo “oi”. Qual faixa você queria que chegasse no fone de alguém?', 'Mande músicas em vez de correntes.']],
  ];

  const outras = [
    [/^(quando|quanto tempo|ja)\b/, off,
      ['Não tenho a data. Mas até quando você aceita esperar sem deixar o resto da vida em pausa?', 'Tirei a vida do modo de espera.'],
      ['Escolhe um dia pra rever essa pergunta. Até lá, o que você vinha adiando e pode fazer só por você?', 'Volto a pensar nisso na sexta.']],
    [/^(por ?que|como|onde|quem|qual|o que|oq)\b/, quebra,
      ['Qual detalhe sumiu entre a primeira versão dessa pergunta e a que você mandou? Às vezes a pista tá na parte que dá mais trabalho explicar.', 'Procurando a peça que ficou no rascunho.'],
      ['Tenta contar a história começando pelo final que você queria. O que teria que acontecer logo antes dele?', 'Escrevendo de trás pra frente.']],
    [/.*/, mergulhar,
      ['Se eu dissesse “sim” agora, você sentiria alívio ou ia começar a defender o “não”? Repara nessa primeira reação.', 'Ouvindo a resposta antes de dar Enter.'],
      ['Faz a pergunta como se fosse de alguém de quem você gosta muito. Que conselho você daria sem cobrar que essa pessoa acerte de primeira?', 'Tentando falar comigo como falo com meus amigos.']],
  ];

  let assuntoAnterior;
  let continuacao = false;
  function responder(texto) {
    const normal = texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, ' ').trim();
    let assunto = assuntos.find(([padrao]) => padrao.test(normal));
    if (!assunto && assuntoAnterior && /^(e|mas|como assim|como faco|por ?que|pq|tem certeza|sim|nao|talvez|agora|explica|me diz mais|continua|sera|mesmo|o que faco)\b/.test(normal)) {
      assunto = assuntoAnterior;
    }
    assunto ??= outras.find(([padrao]) => padrao.test(normal));
    continuacao = assunto === assuntoAnterior && !continuacao;
    assuntoAnterior = assunto;
    const [mensagem, ausencia, musica = assunto[1]] = assunto[continuacao ? 3 : 2];
    return { mensagem, ausencia, musica };
  }

  function exibirStatus(texto, salvo) {
    frase.textContent = texto;
    guardado.textContent = salvo ? '· salvo neste navegador' : '';
    status.hidden = false;
  }

  try {
    const salvo = localStorage.getItem(chave);
    if (salvo && salvo.length <= 160) exibirStatus(salvo, true);
  } catch {
    // Sem armazenamento, o recado ainda pode ser copiado durante a conversa.
  }

  function linha(pai, tag, texto, classe) {
    const no = document.createElement(tag);
    if (classe) no.className = classe;
    if (texto) no.textContent = texto;
    pai.append(no);
    return no;
  }

  function trocar(texto) {
    const { mensagem, ausencia, musica } = responder(texto);
    const troca = document.createElement('div');
    troca.className = 'troca';
    linha(troca, 'b', 'Você diz:', 'voce');
    linha(troca, 'p', texto);
    const resposta = linha(troca, 'div', '', 'resposta');
    historico.querySelector('[data-oraculo-result]')?.removeAttribute('data-oraculo-result');
    resposta.dataset.oraculoResult = '';
    linha(resposta, 'b', 'O Olho diz:');
    linha(resposta, 'p', mensagem);
    const verso = linha(resposta, 'p', '', 'verso');
    linha(verso, 'q', window.versoHorney(musica));
    verso.append(' — HORNEY, ');
    const link = linha(verso, 'a', musica.querySelector('span').textContent);
    link.href = musica.href;
    historico.append(troca);
    const recado = `(Ausente) ${ausencia}`;
    let salvo = false;
    try {
      localStorage.setItem(chave, recado);
      salvo = true;
    } catch {
      aviso.textContent = 'Não foi possível salvar o status. Você ainda pode copiar.';
    }
    exibirStatus(recado, salvo);
    papel.scrollTop = Math.min(resposta.offsetTop - 8, papel.scrollHeight - papel.clientHeight);
  }

  function limparAviso() {
    entrada.removeAttribute('aria-invalid');
    aviso.textContent = '';
  }

  formulario.addEventListener('submit', evento => {
    evento.preventDefault();
    limparAviso();
    const texto = entrada.value.trim();
    if (!texto) {
      entrada.setAttribute('aria-invalid', 'true');
      aviso.textContent = 'Escreva uma pergunta antes de enviar.';
      entrada.focus();
      return;
    }
    trocar(texto);
    entrada.value = '';
    if (matchMedia('(pointer: coarse)').matches) entrada.blur();
    else entrada.focus({ preventScroll: true });
    papel.scrollIntoView({ block: 'nearest' });
  });
  entrada.addEventListener('input', limparAviso);
  entrada.addEventListener('keydown', evento => {
    if (evento.key === 'Enter' && !evento.shiftKey && !evento.isComposing) {
      evento.preventDefault();
      formulario.requestSubmit();
    }
  });

  const perguntas = [
    'Devo mandar mensagem pra quem eu gosto?', 'E se eu falhar?',
    'Como desligar a cabeça de madrugada?', 'O que fazer com tanta saudade?',
    'Será que essa amizade tem volta?', 'E se eu mudar de cidade?',
  ];
  let sugestao = 0;
  document.querySelector('#ideia').addEventListener('click', () => {
    limparAviso();
    entrada.value = perguntas[sugestao];
    sugestao = (sugestao + 1) % perguntas.length;
    entrada.focus();
    entrada.select();
  });

  document.querySelector('#copiar').addEventListener('click', async () => {
    const texto = frase.textContent;
    try {
      await navigator.clipboard.writeText(texto);
      if (frase.textContent === texto) aviso.textContent = 'Status copiado.';
    } catch {
      if (frase.textContent !== texto) return;
      frase.focus();
      const selecao = window.getSelection();
      selecao.selectAllChildren(frase);
      aviso.textContent = 'Status selecionado. Use Copiar no menu ou Ctrl+C / ⌘C.';
    }
  });

  document.querySelector('[data-oraculo-reset]').addEventListener('click', () => {
    limparAviso();
    historico.replaceChildren();
    papel.scrollTop = 0;
    status.hidden = true;
    frase.textContent = '';
    assuntoAnterior = undefined;
    sugestao = 0;
    entrada.value = '';
    try {
      localStorage.removeItem(chave);
    } catch {
      aviso.textContent = 'Sem acesso aos dados salvos neste navegador.';
    }
    entrada.focus();
  });
})();
