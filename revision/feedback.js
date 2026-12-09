/* Castle · notas de revisión sobre la web (solo visible con ?feedback=1)
   Configuración: completar FORM_URL / FIELDS (Google Form) y SHEET_CSV (hoja publicada como CSV).
   Sin configurar, las notas se guardan solo en este navegador. */
(function () {
  var CONFIG = {
    FORM_URL: 'https://docs.google.com/forms/d/e/1FAIpQLSdInJPnJG8r-oJnNGZCHfh5F84M0vLd8q_YDU-_ZvDbQvssqA/formResponse',
    FIELDS: { page: 'entry.1496096597', author: 'entry.308229281', note: 'entry.2110019589', x: 'entry.1039962407', y: 'entry.272120377', width: 'entry.1458240375', context: 'entry.1601693841' },
    SHEET_CSV: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRNVJrFzA8dGNpnA2AhUEtm0E-Mujvzy2iSVlQXgBcptIL0iYKB9MUMkg1jNv3YPEwKVODcCldk-OT1/pub?output=csv'
  };

  var ALWAYS_ON = true; // copia de revisión: el menú siempre visible
  var qs = new URLSearchParams(location.search), KEY = 'castle_fb_on';
  try {
    if (qs.get('feedback') === '1') localStorage.setItem(KEY, '1');
    if (qs.get('feedback') === '0') localStorage.removeItem(KEY);
    if (!ALWAYS_ON && localStorage.getItem(KEY) !== '1') return;
  } catch (e) { if (!ALWAYS_ON && qs.get('feedback') !== '1') return; }

  var PAGE = (location.pathname.split('/').pop() || 'index.html'), LS = 'castle_fb_notes', mode = false, notes = [];
  var P = '#A03FA3';

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function el(tag, css, html) { var n = document.createElement(tag); if (css) n.style.cssText = css; if (html != null) n.innerHTML = html; return n; }
  function author() { try { return localStorage.getItem('castle_fb_author') || ''; } catch (e) { return ''; } }
  function localNotes() { try { return JSON.parse(localStorage.getItem(LS) || '[]'); } catch (e) { return []; } }

  var css = el('style', null,
    '#cfb-bar{position:fixed;bottom:14px;left:50%;transform:translateX(-50%);z-index:2147483647;display:flex;gap:8px;align-items:center;background:#1A1A1A;color:#fff;padding:8px 12px;border-radius:999px;font:600 13px Inter,system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.3)}' +
    '#cfb-bar button,#cfb-bar input{font:600 12px Inter,system-ui,sans-serif;border-radius:999px;border:0;padding:7px 14px;cursor:pointer}' +
    '#cfb-bar button{background:#fff;color:#1A1A1A;white-space:nowrap}@media(max-width:600px){#cfb-bar{gap:5px;padding:6px 8px;max-width:96vw}#cfb-bar>span{display:none}#cfb-bar input{width:76px;padding:7px 9px}#cfb-bar button{padding:7px 9px;font-size:11px}}#cfb-bar button.on{background:' + P + ';color:#fff}#cfb-bar input{background:#333;color:#fff;cursor:text;width:120px}' +
    '.cfb-note{position:absolute;z-index:2147483646;width:230px;background:#FFF3A3;color:#1A1A1A;border-radius:4px;padding:10px 12px;font:14px/1.4 Inter,system-ui,sans-serif;box-shadow:0 8px 20px rgba(0,0,0,.25)}' +
    '.cfb-note small{display:block;color:#7a6a00;margin-bottom:4px;font-size:11px}.cfb-note textarea{width:100%;height:80px;border:1px solid #d9c84a;background:#FFFBD0;font:14px Inter,system-ui,sans-serif;padding:6px;box-sizing:border-box;resize:vertical}' +
    '.cfb-note .row{display:flex;gap:6px;margin-top:6px}.cfb-note button{border:0;border-radius:999px;padding:6px 12px;font:600 12px Inter,system-ui,sans-serif;cursor:pointer;background:' + P + ';color:#fff}.cfb-note button.g{background:#fff;color:#1A1A1A}' +
    'body.cfb-place,body.cfb-place *{cursor:crosshair!important}');
  document.head.appendChild(css);

  var bar = el('div'); bar.id = 'cfb-bar';
  bar.innerHTML = '<span>Notas</span><input id="cfb-name" placeholder="Tu nombre" maxlength="40"><button id="cfb-add">+ Nueva nota</button><button id="cfb-copy">Copiar notas</button><button id="cfb-off">Salir</button>';
  document.body.appendChild(bar);
  var nameI = bar.querySelector('#cfb-name'); nameI.value = author();
  nameI.addEventListener('change', function () { try { localStorage.setItem('castle_fb_author', nameI.value); } catch (e) {} });
  var addB = bar.querySelector('#cfb-add');
  addB.onclick = function () { mode = !mode; addB.classList.toggle('on', mode); addB.textContent = mode ? 'Hacé clic donde va la nota' : '+ Nueva nota'; document.body.classList.toggle('cfb-place', mode); };
  bar.querySelector('#cfb-off').onclick = function () { if (ALWAYS_ON) { bar.remove(); return; } try { localStorage.removeItem(KEY); } catch (e) {} location.search = '?feedback=0'; };
  bar.querySelector('#cfb-copy').onclick = function () {
    var t = notes.map(function (n) { return '[' + n.page + '] ' + (n.author || 'Sin nombre') + ': ' + n.note; }).join('\n');
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { alert('Notas copiadas'); }, function () { prompt('Copiá las notas:', t); });
  };

  function docW() { return document.documentElement.scrollWidth; }
  function draw(n) {
    var b = el('div'); b.className = 'cfb-note';
    b.style.left = Math.min(n.x / 100 * docW(), docW() - 240) + 'px'; b.style.top = n.y + 'px';
    b.innerHTML = '<small>' + esc(n.author || 'Sin nombre') + '</small>' + esc(n.note).replace(/\n/g, '<br>');
    document.body.appendChild(b);
  }
  function post(n) {
    notes.push(n); var all = localNotes(); all.push(n);
    try { localStorage.setItem(LS, JSON.stringify(all)); } catch (e) {}
    if (!CONFIG.FORM_URL) return;
    var f = CONFIG.FIELDS, d = new URLSearchParams();
    d.set(f.page, n.page); d.set(f.author, n.author); d.set(f.note, n.note); d.set(f.x, n.x); d.set(f.y, n.y); d.set(f.width, n.width); d.set(f.context, n.context);
    fetch(CONFIG.FORM_URL, { method: 'POST', mode: 'no-cors', body: d }).catch(function () {});
  }

  document.addEventListener('click', function (e) {
    if (!mode || bar.contains(e.target) || e.target.closest('.cfb-note')) return;
    e.preventDefault(); e.stopPropagation();
    var x = (e.pageX / docW() * 100), y = e.pageY, ctx = (e.target.innerText || e.target.alt || e.target.tagName || '').trim().slice(0, 80);
    mode = false; addB.classList.remove('on'); addB.textContent = '+ Nueva nota'; document.body.classList.remove('cfb-place');
    var b = el('div'); b.className = 'cfb-note'; b.style.left = Math.min(e.pageX, docW() - 240) + 'px'; b.style.top = y + 'px';
    b.innerHTML = '<small>Nueva nota</small><textarea placeholder="Escribí tu comentario"></textarea><div class="row"><button class="s">Guardar</button><button class="g">Cancelar</button></div>';
    document.body.appendChild(b); b.querySelector('textarea').focus();
    b.querySelector('.g').onclick = function () { b.remove(); };
    b.querySelector('.s').onclick = function () {
      var txt = b.querySelector('textarea').value.trim(); if (!txt) return;
      var n = { page: PAGE, author: nameI.value.trim(), note: txt, x: +x.toFixed(2), y: Math.round(y), width: window.innerWidth, context: ctx };
      b.remove(); post(n); draw(n);
    };
  }, true);

  function csvRows(t) { var r = [], row = [], c = '', q = false; for (var i = 0; i < t.length; i++) { var ch = t[i]; if (q) { if (ch === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; } else if (ch === '"') q = true; else if (ch === ',') { row.push(c); c = ''; } else if (ch === '\n') { row.push(c); r.push(row); row = []; c = ''; } else if (ch !== '\r') c += ch; } if (c || row.length) { row.push(c); r.push(row); } return r; }
  function start() {
    notes = CONFIG.SHEET_CSV ? [] : localNotes().filter(function (n) { return n.page === PAGE; });
    notes.forEach(draw);
    if (CONFIG.SHEET_CSV) fetch(CONFIG.SHEET_CSV).then(function (r) { return r.text(); }).then(function (t) {
      csvRows(t).slice(1).forEach(function (c) { // columnas: fecha, página, autor, nota, x, y, ancho, contexto
        if (c[1] === PAGE) { var n = { page: c[1], author: c[2], note: c[3], x: +c[4], y: +c[5] }; notes.push(n); draw(n); }
      });
    }).catch(function () {});
  }
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
})();
