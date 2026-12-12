(() => {
  // Transcrições: https://www.letras.mus.br/horney/ (off, quebra-cabeca, mergulhar, romantica).
  // A chave é o ID no Spotify, não a posição da faixa na página.
  const letras = {
    '7KteAUfbNB4CtxnbMudBad': 'Vivo em modo avião',
    '3SYpLwh1ChHyNEOn5TNOWy': 'Eu preciso respirar',
    '0aJtgSakI5r87CfAqNdDXP': 'Mistérios dilatam tua pupila',
    '2p5r9m60eSDxMGey8GRubR': 'Sorte no amor',
  };

  window.versoHorney = faixa => letras[faixa.pathname.split('/').pop()];
})();
