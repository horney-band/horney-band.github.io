(() => {
  'use strict';

  // Cada gravura ocupa o mesmo campo. A cor da tinta vem do papel de cada site.
  const estrela = (x, y, r) => `<path transform="translate(${x} ${y}) scale(${r})" fill="currentColor" stroke="none" d="M0-1Q.1 0 .8 0Q.1 0 0 1Q-.1 0-.8 0Q-.1 0 0-1Z"/>`;
  const olho = `<path d="M-17 0Q0-17 17 0Q0 17-17 0Z"/><circle r="7"/><circle r="3.7" fill="currentColor"/>`;
  const onda = 'M12 91q9-6 19 0t19 0t19 0t19 0M12 98q9-6 19 0t19 0t19 0t19 0';
  const cartas = [
    ['0', 'O Louco',
      'Vejo uma porta aberta no meio do mar. O Louco atravessa sem saber o nome da outra margem. Se você pudesse experimentar uma coisa sem ter que dar certo de primeira, por onde começaria?',
      `<path d="M9 80h39L33 97l3 12M10 85h25l-9 11M18 80V27l33-9v50M18 27l25 7v41l-25 5M60 72q14 1 21-17m-9 3 9-3 2 9"/><circle cx="37" cy="56" r="1.6" fill="currentColor"/>${estrela(71,36,14)}${estrela(58,88,5)}`],
    ['I', 'O Mago',
      'Você olha para o que falta. Daqui eu vejo a mesa inteira: uma ideia, duas mãos e alguém que atenderia se você ligasse. O Mago pergunta o que já dá pra fazer com isso hoje.',
      `<path d="M18 84h64M24 89h52M30 89l-4 15m44-15 4 15M44 74l26-45 4 2-26 45ZM31 29c-16-17-24 14-8 10 9-2 16-24 25-14 9 13-8 20-17 4ZM16 58h19q-1 13-9.5 13T16 58ZM25.5 71v7m-6 0h12"/><circle cx="72" cy="69" r="10"/>${estrela(72,69,8)}${estrela(78,19,9)}`],
    ['II', 'A Sacerdotisa',
      'Tem uma resposta baixinha debaixo de todas as opiniões que você ouviu. A Sacerdotisa guarda esse silêncio. Antes de perguntar a mais alguém, escreva o que você suspeita que já sabe.',
      `<path d="M14 31h12v64H14zM74 31h12v64H74zM10 25h20m40 0h20M10 100h80M20 37v52m60-52v52M40 18a13 13 0 1 0 20 0 11 11 0 0 1-20 0ZM34 85q16-30 32 0ZM41 85l9-10 9 10"/><g transform="translate(50 53)">${olho}</g>`],
    ['III', 'A Imperatriz',
      'Vejo um broto no lugar que você quase deixou de regar. A Imperatriz fala do cuidado que se repete, mesmo quando ninguém vê. O que merece um pouco mais do seu tempo esta semana?',
      `<path d="M50 104V45m0 48Q19 94 15 67q29 0 35 26Zm0-11q31 0 35-27-29 0-35 27ZM50 64Q27 64 25 46q21 0 25 18ZM24 74l26 19m26-30L50 82M36 35l-6-18 13 10 7-14 7 14 13-10-6 18ZM37 40h26M32 104h36"/>${estrela(69,45,6)}`],
    ['IV', 'O Imperador',
      'Vejo quanto esforço você faz pra segurar tudo no lugar. O Imperador traça uma linha no chão. De que lado dela fica a sua responsabilidade? O que você pode devolver a quem pertence?',
      `<path d="M12 100h76M18 94h64M24 88V40h12v48m28 0V40h12v48M18 34l32-18 32 18ZM30 47v33m40-33v33M41 88V59a9 9 0 0 1 18 0v29M50 50v38"/><circle cx="50" cy="27" r="3" fill="currentColor"/>`],
    ['V', 'O Hierofante',
      'Escuto uma frase antiga saindo da sua boca. Talvez seja de alguém que te ensinou a viver. O Hierofante pede que você escute de novo: ainda acredita nisso ou só decorou a letra?',
      `<path d="M50 49V12m-9 8h18m-22 9h26m-30 9h34M21 95l41-41m-6 6 6 6 5-5 5 5M79 95 38 54m6 6-6 6-5-5-5 5"/><circle cx="19" cy="97" r="9"/><circle cx="81" cy="97" r="9"/>${estrela(50,93,12)}`],
    ['VI', 'Os Enamorados',
      'Vejo dois caminhos bons. Talvez seja por isso que a escolha pesa. Os Enamorados pedem uma resposta honesta: qual deles você escolheria se ninguém fosse se decepcionar com você?',
      `<circle cx="36" cy="61" r="26"/><circle cx="64" cy="61" r="26"/><path d="M50 39v44M24 91l26 14 26-14M50 30C17 12 46 4 50 16 54 4 83 12 50 30Z"/>${estrela(31,61,12)}${estrela(69,61,12)}`],
    ['VII', 'O Carro',
      'Você já arrancou. Agora eu vejo duas forças puxando o volante em direções diferentes. O Carro pede um destino só. Até a próxima curva, o que pode ficar pra depois?',
      `<path d="M50 12 33 35l17-8 17 8ZM50 27v36M13 40l24 15 13 20-30-15ZM87 40 63 55 50 75l30-15ZM17 49l24 16m42-16L59 65M50 75v28M36 89h28m-24-10 20 20m0-20L40 99"/><circle cx="50" cy="89" r="14"/><circle cx="50" cy="89" r="18"/>`],
    ['VIII', 'A Justiça',
      'Na minha balança, uma promessa está de um lado e o que aconteceu está do outro. A Justiça olha para os dois pratos. Se você descrevesse só os fatos, o que mudaria na sua decisão?',
      `<path d="M50 29v72M33 101h34M39 95h22M14 41h72M10 68l13-27 13 27ZM64 68l13-27 13 27ZM10 68a13 13 0 0 0 26 0m28 0a13 13 0 0 0 26 0M50 13l6 10-6 10-6-10Z"/><circle cx="50" cy="41" r="3" fill="currentColor"/>`],
    ['IX', 'O Eremita',
      'A lanterna do Eremita só ilumina o próximo metro. Por hoje, talvez baste. Quando você desliga o barulho de fora, qual é o primeiro passo que consegue enxergar?',
      `<path d="M25 42l25-17 25 17ZM30 47h40l-6 39H36ZM36 91h28l7 8H29ZM40 47l3 39m17-39-3 39M19 59l-9-4m9 14-9 4m71-14 9-4m-9 14 9 4"/><circle cx="50" cy="18" r="7"/>${estrela(50,66,14)}`],
    ['X', 'A Roda da Fortuna',
      'Conheço essa volta. Você já esteve perto daqui antes, mas agora sabe onde o chão cede. A Roda pergunta: desta vez, em que ponto você pode mudar o rumo da história?',
      `<circle cx="50" cy="59" r="35"/><circle cx="50" cy="59" r="29"/><circle cx="50" cy="59" r="10"/><path d="M50 30v19m0 20v19M21 59h19m20 0h19M30 39l13 13m14 14 13 13M30 79l13-13m14-14 13-13M15 31Q28 13 53 15l-7-6m7 6-8 5M85 87q-13 18-38 16l7 6m-7-6 8-5"/>${estrela(50,59,8)}`],
    ['XI', 'A Força',
      'Vejo os dentes do leão e a mão que chega perto sem tremer. A Força mora nesse gesto. Como seria dizer o que você precisa com firmeza, sem aumentar o volume?',
      `<path d="M50 24 72 29 87 48 81 77 65 96 50 104 35 96 19 77 13 48 28 29ZM30 55Q14 25 40 43l10-4 10 4q26-18 10 12v16L58 85H42L30 71ZM36 57l7 3m21-3-7 3M45 68h10l-5 6ZM50 74v4m-8 1q4 4 8-1 4 5 8 1M22 57l3 16m53-16-3 16M50 29v5"/>${estrela(50,13,8)}`],
    ['XII', 'O Enforcado',
      'Estou olhando a cena de cabeça pra baixo. Daqui, a saída que você procura parece uma pausa. O Enforcado pergunta o que você veria se parasse de insistir na mesma solução por um dia.',
      `<path d="M16 17h68M20 23h60M50 23v12L31 48l23 10 7-9-11-14v31M39 60l11 8 11-8M50 68v5"/><circle cx="50" cy="86" r="13"/><circle cx="50" cy="86" r="20"/><g transform="translate(50 86) scale(.65) rotate(180)">${olho}</g>`],
    ['XIII', 'A Morte',
      'Vejo o fim de um ciclo. A Morte fala da despedida que abre espaço, como o silêncio depois do último acorde. O que já terminou e você ainda tenta manter de pé?',
      `<path d="M37 74C-9 34 41 5 50 16 59 5 109 34 63 74v13H37ZM45 77v10m10-10v10M50 60l-4 8h8ZM19 103l63-16M18 87l63 16"/><path fill="currentColor" d="M29 46q14-4 15 10-17 9-15-10ZM71 46q-14-4-15 10 17 9 15-10Z"/>${estrela(50,31,10)}`],
    ['XIV', 'A Temperança',
      'Escuto um instrumento cobrindo o outro. A Temperança mexe aos poucos na mistura, até os dois aparecerem. O que você pode baixar um pouco pra ouvir o que anda sumido?',
      `<path d="M14 35l30-17q11 18-4 26T14 35ZM40 44l6 11m-8 4 15-8M54 75h34q0 20-17 20T54 75ZM71 95v9m-10 0h20M44 18q32 4 26 32t6 25M50 25q19 7 14 25t5 25M19 96q11-6 22 0m-22 5q11-6 22 0"/>${estrela(31,76,12)}`],
    ['XV', 'O Diabo',
      'Vejo uma corrente com o fecho aberto. O Diabo conhece o prazer de voltar ao que prende a gente. O que essa repetição te dá na hora e quanto ela cobra no dia seguinte?',
      `<path d="M32 50Q7 45 19 14q3 20 23 19m26 17q25-5 13-36-3 20-23 19M50 22l24 18-9 28H35l-9-28ZM26 40h48L35 68l15-46 15 46Z"/><g transform="rotate(-35 50 90)"><rect x="19" y="82" width="35" height="16" rx="8"/><rect x="46" y="82" width="35" height="16" rx="8"/></g>`],
    ['XVI', 'A Torre',
      'O clarão mostrou uma rachadura antiga. A Torre cai depressa, mas a dúvida já estava ali. Antes de reconstruir tudo igual, escolha o que vale a pena levar dos escombros.',
      `<path d="M16 102h68M25 102l7-42 12 4 7-10 16 5 8 43M32 50l-5-20 10-3 3 9 10-3-3-9 10-3 5 19ZM77 9 52 42h11L48 70l32-38H68ZM40 101V86a10 10 0 0 1 20 0v15M24 56l-13 9m65-15 12 8M16 42l-6-4m69 39 9 5"/>`],
    ['XVII', 'A Estrela',
      'No escuro, vejo um ponto de luz que você continua procurando toda vez que levanta a cabeça. A Estrela fala dessa vontade que ficou. Que gesto pequeno daria vida a ela de novo?',
      `<path d="M50 14l6 24 19-10-11 19 24 6-24 6 11 19-19-11-6 24-6-24-19 11 11-19-24-6 24-6-11-19 19 10ZM50 30v46M27 53h46M19 96q13-5 24 0t24 0 14 0M31 104h38"/><circle cx="50" cy="53" r="9"/>${estrela(16,24,7)}${estrela(84,24,7)}`],
    ['XVIII', 'A Lua',
      'Na água, uma sombra parece maior do que é. A Lua mistura intuição e medo. Separe o que você viu do que imaginou. Qual dúvida dá pra esclarecer com uma pergunta direta?',
      `<path d="M59 15a32 32 0 1 0 20 50A35 35 0 0 1 59 15ZM36 34q-12 20 6 33M17 85h66${onda}"/>${estrela(69,37,13)}${estrela(85,54,5)}${estrela(17,25,6)}`],
    ['XIX', 'O Sol',
      'Vejo seu rosto quando alguma coisa dá certo e você esquece de se vigiar. O Sol pede um pouco mais desse instante. Com quem você pode dividir uma alegria sem ter que explicar o motivo?',
      `<circle cx="50" cy="56" r="26"/><circle cx="50" cy="56" r="22"/><g transform="translate(50 56)">${olho}</g><path d="M50 12v12m0 64v12M6 56h12m64 0h12M19 25l9 9m44 44 9 9M19 87l9-9m44-44 9-9M35 19l4 8m22 58 4 8M13 41l8 4m58 22 8 4M13 71l8-4m58-22 8-4M35 93l4-8m22-58 4-8"/>`],
    ['XX', 'O Julgamento',
      'Escuto uma chamada que você deixou tocar até cair. O Julgamento traz de volta uma conversa que ainda importa. O que você consegue dizer agora que não conseguia dizer naquela época?',
      `<path d="M25 53q19 0 38-28l13 34q-32-9-47 3ZM63 25l4-5 15 40-6-1M25 53l-7 2 4 10 7-3M78 21l7-7m-3 15 10-4m-7 13h9M50 64v38m-14-31 5 22m23-22-5 22M13 86l17 14m57-14-17 14M22 105h56"/>`],
    ['XXI', 'O Mundo',
      'Daqui eu vejo o círculo inteiro. Uma coisa que parecia impossível já faz parte da sua vida. Antes de correr pra próxima, olhe pra trás. Quem merece comemorar essa chegada com você?',
      `<ellipse cx="50" cy="60" rx="34" ry="46"/><ellipse cx="50" cy="60" rx="29" ry="41"/><circle cx="50" cy="60" r="23"/><ellipse cx="50" cy="60" rx="11" ry="23"/><path d="M27 60h46M32 46q18 10 36 0M32 74q18-10 36 0M50 37v46"/>${estrela(17,21,9)}${estrela(83,21,9)}${estrela(17,99,9)}${estrela(83,99,9)}`]
  ];

  // Retire sem reposição. Ao recomeçar, não devolva logo a última carta.
  let restantes = cartas.length;
  function tirar() {
    const inicio = restantes === 0 ? 1 : 0;
    if (!restantes) restantes = cartas.length;
    const indice = inicio + Math.floor(Math.random() * (restantes - inicio));
    const carta = cartas[indice];
    cartas[indice] = cartas[--restantes];
    cartas[restantes] = carta;
    const [numero, nome, leitura, desenho] = carta;
    const arte = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 120" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${desenho}</svg>`;
    return { numero, nome, leitura, arte };
  }

  window.Taro = { tirar };
})();
