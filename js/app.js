/* App: rotas, carrinho lateral, busca, checkout via WhatsApp e demais interações */
(function () {
  var MB = window.MB, cfg = MB.config, V = MB.views, C = MB.cart, esc = MB.esc, brl = MB.brl, I = MB.icon, $ = MB.$, $$ = MB.$$;
  var lastPath = null, cartStep = 'cart', galIdx = 0, pdpQty = 1, io = null;
  var UFS = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'];

  /* ---------- Rotas ---------- */
  function parse() {
    var h = location.hash.slice(1) || '/', i = h.indexOf('?'), path = i < 0 ? h : h.slice(0, i);
    return { path: path, parts: path.split('/').filter(Boolean), q: new URLSearchParams(i < 0 ? '' : h.slice(i + 1)) };
  }
  function render() {
    var r = parse(), p = r.parts, name = p[0] || 'home', html, title = 'Manto da Bola | Camisas de futebol do mundo todo';
    document.title = title;
    if (name === 'home') html = V.home();
    else if (name === 'camisas') { html = V.catalog(r, ''); document.title = 'Camisas — Manto da Bola'; }
    else if (name === 'categoria') { html = V.catalog(r, p[1]); document.title = MB.catName(p[1]) + ' — Manto da Bola'; }
    else if (name === 'camisa') html = V.product(p[1]);
    else if (name === 'promocoes') { html = V.promos(); document.title = 'Promoções — Manto da Bola'; }
    else if (name === 'combo') { html = V.combo(r); document.title = 'Monte seu combo — Manto da Bola'; }
    else if (name === 'favoritos') { html = V.favs(); document.title = 'Favoritos — Manto da Bola'; }
    else if (name === 'contato') { html = V.contact(); document.title = 'Contato — Manto da Bola'; }
    else if (name === 'politicas') { html = V.policy(p[1]); document.title = 'Políticas — Manto da Bola'; }
    else if (name === 'publico') { var po = cfg.publicos.filter(function (x) { return x.id === p[1]; })[0]; html = V.catalog(r, '', po ? po.id : ''); document.title = (po ? po.nome : 'Camisas') + ' — Manto da Bola'; }
    else if (name === 'time') html = V.team(r, p[1]);
    else if (name === 'personalizar') { html = V.personalizar(r); document.title = 'Personalizar camisa — Manto da Bola'; }
    else if (name === cfg.rotaAdmin) { html = MB.admin.html(); document.title = 'Painel — Manto da Bola'; }
    else html = V.home();
    var view = $('#view');
    view.innerHTML = html;
    var isAdmin = name === cfg.rotaAdmin;
    if (!isAdmin && !/^(home|camisas|categoria|camisa|promocoes|combo|favoritos|contato|politicas|publico|time|personalizar)$/.test(name)) name = 'home';
    if (isAdmin) MB.admin.mount();
    if (lastPath !== r.path) { window.scrollTo(0, 0); view.classList.remove('page-in'); void view.offsetWidth; view.classList.add('page-in'); galIdx = 0; pdpQty = 1; }
    lastPath = r.path;
    var navKey = (name === 'categoria' || name === 'camisa' || name === 'publico' || name === 'time') ? 'camisas' : name;
    $$('[data-r]').forEach(function (a) { a.classList.toggle('on', a.dataset.r === navKey); });
    $('#mnav').classList.remove('open');
    reveal(); heroVideo();
    if (name === 'personalizar' && r.q.get('ver')) setTimeout(function () { var el = $('#sec-' + r.q.get('ver')); if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - 90, behavior: 'smooth' }); }, 60);
  }
  function heroVideo() {
    var v = $('#heroVideo'); if (!v) return;
    v.addEventListener('error', function () { var im = new Image(); im.alt = ''; im.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block'; im.onerror = function () { im.src = cfg.logo; im.style.objectFit = 'contain'; }; im.src = 'assets/hero-poster.jpg'; if (v.parentNode) v.parentNode.replaceChild(im, v); }, true);
    v.muted = true; var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var play = function () { if (!reduce) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } };
    play(); v.addEventListener('click', function () { v.paused ? v.play() : v.pause(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { en[0].isIntersecting ? play() : v.pause(); }, { threshold: 0.15 }).observe(v);
  }
  function reveal() {
    var els = $$('.reveal:not(.in)');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    if (!io) io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }); }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    els.forEach(function (e, i) { e.style.transitionDelay = Math.min(i % 4, 3) * 70 + 'ms'; io.observe(e); });
  }

  /* ---------- Cabeçalho / contadores ---------- */
  function updateCounters() {
    var n = C.count(), cn = $('#cartN'), fn = $('#favN');
    cn.textContent = n || ''; cn.dataset.n = n; fn.textContent = C.favs.length || ''; fn.dataset.n = C.favs.length;
  }
  function bump() { var b = $('#cartBtn'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }

  /* ---------- Carrinho lateral ---------- */
  function openCart(step) { cartStep = step || 'cart'; renderCart(); $('#cart').classList.add('open'); $('#ov').classList.add('open'); $('#cart').setAttribute('aria-hidden', 'false'); document.body.classList.add('noscroll'); }
  function closeCart() { $('#cart').classList.remove('open'); $('#ov').classList.remove('open'); $('#cart').setAttribute('aria-hidden', 'true'); if (!$('#modal').classList.contains('open') && !$('#search').classList.contains('open')) document.body.classList.remove('noscroll'); }
  function renderCart() {
    var el = $('#cart'), pr = C.pricing(), n = pr.qty, html;
    if (cartStep === 'checkout' && n) {
      var f = C.savedForm();
      var retira = C.ship === 'retirada';
      html = '<div class="c-hd"><div><button class="link" data-act="cart-back" style="display:inline-flex;gap:6px;align-items:center;font:700 12px/1 var(--fb);letter-spacing:.12em;text-transform:uppercase;color:var(--muted)">' + I.left + ' Voltar</button><h3>Finalizar pedido</h3></div><button class="iconbtn" data-act="close-cart" aria-label="Fechar">' + I.close + '</button></div>' +
        '<form class="form" id="coForm" novalidate><div class="mini">' + I.wa + '<div><b>' + n + ' camisa' + (n > 1 ? 's' : '') + '</b> · total <b>' + brl(pr.total) + '</b>' + (pr.discount ? ' <span style="color:var(--ok)">(economia de ' + brl(pr.discount) + ')</span>' : '') + '<br><span style="color:var(--muted)">+ frete e pagamento combinados no WhatsApp.</span></div></div>' +
        shipHtml() +
        fld('nome', 'Nome completo *', '<input id="co-nome" autocomplete="name" value="' + esc(f.nome || '') + '" placeholder="Seu nome">', 'Informe seu nome.') +
        fld('telefone', 'Seu telefone / WhatsApp (opcional)', '<input id="co-telefone" type="tel" inputmode="tel" autocomplete="tel" value="' + esc(f.telefone || '') + '" placeholder="(11) 90000-0000">', '') +
        fld('cep', 'CEP ' + (retira ? '(opcional)' : '*'), '<input id="co-cep" inputmode="numeric" autocomplete="postal-code" maxlength="9" value="' + esc(f.cep || '') + '" placeholder="00000-000">', 'Informe um CEP válido (8 números).') +
        '<div class="frow">' + fld('cidade', 'Cidade *', '<input id="co-cidade" autocomplete="address-level2" value="' + esc(f.cidade || '') + '" placeholder="Sua cidade">', 'Informe a cidade.') +
        fld('estado', 'UF *', '<select id="co-estado" autocomplete="address-level1"><option value="">UF</option>' + UFS.map(function (u) { return '<option' + (f.estado === u ? ' selected' : '') + '>' + u + '</option>'; }).join('') + '</select>', 'Escolha.') + '</div>' +
        fld('endereco', 'Endereço (rua, número, bairro) ' + (retira ? '(opcional)' : '*'), '<input id="co-endereco" autocomplete="street-address" value="' + esc(f.endereco || '') + '" placeholder="Rua, número, bairro">', 'Informe o endereço.') +
        fld('complemento', 'Complemento ou referência (opcional)', '<input id="co-complemento" value="' + esc(f.complemento || '') + '" placeholder="Apto, bloco, ponto de referência">', '') +
        fld('pagamento', 'Pagamento preferido (opcional)', '<select id="co-pagamento">' + cfg.pagamentos.map(function (x) { return '<option' + (f.pagamento === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select>', '') +
        fld('obs', 'Observações (opcional)', '<textarea id="co-obs" rows="2" placeholder="Ex.: nome/número na camisa, horário de entrega…">' + esc(f.obs || '') + '</textarea>', '') +
        '<button class="btn btn-wa btn-block" type="submit" style="margin-top:8px;padding:17px">' + I.wa + ' Enviar pedido completo no WhatsApp</button><p class="c-note">Você será levado ao WhatsApp com o pedido pronto. Nenhum pagamento é feito aqui — o frete e o pagamento são confirmados com a gente.</p></form>';
    } else {
      var items = C.items.map(function (it) {
        var ph = !!(MB.store.get(it.id) && MB.hasPhoto(MB.store.get(it.id))) || !!it.image;
        var cu = it.custom, fee = C.fee(it) * it.qty, extra = '';
        if (cu) { var t = []; if (cu.nome || cu.numero) t.push('✏️ ' + esc(cu.nome || '') + (cu.numero ? ' · Nº ' + esc(cu.numero) : '')); if (cu.patches) t.push('🏅 ' + cu.patches + ' patch' + (cu.patches > 1 ? 'es' : '')); if (cu.estampa) t.push('🎨 Estampa (valor a combinar)'); extra = '<div class="cu">' + t.join('<br>') + '</div>'; }
        var tag = C.itemCombo(it) ? '' : ' <em class="tg">preço especial</em>';
        var qtyHtml = cu ? '<span class="tg2">Personalizada</span>' : '<div class="qty"><button data-act="qty-minus" data-key="' + esc(it.key) + '" aria-label="Diminuir">' + I.minus + '</button><span>' + it.qty + '</span><button data-act="qty-plus" data-key="' + esc(it.key) + '" aria-label="Aumentar">' + I.plus + '</button></div>';
        return '<div class="c-item"><div class="im"><img class="' + (ph ? '' : 'art') + '" src="' + esc(C.image(it)) + '" alt=""></div><div><h4>' + esc(it.team) + '</h4><div class="m">' + esc(it.season) + ' · ' + esc(it.model) + ' · Tam.<b>' + esc(it.size) + '</b>' + tag + '</div>' + extra + qtyHtml + '</div>' +
          '<div class="pr"><button class="rm" data-act="remove" data-key="' + esc(it.key) + '" aria-label="Remover">' + I.trash + '</button><span>' + brl(it.price * it.qty + fee) + '</span></div></div>';
      }).join('');
      html = '<div class="c-hd"><h3>Seu carrinho' + (n ? ' <span class="gold-t">(' + n + ')</span>' : '') + '</h3><button class="iconbtn" data-act="close-cart" aria-label="Fechar">' + I.close + '</button></div>' +
        (n ? '<div class="c-promo"><p>' + esc(pr.hint) + '</p><div class="bar"><i style="width:' + Math.round(pr.progress * 100) + '%"></i></div></div><div class="c-body">' + items + '</div>' +
          '<div class="c-ft">' + shipHtml() + '<div class="sum"><span>Subtotal (' + n + ' camisa' + (n > 1 ? 's' : '') + ')</span><span>' + brl(pr.subtotal) + '</span></div>' +
          '<div class="sum disc"><span>Descontos aplicados</span><span>' + (pr.discount ? '− ' + brl(pr.discount) : brl(0)) + '</span></div>' +
          (pr.custom ? '<div class="sum"><span>Personalização</span><span>' + brl(pr.custom) + '</span></div>' : '') + (pr.estampas ? '<div class="sum"><span>Estampa(s)</span><span>valor a combinar</span></div>' : '') +
          '<div class="sum"><span>Frete</span><span>a combinar no WhatsApp</span></div><div class="sum tot"><span>' + (pr.custom ? 'Total' : 'Total das camisas') + '</span><b>' + brl(pr.total) + '</b></div><button class="btn btn-gold btn-block" data-act="checkout" style="padding:17px">Finalizar pelo WhatsApp ' + I.arrow + '</button><button class="c-clear" data-act="clear-cart">Esvaziar carrinho</button><p class="c-note">Frete e pagamento combinados direto no WhatsApp.</p></div>' :
          '<div class="c-body"><div class="c-empty">' + I.cart + '<h4>Carrinho vazio</h4><p>Leve 3 camisas por ' + brl(cfg.pacotes[3]) + '!</p><a class="btn btn-gold" href="#/camisas" data-act="close-cart" style="margin-top:20px">Ver camisas</a></div></div>');
    }
    el.innerHTML = html;
  }
  function shipHtml() {
    var cur = C.shipObj();
    return '<div class="ship"><label class="shl" for="shipSel">🚚 Modelo de frete <em>(valor combinado com a gente no WhatsApp)</em></label><select class="fsel" id="shipSel" data-ship>' +
      cfg.fretes.map(function (f) { return '<option value="' + f.id + '"' + (f.id === cur.id ? ' selected' : '') + '>' + esc(f.nome) + '</option>'; }).join('') + '</select><p class="shd">' + esc(cur.desc) + '</p></div>';
  }
  function fld(id, label, input, err) { return '<div class="fld" data-f="' + id + '"><label for="co-' + id + '">' + label + '</label>' + input + (err ? '<span class="em">' + err + '</span>' : '') + '</div>'; }

  function readForm() {
    var g = function (id) { var el = $('#co-' + id); return el ? el.value.trim() : ''; };
    return { nome: g('nome'), telefone: g('telefone'), cep: g('cep'), cidade: g('cidade'), estado: g('estado'), endereco: g('endereco'), complemento: g('complemento'), pagamento: g('pagamento'), obs: g('obs') };
  }
  function submitOrder(e) {
    e.preventDefault();
    var f = readForm(), retira = C.ship === 'retirada', ok = true;
    var bad = { nome: f.nome.length < 2, cidade: !f.cidade, estado: !f.estado, endereco: !retira && !f.endereco, cep: !retira ? f.cep.replace(/\D/g, '').length !== 8 : (f.cep && f.cep.replace(/\D/g, '').length !== 8) };
    Object.keys(bad).forEach(function (k) { var el = $('[data-f=' + k + ']'); if (el) el.classList.toggle('err', !!bad[k]); if (bad[k]) ok = false; });
    if (!ok) { var first = $('.fld.err input, .fld.err select'); if (first) first.focus(); MB.toast('Preencha os campos obrigatórios.', { type: 'error' }); return; }
    if (!C.items.length) return;
    C.saveForm(f);
    var no = C.orderNumber(), url = C.whatsappUrl(C.message(f, no));
    var w = window.open(url, '_blank', 'noopener');
    if (!w) window.location.href = url;
    MB.toast('Pedido ' + no + ' pronto! Finalize no WhatsApp.');
    closeCart();
  }

  /* ---------- Busca ---------- */
  function openSearch() {
    var s = $('#search');
    s.innerHTML = '<div class="s-box"><div class="s-in">' + I.search + '<input id="sq" type="search" placeholder="Busque time, seleção, ano…" autocomplete="off" aria-label="Pesquisar"><button class="iconbtn" data-act="close-search" aria-label="Fechar">' + I.close + '</button></div><div id="sres"></div></div>';
    s.classList.add('open'); s.setAttribute('aria-hidden', 'false'); document.body.classList.add('noscroll');
    searchResults(''); setTimeout(function () { $('#sq').focus(); }, 60);
  }
  function closeSearch() { var s = $('#search'); s.classList.remove('open'); s.setAttribute('aria-hidden', 'true'); if (!$('#cart').classList.contains('open') && !$('#modal').classList.contains('open')) document.body.classList.remove('noscroll'); }
  function matchTeams(q) {
    var words = MB.norm(q).split(/\s+/).filter(Boolean), map = {}, out = [];
    if (!words.length) return out;
    MB.store.visible().forEach(function (p) {
      var hay = MB.norm(p.team); if (!words.every(function (w) { return hay.indexOf(w) >= 0; })) return;
      var sl = MB.slug(p.team); if (!map[sl]) { map[sl] = { slug: sl, name: p.team, count: 0 }; out.push(map[sl]); } map[sl].count++;
    });
    return out;
  }
  function searchResults(q) {
    var box = $('#sres'); if (!box) return;
    var words = MB.norm(q).split(/\s+/).filter(Boolean);
    if (!words.length) {
      box.innerHTML = '<div class="s-hint">Sugestões:<div class="chips">' + cfg.categorias.map(function (c) { return '<a class="chip" href="#/categoria/' + c.id + '" data-act="close-search">' + esc(c.curto) + '</a>'; }).join('') + '</div></div>'; return;
    }
    var teamRows = matchTeams(q).slice(0, 3).map(function (t) {
      var info = MB.teams.info(t.slug, t.name);
      return '<a class="s-row s-team" href="#/time/' + t.slug + '" data-act="close-search"><span class="s-logo">' + (info.logo ? '<img src="' + esc(info.logo) + '" alt="">' : '⚽') + '</span><div><b>' + esc(info.nome) + '</b><span>Ver as ' + t.count + ' camisa' + (t.count > 1 ? 's' : '') + ' do time</span></div><b class="gold-t">→</b></a>';
    }).join('');
    var res = MB.store.visible().filter(function (p) { var hay = MB.norm([p.team, p.season, p.model, MB.catName(p.category), MB.publicoName(p.publico), p.badge].join(' ')); return words.every(function (w) { return hay.indexOf(w) >= 0; }); });
    var prod = res.length ? '<div class="s-res">' + res.slice(0, 8).map(function (p) {
      return '<a class="s-row" href="#/camisa/' + p.id + '" data-act="close-search"><img class="' + (MB.hasPhoto(p) ? '' : 'art') + '" src="' + esc(MB.cover(p)) + '" alt=""><div><b>' + esc(p.team) + '</b><span>' + esc(p.season) + ' · ' + esc(p.model) + ' · ' + esc(MB.catName(p.category)) + '</span></div><b class="gold-t">' + brl(p.price) + '</b></a>';
    }).join('') + '</div>' + (res.length > 8 ? '<p class="s-hint"><a class="link" href="#/camisas?q=' + encodeURIComponent(q) + '" data-act="close-search" style="color:var(--gold-l)">Ver todos os ' + res.length + ' resultados →</a></p>' : '') : '<p class="s-hint">Nada encontrado para “' + esc(q) + '”. Tente outro termo ou chame no WhatsApp.</p>';
    box.innerHTML = (teamRows ? '<div class="s-res" style="margin-bottom:12px">' + teamRows + '</div>' : '') + prod;
  }

  /* ---------- Ações ---------- */
  function cardSize(el) { var wrap = el.closest('.card, .pinfo'); var on = wrap && $('.sz.on', wrap); return { wrap: wrap, size: on ? on.dataset.size : '' }; }
  function addToCart(id, size, qty, custom) {
    var p = MB.store.get(id); if (!p) return;
    C.add(p, size, qty, custom); bump();
    MB.toast(p.team + ' ' + p.season + ' (' + size + ')' + (custom ? ' personalizada' : '') + ' adicionada ao carrinho', { action: 'open-cart', label: 'Ver carrinho' });
  }
  function share(id) {
    var p = MB.store.get(id); if (!p) return;
    var url = location.href.split('#')[0] + '#/camisa/' + id, text = 'Olha essa camisa: ' + p.team + ' ' + p.season + ' (' + p.model + ') — ' + brl(p.price) + ' na Manto da Bola';
    if (navigator.share) { navigator.share({ title: p.team + ' — Manto da Bola', text: text, url: url }).catch(function () {}); return; }
    MB.modal('<h3>Compartilhar</h3><p>' + esc(p.team + ' ' + p.season) + '</p><div class="fld"><input id="shareUrl" readonly value="' + esc(url) + '"></div><div class="stack"><button class="btn btn-gold btn-sm" data-act="copy-link" data-url="' + esc(url) + '">' + I.copy + ' Copiar link</button><a class="btn btn-wa btn-sm" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(text + '\n' + url) + '">' + I.wa + ' WhatsApp</a></div>');
  }
  function galSet(i) {
    var g = $('.gal'); if (!g) return; var arr = JSON.parse(g.dataset.gal); galIdx = (i + arr.length) % arr.length;
    $('#galImg').src = arr[galIdx]; $$('.thumbs button', g).forEach(function (b, k) { b.classList.toggle('on', k === galIdx); });
  }
  function readCustom() {
    var on = $('#persOn'); if (!on || !on.checked) return null;
    var nome = $('#persNome').value.trim().toUpperCase(), num = $('#persNum').value.trim(), patches = parseInt($('#persPatchN').textContent, 10) || 0;
    var pt = $('#persPatchTxt').value.trim(), est = $('#persEst').checked, et = $('#persEstTxt').value.trim();
    if (!nome && !num && !patches && !est) return { error: 'Preencha nome/número, patches ou estampa — ou desmarque “Quero personalizar”.' };
    if (num && !/^\d{1,2}$/.test(num)) return { error: 'O número deve ter 1 ou 2 dígitos (de 0 a 99).' };
    if (est && !et) return { error: 'Descreva a estampa que você quer (ou escolha uma sugestão).' };
    return { nome: nome, numero: num, patches: patches, patchTxt: pt, estampa: est, estampaTxt: et };
  }
  function persUpdate() {
    var tot = $('#persTotal'); if (!tot) return;
    var nome = $('#persNome').value.trim(), num = $('#persNum').value.trim(), n = parseInt($('#persPatchN').textContent, 10) || 0, pz = cfg.personalizacao;
    var v = ((nome || num) ? pz.nomeNumero : 0) + n * pz.patch, est = $('#persEst').checked;
    tot.innerHTML = 'Personalização: <b>' + brl(v) + '</b>' + (est ? ' <small>+ estampa (valor a combinar)</small>' : '');
  }
  function persToggle() {
    var on = $('#persOn').checked; $('#persBox').classList.toggle('open', on);
    $('#qtyH').style.display = on ? 'none' : ''; $('#qtyBox').style.display = on ? 'none' : '';
    if (on) { pdpQty = 1; $('#pdpQty').textContent = 1; } persUpdate();
  }
  function favToggle(id) {
    var on = C.toggleFav(id);
    $$('.fav[data-id="' + id + '"]').forEach(function (b) { b.classList.toggle('on', on); b.innerHTML = on ? I.heartFill : I.heart; });
    $$('.fav-btn[data-id="' + id + '"]').forEach(function (b) { b.innerHTML = (on ? I.heartFill : I.heart) + ' <span>' + (on ? 'Favoritada' : 'Favoritar') + '</span>'; });
    MB.toast(on ? 'Adicionada aos favoritos' : 'Removida dos favoritos');
    if (parse().parts[0] === 'favoritos') render();
  }
  function comboPick(id) {
    var p = MB.store.get(id); if (!p) return;
    if (V.comboState.slice(0, V.comboN()).every(Boolean)) { MB.toast('Você já escolheu ' + V.comboN() + ' camisa' + (V.comboN() > 1 ? 's' : '') + '. Remova uma para trocar.', { type: 'error' }); return; }
    MB.modal('<h3>' + esc(p.team) + '</h3><p>' + esc(p.season) + ' · ' + esc(p.model) + ' — escolha o tamanho:</p><div class="sizes">' + p.sizes.map(function (s) { return '<button class="sz" style="min-width:56px;height:48px" data-act="combo-size" data-id="' + id + '" data-size="' + s + '">' + s + '</button>'; }).join('') + '</div>');
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act]'); if (!t) return;
    var a = t.dataset.act, id = t.dataset.id, ctx;
    switch (a) {
      case 'open-cart': openCart('cart'); break;
      case 'close-cart': closeCart(); break;
      case 'open-search': openSearch(); break;
      case 'close-search': closeSearch(); break;
      case 'close-modal': MB.closeModal(); break;
      case 'toggle-menu': $('#mnav').classList.toggle('open'); break;
      case 'toggle-filters': $('#filters').classList.toggle('open'); break;
      case 'pick-size': $$('.sz', t.parentNode).forEach(function (b) { b.classList.remove('on'); }); t.classList.add('on'); break;
      case 'add-card': ctx = cardSize(t); if (!ctx.size) { var sz = $('.sizes', ctx.wrap); sz.classList.remove('shake'); void sz.offsetWidth; sz.classList.add('shake'); MB.toast('Escolha um tamanho primeiro.', { type: 'error' }); break; } addToCart(id, ctx.size, 1); break;
      case 'add-pdp': ctx = cardSize(t); if (!ctx.size) { var sz2 = $('#pdpSizes'); sz2.classList.remove('shake'); void sz2.offsetWidth; sz2.classList.add('shake'); MB.toast('Escolha um tamanho primeiro.', { type: 'error' }); break; } var cu = readCustom(); if (cu && cu.error) { MB.toast(cu.error, { type: 'error', time: 4500 }); break; } addToCart(id, ctx.size, cu ? 1 : pdpQty, cu); break;
      case 'pers-plus': var pn = $('#persPatchN'); pn.textContent = Math.min(10, (parseInt(pn.textContent, 10) || 0) + 1); persUpdate(); break;
      case 'pers-minus': var pn2 = $('#persPatchN'); pn2.textContent = Math.max(0, (parseInt(pn2.textContent, 10) || 0) - 1); persUpdate(); break;
      case 'zoom': MB.modal('<h3 style="font-size:24px">' + esc(t.dataset.title) + '</h3><img src="' + esc(t.dataset.src) + '" alt="" style="width:100%;border-radius:12px;margin-top:10px">', 'wide'); break;
      case 'pdp-minus': pdpQty = Math.max(1, pdpQty - 1); $('#pdpQty').textContent = pdpQty; break;
      case 'pdp-plus': pdpQty = Math.min(20, pdpQty + 1); $('#pdpQty').textContent = pdpQty; break;
      case 'fav': e.preventDefault(); favToggle(id); break;
      case 'share': share(id); break;
      case 'copy-link': (navigator.clipboard ? navigator.clipboard.writeText(t.dataset.url) : Promise.reject()).catch(function () { var i = $('#shareUrl'); i.select(); document.execCommand('copy'); }).then(function () { MB.toast('Link copiado!'); }); break;
      case 'gal-prev': galSet(galIdx - 1); break;
      case 'gal-next': galSet(galIdx + 1); break;
      case 'gal-go': galSet(+t.dataset.i); break;
      case 'qty-plus': var it = C.items.filter(function (x) { return x.key === t.dataset.key; })[0]; if (it) C.setQty(it.key, it.qty + 1); break;
      case 'qty-minus': var it2 = C.items.filter(function (x) { return x.key === t.dataset.key; })[0]; if (it2) C.setQty(it2.key, it2.qty - 1); break;
      case 'remove': C.remove(t.dataset.key); break;
      case 'clear-cart': C.clear(); break;
      case 'checkout': cartStep = 'checkout'; renderCart(); break;
      case 'cart-back': cartStep = 'cart'; renderCart(); break;
      case 'combo-pick': comboPick(id); break;
      case 'combo-size': var cs = V.comboState, cn = V.comboN(), slot = -1; for (var q = 0; q < cn; q++) if (!cs[q]) { slot = q; break; } if (slot >= 0) cs[slot] = { id: id, size: t.dataset.size }; MB.closeModal(); render(); MB.toast('Camisa escolhida (' + cs.slice(0, cn).filter(Boolean).length + '/' + cn + ')'); break;
      case 'combo-clear': V.comboState[+t.dataset.i] = null; render(); break;
      case 'combo-slot': var g = $('.pickgrid'); if (g) g.scrollIntoView({ behavior: 'smooth', block: 'start' }); break;
      case 'combo-add':
        var cn2 = V.comboN();
        V.comboState.slice(0, cn2).forEach(function (s) { if (s) { var p = MB.store.get(s.id); if (p) C.add(p, s.size, 1); } });
        for (var k = 0; k < 3; k++) V.comboState[k] = null;
        bump(); render(); MB.toast(cn2 === 1 ? 'Camisa no carrinho!' : 'Combo de ' + cn2 + ' camisas no carrinho!'); openCart('cart'); break;
    }
  });
  document.addEventListener('submit', function (e) { if (e.target.id === 'coForm') submitOrder(e); });
  document.addEventListener('input', function (e) {
    if (e.target.id === 'sq') searchResults(e.target.value);
    if (e.target.id === 'persNum') e.target.value = e.target.value.replace(/\D/g, '').slice(0, 2);
    if (e.target.id === 'persNome' || e.target.id === 'persNum') persUpdate();
    if (e.target.id === 'co-cep') { var d = e.target.value.replace(/\D/g, '').slice(0, 8); e.target.value = d.length > 5 ? d.slice(0, 5) + '-' + d.slice(5) : d; }
    if (e.target.closest && e.target.closest('#coForm')) { var f = e.target.closest('.fld'); if (f) f.classList.remove('err'); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeSearch(); closeCart(); MB.closeModal(); $('#mnav').classList.remove('open'); }
    if (e.key === 'Enter' && e.target.id === 'sq') { var q = e.target.value.trim(), tm = matchTeams(q); closeSearch(); location.hash = tm.length === 1 ? '#/time/' + tm[0].slug : '#/camisas' + (q ? '?q=' + encodeURIComponent(q) : ''); }
    if (parse().parts[0] === 'camisa' && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && $('.gal')) { if (e.key === 'ArrowLeft') galSet(galIdx - 1); if (e.key === 'ArrowRight') galSet(galIdx + 1); }
  });
  document.addEventListener('change', function (e) {
    if (e.target.id === 'persOn') { persToggle(); return; }
    if (e.target.id === 'persEst') { persUpdate(); return; }
    if (e.target.hasAttribute && e.target.hasAttribute('data-ship')) {
      if ($('#coForm')) C.saveForm(readForm());
      C.setShip(e.target.value); return;
    }
    var key = e.target.dataset && e.target.dataset.filter; if (!key) return;
    var r = parse(); location.hash = V.filterUrl(r, key, e.target.value, r.parts[0] === 'categoria' ? r.parts[1] : '', r.parts[0] === 'publico' ? r.parts[1] : '');
  });
  var tx = 0;
  document.addEventListener('touchstart', function (e) { if (e.target.closest('#galMain')) tx = e.touches[0].clientX; }, { passive: true });
  document.addEventListener('touchend', function (e) { if (e.target.closest('#galMain') && tx) { var dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 40) galSet(galIdx + (dx < 0 ? 1 : -1)); tx = 0; } }, { passive: true });

  function snow() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var host = $('#snow'), n = window.innerWidth < 700 ? 16 : 34, h = '';
    for (var i = 0; i < n; i++) {
      var s = 3 + Math.random() * 5, d = 9 + Math.random() * 12;
      h += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;width:' + s.toFixed(1) + 'px;height:' + s.toFixed(1) + 'px;opacity:' + (0.35 + Math.random() * 0.5).toFixed(2) + ';animation-duration:' + d.toFixed(1) + 's,' + (3 + Math.random() * 3).toFixed(1) + 's;animation-delay:-' + (Math.random() * d).toFixed(1) + 's,-' + (Math.random() * 4).toFixed(1) + 's"></i>';
    }
    host.innerHTML = h;
  }

  /* ---------- Início ---------- */
  function init() {
    $('[data-act=open-search]').innerHTML = I.search; $('#favBtn').insertAdjacentHTML('afterbegin', I.heart); $('#cartBtn').insertAdjacentHTML('afterbegin', I.cart);
    $('#burger').innerHTML = I.menu;
    $('#instaBtn').innerHTML = I.insta + ' @' + cfg.instagram; $('#instaBtn').href = cfg.instagramUrl;
    $('#mInsta').innerHTML = I.insta + ' Instagram'; $('#mInsta').href = cfg.instagramUrl;
    $('#instaM').innerHTML = I.insta; $('#instaM').href = cfg.instagramUrl;
    $$('.brand img').forEach(function (im) { im.src = cfg.logo; });
    if (cfg.tema === 'natal') { document.body.classList.add('natal'); $('#topbar .wrap').innerHTML = '<span>🎄 Natal <b>Manto da Bola</b></span><span>Garanta seu <b>presente de Natal</b></span><span>3 camisas por <b>' + brl(cfg.pacotes[3]) + '</b></span>'; snow(); }
    $('#waFloat').innerHTML = I.wa; $('#waFloat').href = C.whatsappUrl('Olá! Vim pelo site da Manto da Bola e gostaria de ajuda.');
    $('#footer').innerHTML = V.footer();
    MB.store.init(); C.syncPrices(); updateCounters(); render();
    C.subscribe(function () { updateCounters(); if ($('#cart').classList.contains('open')) { if (!C.items.length) cartStep = 'cart'; var body = $('.c-body'), top = body ? body.scrollTop : 0; renderCart(); body = $('.c-body'); if (body) body.scrollTop = top; } });
    MB.store.subscribe(function () { C.syncPrices(); var n = parse().parts[0]; if (n === cfg.rotaAdmin) MB.admin.redraw(); else if (!(n === 'camisas' && document.activeElement && /INPUT|SELECT/.test(document.activeElement.tagName))) render(); });
    window.addEventListener('hashchange', render);
    MB.store.refresh();
  }
  init();
})();
