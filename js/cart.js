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
    add: function (p, size, qty) {
      qty = qty || 1; var key = p.id + '|' + size, it = C.items.filter(function (i) { return i.key === key; })[0];
      if (it) { it.qty = Math.min(99, it.qty + qty); it.price = p.price; }
      else C.items.push({ key: key, id: p.id, size: size, qty: qty, team: p.team, season: p.season, model: p.model, price: p.price, art: p.art, image: (p.images && p.images[0] && p.images[0].length < 600) ? p.images[0] : '' });
      C._save();
    },
    setQty: function (key, q) { var it = C.items.filter(function (i) { return i.key === key; })[0]; if (!it) return; it.qty = Math.max(0, Math.min(99, q)); if (!it.qty) C.remove(key); else C._save(); },
    remove: function (key) { C.items = C.items.filter(function (i) { return i.key !== key; }); C._save(); },
    clear: function () { C.items = []; C._save(); },
    image: function (it) { var p = MB.store.get(it.id); return p ? MB.cover(p) : (it.image || MB.shirtSVG(it.art)); },

    isFav: function (id) { return C.favs.indexOf(id) >= 0; },
    toggleFav: function (id) { var i = C.favs.indexOf(id); if (i >= 0) C.favs.splice(i, 1); else C.favs.push(id); C._save(); return i < 0; },

    /* ---- Promoção: a cada 3 camisas = R$279,90; 2 = R$199,90; 1 = R$109,90 ---- */
    pricing: function (items) {
      items = items || C.items;
      var P = cfg.pacotes, qty = items.reduce(function (s, i) { return s + i.qty; }, 0);
      var subtotal = items.reduce(function (s, i) { return s + i.price * i.qty; }, 0);
      var groups = Math.floor(qty / 3), rem = qty % 3;
      var pack = groups * P[3] + (rem === 2 ? P[2] : rem === 1 ? P[1] : 0);
      var extras = items.reduce(function (s, i) { return s + (i.price - cfg.precoBase) * i.qty; }, 0); // camisas com preço diferente do padrão
      var r2 = function (n) { return Math.round(n * 100) / 100; };
      subtotal = r2(subtotal); var total = r2(pack + extras), discount = r2(Math.max(0, subtotal - total));
      var hint, progress = rem / 3;
      if (qty === 0) hint = 'Leve 3 camisas por ' + MB.brl(P[3]) + ' e economize ' + MB.brl(3 * P[1] - P[3]) + '!';
      else if (rem === 0) { hint = 'Você garantiu o melhor preço! 🎉'; progress = 1; }
      else if (rem === 1) hint = 'Adicione +1 camisa e pague ' + MB.brl(P[2]) + ' em 2 — ou +2 e leve 3 por ' + MB.brl(P[3]) + '!';
      else hint = 'Falta 1 camisa para o pacote de 3 por ' + MB.brl(P[3]) + ' — a terceira sai por só ' + MB.brl(P[3] - P[2]) + '!';
      return { qty: qty, subtotal: subtotal, discount: discount, total: total, hint: hint, progress: progress };
    },

    syncPrices: function () {
      var ch = false; C.items.forEach(function (i) { var p = MB.store.get(i.id); if (p && p.price !== i.price) { i.price = p.price; ch = true; } });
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
        L.push((n + 1) + ') ' + i.team + ' ' + i.season + ' — ' + i.model, '    Tamanho: ' + i.size + ' | Qtd: ' + i.qty + ' | ' + MB.brl(i.price * i.qty));
      });
      L.push('', '💰 *RESUMO*', 'Total de camisas: ' + pr.qty, 'Subtotal: ' + MB.brl(pr.subtotal));
      L.push('Desconto progressivo: ' + (pr.discount ? '-' + MB.brl(pr.discount) : 'R$ 0,00'));
      L.push('Frete: a combinar', '*TOTAL DAS CAMISAS: ' + MB.brl(pr.total) + '*', '(frete será somado após a confirmação)', '');
      L.push('💳 Pagamento preferido: ' + (f.pagamento || 'A combinar'));
      if (f.obs) L.push('📝 Observações: ' + f.obs);
      L.push('', 'Aguardo a confirmação do frete e as informações de pagamento. Obrigado!');
      return L.join('\n');
    },
    whatsappUrl: function (text) { return 'https://wa.me/' + cfg.whatsapp + '?text=' + encodeURIComponent(text); }
  };
})();
