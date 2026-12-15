/* Camada de dados: lê/grava produtos.
   - Modo LOCAL  (sem Supabase): produtos ficam no navegador de quem edita.
   - Modo REMOTO (com Supabase): produtos ficam num banco gratuito e TODOS veem. */
(function () {
  var MB = window.MB, sb = MB.config.supabase || {};
  var remote = !!(sb.url && sb.anonKey);
  var LOCAL = 'mb_products_local_v1', CACHE = 'mb_products_cache_v1', SESS = 'mb_admin_session_v1';
  var subs = [], products = [], state = { loading: false, error: false };

  function read(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function notify() { subs.forEach(function (f) { f(); }); }
  function sortP(a) { return a.slice().sort(function (x, y) { return (y.createdAt || 0) - (x.createdAt || 0); }); }
  function norm(p) {
    p.sizes = Array.isArray(p.sizes) && p.sizes.length ? p.sizes : MB.config.tamanhos.slice();
    p.images = Array.isArray(p.images) ? p.images : [];
    p.price = Number(p.price) || MB.config.precoBase;
    p.art = p.art || { c1: '#2a2b30', c2: '#c9a24b', pattern: 'solid' };
    return p;
  }
  function headers(tok, extra) {
    var h = { apikey: sb.anonKey, Authorization: 'Bearer ' + (tok || sb.anonKey) };
    for (var k in (extra || {})) h[k] = extra[k];
    return h;
  }

  var S = MB.store = {
    remote: remote, state: state,
    all: function () { return products; },
    get: function (id) { return products.filter(function (p) { return p.id === id; })[0]; },
    visible: function () { return products.filter(function (p) { return p.active !== false; }); },
    subscribe: function (f) { subs.push(f); },

    init: function () {
      var seed = (window.MB_PRODUCTS || []).map(function (p) { return JSON.parse(JSON.stringify(p)); });
      if (remote) {
        var c = read(CACHE);
        products = c ? sortP(c.map(norm)) : [];
        state.loading = !c;
      } else {
        var l = read(LOCAL);
        products = sortP((l || seed).map(norm));
      }
    },

    refresh: function () {
      if (!remote) return Promise.resolve();
      return fetch(sb.url + '/rest/v1/products?select=id,data,created_at&order=created_at.desc', { headers: headers() })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function (rows) {
          products = rows.map(function (r) { var p = r.data || {}; p.id = r.id; if (!p.createdAt) p.createdAt = Date.parse(r.created_at) || 0; return norm(p); });
          products = sortP(products); write(CACHE, products); state.loading = false; state.error = false; notify();
        })
        .catch(function () {
          state.loading = false; state.error = true;
          if (!products.length) { products = sortP((window.MB_PRODUCTS || []).map(norm)); }   // plano B: arquivo data/products.js
          notify();
        });
    },

    /* ---------- Admin ---------- */
    session: function () {
      if (remote) { var s = read(SESS); return s && s.refresh_token ? s : null; }
      return sessionStorage.getItem('mb_admin_local') === '1' ? { email: 'modo local' } : null;
    },
    login: function (email, pass) {
      if (!remote) {
        return new Promise(function (ok, no) {
          if (pass === MB.config.senhaAdminLocal) { sessionStorage.setItem('mb_admin_local', '1'); ok(); } else no(new Error('Senha incorreta.'));
        });
      }
      return fetch(sb.url + '/auth/v1/token?grant_type=password', { method: 'POST', headers: { apikey: sb.anonKey, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email, password: pass }) })
        .then(function (r) { if (!r.ok) throw new Error('E-mail ou senha incorretos.'); return r.json(); })
        .then(function (j) { write(SESS, { access_token: j.access_token, refresh_token: j.refresh_token, expires_at: Date.now() + (j.expires_in || 3600) * 1000 - 60000, email: email }); });
    },
    logout: function () { sessionStorage.removeItem('mb_admin_local'); localStorage.removeItem(SESS); },
    token: function () {
      var s = read(SESS); if (!s) return Promise.reject(new Error('Sessão expirada. Entre novamente.'));
      if (Date.now() < s.expires_at) return Promise.resolve(s.access_token);
      return fetch(sb.url + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: { apikey: sb.anonKey, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: s.refresh_token }) })
        .then(function (r) { if (!r.ok) { S.logout(); throw new Error('Sessão expirada. Entre novamente.'); } return r.json(); })
        .then(function (j) { s.access_token = j.access_token; s.refresh_token = j.refresh_token || s.refresh_token; s.expires_at = Date.now() + (j.expires_in || 3600) * 1000 - 60000; write(SESS, s); return s.access_token; });
    },

    save: function (p) {
      p = norm(JSON.parse(JSON.stringify(p)));
      if (!p.id) p.id = MB.slug(p.team + '-' + p.season + '-' + p.model) + '-' + MB.uid().slice(-4);
      if (!p.createdAt) p.createdAt = Date.now();
      if (!remote) {
        var i = products.map(function (x) { return x.id; }).indexOf(p.id);
        if (i >= 0) products[i] = p; else products.unshift(p);
        products = sortP(products);
        if (!write(LOCAL, products)) return Promise.reject(new Error('Memória do navegador cheia. Use fotos menores ou configure o Supabase.'));
        notify(); return Promise.resolve(p);
      }
      return S.token().then(function (tok) {
        var body = { id: p.id, data: p };
        return fetch(sb.url + '/rest/v1/products?on_conflict=id', { method: 'POST', headers: headers(tok, { 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' }), body: JSON.stringify(body) });
      }).then(function (r) { if (!r.ok) throw new Error('Não foi possível salvar (' + r.status + ').'); return S.refresh(); }).then(function () { return p; });
    },
    remove: function (id) {
      var p = S.get(id);
      if (!remote) { products = products.filter(function (x) { return x.id !== id; }); write(LOCAL, products); notify(); return Promise.resolve(); }
      return S.token().then(function (tok) {
        var pre = sb.url + '/storage/v1/object/public/' + sb.bucket + '/';
        var paths = ((p && p.images) || []).filter(function (u) { return u.indexOf(pre) === 0; }).map(function (u) { return u.slice(pre.length); });
        var rm = paths.length ? fetch(sb.url + '/storage/v1/object/' + sb.bucket, { method: 'DELETE', headers: headers(tok, { 'Content-Type': 'application/json' }), body: JSON.stringify({ prefixes: paths }) }).catch(function () {}) : Promise.resolve();
        return rm.then(function () { return fetch(sb.url + '/rest/v1/products?id=eq.' + encodeURIComponent(id), { method: 'DELETE', headers: headers(tok) }); });
      }).then(function (r) { if (!r.ok) throw new Error('Não foi possível excluir (' + r.status + ').'); return S.refresh(); });
    },

    /* Reduz a foto (máx. 1100px, JPEG) e envia para o Storage (remoto) ou guarda como dataURL (local) */
    compress: function (file, max, q) {
      return new Promise(function (ok, no) {
        var img = new Image(), url = URL.createObjectURL(file);
        img.onload = function () {
          var r = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
          c.width = Math.round(img.width * r); c.height = Math.round(img.height * r);
          var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
          URL.revokeObjectURL(url);
          c.toBlob(function (b) { b ? ok(b) : no(new Error('Falha ao processar a imagem.')); }, 'image/jpeg', q);
        };
        img.onerror = function () { no(new Error('Arquivo de imagem inválido.')); };
        img.src = url;
      });
    },
    uploadImage: function (file) {
      return S.compress(file, remote ? 1100 : 800, remote ? 0.86 : 0.72).then(function (blob) {
        if (!remote) return new Promise(function (ok) { var fr = new FileReader(); fr.onload = function () { ok(fr.result); }; fr.readAsDataURL(blob); });
        var path = Date.now().toString(36) + '-' + MB.uid() + '.jpg';
        return S.token().then(function (tok) {
          return fetch(sb.url + '/storage/v1/object/' + sb.bucket + '/' + path, { method: 'POST', headers: headers(tok, { 'Content-Type': 'image/jpeg', 'Cache-Control': '31536000' }), body: blob });
        }).then(function (r) { if (!r.ok) throw new Error('Falha ao enviar a foto (' + r.status + ').'); return sb.url + '/storage/v1/object/public/' + sb.bucket + '/' + path; });
      });
    },
    replaceLocal: function (list) { products = sortP(list.map(norm)); write(LOCAL, products); notify(); },
    discardLocal: function () { try { localStorage.removeItem(LOCAL); } catch (e) {} },
    exportFile: function (list) {
      var clean = (list || products).map(function (p) { return p; });
      return '/* Exportado em ' + new Date().toLocaleString('pt-BR') + ' */\nwindow.MB_PRODUCTS = ' + JSON.stringify(clean, null, 2) + ';\n';
    }
  };
})();
