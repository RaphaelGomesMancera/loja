/* Utilitários de interface: helpers, ícones, ilustração de camisa, toasts e modal */
(function () {
  var MB = window.MB;
  MB.$ = function (s, r) { return (r || document).querySelector(s); };
  MB.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  MB.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var fmt = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  MB.brl = function (n) { return fmt.format(n); };
  MB.norm = function (s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(); };
  MB.slug = function (s) { return MB.norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };
  MB.uid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };
  MB.catName = function (id) { var c = MB.config.categorias.filter(function (c) { return c.id === id; })[0]; return c ? c.nome : id; };

  function ic(path, extra) { return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ' + (extra || '') + '>' + path + '</svg>'; }
  MB.icon = {
    search: ic('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
    cart: ic('<path d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h8.8a1 1 0 0 0 1-.8L20 8H6"/><circle cx="9.5" cy="20" r="1.2"/><circle cx="17" cy="20" r="1.2"/>'),
    heart: ic('<path d="M12 20s-7-4.4-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.6-9 9-9 9z"/>'),
    heartFill: '<svg class="ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21s-8-4.9-10-10.2A5.4 5.4 0 0 1 12 7.4a5.4 5.4 0 0 1 10 3.4C20 16.100 12 21 12 21z"/></svg>',
    insta: ic('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6" fill="currentColor"/>'),
    wa: '<svg class="ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>',
    share: ic('<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/>'),
    close: ic('<path d="M5 5l14 14M19 5 5 19"/>'),
    menu: ic('<path d="M4 7h16M4 12h16M4 17h16"/>'),
    plus: ic('<path d="M12 5v14M5 12h14"/>'),
    minus: ic('<path d="M5 12h14"/>'),
    trash: ic('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>'),
    check: ic('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
    arrow: ic('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    left: ic('<path d="m15 5-7 7 7 7"/>'),
    right: ic('<path d="m9 5 7 7-7 7"/>'),
    filter: ic('<path d="M4 6h16M7 12h10M10 18h4"/>'),
    star: ic('<path d="m12 3 2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 17l-5.4 2.8 1.1-6.1L3.2 9.4l6.1-.8z"/>'),
    truck: ic('<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/>'),
    shield: ic('<path d="M12 3 5 6v5c0 5 3 8.500 7 10 4-1.500 7-5 7-10V6z"/><path d="m9 12 2 2 4-4"/>'),
    chat: ic('<path d="M4 5h16v11H9l-5 4z"/>'),
    edit: ic('<path d="M4 20h4L19 9l-4-4L4 16z"/>'),
    copy: ic('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'),
    up: ic('<path d="m6 15 6-6 6 6"/>'),
    down: ic('<path d="m6 9 6 6 6-6"/>')
  };

  /* ---------- Ilustração provisória de camisa (quando não há foto) ---------- */
  MB.shirtSVG = function (a) {
    a = a || {};
    var c1 = a.c1 || '#2a2b30', c2 = a.c2 || '#c9a24b', c3 = a.c3 || '#111', pat = a.pattern || 'solid';
    var P = a.tank ? 'M72 18 L64 44 L50 76 L50 182 L150 182 L150 76 L136 44 L128 18 Q100 62 72 18 Z' : 'M70 18 L46 28 L8 60 L30 92 L50 78 L50 182 L150 182 L150 78 L170 92 L192 60 L154 28 L130 18 Q100 46 70 18 Z';
    var d = '', i;
    if (pat === 'stripes') for (i = 1; i < 8; i += 2) d += '<rect x="' + (8 + i * 23) + '" y="0" width="23" height="200" fill="' + c2 + '"/>';
    if (pat === 'hoops') for (i = 0; i < 8; i++) if (i % 2) d += '<rect x="0" y="' + (14 + i * 21) + '" width="200" height="21" fill="' + c2 + '"/>';
    if (pat === 'sash') d += '<polygon points="20,40 62,40 176,172 176,200 134,200 20,66" fill="' + c2 + '"/>';
    if (pat === 'half') d += '<rect x="100" y="0" width="100" height="200" fill="' + c2 + '"/>';
    if (pat === 'chest') d += '<rect x="0" y="96" width="200" height="13" fill="' + c2 + '"/><rect x="0" y="109" width="200" height="13" fill="' + c3 + '"/>';
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">' +
      '<defs><clipPath id="c"><path d="' + P + '"/></clipPath>' +
      '<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient></defs>' +
      '<ellipse cx="100" cy="188" rx="62" ry="6" fill="#000" opacity=".35"/>' +
      '<g clip-path="url(#c)"><rect width="200" height="200" fill="' + c1 + '"/>' + d + '<rect width="200" height="200" fill="url(#g)"/></g>' +
      '<path d="' + P + '" fill="none" stroke="#000" stroke-opacity=".4" stroke-width="1.4" stroke-linejoin="round"/>' +
      (a.tank ? '<path d="M72 18 Q100 62 128 18" fill="none" stroke="' + c2 + '" stroke-width="6" stroke-linecap="round"/><path d="M64 44 L50 76 M136 44 L150 76" stroke="' + c2 + '" stroke-width="5" stroke-linecap="round"/>' : '<path d="M70 18 Q100 46 130 18" fill="none" stroke="' + c2 + '" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M8 60 L30 92 M192 60 L170 92" stroke="' + c2 + '" stroke-width="6" stroke-linecap="round"/>') +
      '<path d="M76 62 h16 v12 q0 8 -8 11 q-8 -3 -8 -11z" fill="' + c2 + '" stroke="#000" stroke-opacity=".25" stroke-width="1"/>' +
      '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  };
  MB.artOf = function (p) { var a = {}, k; for (k in (p.art || {})) a[k] = p.art[k]; if (p.category === 'regatas') a.tank = true; return a; };
  MB.cover = function (p) { return p.images && p.images[0] ? p.images[0] : MB.shirtSVG(MB.artOf(p)); };
  MB.sizesFor = function (p) { return MB.config.tamanhosPublico[(p && p.publico) || 'masculino'] || MB.config.tamanhos; };
  MB.publicoName = function (id) { var x = MB.config.publicos.filter(function (u) { return u.id === id; })[0]; return x ? x.nome : 'Masculino'; };
  MB.hasPhoto = function (p) { return !!(p.images && p.images.length); };

  /* ---------- Toasts ---------- */
  MB.toast = function (msg, opt) {
    opt = opt || {};
    var host = MB.$('#toasts'); if (!host) return;
    var el = document.createElement('div');
    el.className = 'toast ' + (opt.type || '');
    el.setAttribute('role', 'status');
    el.innerHTML = '<span class="toast-ic">' + (opt.type === 'error' ? MB.icon.close : MB.icon.check) + '</span><span class="toast-msg">' + MB.esc(msg) + '</span>' +
      (opt.action ? '<button class="toast-act" data-act="' + opt.action + '">' + MB.esc(opt.label || 'Ver') + '</button>' : '');
    host.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('show'); });
    setTimeout(function () { el.classList.remove('show'); setTimeout(function () { el.remove(); }, 400); }, opt.time || 3200);
    while (host.children.length > 3) host.firstChild.remove();
  };

  /* ---------- Modal ---------- */
  MB.modal = function (html, cls) {
    var host = MB.$('#modal'); host.className = 'modal open ' + (cls || '');
    host.innerHTML = '<div class="modal-bg" data-act="close-modal"></div><div class="modal-box" role="dialog" aria-modal="true">' +
      '<button class="modal-x" data-act="close-modal" aria-label="Fechar">' + MB.icon.close + '</button>' + html + '</div>';
    document.body.classList.add('noscroll');
  };
  MB.closeModal = function () {
    var host = MB.$('#modal'); host.classList.remove('open'); host.innerHTML = '';
    if (!MB.$('#cart').classList.contains('open') && !MB.$('#search').classList.contains('open')) document.body.classList.remove('noscroll');
  };
})();
