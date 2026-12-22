/* Telas públicas da loja */
(function () {
  var MB = window.MB, cfg = MB.config, esc = MB.esc, brl = MB.brl, I = MB.icon;
  var V = MB.views = {};

  /* ---------- Componentes ---------- */
  function sizeChips(p, sel) {
    return MB.sizesFor(p).map(function (s) {
      var has = p.sizes.indexOf(s) >= 0;
      return '<button class="sz' + (has ? '' : ' off') + (sel === s ? ' on' : '') + '" data-act="pick-size" data-size="' + s + '" aria-label="Tamanho ' + s + '">' + s + '</button>';
    }).join('');
  }
  function priceHtml(p) { return '<div class="price"><b>' + brl(p.price) + '</b>' + (MB.cart.isCombo(p) ? '<small>ou 3 por ' + brl(cfg.pacotes[3]) + '</small>' : '<small>preço especial</small>') + '</div>'; }
  function imgTag(p, alt) { var ph = MB.hasPhoto(p); return '<img class="' + (ph ? '' : 'art') + '" src="' + esc(MB.cover(p)) + '" alt="' + esc(alt || p.team) + '" loading="lazy">'; }
  function badge(p) { return p.soldOut ? '<span class="pill out">Esgotado</span>' : (p.badge ? '<span class="pill">' + esc(p.badge) + '</span>' : ''); }

  V.card = function (p) {
    var fav = MB.cart.isFav(p.id);
    return '<article class="card reveal" data-id="' + p.id + '">' +
      '<a class="pic" href="#/camisa/' + p.id + '" aria-label="Ver ' + esc(p.team) + '">' + imgTag(p) + badge(p) + (MB.hasPhoto(p) ? '' : '<span class="soon">foto em breve</span>') + '</a>' +
      '<button class="fav' + (fav ? ' on' : '') + '" data-act="fav" data-id="' + p.id + '" aria-label="Favoritar">' + (fav ? I.heartFill : I.heart) + '</button>' +
      '<div class="body"><div><h3><a href="#/camisa/' + p.id + '">' + esc(p.team) + '</a></h3></div>' +
      '<div class="meta">' + esc(p.season) + ' · ' + esc(p.model) + '</div>' +
      '<div class="sizes">' + sizeChips(p) + '</div>' + priceHtml(p) +
      '<button class="btn btn-gold" data-act="add-card" data-id="' + p.id + '"' + (p.soldOut ? ' disabled' : '') + '>' + (p.soldOut ? 'Esgotado' : 'Adicionar ao carrinho') + '</button></div></article>';
  };
  function gridOf(list, cls) { return '<div class="grid ' + (cls || '') + '">' + list.map(V.card).join('') + '</div>'; }
  function skeletons(n) { var s = ''; for (var i = 0; i < n; i++) s += '<div class="skel"></div>'; return '<div class="grid g4">' + s + '</div>'; }
  function productsOrState(list, cls) {
    if (MB.store.state.loading) return skeletons(4);
    if (!list.length) return '<div class="empty"><h3>Nenhuma camisa por aqui ainda</h3><p>Em breve novidades. Chame a gente no WhatsApp e peça a camisa que você procura!</p><a class="btn btn-wa" href="' + MB.cart.whatsappUrl('Olá! Vim pelo site e procuro uma camisa.') + '" target="_blank" rel="noopener">' + I.wa + ' Falar no WhatsApp</a></div>';
    return gridOf(list, cls);
  }

  function big(v) { var i = Math.floor(v + 1e-9), c = Math.round((v - i) * 100); return '<small>R$</small>' + i + (c ? '<small class="c">,' + (c < 10 ? '0' : '') + c + '</small>' : ''); }
  function tiersHtml() {
    var P = cfg.pacotes, e2 = 2 * P[1] - P[2], e3 = 3 * P[1] - P[3];
    return '<div class="tiers">' +
      '<a class="tier reveal" href="#/combo?n=1"><div class="q">1 camisa</div><div class="big">' + big(P[1]) + '</div><div class="each">preço normal</div><span class="pick">Escolher camisa ' + I.arrow + '</span></a>' +
      '<a class="tier reveal" href="#/combo?n=2"><div class="q">2 camisas</div><div class="big">' + big(P[2]) + '</div><div class="each">' + brl(P[2] / 2) + ' cada</div><span class="save">Economize ' + brl(e2) + '</span><span class="pick">Escolher 2 camisas ' + I.arrow + '</span></a>' +
      '<a class="tier best reveal" href="#/combo?n=3"><span class="ribbon">' + (natal() ? '🎄 Melhor presente' : '★ Melhor oferta') + '</span><div class="q">3 camisas</div><div class="big">' + big(P[3]) + '</div><div class="each">' + brl(P[3] / 3) + ' cada</div><span class="save">Economize ' + brl(e3) + '</span><span class="pick">Escolher 3 camisas ' + I.arrow + '</span></a>' +
      '</div>';
  }
  var natal = function () { return cfg.tema === 'natal'; };
  function natalDays() { var n = new Date(), y = n.getFullYear(), d = Math.round((new Date(y, 11, 25) - new Date(y, n.getMonth(), n.getDate())) / 864e5); return d; }
  V.natalBanner = function () {
    if (!natal()) return '';
    var d = natalDays(); if (d < 0) return '';
    var cd = d === 0 ? 'É hoje! 🎅' : d === 1 ? 'Falta 1 dia para o Natal' : 'Faltam ' + d + ' dias para o Natal';
    return '<section class="natal-banner"><div class="wrap"><div class="nb reveal"><div class="nb-t"><span class="nb-cd">🎄 ' + cd + '</span><h2>Venha garantir seu <span class="gold-t">presente de Natal!</span></h2>' +
      '<p>Dê de presente a camisa do time do coração. Quanto mais você leva, mais economiza. Peça logo e confirme o prazo de entrega pelo WhatsApp.</p>' +
      '<div class="nb-btns"><a class="btn btn-gold" href="#/combo?n=3">🎁 Escolher meu presente</a><a class="btn btn-ghost" href="#/promocoes">Ver ofertas</a></div></div>' +
      '<div class="nb-gifts"><a href="#/combo?n=1"><b>1</b> camisa<span>' + brl(cfg.pacotes[1]) + '</span></a><a href="#/combo?n=2"><b>2</b> camisas<span>' + brl(cfg.pacotes[2]) + '</span></a><a class="best" href="#/combo?n=3"><em>🎁 Melhor presente</em><b>3</b> camisas<span>' + brl(cfg.pacotes[3]) + '</span></a></div></div></div></section>';
  };
  V.offers = function (title) {
    var nt = natal(), eb = nt ? '🎁 Ofertas de Natal' : 'Ofertas';
    if (!title) title = nt ? 'Quanto mais você leva, <span class="gold-t">mais economiza no Natal!</span>' : 'Quanto mais você leva, <span class="gold-t">mais economiza!</span>';
    return '<section class="sec offers"><div class="wrap"><div class="offer-head reveal"><span class="eyebrow">' + eb + '</span><h2>' + title + '</h2><p>O desconto é aplicado automaticamente no carrinho — a cada 3 camisas você paga ' + brl(cfg.pacotes[3]) + '.<br><b style="color:var(--gold-l)">Toque numa opção para escolher suas camisas.</b></p></div>' + tiersHtml() +
      '<p class="offer-note">*Promoção válida para camisas de ' + brl(cfg.precoBase) + '. Camisas com preço especial (como as retrô) não entram nos combos.</p><div class="offer-cta"><a class="btn btn-gold" href="#/combo">Monte seu combo de 3 ' + I.arrow + '</a><a class="btn btn-ghost" href="#/camisas">Ver todas as camisas</a></div></div></section>';
  };

  /* ---------- Início ---------- */
  function pubStrip(vis) {
    var art = { feminino: { c1: '#e8588d', c2: '#ffffff', pattern: 'stripes' }, infantil: { c1: '#2f8cf0', c2: '#ffd23f', pattern: 'half' } };
    var h = ['feminino', 'infantil'].map(function (id) {
      var n = vis.filter(function (p) { return p.publico === id; }).length; if (!n) return '';
      var u = cfg.publicos.filter(function (x) { return x.id === id; })[0];
      return '<a class="pub reveal" href="#/publico/' + id + '"><img src="' + esc(MB.shirtSVG(art[id])) + '" alt=""><div><h3>' + esc(u.nome) + '</h3><p>' + esc(u.desc) + '</p><span>' + n + ' camisa' + (n === 1 ? '' : 's') + ' ' + I.arrow + '</span></div></a>';
    }).join('');
    return h ? '<div class="pubs">' + h + '</div>' : '';
  }
  V.persBanner = function () {
    var pz = cfg.personalizacao, th = cfg.estampas.slice(0, 3).map(function (e) { return '<img src="' + esc(e.img) + '" alt="" loading="lazy">'; }).join('');
    return '<section class="sec" style="padding-top:0"><div class="wrap"><div class="pers-banner reveal"><div class="pb-t"><span class="eyebrow">Personalize</span><h2>Deixe a camisa <span class="gold-t">com a sua cara</span></h2>' +
      '<p>Coloque nome e número, patches de campeonatos e estampas exclusivas.</p>' +
      '<ul class="pb-list"><li><b>' + brl(pz.nomeNumero) + '</b> nome (ou sobrenome) + 2 números</li><li><b>' + brl(pz.patch) + '</b> cada patch</li><li><b>a partir de ' + brl(pz.estampaAPartir) + '</b> estampas</li></ul>' +
      '<a class="btn btn-gold" href="#/personalizar">Ver personalização ' + I.arrow + '</a></div><div class="pb-img">' + th + '</div></div></div></section>';
  };
  V.home = function () {
    var vis = MB.store.visible();
    var feat = vis.filter(function (p) { return p.featured; });
    feat = feat.concat(vis.filter(function (p) { return !p.featured; })).slice(0, 8);
    var hero = MB.store.get('brasil-2026-titular') || vis[0];
    var heroImg = hero ? MB.cover(hero) : 'assets/brasil-camisa.jpg';
    var cats = cfg.categorias.filter(function (c) { return c.id !== 'regatas' || vis.some(function (p) { return p.category === 'regatas'; }); }).map(function (c) {
      var list = vis.filter(function (p) { return p.category === c.id; });
      var any = list.filter(function (p) { return !MB.hasPhoto(p); })[0] || list[0];
      var img = cfg.imagensCategoria[c.id] ? '<img class="ph" src="' + esc(cfg.imagensCategoria[c.id]) + '" alt="' + esc(c.nome) + '" loading="lazy">' :
        '<img src="' + esc(MB.shirtSVG(any ? MB.artOf(any) : (c.id === 'regatas' ? { tank: true } : null))) + '" alt="' + esc(c.nome) + '" loading="lazy">';
      return '<a class="cat reveal" href="#/categoria/' + c.id + '"><div class="bg"></div>' + img + '<div class="t"><h3>' + esc(c.nome) + '</h3><span>' + list.length + ' camisa' + (list.length === 1 ? '' : 's') + ' ' + I.arrow + '</span></div></a>';
    }).join('');
    var combo3 = vis.slice(0, 3).map(function (p) { return '<img src="' + esc(MB.cover(p)) + '" alt="" ' + (MB.hasPhoto(p) ? 'style="border-radius:14px"' : '') + '>'; }).join('');
    return '' +
      '<section class="hero"><div class="wrap"><div>' +
        '<span class="eyebrow">' + (natal() ? '🎄 Natal Manto da Bola' : 'Camisas de futebol do mundo todo') + '</span>' +
        '<h1><span>Seu time.</span><span>Sua história.</span><span class="gold">Seu manto.</span></h1>' +
        '<p class="sub">Encontre as camisas que representam sua paixão pelo futebol.</p>' +
        '<div class="hero-cta"><a class="btn btn-gold" href="#/camisas">Conheça nossa coleção ' + I.arrow + '</a><a class="btn btn-ghost" href="#/combo">Monte seu combo</a></div>' +
        '<div class="hero-stats"><div><b>' + brl(cfg.pacotes[3]) + '</b>3 camisas</div><div><b>P ao G1</b>todos os tamanhos</div><div><b>WhatsApp</b>pedido rápido</div></div>' +
      '</div><div class="hero-art"><div class="arch"><div class="in"><video id="heroVideo" src="assets/hero.mp4" poster="assets/hero-poster.jpg" autoplay muted loop playsinline preload="auto" disablepictureinpicture aria-label="Camisas de futebol em destaque"></video></div></div>' +
      '<div class="float-badge">Leve 3 por<b>' + brl(cfg.pacotes[3]) + '</b></div></div></div></section>' +
      V.natalBanner() +
      '<div class="perks"><div class="wrap">' +
        '<div class="perk">' + I.wa + '<div><b>Pedido no WhatsApp</b><span>Sem cadastro, sem complicação</span></div></div>' +
        '<div class="perk">' + I.star + '<div><b>Desconto automático</b><span>3 camisas por ' + brl(cfg.pacotes[3]) + '</span></div></div>' +
        '<div class="perk">' + I.truck + '<div><b>Envio para todo o Brasil</b><span>Combine o frete no atendimento</span></div></div>' +
        '<div class="perk">' + I.shield + '<div><b>Atendimento direto</b><span>Tire dúvidas antes de pagar</span></div></div>' +
      '</div></div>' +
      '<section class="sec"><div class="wrap"><div class="sec-h reveal"><div><span class="eyebrow">Categorias</span><h2>Escolha seu manto</h2></div><a class="link" href="#/camisas">Ver tudo ' + I.arrow + '</a></div><div class="cats' + (cfg.categorias.length > 4 ? ' cats5' : '') + '">' + cats + '</div>' + pubStrip(vis) + '</div></section>' +
      V.offers() +
      '<section class="sec"><div class="wrap"><div class="sec-h reveal"><div><span class="eyebrow">Destaques</span><h2>As mais desejadas</h2></div><a class="link" href="#/camisas">Ver todas ' + I.arrow + '</a></div>' + productsOrState(feat, 'g4') + '</div></section>' +
      '<section class="sec" style="padding-top:0"><div class="wrap"><div class="combo-banner reveal"><span class="eyebrow">' + (natal() ? '🎁 Presente' : 'Novidade') + '</span><h2>Monte seu <span class="gold-t">' + (natal() ? 'combo de presentes' : 'combo de 3') + '</span></h2><p>Escolha três camisas e tamanhos do seu jeito e pague só ' + brl(cfg.pacotes[3]) + '. Simples assim.</p><a class="btn btn-gold" href="#/combo">Montar meu combo ' + I.arrow + '</a><div class="shirts">' + combo3 + '</div></div></div></section>' +
      V.persBanner() +
      '<section class="sec" style="padding-top:0"><div class="wrap"><div class="cards3">' +
        '<div class="infoc reveal">' + I.insta + '<h3>Siga no Instagram</h3><p>Lançamentos, novidades e bastidores em @' + cfg.instagram + '.</p><a class="btn btn-ghost btn-sm" href="' + cfg.instagramUrl + '" target="_blank" rel="noopener">@' + cfg.instagram + '</a></div>' +
        '<div class="infoc reveal">' + I.wa + '<h3>Peça pelo WhatsApp</h3><p>Fale direto com a gente: ' + cfg.whatsappExibir + '. Tiramos dúvidas e fechamos seu pedido.</p><a class="btn btn-wa btn-sm" href="' + MB.cart.whatsappUrl('Olá! Vim pelo site da Manto da Bola.') + '" target="_blank" rel="noopener">Chamar agora</a></div>' +
        '<div class="infoc reveal">' + I.heart + '<h3>Seus favoritos</h3><p>Guarde as camisas que você mais gostou e decida com calma.</p><a class="btn btn-ghost btn-sm" href="#/favoritos">Ver favoritos</a></div>' +
      '</div></div></section>';
  };

  /* ---------- Catálogo (todas ou por categoria) ---------- */
  var PUBLIC_SIZES = ['P', 'M', 'G', 'GG', 'G1', 'PP', '2', '4', '6', '8', '10', '12', '14', '16'];
  V.catalog = function (route, cat, pub) {
    var q = route.q, all = MB.store.visible();
    var catObj = cat && cfg.categorias.filter(function (c) { return c.id === cat; })[0];
    var pubObj = pub && cfg.publicos.filter(function (u) { return u.id === pub; })[0];
    var pubOf = function (p) { return p.publico || 'masculino'; };
    var base = all;
    if (catObj) base = base.filter(function (p) { return p.category === cat; });
    if (pubObj) base = base.filter(function (p) { return pubOf(p) === pub; });
    var f = { cat: cat || q.get('cat') || '', pub: pub || q.get('pub') || '', time: q.get('time') || '', tam: q.get('tam') || '', preco: q.get('preco') || '', q: q.get('q') || '', ord: q.get('ord') || '' };
    var teams = []; base.forEach(function (p) { if (teams.indexOf(p.team) < 0) teams.push(p.team); }); teams.sort();
    if (!catObj && f.cat) base = base.filter(function (p) { return p.category === f.cat; });
    if (!pubObj && f.pub) base = base.filter(function (p) { return pubOf(p) === f.pub; });
    var sizeList = PUBLIC_SIZES.filter(function (s) { return base.some(function (p) { return p.sizes.indexOf(s) >= 0; }); });
    var list = base.filter(function (p) {
      if (f.time && p.team !== f.time) return false;
      if (f.tam && p.sizes.indexOf(f.tam) < 0) return false;
      if (f.preco === 'ate-100' && p.price > cfg.precoBase) return false;
      if (f.preco === '101-150' && (p.price <= cfg.precoBase || p.price > 150)) return false;
      if (f.preco === 'acima-150' && p.price <= 150) return false;
      if (f.q) { var hay = MB.norm([p.team, p.season, p.model, MB.catName(p.category), MB.publicoName(pubOf(p)), p.badge].join(' ')); if (!MB.norm(f.q).split(/\s+/).every(function (w) { return hay.indexOf(w) >= 0; })) return false; }
      return true;
    });
    if (f.ord === 'menor') list.sort(function (a, b) { return a.price - b.price; });
    if (f.ord === 'maior') list.sort(function (a, b) { return b.price - a.price; });
    if (f.ord === 'az') list.sort(function (a, b) { return a.team.localeCompare(b.team); });
    var active = ['time', 'tam', 'preco', 'q'].filter(function (k) { return f[k]; }).length + (!catObj && f.cat ? 1 : 0) + (!pubObj && f.pub ? 1 : 0);
    var path = catObj ? '#/categoria/' + cat : pubObj ? '#/publico/' + pub : '#/camisas';
    function url(ch) { var o = {}; for (var k in f) o[k] = f[k]; for (var k2 in ch) o[k2] = ch[k2]; var p = []; for (var k3 in o) if (o[k3] && !(catObj && k3 === 'cat') && !(pubObj && k3 === 'pub')) p.push(k3 + '=' + encodeURIComponent(o[k3])); return path + (p.length ? '?' + p.join('&') : ''); }
    function opts(arr, cur, all) { return '<option value="">' + all + '</option>' + arr.map(function (a) { return '<option value="' + esc(a[0]) + '"' + (a[0] === cur ? ' selected' : '') + '>' + esc(a[1]) + '</option>'; }).join(''); }
    var catChips = !catObj ? '<h4>Categoria</h4><div class="chips"><a class="chip' + (!f.cat ? ' on' : '') + '" href="' + url({ cat: '' }) + '">Todas</a>' + cfg.categorias.map(function (c) { return '<a class="chip' + (f.cat === c.id ? ' on' : '') + '" href="' + url({ cat: c.id }) + '">' + esc(c.curto) + '</a>'; }).join('') + '</div>' :
      '<h4>Categorias</h4><div class="chips">' + cfg.categorias.map(function (c) { return '<a class="chip' + (cat === c.id ? ' on' : '') + '" href="#/categoria/' + c.id + '">' + esc(c.curto) + '</a>'; }).join('') + '<a class="chip" href="#/camisas">Todas</a></div>';
    var pubChips = !pubObj ? '<h4>Público</h4><div class="chips"><a class="chip' + (!f.pub ? ' on' : '') + '" href="' + url({ pub: '' }) + '">Todos</a>' + cfg.publicos.map(function (u) { return '<a class="chip' + (f.pub === u.id ? ' on' : '') + '" href="' + url({ pub: u.id }) + '">' + esc(u.nome) + '</a>'; }).join('') + '</div>' :
      '<h4>Público</h4><div class="chips">' + cfg.publicos.map(function (u) { return '<a class="chip' + (pub === u.id ? ' on' : '') + '" href="#/publico/' + u.id + '">' + esc(u.nome) + '</a>'; }).join('') + '<a class="chip" href="#/camisas">Todos</a></div>';
    var title = catObj ? catObj.nome : pubObj ? pubObj.nome : 'Todas as camisas', sub = catObj ? catObj.desc : pubObj ? pubObj.desc : 'Filtre por categoria, time, tamanho e preço e encontre seu manto.';
    var teamLink = f.time ? '<a class="link" href="#/time/' + MB.slug(f.time) + '" style="color:var(--gold-l)">Ver página do time ' + I.arrow + '</a>' : '';
    return '<div class="page-h"><div class="wrap"><div class="crumbs"><a href="#/">Início</a>›<a href="#/camisas">Camisas</a>' + ((catObj || pubObj) ? '›<span>' + esc(title) + '</span>' : '') + '</div><h1>' + esc(title) + '</h1><p>' + esc(sub) + '</p></div></div>' +
      '<div class="wrap catalog"><div><button class="ftoggle" data-act="toggle-filters">' + I.filter + ' Filtros ' + (active ? '<em>(' + active + ')</em>' : '') + '</button>' +
      '<aside class="filters" id="filters">' + catChips + pubChips +
      '<h4>Time</h4><select class="fsel" data-filter="time">' + opts(teams.map(function (t) { return [t, t]; }), f.time, 'Todos os times') + '</select>' +
      '<h4>Tamanho</h4><div class="chips"><a class="chip' + (!f.tam ? ' on' : '') + '" href="' + url({ tam: '' }) + '">Todos</a>' + sizeList.map(function (s) { return '<a class="chip' + (f.tam === s ? ' on' : '') + '" href="' + url({ tam: s }) + '">' + s + '</a>'; }).join('') + '</div>' +
      '<h4>Preço</h4><select class="fsel" data-filter="preco">' + opts([['ate-100', 'Até ' + brl(cfg.precoBase)], ['101-150', 'R$ 110 a R$ 150'], ['acima-150', 'Acima de R$ 150']], f.preco, 'Qualquer preço') + '</select>' +
      (active ? '<a class="btn btn-ghost btn-sm btn-block" style="margin-top:20px" href="' + path + '">Limpar filtros</a>' : '') + '</aside></div>' +
      '<div><div class="toolbar"><span>' + (MB.store.state.loading ? 'Carregando…' : list.length + ' camisa' + (list.length === 1 ? '' : 's') + (f.q ? ' para “' + esc(f.q) + '”' : '')) + ' ' + teamLink + '</span>' +
      '<select class="fsel" data-filter="ord" aria-label="Ordenar">' + opts([['menor', 'Menor preço'], ['maior', 'Maior preço'], ['az', 'Nome A–Z']], f.ord, 'Ordenar: relevância') + '</select></div>' +
      (list.length || MB.store.state.loading ? productsOrState(list) : '<div class="empty"><h3>Nenhuma camisa encontrada</h3><p>Tente outros filtros ou chame a gente no WhatsApp para encomendar o seu manto.</p><a class="btn btn-ghost" href="' + path + '">Limpar filtros</a></div>') + '</div></div>';
  };
  V.filterUrl = function (route, key, val, cat, pub) {
    var q = new URLSearchParams(route.q.toString()); if (val) q.set(key, val); else q.delete(key);
    var s = q.toString(); return (cat ? '#/categoria/' + cat : pub ? '#/publico/' + pub : '#/camisas') + (s ? '?' + s : '');
  };

  /* ---------- Página do time ---------- */
  V.team = function (route, slug) {
    var all = MB.store.visible().filter(function (p) { return MB.slug(p.team) === slug; });
    if (!all.length) return '<div class="wrap"><div class="empty" style="margin:60px 0"><h3>' + (MB.store.state.loading ? 'Carregando…' : 'Time não encontrado') + '</h3><p>Ainda não temos camisas desse time.</p><a class="btn btn-gold" href="#/camisas">Ver todas as camisas</a></div></div>';
    var name = all[0].team, info = MB.teams.info(slug, name);
    document.title = info.nome + ' — Manto da Bola';
    var models = []; all.forEach(function (p) { if (models.indexOf(p.model) < 0) models.push(p.model); });
    var mod = route.q.get('mod') || '', list = mod ? all.filter(function (p) { return p.model === mod; }) : all;
    var initials = name.split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase();
    var logo = info.logo ? '<img class="th-logo" src="' + esc(info.logo) + '" alt="Escudo ' + esc(name) + '">' : '<div class="th-mono">' + esc(initials) + '</div>';
    var chips = models.length > 1 ? '<div class="chips" style="margin:0 0 18px"><a class="chip' + (!mod ? ' on' : '') + '" href="#/time/' + slug + '">Todos</a>' + models.map(function (m) { return '<a class="chip' + (mod === m ? ' on' : '') + '" href="#/time/' + slug + '?mod=' + encodeURIComponent(m) + '">' + esc(m) + '</a>'; }).join('') + '</div>' : '';
    return '<section class="team-hero">' + (info.logo ? '<img class="th-bg" src="' + esc(info.logo) + '" alt="">' : '') + '<div class="wrap"><div class="crumbs"><a href="#/">Início</a>›<a href="#/camisas">Camisas</a>›<span>' + esc(name) + '</span></div>' +
      '<div class="th-row">' + logo + '<div><span class="eyebrow">Página do time</span><h1>' + esc(info.nome) + '</h1>' + (info.frase ? '<p class="th-frase">“' + esc(info.frase) + '”</p>' : '') + '<div class="th-meta">' + all.length + ' camisa' + (all.length === 1 ? '' : 's') + ' disponíve' + (all.length === 1 ? 'l' : 'is') + '</div></div></div></div></section>' +
      '<div class="wrap" style="padding:30px 0 80px">' + chips + gridOf(list, 'g4') +
      '<div class="team-cta reveal"><div><h3>Não achou a camisa do ' + esc(name) + ' que queria?</h3><p>Chame a gente no WhatsApp, a gente procura para você.</p></div><a class="btn btn-wa" target="_blank" rel="noopener" href="' + MB.cart.whatsappUrl('Olá! Procuro uma camisa do ' + name + '.') + '">' + I.wa + ' Falar no WhatsApp</a></div></div>';
  };

  /* ---------- Personalizar ---------- */
  V.personalizar = function () {
    var pz = cfg.personalizacao, wa = function (t) { return MB.cart.whatsappUrl(t); };
    var tiles = cfg.estampas.map(function (e) {
      return '<figure class="est reveal"><button class="est-img" data-act="zoom" data-src="' + esc(e.img) + '" data-title="' + esc(e.titulo) + '" aria-label="Ampliar ' + esc(e.titulo) + '"><img src="' + esc(e.img) + '" alt="' + esc(e.titulo) + '" loading="lazy"></button>' +
        '<figcaption><b>' + esc(e.titulo) + '</b><a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="' + wa('Olá! Tenho interesse na estampa "' + e.titulo + '" (sugestão do site). Pode me passar o valor?') + '">Quero esta</a></figcaption></figure>';
    }).join('');
    return '<div class="page-h"><div class="wrap"><div class="crumbs"><a href="#/">Início</a>›<span>Personalizar</span></div><h1>Personalize <span class="gold-t">sua camisa</span></h1><p>Nome e número, patches de campeonatos e estampas exclusivas. Deixe o seu manto com a sua cara.</p></div></div>' +
      '<div class="wrap" style="padding:36px 0 20px"><div class="cards3 pz-cards">' +
      '<div class="infoc reveal"><span class="pz-ic">✏️</span><h3>Nome + número</h3><div class="pz-price">' + brl(pz.nomeNumero) + '</div><p>Nome (pode ser sobrenome) e 2 números na camisa.</p></div>' +
      '<div class="infoc reveal"><span class="pz-ic">🏅</span><h3>Patches</h3><div class="pz-price">' + brl(pz.patch) + ' <small>cada</small></div><p>Patches de campeonatos. Confirmamos a disponibilidade antes de fechar.</p></div>' +
      '<div class="infoc reveal"><span class="pz-ic">🎨</span><h3>Estampas</h3><div class="pz-price"><small>a partir de</small> ' + brl(pz.estampaAPartir) + '</div><p>O valor é combinado conforme a estampa escolhida.</p></div></div>' +
      '<div class="pz-steps reveal"><div><b>1</b><span>Escolha a camisa</span></div><div><b>2</b><span>Marque “Quero personalizar” na página dela</span></div><div><b>3</b><span>Envie o pedido pelo WhatsApp e confirmamos tudo</span></div></div>' +
      '<div class="offer-cta" style="margin:26px 0 0"><a class="btn btn-gold" href="#/camisas">Escolher uma camisa ' + I.arrow + '</a><a class="btn btn-wa" target="_blank" rel="noopener" href="' + wa('Olá! Quero personalizar uma camisa. Pode me ajudar?') + '">' + I.wa + ' Tirar dúvidas</a></div></div>' +
      '<section class="sec" id="sec-estampas"><div class="wrap"><div class="sec-h reveal"><div><span class="eyebrow">Estampas</span><h2>Algumas sugestões de estampas</h2></div></div>' +
      '<p class="pz-note reveal">Gostou de alguma? Toque em “Quero esta” e fale com a gente — o valor é combinado conforme a estampa. Também fazemos a sua ideia.</p><div class="est-grid">' + tiles + '</div></div></section>' +
      '<section class="sec" id="sec-patches" style="padding-top:0"><div class="wrap"><div class="sec-h reveal"><div><span class="eyebrow">Patches</span><h2>Patches disponíveis</h2></div></div>' +
      '<div class="patch-box reveal"><button class="est-img" data-act="zoom" data-src="' + esc(cfg.patchesFoto) + '" data-title="Patches disponíveis" aria-label="Ampliar patches"><img src="' + esc(cfg.patchesFoto) + '" alt="Patches disponíveis" loading="lazy"></button>' +
      '<div><h3>' + brl(pz.patch) + ' <small>cada patch</small></h3><p>Esses são alguns dos patches que temos. A disponibilidade muda, então confirme pelo WhatsApp qual você quer antes de fechar o pedido.</p><a class="btn btn-wa" target="_blank" rel="noopener" href="' + wa('Olá! Quero saber quais patches estão disponíveis.') + '">' + I.wa + ' Ver disponibilidade</a></div></div></div></section>';
  };

  /* ---------- Produto ---------- */
  V.product = function (id) {
    var p = MB.store.get(id);
    if (!p) return '<div class="wrap"><div class="empty" style="margin:60px 0"><h3>' + (MB.store.state.loading ? 'Carregando…' : 'Camisa não encontrada') + '</h3><p>Ela pode ter saído do catálogo.</p><a class="btn btn-gold" href="#/camisas">Ver todas as camisas</a></div></div>';
    document.title = p.team + ' ' + p.season + ' — Manto da Bola';
    var imgs = MB.hasPhoto(p) ? p.images : [MB.shirtSVG(MB.artOf(p))], ph = MB.hasPhoto(p), fav = MB.cart.isFav(p.id), pz = cfg.personalizacao, slug = MB.slug(p.team);
    var related = MB.store.visible().filter(function (x) { return x.id !== p.id && (x.category === p.category || x.team === p.team); }).slice(0, 4);
    var pubTxt = p.publico && p.publico !== 'masculino' ? ' · ' + MB.publicoName(p.publico) : '';
    var promo = MB.cart.isCombo(p) ? '<b>Quanto mais leva, mais economiza:</b> 2 camisas por ' + brl(cfg.pacotes[2]) + ' · 3 camisas por ' + brl(cfg.pacotes[3]) + '. O desconto é aplicado automaticamente no carrinho.' :
      '<b>Preço especial:</b> esta camisa custa ' + brl(p.price) + ' e não entra nos combos de 2 ou 3 camisas.';
    var pers = '<div class="pers"><label class="chk pers-on"><input type="checkbox" id="persOn"> <b>Quero personalizar</b></label>' +
      '<p class="pers-sub">Nome + número ' + brl(pz.nomeNumero) + ' · patch ' + brl(pz.patch) + ' cada · estampa a partir de ' + brl(pz.estampaAPartir) + '</p>' +
      '<div class="pers-box" id="persBox">' +
      '<div class="fgrid"><div class="fld"><label for="persNome">Nome (pode ser sobrenome)</label><input id="persNome" maxlength="14" placeholder="Ex.: SILVA" autocomplete="off"></div>' +
      '<div class="fld"><label for="persNum">Número (2 dígitos)</label><input id="persNum" inputmode="numeric" maxlength="2" placeholder="10" autocomplete="off"></div></div>' +
      '<div class="fld"><label>Patches (' + brl(pz.patch) + ' cada)</label><div class="qty"><button type="button" data-act="pers-minus" aria-label="Menos">' + I.minus + '</button><span id="persPatchN">0</span><button type="button" data-act="pers-plus" aria-label="Mais">' + I.plus + '</button></div>' +
      '<input id="persPatchTxt" placeholder="Quais patches? (confirmamos a disponibilidade)" style="margin-top:8px"><a class="link-s" href="#/personalizar?ver=patches">Ver patches disponíveis</a></div>' +
      '<div class="fld"><label class="chk"><input type="checkbox" id="persEst"> Quero uma estampa (a partir de ' + brl(pz.estampaAPartir) + ')</label><textarea id="persEstTxt" rows="2" placeholder="Descreva a estampa que você quer"></textarea><a class="link-s" href="#/personalizar?ver=estampas">Ver sugestões de estampas</a><small class="muted">O valor da estampa é combinado no WhatsApp.</small></div>' +
      '<div class="pers-total" id="persTotal">Personalização: <b>' + brl(0) + '</b></div></div></div>';
    return '<div class="wrap"><div class="crumbs" style="padding-top:26px"><a href="#/">Início</a>›<a href="#/categoria/' + p.category + '">' + esc(MB.catName(p.category)) + '</a>›<a href="#/time/' + slug + '">' + esc(p.team) + '</a></div>' +
      '<div class="pdp page-in"><div class="gal' + (imgs.length > 1 ? ' multi' : '') + '" data-gal="' + esc(JSON.stringify(imgs)) + '" data-ph="' + (ph ? 1 : 0) + '">' +
      '<div class="gal-main" id="galMain"><img class="' + (ph ? '' : 'art') + '" id="galImg" src="' + esc(imgs[0]) + '" alt="' + esc(p.team) + '">' + badge(p) +
      (imgs.length > 1 ? '<button class="gal-nav l" data-act="gal-prev" aria-label="Anterior">' + I.left + '</button><button class="gal-nav r" data-act="gal-next" aria-label="Próxima">' + I.right + '</button>' : '') + '</div>' +
      (imgs.length > 1 ? '<div class="thumbs">' + imgs.map(function (u, i) { return '<button class="' + (i ? '' : 'on') + '" data-act="gal-go" data-i="' + i + '" aria-label="Foto ' + (i + 1) + '"><img src="' + esc(u) + '" alt="" loading="lazy"></button>'; }).join('') + '</div>' : '') + '</div>' +
      '<div class="pinfo" data-id="' + p.id + '"><span class="eyebrow">' + esc(MB.catName(p.category)) + pubTxt + '</span><h1>' + esc(p.team) + '</h1><div class="meta">Temporada ' + esc(p.season) + ' · Modelo ' + esc(p.model) + '</div>' +
      '<a class="link-s" href="#/time/' + slug + '" style="display:inline-block;margin-top:8px">Ver todas as camisas do ' + esc(p.team) + ' →</a>' +
      '<div class="pprice"><b>' + brl(p.price) + '</b></div>' +
      '<div class="promo-box">' + promo + '</div>' +
      '<h4>Tamanho</h4><div class="sizes" id="pdpSizes">' + sizeChips(p) + '</div>' +
      pers +
      '<h4 id="qtyH">Quantidade</h4><div class="qty" id="qtyBox"><button data-act="pdp-minus" aria-label="Menos">' + I.minus + '</button><span id="pdpQty">1</span><button data-act="pdp-plus" aria-label="Mais">' + I.plus + '</button></div>' +
      '<div class="buyrow"><button class="btn btn-gold" data-act="add-pdp" data-id="' + p.id + '"' + (p.soldOut ? ' disabled' : '') + '>' + (p.soldOut ? 'Esgotado' : 'Adicionar ao carrinho') + '</button>' +
      '<button class="btn btn-dark fav-btn" data-act="fav" data-id="' + p.id + '">' + (fav ? I.heartFill : I.heart) + ' <span>' + (fav ? 'Favoritada' : 'Favoritar') + '</span></button></div>' +
      '<div class="sec-actions"><button class="btn btn-ghost btn-sm" data-act="share" data-id="' + p.id + '">' + I.share + ' Compartilhar</button>' + (MB.cart.isCombo(p) ? '<a class="btn btn-ghost btn-sm" href="#/combo">Montar combo de 3</a>' : '') +
      '<a class="btn btn-wa btn-sm" target="_blank" rel="noopener" href="' + MB.cart.whatsappUrl('Olá! Tenho interesse na camisa ' + p.team + ' ' + p.season + ' (' + p.model + ').') + '">' + I.wa + ' Dúvidas?</a></div>' +
      (p.description ? '<div class="desc">' + esc(p.description) + '</div>' : '') + '</div></div>' +
      (related.length ? '<section style="padding-bottom:80px"><div class="sec-h"><div><span class="eyebrow">Veja também</span><h2 style="font-size:40px;margin-top:10px">Combine com</h2></div></div>' + gridOf(related, 'g4') + '</section>' : '') + '</div>';
  };

  /* ---------- Promoções ---------- */
  V.promos = function () {
    var vis = MB.store.visible().slice(0, 4);
    return '<div class="page-h"><div class="wrap"><div class="crumbs"><a href="#/">Início</a>›<span>Promoções</span></div><h1>Promoções</h1><p>Aqui, quanto mais camisas, menor o preço de cada uma.</p></div></div>' +
      V.offers() +
      '<section class="sec"><div class="wrap"><div class="sec-h"><div><span class="eyebrow">Como funciona</span><h2>Desconto automático</h2></div></div><div class="cards3">' +
      '<div class="infoc">' + I.cart + '<h3>1. Escolha</h3><p>Adicione ao carrinho as camisas e tamanhos que você quiser.</p></div>' +
      '<div class="infoc">' + I.star + '<h3>2. Economize</h3><p>A cada 3 camisas o pacote sai por ' + brl(cfg.pacotes[3]) + '. Com 4 camisas: ' + brl(cfg.pacotes[3] + cfg.pacotes[1]) + '; com 5: ' + brl(cfg.pacotes[3] + cfg.pacotes[2]) + '; com 6: ' + brl(2 * cfg.pacotes[3]) + '.</p></div>' +
      '<div class="infoc">' + I.wa + '<h3>3. Finalize</h3><p>Preencha seus dados e envie o pedido pronto para o nosso WhatsApp.</p></div></div></div></section>' +
      (vis.length ? '<section class="sec" style="padding-top:0"><div class="wrap"><div class="sec-h"><div><h2>Comece por aqui</h2></div></div>' + gridOf(vis, 'g4') + '</div></section>' : '');
  };

  /* ---------- Combo ---------- */
  var combo = [null, null, null], comboN = 3;
  V.combo = function (route) {
    var qn = route && route.q.get('n'); if (qn && /^[123]$/.test(qn)) comboN = +qn;
    for (var k = comboN; k < 3; k++) combo[k] = null;
    var n = comboN, P = cfg.pacotes, vis = MB.store.visible().filter(function (p) { return !p.soldOut && MB.cart.isCombo(p); });
    var filled = combo.slice(0, n).filter(Boolean), cnt = filled.length;
    var total = cnt === n ? MB.cart.pricing(filled.map(function (s) { var p = MB.store.get(s.id); return { price: p ? p.price : cfg.precoBase, qty: 1 }; })).total : P[n];
    var slots = combo.slice(0, n).map(function (s, i) {
      if (!s) return '<button class="slot" data-act="combo-slot" data-i="' + i + '"><div><div class="n">' + (i + 1) + '</div><small>Escolha abaixo</small></div></button>';
      var p = MB.store.get(s.id); if (!p) return '';
      return '<div class="slot filled"><img class="' + (MB.hasPhoto(p) ? '' : 'art') + '" src="' + esc(MB.cover(p)) + '" alt=""><button class="x" data-act="combo-clear" data-i="' + i + '" aria-label="Remover">' + I.close + '</button><div class="lbl">' + esc(p.team) + '<span>' + esc(p.season) + ' · Tam. ' + s.size + '</span></div></div>';
    }).join('');
    var tabs = [1, 2, 3].map(function (q) { return '<a class="chip' + (q === n ? ' on' : '') + '" href="#/combo?n=' + q + '">' + q + (q === 1 ? ' camisa' : ' camisas') + ' · ' + brl(P[q]) + '</a>'; }).join('');
    var ttl = n === 1 ? 'Escolha sua <span class="gold-t">camisa</span>' : 'Monte seu <span class="gold-t">combo de ' + n + '</span>';
    return '<div class="page-h"><div class="wrap"><div class="crumbs"><a href="#/">Início</a>›<a href="#/promocoes">Promoções</a>›<span>Escolher camisas</span></div><h1>' + ttl + '</h1><p>Escolha quantas camisas quer levar e depois selecione o modelo e o tamanho de cada uma.</p></div></div>' +
      '<div class="wrap" style="padding-bottom:80px"><div class="chips combo-tabs">' + tabs + '</div>' +
      '<div class="slots" id="slots" style="grid-template-columns:repeat(' + n + ',1fr);max-width:' + (n === 1 ? '260px' : n === 2 ? '540px' : 'none') + '">' + slots + '</div>' +
      '<div class="combo-bar"><div><b>' + brl(total) + '</b> <span>' + cnt + ' de ' + n + ' escolhida' + (n > 1 ? 's' : '') + (cnt === n ? ' — pronto!' : '') + '</span></div><button class="btn btn-gold" data-act="combo-add"' + (cnt < n ? ' disabled' : '') + '>' + (n === 1 ? 'Adicionar ao carrinho' : 'Adicionar combo ao carrinho') + ' ' + I.arrow + '</button></div>' +
      '<div class="pickhd"><h2>Toque numa camisa para escolher</h2><p class="offer-note" style="text-align:left;margin:6px 0 0">Aqui aparecem as camisas de ' + brl(cfg.precoBase) + ' (as que entram nos combos). Camisas com preço especial, como as retrô, você adiciona direto pelo catálogo.</p></div>' + (vis.length ? '<div class="grid g4 pickgrid">' + vis.map(function (p) {
        return '<article class="card" data-act="combo-pick" data-id="' + p.id + '"><div class="pic">' + imgTag(p) + badge(p) + '</div><div class="body"><h3>' + esc(p.team) + '</h3><div class="meta">' + esc(p.season) + ' · ' + esc(p.model) + '</div><span class="btn btn-ghost btn-sm">Escolher</span></div></article>';
      }).join('') + '</div>' : productsOrState([])) + '</div>';
  };
  V.comboN = function () { return comboN; };
  V.comboState = combo;

  /* ---------- Favoritos ---------- */
  V.favs = function () {
    var list = MB.store.visible().filter(function (p) { return MB.cart.isFav(p.id); });
    return '<div class="page-h"><div class="wrap"><div class="crumbs"><a href="#/">Início</a>›<span>Favoritos</span></div><h1>Seus favoritos</h1><p>As camisas que você curtiu ficam guardadas neste aparelho.</p></div></div><div class="wrap" style="padding:32px 0 80px">' +
      (list.length ? gridOf(list, 'g4') : '<div class="empty"><h3>Nenhum favorito ainda</h3><p>Toque no coração das camisas que você mais gostar.</p><a class="btn btn-gold" href="#/camisas">Explorar camisas</a></div>') + '</div>';
  };

  /* ---------- Contato ---------- */
  V.contact = function () {
    return '<div class="page-h"><div class="wrap"><div class="crumbs"><a href="#/">Início</a>›<span>Contato</span></div><h1>Fale com a gente</h1><p>Atendimento rápido e direto pelo WhatsApp e Instagram.</p></div></div>' +
      '<div class="wrap" style="padding:36px 0 30px"><div class="cards3">' +
      '<div class="infoc">' + I.wa + '<h3>WhatsApp</h3><p>' + cfg.whatsappExibir + '<br>Pedidos, dúvidas, frete e pagamento.</p><a class="btn btn-wa btn-sm" target="_blank" rel="noopener" href="' + MB.cart.whatsappUrl('Olá! Vim pelo site da Manto da Bola.') + '">Chamar no WhatsApp</a></div>' +
      '<div class="infoc">' + I.insta + '<h3>Instagram</h3><p>@' + cfg.instagram + '<br>Novidades e lançamentos de camisas.</p><a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="' + cfg.instagramUrl + '">Abrir Instagram</a></div>' +
      '<div class="infoc">' + I.truck + '<h3>Como comprar</h3><p>Monte o carrinho, preencha seus dados e envie o pedido para o WhatsApp. Pagamento e frete são combinados no atendimento.</p><a class="btn btn-ghost btn-sm" href="#/camisas">Ver camisas</a></div></div>' +
      '<div class="faq" style="max-width:820px;margin:50px auto 0"><div class="sec-h"><div><span class="eyebrow">Dúvidas</span><h2 style="font-size:44px">Perguntas frequentes</h2></div></div>' +
      '<details><summary>Como faço meu pedido?</summary><p>Adicione as camisas ao carrinho, clique em “Finalizar pelo WhatsApp”, preencha seus dados e envie a mensagem pronta para a nossa conversa.</p></details>' +
      '<details><summary>Quais tamanhos vocês têm?</summary><p>Trabalhamos do P ao G1 (P, M, G, GG e G1). Os tamanhos disponíveis aparecem em cada camisa.</p></details>' +
      '<details><summary>Como funciona o desconto?</summary><p>1 camisa por ' + brl(cfg.pacotes[1]) + ', 2 por ' + brl(cfg.pacotes[2]) + ' e 3 por ' + brl(cfg.pacotes[3]) + '. O desconto é calculado sozinho no carrinho, a cada 3 camisas.</p></details>' +
      '<details><summary>Como é o pagamento e o frete?</summary><p>Combinamos tudo diretamente pelo WhatsApp, depois que você enviar o pedido.</p></details></div></div>';
  };

  /* ---------- Políticas ---------- */
  var POL = {
    'trocas-e-devolucoes': ['Trocas e devoluções', '<p>Queremos que você fique 100% satisfeito com o seu manto.</p><h2>Troca por tamanho ou defeito</h2><p>Se a camisa chegar com defeito ou em tamanho diferente do pedido, chame a gente no WhatsApp para resolver. Tenha em mãos o número do pedido e fotos do produto.</p><h2>Direito de arrependimento</h2><p>Conforme o Código de Defesa do Consumidor, compras feitas à distância podem ser desistidas em até 7 dias corridos após o recebimento, com o produto sem uso e na embalagem original.</p><h2>Como solicitar</h2><p>Fale conosco pelo WhatsApp ' + cfg.whatsappExibir + ' informando seu nome e o motivo.</p>'],
    'envio-e-prazos': ['Envio e prazos', '<p>Enviamos para todo o Brasil.</p><h2>Frete</h2><p>O valor e o prazo do frete são informados no atendimento pelo WhatsApp, de acordo com o seu CEP.</p><h2>Rastreio</h2><p>Assim que o pedido for postado, enviamos o código de rastreamento pelo WhatsApp.</p>'],
    'como-comprar': ['Como comprar', '<ul><li>Escolha as camisas e os tamanhos.</li><li>Adicione ao carrinho — o desconto é aplicado automaticamente.</li><li>Clique em “Finalizar pelo WhatsApp” e preencha seus dados.</li><li>Envie a mensagem pronta e combine pagamento e frete com a gente.</li></ul>'],
    'privacidade': ['Política de privacidade', '<p>Respeitamos a sua privacidade.</p><h2>Quais dados usamos</h2><p>Os dados informados no fechamento do pedido (nome, cidade, estado e endereço) são usados apenas para montar a mensagem enviada ao nosso WhatsApp e para entregar a sua compra.</p><h2>Neste navegador</h2><p>Carrinho, favoritos e os últimos dados digitados ficam salvos somente no seu aparelho, para sua comodidade. Você pode apagá-los limpando os dados do navegador.</p><h2>Dúvidas</h2><p>Fale conosco pelo WhatsApp ' + cfg.whatsappExibir + '.</p>']
  };
  V.policies = POL;
  V.policy = function (slug) {
    var d = POL[slug] || POL['como-comprar'];
    return '<div class="page-h"><div class="wrap"><div class="crumbs"><a href="#/">Início</a>›<span>Políticas</span></div><h1>' + d[0] + '</h1></div></div><div class="wrap"><div class="prose">' + d[1] + '</div></div>';
  };

  /* ---------- Rodapé ---------- */
  V.footer = function () {
    return '<div class="wrap"><div class="ft-grid"><div><img class="lg" src="' + cfg.logo + '" alt="Manto da Bola" loading="lazy"><p>Camisas de futebol do mundo todo. Seu time. Sua história. Seu manto.' + (natal() ? '<br>🎄 Boas Festas! Feliz Natal de toda a equipe Manto da Bola.' : '') + '</p>' +
      '<div class="soc"><a class="iconbtn" href="' + cfg.instagramUrl + '" target="_blank" rel="noopener" aria-label="Instagram">' + I.insta + '</a><a class="iconbtn" href="' + MB.cart.whatsappUrl('Olá! Vim pelo site da Manto da Bola.') + '" target="_blank" rel="noopener" aria-label="WhatsApp">' + I.wa + '</a></div></div>' +
      '<div><h4>Categorias</h4><ul>' + cfg.categorias.map(function (c) { return '<li><a href="#/categoria/' + c.id + '">' + esc(c.nome) + '</a></li>'; }).join('') + '<li><a href="#/combo">Monte seu combo</a></li><li><a href="#/personalizar">Personalizar camisa</a></li></ul></div>' +
      '<div><h4>Políticas</h4><ul>' + Object.keys(POL).map(function (k) { return '<li><a href="#/politicas/' + k + '">' + POL[k][0] + '</a></li>'; }).join('') + '</ul></div>' +
      '<div><h4>Atendimento</h4><ul><li>WhatsApp: <a href="' + MB.cart.whatsappUrl('Olá! Vim pelo site da Manto da Bola.') + '" target="_blank" rel="noopener">' + cfg.whatsappExibir + '</a></li><li>Instagram: <a href="' + cfg.instagramUrl + '" target="_blank" rel="noopener">@' + cfg.instagram + '</a></li><li>Pedidos finalizados direto pelo WhatsApp</li><li>Tamanhos do P ao G1</li></ul></div></div>' +
      '<div class="ft-bottom"><span>© ' + new Date().getFullYear() + ' Manto da Bola. Todos os direitos reservados.</span><span>mantodabola.com.br</span></div></div>';
  };
})();
