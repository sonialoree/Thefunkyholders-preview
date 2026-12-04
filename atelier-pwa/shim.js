/* Atelier PWA: replaces the claude.ai artifact runtime (window.claude.use) with this app's own server. */
(function () {
  function bad(r) {
    if (r.status === 401) { location.href = '/login'; throw { code: 'login' }; }
    if (r.status === 413) throw { code: 'too_large' };
    if (!r.ok) throw { code: 'error' };
    return r.json();
  }
  var db = {
    doc: function () {
      return {
        get: function () {
          return fetch('/api/state', { credentials: 'same-origin', cache: 'no-store' }).then(bad).then(function (d) {
            return { exists: !!d.data, data: function () { return d.data; } };
          });
        },
        set: function (body) {
          return fetch('/api/state', { method: 'PUT', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).then(bad);
        }
      };
    }
  };
  var user = { id: function () { return 'owner'; } };
  var assets = {
    upload: function (blob, o) {
      return fetch('/api/blob', { method: 'POST', credentials: 'same-origin', headers: { 'content-type': (o && o.type) || blob.type || 'application/octet-stream' }, body: blob }).then(bad);
    },
    'delete': function (id) {
      return fetch('/api/blob/' + id, { method: 'DELETE', credentials: 'same-origin' }).then(bad);
    }
  };
  var downloads = {
    save: function (o) {
      var data = o.data, name = o.filename || 'fisier';
      var blob = data instanceof Blob ? data : new Blob([data]);
      var type = blob.type || (/\.pdf$/i.test(name) ? 'application/pdf' : /\.png$/i.test(name) ? 'image/png' : /\.jpe?g$/i.test(name) ? 'image/jpeg' : /\.svg$/i.test(name) ? 'image/svg+xml' : /\.csv$/i.test(name) ? 'text/csv' : 'application/octet-stream');
      var file;
      try { file = new File([blob], name, { type: type }); } catch (e) { file = null; }
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        return navigator.share({ files: [file], title: name }).catch(function (e) { if (e && e.name === 'AbortError') return; throw e; });
      }
      var url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 30000);
      return Promise.resolve();
    }
  };
  var caps = { db: db, user: user, assets: assets, downloads: downloads };
  window.claude = { use: function (n) { return Promise.resolve(caps[n] || null); } };
  if ('serviceWorker' in navigator) window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });
})();
