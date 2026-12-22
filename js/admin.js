/* Painel do administrador (endereço secreto, veja rotaAdmin em config.js): cadastrar, editar, excluir camisas e enviar fotos */
(function () {
  var MB = window.MB, cfg = MB.config, esc = MB.esc, I = MB.icon, $ = MB.$;
  var draft = null, filterQ = '', root = null, busy = false, teamEditing = null, teamDraft = null, teamQ = '', comboTouched = false;
  var MODELS = ['Titular', 'Reserva', 'Terceira', 'Torcedor', 'Jogador', 'Retrô', 'Goleiro', 'Treino', 'Edição especial'];

  function blank() { return { id: '', team: '', season: '', model: 'Titular', category: 'brasileiros', publico: 'masculino', sizes: cfg.tamanhosPublico.masculino.slice(), price: cfg.precoBase, images: [], art: { c1: '#2a2b30', c2: '#c9a24b', c3: '#111111', pattern: 'solid' }, active: true, soldOut: false, featured: false, badge: '', description: '' }; }

  function loginHtml() {
    var remote = MB.store.remote;
    return '<div class="wrap"><form class="adm-login page-in" id="admLogin" novalidate><h1>Área da loja</h1><p style="color:var(--muted);margin-bottom:20px">Acesso do administrador para cadastrar camisas.</p>' +
      (remote ? '<div class="fld"><label for="lg-email">E-mail</label><input id="lg-email" type="email" autocomplete="username" required></div>' : '') +
      '<div class="fld"><label for="lg-pass">Senha</label><input id="lg-pass" type="password" autocomplete="current-password" required></div>' +
      '<div class="fld err" id="lg-err" style="display:none"><span class="em" style="display:block"></span></div>' +
      '<button class="btn btn-gold btn-block" type="submit">Entrar</button>' +
      (remote ? '' : '<p class="c-note">Modo local: a senha padrão está em <b>js/config.js</b>.</p>') + '</form></div>';
  }

  function imagesHtml() {
    if (!draft.images.length) return '<p style="color:var(--muted);font-size:13px;margin-bottom:10px">Nenhuma foto ainda — o site mostrará uma ilustração provisória.</p>';
    return '<div class="imgs">' + draft.images.map(function (u, i) {
      return '<div class="im"><img src="' + esc(u) + '" alt="">' + (i === 0 ? '<span class="main">Principal</span>' : '') +
        '<div class="t"><button type="button" data-a="img-left" data-i="' + i + '" aria-label="Mover para trás">' + I.left + '</button><button type="button" data-a="img-del" data-i="' + i + '" aria-label="Remover">' + I.trash + '</button><button type="button" data-a="img-right" data-i="' + i + '" aria-label="Mover para frente">' + I.right + '</button></div></div>';
    }).join('') + '</div>';
  }

  function sizeChipsHtml(d) {
    var list = cfg.tamanhosPublico[d.publico || 'masculino'] || cfg.tamanhos;
    return list.map(function (s) { return '<label class="chip' + (d.sizes.indexOf(s) >= 0 ? ' on' : '') + '" style="cursor:pointer"><input type="checkbox" name="size" value="' + s + '" ' + (d.sizes.indexOf(s) >= 0 ? 'checked' : '') + ' style="display:none">' + s + '</label>'; }).join('');
  }
  function formHtml() {
    var d = draft, a = d.art || {};
    return '<form id="admForm" novalidate><div class="fgrid">' +
      '<div class="fld"><label for="f-team">Time / Seleção *</label><input id="f-team" value="' + esc(d.team) + '" placeholder="Ex.: Flamengo" required></div>' +
      '<div class="fld"><label for="f-season">Temporada *</label><input id="f-season" value="' + esc(d.season) + '" placeholder="Ex.: 2025/26" required></div>' +
      '<div class="fld"><label for="f-model">Modelo *</label><input id="f-model" list="models" value="' + esc(d.model) + '" placeholder="Titular, Reserva…" required><datalist id="models">' + MODELS.map(function (m) { return '<option value="' + m + '">'; }).join('') + '</datalist></div>' +
      '<div class="fld"><label for="f-cat">Categoria *</label><select id="f-cat">' + cfg.categorias.map(function (c) { return '<option value="' + c.id + '"' + (d.category === c.id ? ' selected' : '') + '>' + esc(c.nome) + '</option>'; }).join('') + '</select></div>' +
      '<div class="fld"><label for="f-pub">Público *</label><select id="f-pub">' + cfg.publicos.map(function (u) { return '<option value="' + u.id + '"' + ((d.publico || 'masculino') === u.id ? ' selected' : '') + '>' + esc(u.nome) + '</option>'; }).join('') + '</select></div>' +
      '<div class="fld"><label for="f-price">Preço unitário (R$)</label><input id="f-price" type="number" min="0" step="0.01" value="' + d.price + '"></div>' +
      '<div class="fld"><label for="f-badge">Etiqueta (opcional)</label><input id="f-badge" value="' + esc(d.badge || '') + '" placeholder="Ex.: Lançamento, Retrô"></div>' +
      '<div class="fld full"><label>Tamanhos disponíveis</label><div class="chips" id="sizeChips">' + sizeChipsHtml(d) + '</div><small class="muted">Os tamanhos mudam conforme o público escolhido.</small></div>' +
      '<div class="fld full"><label for="f-desc">Descrição (opcional)</label><textarea id="f-desc" rows="3" placeholder="Detalhes da camisa">' + esc(d.description || '') + '</textarea></div>' +
      '<div class="fld full"><label>Fotos (a primeira é a principal)</label><div id="admImgs">' + imagesHtml() + '</div>' +
      '<div class="drop" id="admDrop" tabindex="0" role="button">' + I.plus + '<span>Clique ou arraste as fotos aqui<br><small>JPG/PNG — reduzimos automaticamente o tamanho</small></span></div><input type="file" id="f-files" accept="image/*" multiple hidden></div>' +
      '<div class="full"><label class="chk"><input type="checkbox" id="f-active" ' + (d.active !== false ? 'checked' : '') + '> Visível na loja</label><label class="chk"><input type="checkbox" id="f-featured" ' + (d.featured ? 'checked' : '') + '> Destaque na página inicial</label><label class="chk"><input type="checkbox" id="f-sold" ' + (d.soldOut ? 'checked' : '') + '> Esgotado</label><label class="chk"><input type="checkbox" id="f-combo" ' + (MB.cart.isCombo(d) ? 'checked' : '') + '> Entra nos combos (2 por ' + MB.brl(cfg.pacotes[2]) + ' · 3 por ' + MB.brl(cfg.pacotes[3]) + ') — só para camisas de ' + MB.brl(cfg.precoBase) + '</label></div>' +
      '<details class="adv full"><summary>Ilustração provisória (usada quando não há foto)</summary><div class="colorrow"><input type="color" id="f-c1" value="' + (a.c1 || '#2a2b30') + '" title="Cor principal"><input type="color" id="f-c2" value="' + (a.c2 || '#c9a24b') + '" title="Cor de detalhes"><input type="color" id="f-c3" value="' + (a.c3 || '#111111') + '" title="Cor extra"><select id="f-pat" class="fsel" style="width:auto">' + [['solid', 'Lisa'], ['stripes', 'Listras verticais'], ['hoops', 'Listras horizontais'], ['sash', 'Faixa diagonal'], ['half', 'Metade'], ['chest', 'Faixas no peito']].map(function (o) { return '<option value="' + o[0] + '"' + (a.pattern === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div></details>' +
      '</div><div class="stack" style="margin-top:16px"><button class="btn btn-gold" type="submit">' + (d.id ? 'Salvar alterações' : 'Cadastrar camisa') + '</button>' + (d.id ? '<button class="btn btn-dark" type="button" data-a="new">Cancelar edição</button>' : '') + '</div></form>';
  }

  function listHtml() {
    var all = MB.store.all(), q = MB.norm(filterQ);
    var list = all.filter(function (p) { return !q || MB.norm(p.team + ' ' + p.season + ' ' + p.model).indexOf(q) >= 0; });
    return '<div class="fld"><input id="a-q" placeholder="Buscar no cadastro…" value="' + esc(filterQ) + '"></div>' +
      (list.length ? list.map(function (p) {
        return '<div class="arow"><img class="' + (MB.hasPhoto(p) ? '' : 'art') + '" src="' + esc(MB.cover(p)) + '" alt=""><div><b>' + esc(p.team) + ' ' + esc(p.season) + '</b><small>' + esc(p.model) + ' · ' + esc(MB.catName(p.category)) + ' · ' + MB.brl(p.price) + '</small>' +
          '<small style="margin-top:6px">' + (p.active === false ? '<span class="st r">Oculta</span>' : '<span class="st g">Visível</span>') + (p.soldOut ? '<span class="st r">Esgotada</span>' : '') + (p.featured ? '<span class="st">Destaque</span>' : '') + (p.publico && p.publico !== 'masculino' ? '<span class="st">' + esc(MB.publicoName(p.publico)) + '</span>' : '') + (MB.cart.isCombo(p) ? '' : '<span class="st">Fora do combo</span>') + (p.demo ? '<span class="st">Exemplo</span>' : '') + '<span class="st">' + p.images.length + ' foto(s)</span></small></div>' +
          '<div class="abtns"><button data-a="edit" data-id="' + p.id + '" title="Editar" aria-label="Editar">' + I.edit + '</button><button data-a="sold" data-id="' + p.id + '" title="Alternar esgotado" aria-label="Alternar esgotado">' + (p.soldOut ? '✔' : '⛔') + '</button><button data-a="dup" data-id="' + p.id + '" title="Duplicar" aria-label="Duplicar">' + I.copy + '</button><button class="dl" data-a="del" data-id="' + p.id + '" title="Excluir" aria-label="Excluir">' + I.trash + '</button></div></div>';
      }).join('') : '<p style="color:var(--muted)">Nenhuma camisa cadastrada.</p>');
  }

  function teamsHtml() {
    var list = MB.teams.list(), q = MB.norm(teamQ);
    var rows = list.filter(function (t) { return !q || MB.norm(t.name).indexOf(q) >= 0; }).map(function (t) {
      var info = MB.teams.get(t.slug) || {};
      return '<div class="arow"><span class="tl">' + (info.logo ? '<img src="' + esc(info.logo) + '" alt="">' : '⚽') + '</span><div><b>' + esc(t.name) + '</b><small>' + t.count + ' camisa(s)' + (info.nome ? ' · ' + esc(info.nome) : '') + '</small><small style="margin-top:4px">' + (info.logo ? '<span class="st g">Escudo</span>' : '<span class="st">Sem escudo</span>') + (info.frase ? '<span class="st g">Frase</span>' : '') + '</small></div><div class="abtns"><button data-a="team-edit" data-slug="' + esc(t.slug) + '" title="Editar" aria-label="Editar">' + I.edit + '</button></div></div>';
    }).join('');
    var form = '';
    if (teamEditing && teamDraft) {
      var nm = (list.filter(function (t) { return t.slug === teamEditing; })[0] || {}).name || teamEditing;
      form = '<div class="teamform"><h3>' + esc(nm) + '</h3>' +
        '<div class="fld"><label for="t-nome">Nome completo do clube</label><input id="t-nome" value="' + esc(teamDraft.nome || '') + '" placeholder="Ex.: Clube de Regatas do Flamengo"></div>' +
        '<div class="fld"><label for="t-frase">Frase do clube (opcional)</label><input id="t-frase" value="' + esc(teamDraft.frase || '') + '" placeholder="Ex.: Uma frase marcante da torcida"></div>' +
        '<div class="fld"><label>Escudo (PNG com fundo transparente fica melhor)</label><div class="logoprev" id="tLogoPrev">' + (teamDraft.logo ? '<img src="' + esc(teamDraft.logo) + '" alt="">' : '<span class="muted">Nenhum escudo</span>') + '</div>' +
        '<div class="stack"><label class="btn btn-ghost btn-sm" style="cursor:pointer">Escolher escudo<input type="file" id="t-file" accept="image/*" hidden></label><button class="btn btn-dark btn-sm" type="button" data-a="team-logo-del">Remover escudo</button></div></div>' +
        '<div class="stack"><button class="btn btn-gold" type="button" data-a="team-save">Salvar time</button><button class="btn btn-dark" type="button" data-a="team-cancel">Cancelar</button></div></div>';
    }
    return '<div class="panel" style="margin-top:22px"><h2>Páginas dos times (' + list.length + ')</h2><p style="color:var(--muted);font-size:14px;margin-bottom:12px">Cada time tem uma página própria. Aqui você coloca o nome completo, uma frase e o escudo. Depois clique em <b>Publicar no GitHub</b>.</p>' +
      '<div class="fld"><input id="t-q" placeholder="Buscar time…" value="' + esc(teamQ) + '"></div>' + form + '<div class="tlist">' + (rows || '<p style="color:var(--muted)">Nenhum time ainda.</p>') + '</div></div>';
  }
  function refreshTeams() { var el = $('#admTeams', root); if (el) { var q = $('#t-q', root), keep = q && document.activeElement === q; el.innerHTML = teamsHtml(); if (keep) { q = $('#t-q', root); q.focus(); q.setSelectionRange(q.value.length, q.value.length); } } }
  function panelHtml() {
    var s = MB.store.session(), remote = MB.store.remote, demos = MB.store.all().filter(function (p) { return p.demo; }).length;
    return '<div class="wrap adm page-in"><div class="adm-top"><h1>Painel da loja</h1><div class="stack"><a class="btn btn-ghost btn-sm" href="#/">Ver loja</a><button class="btn btn-dark btn-sm" data-a="logout">Sair</button></div></div>' +
      (remote ? '<div class="notice ok">Conectado ao banco online' + (s && s.email ? ' como <b>' + esc(s.email) + '</b>' : '') + '. O que você cadastrar aparece para <b>todos</b> os visitantes.</div>' :
        '<div class="notice warn"><b>Rascunho local:</b> o que você cadastra fica salvo <b>neste navegador</b> até você clicar em <b>Publicar no GitHub</b> (no fim desta página). Depois de publicar, todos veem.</div>') +
      (demos ? '<div class="notice">Há <b>' + demos + '</b> camisa(s) de exemplo (ilustrações). Exclua-as quando cadastrar as suas.</div>' : '') +
      '<div class="adm-grid"><div class="panel"><h2>' + (draft.id ? 'Editar camisa' : 'Nova camisa') + '</h2><div id="admFormBox">' + formHtml() + '</div></div>' +
      '<div class="panel"><h2>Camisas cadastradas (' + MB.store.all().length + ')</h2><div id="admList">' + listHtml() + '</div>' +
      '<div class="stack" style="margin-top:14px"><button class="btn btn-ghost btn-sm" data-a="export">Baixar backup (products.js)</button>' +
      (remote ? '<button class="btn btn-dark btn-sm" data-a="seed">Carregar exemplos no banco</button>' : '') + '</div></div></div>' + (remote ? '' : '<div id="admTeams">' + teamsHtml() + '</div>' + ghHtml()) + '</div>';
  }

  function readForm() {
    var d = draft, g = function (id) { return $('#' + id, root); };
    d.team = g('f-team').value.trim(); d.season = g('f-season').value.trim(); d.model = g('f-model').value.trim();
    d.category = g('f-cat').value; d.price = parseFloat(g('f-price').value) || cfg.precoBase; d.badge = g('f-badge').value.trim(); d.description = g('f-desc').value.trim();
    d.sizes = MB.$$('input[name=size]:checked', root).map(function (i) { return i.value; });
    d.publico = g('f-pub').value; d.combo = g('f-combo').checked;
    d.active = g('f-active').checked; d.featured = g('f-featured').checked; d.soldOut = g('f-sold').checked;
    d.art = { c1: g('f-c1').value, c2: g('f-c2').value, c3: g('f-c3').value, pattern: g('f-pat').value };
    if (d.demo && d.images.length && d.images[0].indexOf('assets/') !== 0) delete d.demo;
  }
  function refreshImgs() { $('#admImgs', root).innerHTML = imagesHtml(); }
  function redraw() { comboTouched = false; root.innerHTML = MB.store.session() ? panelHtml() : loginHtml(); }

  function addFiles(files) {
    files = Array.prototype.slice.call(files).filter(function (f) { return /^image\//.test(f.type); });
    if (!files.length) return;
    readForm(); busy = true; MB.toast('Enviando ' + files.length + ' foto(s)…', { time: 1800 });
    files.reduce(function (pr, f) { return pr.then(function () { return MB.store.uploadImage(f).then(function (u) { draft.images.push(u); refreshImgs(); }); }); }, Promise.resolve())
      .then(function () { MB.toast('Fotos adicionadas.'); }).catch(function (e) { MB.toast(e.message, { type: 'error', time: 5000 }); }).then(function () { busy = false; });
  }
  function dl(name, text) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/javascript' })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); }

  /* ---------- Publicar no GitHub (commit direto no repositório) ---------- */
  var ADMIN_VERSION = '2026-12-18-b';
  var GH = 'mb_gh_v1';
  function ghCfg() {
    var c = {}; try { c = JSON.parse(localStorage.getItem(GH)) || {}; } catch (e) {}
    var m = /^([^.]+)\.github\.io$/.exec(location.hostname);
    if (m && !c.owner) { c.owner = m[1]; var seg = location.pathname.split('/').filter(Boolean)[0]; if (seg && !/\.html?$/.test(seg) && !c.repo) c.repo = seg; }
    c.branch = c.branch || 'main'; return c;
  }
  function ghHead(t) { return { Authorization: 'Bearer ' + t, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' }; }
  function ghUrl(c, path) { return 'https://api.github.com/repos/' + encodeURIComponent(c.owner) + '/' + encodeURIComponent(c.repo) + '/contents/' + path.split('/').map(encodeURIComponent).join('/'); }
  function ghErr(r, what) {
    var h = r.status === 401 ? ' — token inválido ou expirado' : r.status === 403 ? ' — o token não tem permissão de escrita neste repositório' : r.status === 404 ? ' — confira usuário, repositório e branch' : r.status === 409 || r.status === 422 ? ' — tente de novo' : '';
    return new Error('GitHub (' + r.status + ') ao ' + what + h + '.');
  }
  // Sempre sem cache e com endereço único: evita receber uma resposta antiga guardada pelo navegador
  function ghGet(c, path) {
    var u = ghUrl(c, path) + '?ref=' + encodeURIComponent(c.branch) + '&_=' + Date.now();
    return fetch(u, { headers: ghHead(c.token), cache: 'no-store' }).then(function (r) {
      if (r.status === 404) return null;
      if (!r.ok) throw ghErr(r, 'ler ' + path);
      return r.json();
    });
  }
  function b64text(b64) { var bin = atob(String(b64).replace(/\s/g, '')), by = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) by[i] = bin.charCodeAt(i); return new TextDecoder('utf-8').decode(by); }
  function ghFileText(c, file) {
    if (file.content && file.encoding === 'base64') return Promise.resolve(b64text(file.content));
    // arquivos grandes: o GitHub não manda o conteúdo junto; busca pelo "blob"
    var u = 'https://api.github.com/repos/' + encodeURIComponent(c.owner) + '/' + encodeURIComponent(c.repo) + '/git/blobs/' + file.sha + '?_=' + Date.now();
    return fetch(u, { headers: ghHead(c.token), cache: 'no-store' }).then(function (r) { if (!r.ok) throw ghErr(r, 'ler a lista publicada'); return r.json(); }).then(function (j) { return b64text(j.content); });
  }
  function ghPut(c, path, b64, msg) {
    return ghGet(c, path)
      .then(function (ex) { var body = { message: msg, content: b64, branch: c.branch }; if (ex && ex.sha) body.sha = ex.sha; return fetch(ghUrl(c, path), { method: 'PUT', headers: ghHead(c.token), body: JSON.stringify(body), cache: 'no-store' }); })
      .then(function (r) { if (!r.ok) throw ghErr(r, 'salvar ' + path); return r.json(); });
  }
  function utf8b64(str) { var b = new TextEncoder().encode(str), s = ''; for (var i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); return btoa(s); }
  function ghRemoteList(c) {
    return ghGet(c, 'data/products.js').then(function (file) {
      if (!file) return [];
      return ghFileText(c, file).then(function (t) {
        try { return JSON.parse(t.replace(/^[\s\S]*?window\.MB_PRODUCTS\s*=\s*/, '').replace(/;\s*$/, '')); }
        catch (e) { throw new Error('Não consegui ler a lista publicada. Por segurança, nada foi enviado.'); }
      });
    });
  }
  function ghPublish(c, say) {
    say('Conferindo as camisas que já estão no site…');
    return ghRemoteList(c).then(function (remote) {
      var mine = MB.store.all(), ids = {}, del = MB.store.pending().deleted;
      mine.forEach(function (p) { ids[p.id] = 1; });
      var missing = remote.filter(function (r) { return !ids[r.id] && del.indexOf(r.id) < 0; });
      if (!mine.length && remote.length) throw new Error('A lista deste aparelho está vazia e o site tem ' + remote.length + ' camisa(s). Nada foi enviado. Use “Descartar rascunho e usar o publicado”.');
      var extra = [];
      if (missing.length) {
        var ok = window.confirm('ATENÇÃO: o site já tem ' + missing.length + ' camisa(s) que NÃO estão neste aparelho.\n\nOK = manter essas camisas e juntar com as suas (recomendado)\nCancelar = não publicar agora');
        if (!ok) throw new Error('Publicação cancelada. Use “Descartar rascunho e usar o publicado” para trazer as camisas do site.');
        extra = missing;
      }
      return doPublish(c, say, extra);
    });
  }
  function parseTeams(t) {
    try { return JSON.parse(t.replace(/^[\s\S]*?window\.MB_TEAMS\s*=\s*/, '').replace(/;\s*$/, '')); }
    catch (e) { throw new Error('Não consegui ler a lista de times publicada. Por segurança, nada foi enviado.'); }
  }
  function publishTeams(c, say) {
    var edits = MB.teams.edits(); if (!Object.keys(edits).length) return Promise.resolve(null);
    say('Enviando as páginas dos times…');
    return ghGet(c, 'data/times.js').then(function (file) { return file ? ghFileText(c, file).then(parseTeams) : (window.MB_TEAMS ? JSON.parse(JSON.stringify(window.MB_TEAMS)) : {}); }).then(function (remoteMap) {
      var merged = {}, k; for (k in remoteMap) merged[k] = remoteMap[k]; for (k in edits) merged[k] = JSON.parse(JSON.stringify(edits[k]));
      var jobs = [];
      Object.keys(merged).forEach(function (slug) {
        var t = merged[slug], m = /^data:image\/(\w+);base64,(.+)$/.exec(t.logo || '');
        if (m) { var path = 'assets/times/' + slug + '-' + MB.uid() + '.' + (m[1] === 'jpeg' ? 'jpg' : m[1]); jobs.push({ path: path, b64: m[2] }); t.logo = path; }
      });
      var chain = Promise.resolve();
      jobs.forEach(function (j, n) { chain = chain.then(function () { say('Enviando escudo ' + (n + 1) + ' de ' + jobs.length + '…'); return ghPut(c, j.path, j.b64, 'Escudo de time'); }); });
      return chain.then(function () { return ghPut(c, 'data/times.js', utf8b64('/* Páginas dos times — gerado pelo painel */\nwindow.MB_TEAMS = ' + JSON.stringify(merged, null, 2) + ';\n'), 'Atualiza páginas dos times'); }).then(function () { return merged; });
    });
  }
  function doPublish(c, say, extra) {
    return publishTeams(c, say).then(function (teamsMerged) { return doPublishProducts(c, say, extra, teamsMerged); });
  }
  function doPublishProducts(c, say, extra, teamsMerged) {
    var list = JSON.parse(JSON.stringify(MB.store.all().concat(extra || []))), jobs = [];
    list.forEach(function (p) {
      p.images = p.images.map(function (u, i) {
        var m = /^data:image\/(\w+);base64,(.+)$/.exec(u); if (!m) return u;
        var path = 'assets/produtos/' + MB.slug(p.id) + '-' + i + '-' + MB.uid() + '.' + (m[1] === 'jpeg' ? 'jpg' : m[1]);
        jobs.push({ path: path, b64: m[2] }); return path;
      });
      delete p.demo;
    });
    var chain = Promise.resolve();
    jobs.forEach(function (j, k) { chain = chain.then(function () { say('Enviando foto ' + (k + 1) + ' de ' + jobs.length + '…'); return ghPut(c, j.path, j.b64, 'Foto de camisa'); }); });
    return chain.then(function () { say('Salvando a lista de camisas…'); return ghPut(c, 'data/products.js', utf8b64(MB.store.exportFile(list)), 'Atualiza camisas pelo painel'); })
      .then(function () { if (teamsMerged) MB.teams.markPublished(teamsMerged); MB.store.replaceLocal(list); return list.length; });
  }
  function pendHtml() { var p = MB.store.pending(), tn = Object.keys(MB.teams.edits()).length, n = p.dirty.length + p.deleted.length + tn; return n ? 'Alterações ainda não publicadas: ' + p.dirty.length + ' camisa(s) novas/editadas, ' + p.deleted.length + ' excluída(s) e ' + tn + ' time(s) editado(s).' : 'Tudo o que está aqui já foi publicado.'; }
  function ghHtml() {
    var c = ghCfg();
    return '<div class="panel" style="margin-top:22px"><h2>Publicar para todos (GitHub)</h2>' +
      '<p style="color:var(--muted);font-size:14px;margin-bottom:14px">Enquanto você cadastra, as camisas ficam só neste navegador (antes de publicar, o painel confere o que já está no site e não deixa apagar camisas sem querer). Clique em <b>Publicar</b> para enviar camisas e fotos ao seu repositório — em 1 a 2 minutos todos veem no site.</p>' +
      '<div class="fgrid"><div class="fld"><label for="gh-owner">Usuário do GitHub</label><input id="gh-owner" value="' + esc(c.owner || '') + '" placeholder="ex.: mantodabola"></div>' +
      '<div class="fld"><label for="gh-repo">Nome do repositório</label><input id="gh-repo" value="' + esc(c.repo || '') + '" placeholder="ex.: loja"></div>' +
      '<div class="fld"><label for="gh-branch">Branch</label><input id="gh-branch" value="' + esc(c.branch) + '"></div>' +
      '<div class="fld"><label for="gh-token">Token de acesso</label><input id="gh-token" type="password" autocomplete="off" value="' + esc(c.token || '') + '" placeholder="github_pat_…"></div></div>' +
      '<p class="c-note" style="text-align:left">Versão do painel: <b>' + ADMIN_VERSION + '</b></p><div class="stack"><button class="btn btn-gold" data-a="gh-publish">Publicar no GitHub</button><button class="btn btn-dark btn-sm" data-a="gh-discard">Descartar rascunho e usar o publicado</button></div>' +
      '<p id="ghStatus" class="c-note" style="text-align:left;margin-top:12px">' + pendHtml() + '</p>' +
      '<details class="adv"><summary>Como criar o token (uma vez só)</summary><ol style="color:var(--muted);font-size:13.5px;padding-left:20px;line-height:1.7"><li>No GitHub: foto do perfil → <b>Settings</b> → <b>Developer settings</b> → <b>Personal access tokens</b> → <b>Fine-grained tokens</b> → <b>Generate new token</b>.</li><li>Em <b>Repository access</b> escolha <b>Only select repositories</b> e marque só o repositório da loja.</li><li>Em <b>Permissions → Repository permissions</b> coloque <b>Contents: Read and write</b>.</li><li>Gere, copie o token e cole acima. Ele fica salvo só neste navegador — não compartilhe.</li></ol></details></div>';
  }

  MB.admin = {
    html: function () { if (!draft) draft = blank(); return '<div id="admRoot"></div>'; },
    mount: function () {
      root = $('#admRoot'); if (!root) return; if (!draft) draft = blank();
      redraw();
      if (root.dataset.bound) return; root.dataset.bound = 1;

      root.addEventListener('submit', function (e) {
        e.preventDefault();
        if (e.target.id === 'admLogin') {
          var em = $('#lg-email', root), err = $('#lg-err', root);
          MB.store.login(em ? em.value.trim() : '', $('#lg-pass', root).value).then(function () { MB.toast('Bem-vindo!'); return MB.store.refresh(); }).then(redraw)
            .catch(function (x) { err.style.display = 'block'; err.firstChild.textContent = x.message; });
        } else if (e.target.id === 'admForm') {
          if (busy) { MB.toast('Aguarde o envio das fotos…', { type: 'error' }); return; }
          readForm();
          if (!draft.team || !draft.season || !draft.model) { MB.toast('Preencha time, temporada e modelo.', { type: 'error' }); return; }
          if (!draft.sizes.length) { MB.toast('Marque ao menos um tamanho.', { type: 'error' }); return; }
          var btn = e.target.querySelector('[type=submit]'); btn.disabled = true;
          MB.store.save(draft).then(function () { MB.toast('Camisa salva com sucesso!'); draft = blank(); redraw(); window.scrollTo({ top: 0, behavior: 'smooth' }); })
            .catch(function (x) { MB.toast(x.message, { type: 'error', time: 6000 }); btn.disabled = false; });
        }
      });
      root.addEventListener('input', function (e) {
        if (e.target.id === 't-q') { teamQ = e.target.value; refreshTeams(); return; }
        if (e.target.id === 'f-price' && !comboTouched) { var c = $('#f-combo', root); if (c) c.checked = Math.abs(parseFloat(e.target.value) - cfg.precoBase) < 0.01; }
      });
      root.addEventListener('input', function (e) { if (e.target.id === 'a-q') { filterQ = e.target.value; $('#admList', root).innerHTML = listHtml(); var q = $('#a-q', root); q.focus(); q.setSelectionRange(q.value.length, q.value.length); } });
      root.addEventListener('change', function (e) {
        if (e.target.name === 'size') e.target.parentNode.classList.toggle('on', e.target.checked);
        if (e.target.id === 'f-combo') comboTouched = true;
        if (e.target.id === 'f-pub') { var list = cfg.tamanhosPublico[e.target.value] || cfg.tamanhos; draft.publico = e.target.value; draft.sizes = list.slice(); $('#sizeChips', root).innerHTML = sizeChipsHtml(draft); }
        if (e.target.id === 't-file') {
          var f = e.target.files[0]; e.target.value = ''; if (!f || !teamDraft) return;
          MB.store.compressLogo(f, 420).then(function (u) { teamDraft.logo = u; $('#tLogoPrev', root).innerHTML = '<img src="' + u + '" alt="">'; }).catch(function (x) { MB.toast(x.message, { type: 'error' }); });
        }
        if (e.target.id === 'f-files') { addFiles(e.target.files); e.target.value = ''; }
      });
      var drop = function () { return $('#admDrop', root); };
      root.addEventListener('dragover', function (e) { if (e.target.closest && e.target.closest('#admDrop')) { e.preventDefault(); drop().classList.add('over'); } });
      root.addEventListener('dragleave', function () { var d = drop(); if (d) d.classList.remove('over'); });
      root.addEventListener('drop', function (e) { if (e.target.closest && e.target.closest('#admDrop')) { e.preventDefault(); drop().classList.remove('over'); addFiles(e.dataTransfer.files); } });
      root.addEventListener('click', function (e) {
        if (e.target.closest('#admDrop')) { $('#f-files', root).click(); return; }
        var b = e.target.closest('[data-a]'); if (!b) return;
        var a = b.dataset.a, id = b.dataset.id, i = +b.dataset.i, p;
        if (a === 'logout') { MB.store.logout(); redraw(); }
        else if (a === 'team-edit') { teamEditing = b.dataset.slug; var cur = MB.teams.get(teamEditing) || {}; teamDraft = { nome: cur.nome || '', frase: cur.frase || '', logo: cur.logo || '' }; refreshTeams(); var tf = $('.teamform', root); if (tf) tf.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
        else if (a === 'team-cancel') { teamEditing = null; teamDraft = null; refreshTeams(); }
        else if (a === 'team-logo-del') { if (teamDraft) { teamDraft.logo = ''; $('#tLogoPrev', root).innerHTML = '<span class="muted">Nenhum escudo</span>'; } }
        else if (a === 'team-save') {
          teamDraft.nome = $('#t-nome', root).value.trim(); teamDraft.frase = $('#t-frase', root).value.trim();
          if (MB.teams.set(teamEditing, { nome: teamDraft.nome, frase: teamDraft.frase, logo: teamDraft.logo })) { MB.toast('Time salvo! Clique em Publicar para enviar.'); teamEditing = null; teamDraft = null; refreshTeams(); var st = $('#ghStatus', root); if (st) st.textContent = pendHtml(); }
          else MB.toast('Memória cheia: use um escudo menor ou publique antes.', { type: 'error' });
        }
        else if (a === 'new') { draft = blank(); redraw(); }
        else if (a === 'edit') { p = MB.store.get(id); draft = JSON.parse(JSON.stringify(p)); redraw(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
        else if (a === 'dup') { p = JSON.parse(JSON.stringify(MB.store.get(id))); p.id = ''; p.createdAt = 0; p.demo = false; p.team += ' (cópia)'; draft = p; redraw(); window.scrollTo({ top: 0, behavior: 'smooth' }); MB.toast('Cópia pronta para editar.'); }
        else if (a === 'sold') { p = JSON.parse(JSON.stringify(MB.store.get(id))); p.soldOut = !p.soldOut; MB.store.save(p).then(function () { MB.toast(p.soldOut ? 'Marcada como esgotada.' : 'Marcada como disponível.'); $('#admList', root).innerHTML = listHtml(); }).catch(function (x) { MB.toast(x.message, { type: 'error' }); }); }
        else if (a === 'del') { p = MB.store.get(id); if (window.confirm('Excluir “' + p.team + ' ' + p.season + '”? Esta ação não pode ser desfeita.')) MB.store.remove(id).then(function () { MB.toast('Camisa excluída.'); if (draft.id === id) draft = blank(); redraw(); }).catch(function (x) { MB.toast(x.message, { type: 'error' }); }); }
        else if (a === 'img-del') { readForm(); draft.images.splice(i, 1); refreshImgs(); }
        else if (a === 'img-left' && i > 0) { readForm(); draft.images.splice(i - 1, 0, draft.images.splice(i, 1)[0]); refreshImgs(); }
        else if (a === 'img-right' && i < draft.images.length - 1) { readForm(); draft.images.splice(i + 1, 0, draft.images.splice(i, 1)[0]); refreshImgs(); }
        else if (a === 'gh-publish') {
          var c = { owner: $('#gh-owner', root).value.trim(), repo: $('#gh-repo', root).value.trim(), branch: $('#gh-branch', root).value.trim() || 'main', token: $('#gh-token', root).value.trim() };
          var st = $('#ghStatus', root), say = function (t) { st.textContent = t; };
          if (!c.owner || !c.repo || !c.token) { say('Preencha usuário, repositório e token.'); MB.toast('Preencha os dados do GitHub.', { type: 'error' }); return; }
          try { localStorage.setItem(GH, JSON.stringify(c)); } catch (x) {}
          b.disabled = true; st.style.color = '';
          ghPublish(c, say).then(function (n) { st.style.color = 'var(--ok)'; say('Publicado! ' + n + ' camisa(s) enviada(s). O site atualiza em 1 a 2 minutos (atualize a página depois).'); MB.toast('Publicado no GitHub!'); })
            .catch(function (x) { st.style.color = 'var(--danger)'; say(x.message); MB.toast('Não foi possível publicar.', { type: 'error', time: 5000 }); }).then(function () { b.disabled = false; });
        }
        else if (a === 'gh-discard') { if (window.confirm('Descartar o rascunho deste navegador e voltar ao que está publicado no site?')) { MB.store.discardLocal(); location.reload(); } }
        else if (a === 'export') dl('products.js', MB.store.exportFile());
        else if (a === 'reset') { if (window.confirm('Apagar as camisas deste navegador e restaurar os exemplos?')) { localStorage.removeItem('mb_products_local_v1'); location.reload(); } }
        else if (a === 'seed') {
          b.disabled = true; var seed = (window.MB_PRODUCTS || []);
          seed.reduce(function (pr, s) { return pr.then(function () { var c = JSON.parse(JSON.stringify(s)); c.createdAt = Date.now(); return MB.store.save(c); }); }, Promise.resolve())
            .then(function () { MB.toast('Exemplos carregados.'); redraw(); }).catch(function (x) { MB.toast(x.message, { type: 'error' }); b.disabled = false; });
        }
      });
    },
    redraw: function () { if (root && document.body.contains(root) && !busy) { var active = document.activeElement; if (!active || !root.contains(active) || active.tagName === 'BODY') { var l = $('#admList', root); if (l) l.innerHTML = listHtml(); } } }
  };
})();
