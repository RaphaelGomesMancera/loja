/* Carrinho (persistente), promoções automáticas e mensagem de WhatsApp */
(function () {
  var MB = window.MB, KEY = 'mb_cart_v1', FAV = 'mb_fav_v1', FORM = 'mb_form_v1', cfg = MB.config;
  function read(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var subs = [];

  var C = MB.cart = {
    items: read(KEY, []).filter(function (i) { return i && i.id && i.size && i.qty > 0; }),
    favs: read(FAV, []),
    subscribe: function (f) { subs.push(f); },
    _save: function () { write(KEY, C.items); write(FAV, C.favs); subs.forEach(function (f) { f(); }); },

    count: function () { return C.items.reduce(function (s, i) { return s + i.qty; }, 0); },
    isCombo: function (p) { return p.combo === undefined ? Math.abs(p.price - cfg.precoBase) < 0.01 : !!p.combo; },
    itemCombo: function (i) { return i.combo === undefined ? Math.abs(i.price - cfg.precoBase) < 0.01 : !!i.combo; },
    fee: function (i) { var c = i.custom; if (!c) return 0; var pz = cfg.personalizacao; return ((c.nome || c.numero) ? pz.nomeNumero : 0) + (c.patches || 0) * pz.patch; },
    add: function (p, size, qty, custom) {
      qty = qty || 1;
      var snap = { id: p.id, size: size, team: p.team, season: p.season, model: p.model, price: p.price, art: p.art, combo: C.isCombo(p), publico: p.publico, image: (p.images && p.images[0] && p.images[0].length < 600) ? p.images[0] : '' };
      if (custom) { snap.key = p.id + '|' + size + '|c' + MB.uid(); snap.qty = 1; snap.custom = custom; C.items.push(snap); C._save(); return; }
      var key = p.id + '|' + size, it = C.items.filter(function (i) { return i.key === key; })[0];
      if (it) { it.qty = Math.min(99, it.qty + qty); it.price = p.price; it.combo = snap.combo; }
      else { snap.key = key; snap.qty = qty; C.items.push(snap); }
      C._save();
    },
    setQty: function (key, q) { var it = C.items.filter(function (i) { return i.key === key; })[0]; if (!it) return; it.qty = Math.max(0, Math.min(it.custom ? 1 : 99, q)); if (!it.qty) C.remove(key); else C._save(); },
    remove: function (key) { C.items = C.items.filter(function (i) { return i.key !== key; }); C._save(); },
    clear: function () { C.items = []; C._save(); },
    image: function (it) { var p = MB.store.get(it.id); return p ? MB.cover(p) : (it.image || MB.shirtSVG(it.art)); },

    isFav: function (id) { return C.favs.indexOf(id) >= 0; },
    toggleFav: function (id) { var i = C.favs.indexOf(id); if (i >= 0) C.favs.splice(i, 1); else C.favs.push(id); C._save(); return i < 0; },

    /* ---- Promoção: só camisas de preço normal (R$109,90) entram nos combos: 1 = R$109,90 · 2 = R$199,90 · 3 = R$279,90 ---- */
    pricing: function (items) {
      items = items || C.items;
      var P = cfg.pacotes, base = cfg.precoBase, r2 = function (n) { return Math.round(n * 100) / 100; };
      var qty = 0, cq = 0, subtotal = 0, extras = 0, fixed = 0, custom = 0, estampas = 0;
      items.forEach(function (i) {
        qty += i.qty; subtotal += i.price * i.qty;
        if (C.itemCombo(i)) { cq += i.qty; extras += (i.price - base) * i.qty; } else fixed += i.price * i.qty;
        custom += C.fee(i) * i.qty; if (i.custom && i.custom.estampa) estampas += i.qty;
      });
      var groups = Math.floor(cq / 3), rem = cq % 3;
      var pack = groups * P[3] + (rem === 2 ? P[2] : rem === 1 ? P[1] : 0);
      var shirts = r2(pack + extras + fixed); subtotal = r2(subtotal); custom = r2(custom);
      var discount = r2(Math.max(0, subtotal - shirts));
      var hint, progress = rem / 3;
      if (qty === 0) hint = 'Leve 3 camisas por ' + MB.brl(P[3]) + ' e economize ' + MB.brl(3 * P[1] - P[3]) + '!';
      else if (cq === 0) { hint = 'Camisas de preço especial não entram nos combos. Leve 3 camisas de ' + MB.brl(base) + ' por ' + MB.brl(P[3]) + '!'; progress = 0; }
      else if (rem === 0) { hint = 'Você garantiu o melhor preço! 🎉'; progress = 1; }
      else if (rem === 1) hint = 'Adicione +1 camisa e pague ' + MB.brl(P[2]) + ' em 2 — ou +2 e leve 3 por ' + MB.brl(P[3]) + '!';
      else hint = 'Falta 1 camisa para o pacote de 3 por ' + MB.brl(P[3]) + ' — a terceira sai por só ' + MB.brl(P[3] - P[2]) + '!';
      return { qty: qty, comboQty: cq, subtotal: subtotal, discount: discount, shirts: shirts, custom: custom, estampas: estampas, total: r2(shirts + custom), hint: hint, progress: progress };
    },

    syncPrices: function () {
      var ch = false; C.items.forEach(function (i) { var p = MB.store.get(i.id); if (p) { if (p.price !== i.price) { i.price = p.price; ch = true; } var c = C.isCombo(p); if (i.combo !== c) { i.combo = c; ch = true; } } });
      if (ch) C._save();
    },

    ship: read('mb_ship_v1', 'combinar'),
    setShip: function (id) { C.ship = id; write('mb_ship_v1', id); subs.forEach(function (f) { f(); }); },
    shipObj: function () { return cfg.fretes.filter(function (f) { return f.id === C.ship; })[0] || cfg.fretes[0]; },
    orderNumber: function () {
      var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; }, abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = '';
      for (var i = 0; i < 4; i++) r += abc[Math.floor(Math.random() * abc.length)];
      return 'MB-' + String(d.getFullYear()).slice(2) + p(d.getMonth() + 1) + p(d.getDate()) + '-' + r;
    },

    savedForm: function () { return read(FORM, {}); },
    saveForm: function (f) { write(FORM, f); },

    message: function (f, orderNo) {
      var pr = C.pricing(), L = [], d = new Date(), pad = function (n) { return (n < 10 ? '0' : '') + n; }, sh = C.shipObj();
      L.push('🛒 *PEDIDO — MANTO DA BOLA*');
      L.push('Pedido nº: *' + orderNo + '*');
      L.push('Data: ' + pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear() + ' às ' + pad(d.getHours()) + ':' + pad(d.getMinutes()), '');
      L.push('👤 *CLIENTE*', 'Nome: ' + f.nome);
      if (f.telefone) L.push('Telefone: ' + f.telefone);
      L.push('', '📍 *ENTREGA*');
      L.push('Cidade/UF: ' + f.cidade + ' - ' + f.estado);
      if (f.cep) L.push('CEP: ' + f.cep);
      L.push('Endereço: ' + (f.endereco || '—'));
      if (f.complemento) L.push('Complemento/Referência: ' + f.complemento);
      L.push('', '🚚 *FRETE*', 'Modelo escolhido: ' + sh.nome, 'Valor: a confirmar pela Manto da Bola', '');
      L.push('👕 *ITENS DO PEDIDO*');
      C.items.forEach(function (i, n) {
        L.push((n + 1) + ') ' + i.team + ' ' + i.season + ' — ' + i.model + (i.publico && i.publico !== 'masculino' ? ' (' + MB.publicoName(i.publico) + ')' : '') + (C.itemCombo(i) ? '' : ' [preço especial]'), '    Tamanho: ' + i.size + ' | Qtd: ' + i.qty + ' | ' + MB.brl(i.price * i.qty));
        if (i.custom) {
          var c = i.custom, t = [];
          if (c.nome || c.numero) t.push('Nome: ' + (c.nome || '—') + ' | Nº: ' + (c.numero || '—') + ' (' + MB.brl(cfg.personalizacao.nomeNumero) + ')');
          if (c.patches) t.push('Patches: ' + c.patches + ' (' + MB.brl(c.patches * cfg.personalizacao.patch) + ')' + (c.patchTxt ? ' — ' + c.patchTxt : ''));
          if (c.estampa) t.push('Estampa: ' + (c.estampaTxt || 'a combinar') + ' (valor a combinar)');
          L.push('    ✏️ Personalização: ' + t.join(' · '));
        }
      });
      L.push('', '💰 *RESUMO*', 'Total de camisas: ' + pr.qty, 'Subtotal das camisas: ' + MB.brl(pr.subtotal));
      L.push('Desconto progressivo: ' + (pr.discount ? '-' + MB.brl(pr.discount) : 'R$ 0,00'));
      if (pr.custom) L.push('Personalização: ' + MB.brl(pr.custom));
      if (pr.estampas) L.push('Estampa(s): ' + pr.estampas + ' — valor a combinar (a partir de ' + MB.brl(cfg.personalizacao.estampaAPartir) + ')');
      L.push('Frete: a combinar', '*TOTAL' + (pr.custom ? ' (camisas + personalização)' : ' DAS CAMISAS') + ': ' + MB.brl(pr.total) + '*', '(frete' + (pr.estampas ? ' e estampas' : '') + ' serão somados após a confirmação)', '');
      L.push('💳 Pagamento preferido: ' + (f.pagamento || 'A combinar'));
      if (f.obs) L.push('📝 Observações: ' + f.obs);
      L.push('', 'Aguardo a confirmação do frete e as informações de pagamento. Obrigado!');
      return L.join('\n');
    },
    whatsappUrl: function (text) { return 'https://wa.me/' + cfg.whatsapp + '?text=' + encodeURIComponent(text); }
  };
})();
