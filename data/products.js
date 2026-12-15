/* Produtos de EXEMPLO (ilustrações provisórias). Apague-os no painel /#/admin quando cadastrar suas camisas reais. */
(function () {
  var S = ['P', 'M', 'G', 'GG', 'G1'];
  function p(id, team, season, model, category, art, extra) {
    var o = { id: id, team: team, season: season, model: model, category: category, sizes: S.slice(), price: 109.9,
      images: [], art: art, active: true, soldOut: false, featured: false, demo: true, createdAt: 0 };
    for (var k in (extra || {})) o[k] = extra[k];
    return o;
  }
  window.MB_PRODUCTS = [
    p('brasil-2026-titular', 'Brasil', '2026', 'Titular', 'selecoes', { c1: '#f6d20f', c2: '#0b7a5a', pattern: 'solid' },
      { images: ['assets/brasil-camisa.jpg'], featured: true, demo: false, description: 'Camisa amarela da Seleção Brasileira, modelo titular.' }),
    p('flamengo-2025-titular', 'Flamengo', '2025', 'Titular', 'brasileiros', { c1: '#c8102e', c2: '#111111', pattern: 'hoops' }, { featured: true }),
    p('corinthians-2025-titular', 'Corinthians', '2025', 'Titular', 'brasileiros', { c1: '#f5f5f5', c2: '#111111', pattern: 'solid' }, { featured: true }),
    p('palmeiras-2025-titular', 'Palmeiras', '2025', 'Titular', 'brasileiros', { c1: '#0b6b3a', c2: '#e8e8e8', pattern: 'solid' }),
    p('sao-paulo-2025-titular', 'São Paulo', '2025', 'Titular', 'brasileiros', { c1: '#f5f5f5', c2: '#d4202a', c3: '#111111', pattern: 'chest' }),
    p('vasco-2025-titular', 'Vasco', '2025', 'Reserva', 'brasileiros', { c1: '#111111', c2: '#f5f5f5', pattern: 'sash' }),
    p('santos-2025-titular', 'Santos', '2025', 'Titular', 'brasileiros', { c1: '#f5f5f5', c2: '#111111', pattern: 'solid' }),
    p('argentina-2026-titular', 'Argentina', '2026', 'Titular', 'selecoes', { c1: '#7ec8ec', c2: '#f5f5f5', pattern: 'stripes' }, { featured: true }),
    p('portugal-2026-titular', 'Portugal', '2026', 'Titular', 'selecoes', { c1: '#b3122c', c2: '#0b6b3a', pattern: 'solid' }),
    p('brasil-2026-reserva', 'Brasil', '2026', 'Reserva', 'selecoes', { c1: '#0d2f87', c2: '#f6d20f', pattern: 'solid' }),
    p('brasil-1970-retro', 'Brasil', '1970', 'Retrô', 'retros', { c1: '#f2cf1d', c2: '#0b7a5a', pattern: 'solid' }, { badge: 'Retrô', price: 139.9 }),
    p('flamengo-1981-retro', 'Flamengo', '1981', 'Retrô', 'retros', { c1: '#c8102e', c2: '#111111', pattern: 'hoops' }, { badge: 'Retrô', price: 139.9 }),
    p('barcelona-2009-retro', 'Barcelona', '2008/09', 'Retrô', 'retros', { c1: '#a50044', c2: '#004d98', pattern: 'stripes' }, { badge: 'Retrô', price: 139.9 }),
    p('real-madrid-2025-titular', 'Real Madrid', '2025/26', 'Titular', 'europeias', { c1: '#f5f5f5', c2: '#d9b34c', pattern: 'solid' }, { featured: true }),
    p('barcelona-2025-titular', 'Barcelona', '2025/26', 'Titular', 'europeias', { c1: '#a50044', c2: '#004d98', pattern: 'stripes' }),
    p('man-city-2025-titular', 'Manchester City', '2025/26', 'Titular', 'europeias', { c1: '#6cabdd', c2: '#f5f5f5', pattern: 'solid' }),
    p('liverpool-2025-titular', 'Liverpool', '2025/26', 'Titular', 'europeias', { c1: '#c8102e', c2: '#f5f5f5', pattern: 'solid' })
  ];
})();
