/* Castle · notas de revisión sobre la web
   ALWAYS_ON = false: el menú solo aparece con ?feedback=1 (sitio principal).
   ALWAYS_ON = true: el menú siempre está visible (carpeta de revisión). */
(function () {
  var ALWAYS_ON = true;
  var CONFIG = {
    FORM_URL: 'https://docs.google.com/forms/d/e/1FAIpQLSdInJPnJG8r-oJnNGZCHfh5F84M0vLd8q_YDU-_ZvDbQvssqA/formResponse',
    FIELDS: { page: 'entry.1496096597', author: 'entry.308229281', note: 'entry.2110019589', x: 'entry.1039962407', y: 'entry.272120377', width: 'entry.1458240375', context: 'entry.1601693841' },
    SHEET_CSV: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRNVJrFzA8dGNpnA2AhUEtm0E-Mujvzy2iSVlQXgBcptIL0iYKB9MUMkg1jNv3YPEwKVODcCldk-OT1/pub?output=csv'
  };

  var qs = new URLSearchParams(location.search), KEY = 'castle_fb_on';
  try {
    if (qs.get('feedback') === '1') localStorage.setItem(KEY, '1');
    if (qs.get('feedback') === '0') localStorage.removeItem(KEY);
    if (!ALWAYS_ON && localStorage.getItem(KEY) !== '1') return;
  } catch (e) { if (!ALWAYS_ON && qs.get('feedback') !== '1') return; }

  var PAGE = (location.pathname.split('/').pop() || 'index.html'), LS = 'castle_fb_notes', mode = false, notes = [], pins = [], hidden = false;
  var P = '#A03FA3', PD = '#7E2F82';

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function el(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
  function author() { try { return localStorage.getItem('castle_fb_author') || ''; } catch (e) { return ''; } }
  function localNotes() { try { return JSON.parse(localStorage.getItem(LS) || '[]'); } catch (e) { return []; } }
  function docW() { return document.documentElement.scrollWidth; }
  function keyOf(n) { return n.x + '|' + n.y + '|' + n.note; }
  function initial(a) { return ((a || '').trim().charAt(0) || '?').toUpperCase(); }

  var css = el('style', null,
    '.cfb,.cfb *{box-sizing:border-box;font-family:Inter,system-ui,-apple-system,sans-serif}' +
    '#cfb-bar{position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:2147483647;display:flex;gap:6px;align-items:center;background:rgba(26,26,26,.9);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);color:#fff;padding:7px;border-radius:18px;box-shadow:0 10px 34px rgba(0,0,0,.32);border:1px solid rgba(255,255,255,.12)}' +
    '#cfb-bar .t{display:flex;align-items:center;gap:7px;padding:0 8px 0 10px;font-size:13px;font-weight:600;white-space:nowrap}' +
    '#cfb-bar .t i{font-style:normal;background:' + P + ';border-radius:999px;min-width:20px;height:20px;line-height:20px;text-align:center;font-size:11px;padding:0 6px}' +
    '#cfb-bar button,#cfb-bar input{font-size:12px;font-weight:600;border-radius:12px;border:0;padding:9px 13px;cursor:pointer;white-space:nowrap}' +
    '#cfb-bar button{background:rgba(255,255,255,.12);color:#fff;transition:background .15s}#cfb-bar button:hover{background:rgba(255,255,255,.22)}' +
    '#cfb-bar button.p{background:' + P + '}#cfb-bar button.p:hover{background:' + PD + '}#cfb-bar button.on{background:#FFD84D;color:#1A1A1A}' +
    '#cfb-bar input{background:rgba(255,255,255,.1);color:#fff;cursor:text;width:112px;outline:0}#cfb-bar input::placeholder{color:rgba(255,255,255,.55)}#cfb-bar input:focus{background:rgba(255,255,255,.18)}' +
    '@media(max-width:640px){#cfb-bar{gap:4px;padding:6px;max-width:96vw;overflow-x:auto}#cfb-bar .t span{display:none}#cfb-bar input{width:74px;padding:9px}#cfb-bar button{padding:9px 10px;font-size:11px}}' +
    '.cfb-pin{position:absolute;z-index:2147483645;width:32px;height:32px;margin:-16px 0 0 -16px;border-radius:50% 50% 50% 4px;transform:rotate(-45deg);background:' + P + ';color:#fff;border:2px solid #fff;box-shadow:0 4px 14px rgba(0,0,0,.35);cursor:pointer;padding:0;transition:transform .15s}' +
    '.cfb-pin:hover{transform:rotate(-45deg) scale(1.12)}.cfb-pin b{display:block;transform:rotate(45deg);font:700 13px/28px Inter,system-ui,sans-serif}.cfb-pin.new{background:#FFD84D;color:#1A1A1A}' +
    '.cfb-card{position:absolute;z-index:2147483646;width:272px;background:#FFF8D6;color:#1A1A1A;border-radius:16px;padding:14px 14px 12px;box-shadow:0 18px 44px rgba(0,0,0,.28),0 2px 6px rgba(0,0,0,.1);border:1px solid rgba(160,63,163,.12);font-size:14px;line-height:1.45}' +
    '.cfb-card .h{display:flex;align-items:center;gap:9px;margin-bottom:8px}.cfb-card .av{width:28px;height:28px;border-radius:50%;background:' + P + ';color:#fff;font-weight:700;font-size:12px;display:flex;align-items:center;justify-content:center;flex:none}' +
    '.cfb-card .nm{font-weight:700;font-size:13px}.cfb-card .dt{font-size:11px;color:#7a6a3a}.cfb-card .x{margin-left:auto;border:0;background:rgba(0,0,0,.06);width:24px;height:24px;border-radius:50%;cursor:pointer;font-size:13px;line-height:1;color:#1A1A1A}' +
    '.cfb-card textarea{width:100%;height:92px;border:1.5px solid rgba(160,63,163,.35);border-radius:10px;background:#fff;font-size:14px;padding:9px 10px;resize:vertical;outline:0;color:#1A1A1A}.cfb-card textarea:focus{border-color:' + P + '}' +
    '.cfb-card .row{display:flex;gap:8px;margin-top:10px}.cfb-card .row button{border:0;border-radius:999px;padding:8px 16px;font-size:12px;font-weight:700;cursor:pointer;background:' + P + ';color:#fff}.cfb-card .row button.g{background:rgba(0,0,0,.07);color:#1A1A1A}' +
    '.cfb-card .del{border:0;background:transparent;color:#9a3a3a;font-size:12px;font-weight:700;cursor:pointer;padding:6px 0 0;margin-top:8px}.cfb-card .del.sure{color:#fff;background:#C0392B;border-radius:999px;padding:7px 14px}.cfb-card .tx{white-space:pre-wrap;word-wrap:break-word}' +
    'body.cfb-place,body.cfb-place *{cursor:crosshair!important}');
  document.head.appendChild(css);

  var bar = el('div', 'cfb'); bar.id = 'cfb-bar';
  bar.innerHTML = '<div class="t"><span>Notas</span><i id="cfb-n">0</i></div><input id="cfb-name" placeholder="Tu nombre" maxlength="40"><button class="p" id="cfb-add">+ Nueva nota</button><button id="cfb-vis">Ocultar</button><button id="cfb-copy">Copiar</button><button id="cfb-off">Salir</button>';
  document.body.appendChild(bar);
  var nameI = bar.querySelector('#cfb-name'); nameI.value = author();
  nameI.addEventListener('change', function () { try { localStorage.setItem('castle_fb_author', nameI.value); } catch (e) {} });
  var addB = bar.querySelector('#cfb-add'), cnt = bar.querySelector('#cfb-n'), visB = bar.querySelector('#cfb-vis');
  function setMode(on) { mode = on; addB.classList.toggle('on', on); addB.classList.toggle('p', !on); addB.textContent = on ? 'Clic donde va la nota (Esc cancela)' : '+ Nueva nota'; document.body.classList.toggle('cfb-place', on); }
  addB.onclick = function () { setMode(!mode); };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && mode) setMode(false); });
  visB.onclick = function () { hidden = !hidden; visB.textContent = hidden ? 'Mostrar' : 'Ocultar'; pins.forEach(function (p) { p.pin.style.display = hidden ? 'none' : ''; if (hidden) p.card.style.display = 'none'; }); };
  bar.querySelector('#cfb-off').onclick = function () { if (ALWAYS_ON) { bar.remove(); pins.forEach(function (p) { p.pin.remove(); p.card.remove(); }); return; } try { localStorage.removeItem(KEY); } catch (e) {} location.search = '?feedback=0'; };
  bar.querySelector('#cfb-copy').onclick = function () {
    var t = notes.map(function (n) { return '[' + n.page + '] ' + (n.author || 'Sin nombre') + ': ' + n.note; }).join('\n');
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { visB.textContent = hidden ? 'Mostrar' : 'Ocultar'; alert('Notas copiadas'); }, function () { prompt('Copiá las notas:', t); });
  };

  function place(card, x, y) { card.style.left = Math.max(8, Math.min(x + 18, docW() - 288)) + 'px'; card.style.top = (y + 18) + 'px'; }
  function draw(n) {
    var x = n.x / 100 * docW(), y = n.y;
    var pin = el('button', 'cfb cfb-pin', '<b>' + esc(initial(n.author)) + '</b>'); pin.style.left = x + 'px'; pin.style.top = y + 'px'; pin.title = (n.author || 'Sin nombre');
    var card = el('div', 'cfb cfb-card');
    card.innerHTML = '<div class="h"><div class="av">' + esc(initial(n.author)) + '</div><div><div class="nm">' + esc(n.author || 'Sin nombre') + '</div><div class="dt">' + esc(n.when || '') + '</div></div><button class="x" aria-label="Cerrar">&times;</button></div><div class="tx">' + esc(n.note) + '</div>';
    var dB = el('button', 'del', 'Eliminar nota'); card.appendChild(dB);
    dB.onclick = function () {
      if (!dB.classList.contains('sure')) { dB.classList.add('sure'); dB.textContent = 'Confirmar: eliminar'; return; }
      pin.remove(); card.remove(); pins = pins.filter(function (p) { return p.pin !== pin; }); cnt.textContent = pins.length;
      notes = notes.filter(function (m) { return keyOf(m) !== keyOf(n); });
      var all = localNotes().filter(function (m) { return keyOf(m) !== keyOf(n); }); try { localStorage.setItem(LS, JSON.stringify(all)); } catch (e) {}
      sendDel(n);
    };
    card.style.display = 'none'; place(card, x, y);
    document.body.appendChild(pin); document.body.appendChild(card);
    var rec = { pin: pin, card: card }; pins.push(rec); cnt.textContent = pins.length;
    pin.onclick = function (e) { e.stopPropagation(); dB.classList.remove('sure'); dB.textContent = 'Eliminar nota'; var open = card.style.display === 'none'; pins.forEach(function (p) { p.card.style.display = 'none'; }); if (open) { place(card, x, y); card.style.display = 'block'; } };
    card.querySelector('.x').onclick = function () { card.style.display = 'none'; };
    if (hidden) pin.style.display = 'none';
  }
  function sendDel(n) {
    if (!CONFIG.FORM_URL) return;
    var f = CONFIG.FIELDS, d = new URLSearchParams();
    d.set(f.page, n.page); d.set(f.author, nameI.value.trim()); d.set(f.note, '__DEL__|' + keyOf(n)); d.set(f.x, n.x); d.set(f.y, n.y); d.set(f.width, window.innerWidth); d.set(f.context, 'eliminada');
    fetch(CONFIG.FORM_URL, { method: 'POST', mode: 'no-cors', body: d }).catch(function () {});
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
    if (!mode || bar.contains(e.target) || e.target.closest('.cfb-card') || e.target.closest('.cfb-pin')) return;
    e.preventDefault(); e.stopPropagation();
    var xp = e.pageX / docW() * 100, y = e.pageY, ctx = (e.target.innerText || e.target.alt || e.target.tagName || '').trim().slice(0, 80);
    setMode(false);
    var pin = el('div', 'cfb cfb-pin new', '<b>+</b>'); pin.style.left = e.pageX + 'px'; pin.style.top = y + 'px'; pin.style.pointerEvents = 'none';
    var b = el('div', 'cfb cfb-card'); place(b, e.pageX, y);
    b.innerHTML = '<div class="h"><div class="av">' + esc(initial(nameI.value)) + '</div><div><div class="nm">' + esc(nameI.value.trim() || 'Nueva nota') + '</div><div class="dt">Nueva nota</div></div></div><textarea placeholder="Escribí tu comentario"></textarea><div class="row"><button class="s">Guardar</button><button class="g">Cancelar</button></div>';
    document.body.appendChild(pin); document.body.appendChild(b);
    var ta = b.querySelector('textarea'); ta.focus();
    function close() { b.remove(); pin.remove(); }
    function save() {
      var txt = ta.value.trim(); if (!txt) return;
      var n = { page: PAGE, author: nameI.value.trim(), note: txt, x: +xp.toFixed(2), y: Math.round(y), width: window.innerWidth, context: ctx, when: 'ahora' };
      close(); post(n); draw(n);
    }
    b.querySelector('.g').onclick = close; b.querySelector('.s').onclick = save;
    ta.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') close(); if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) save(); });
  }, true);

  function csvRows(t) { var r = [], row = [], c = '', q = false; for (var i = 0; i < t.length; i++) { var ch = t[i]; if (q) { if (ch === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; } else if (ch === '"') q = true; else if (ch === ',') { row.push(c); c = ''; } else if (ch === '\n') { row.push(c); r.push(row); row = []; c = ''; } else if (ch !== '\r') c += ch; } if (c || row.length) { row.push(c); r.push(row); } return r; }
  function start() {
    notes = CONFIG.SHEET_CSV ? [] : localNotes().filter(function (n) { return n.page === PAGE; });
    notes.forEach(draw);
    if (CONFIG.SHEET_CSV) fetch(CONFIG.SHEET_CSV).then(function (r) { return r.text(); }).then(function (t) {
      var rows = csvRows(t).slice(1), gone = {};
      rows.forEach(function (c) { if (c[1] === PAGE && (c[3] || '').indexOf('__DEL__|') === 0) gone[c[3].slice(8)] = 1; });
      rows.forEach(function (c) { // columnas: fecha, página, autor, nota, x, y, ancho, contexto
        if (c[1] === PAGE && c[3] && c[3].indexOf('__DEL__|') !== 0 && !gone[(+c[4]) + '|' + (+c[5]) + '|' + c[3]]) { var n = { page: c[1], author: c[2], note: c[3], x: +c[4], y: +c[5], when: (c[0] || '').split(' ')[0] }; notes.push(n); draw(n); }
      });
    }).catch(function () {});
  }
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
})();
