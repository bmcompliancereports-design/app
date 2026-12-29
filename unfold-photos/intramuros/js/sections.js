/* Everything inside the house that is not the RSVP. Built from js/wedding.js. */
(function () {
  'use strict';
  var K = window.Kit, $ = K.$, $$ = K.$$, el = K.el, W = K.W, G = K.G;

  /* ---------- countdown: numerals roll behind an engraved line ---------- */
  var last = null;
  function roll(box, txt) {
    while (box.children.length > txt.length) box.lastChild.remove();
    while (box.children.length < txt.length) box.appendChild(el('span', {}, [el('i', { text: txt[box.children.length] })]));
    txt.split('').forEach(function (c, i) {
      var s = box.children[i], a = s.lastElementChild; if (a.textContent === c) return;
      if (K.reduced || !a.animate) { a.textContent = c; return; }
      var b = el('i', { text: c }); while (s.children.length > 1) s.firstElementChild.remove(); s.appendChild(b);
      var o = { duration: 620, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' };
      b.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], o);
      a.animate([{ transform: 'none' }, { transform: 'translateY(-100%)' }], o).onfinish = function () { a.remove(); };
    });
  }
  function pad(n) { return String(n).padStart(2, '0'); }
  function tick() {
    var now = Date.now(), ph = K.phase(now);
    if (ph !== last) {
      last = ph; K.root.classList.toggle('is-day', ph === 'day');
      $('#cdT').textContent = { before: 'Bago ang aming matamis na oo', day: 'Ngayon ang aming kasal.', after: 'Mag-asawa na sa loob ng' }[ph];
      $('#cd').hidden = ph === 'day'; $('#cdNote').hidden = ph !== 'day';
      $('#cdNote').textContent = 'Nasasabik na kaming makita ka. ' + W.events[0].time + ' ' + W.events[0].part + ', ' + W.events[0].venue + '.';
      if (ph === 'after' && W.keepsake.length) { $('#albumT').textContent = 'Ang araw na iyon'; album(W.keepsake); }
      document.dispatchEvent(new CustomEvent('casa:phase', { detail: ph }));
    }
    var s = Math.floor(Math.abs(K.time.start - now) / 1000), v = { d: String(Math.floor(s / 86400)), h: pad(Math.floor(s % 86400 / 3600)), m: pad(Math.floor(s % 3600 / 60)), s: pad(s % 60) };
    $$('.roll').forEach(function (r) { roll(r, v[r.dataset.u]); });
  }

  /* ---------- schedule, places, calendar ---------- */
  function maps(q) { var e = encodeURIComponent(q); return [['Google Maps', 'https://www.google.com/maps/dir/?api=1&destination=' + e], ['Apple Maps', 'https://maps.apple.com/?daddr=' + e], ['Waze', 'https://waze.com/ul?q=' + e + '&navigate=yes']]; }
  function link(t, h) { return el('a', { class: 'line-btn', href: h, target: '_blank', rel: 'noopener', text: t }); }
  W.events.forEach(function (e, i) {
    var t = el('p', { class: 't', text: e.time }); t.appendChild(el('small', { text: e.part }));
    var c = el('button', { type: 'button', class: 'line-btn', text: 'Kopyahin ang address' });
    c.addEventListener('click', function () { var a = e.venue + ', ' + e.address; K.copy(a).then(function () { K.toast('Nakopya na ang address ng ' + e.venue + '.'); }, function () { K.toast(a); }); });
    $('#sched').appendChild(el('article', { class: 'ev' }, [t, el('div', { class: 'b' }, [el('h3', { text: e.name }), el('p', { class: 'v', text: e.venue }), el('address', { text: e.address }), el('p', { class: 'n', text: e.note }),
      el('div', { class: 'row' }, [link('Tingnan ang lokasyon', 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(e.query)), c])])]));
    $('#places').appendChild(el('div', { class: 'pl' }, [el('h3', { text: e.venue }), el('address', { text: e.address }), el('div', { class: 'row', 'aria-label': 'Direksyon papunta sa ' + e.venue }, maps(e.query).map(function (m) { return link(m[0], m[1]); }))]));
  });
  $('#icsBtn').addEventListener('click', function () {
    function st(d) { return d.toISOString().replace(/[-:]|\.\d{3}/g, ''); }
    function es(s) { return s.replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n'); }
    function fold(l) { var o = []; while (l.length > 70) { o.push(l.slice(0, 70)); l = ' ' + l.slice(70); } o.push(l); return o.join('\r\n'); }
    var who = K.bind.groom + ' at ' + K.bind.bride, a = W.events[0];
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//G Studio//Casa//FIL', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT', 'UID:' + W.date + '-' + who.toLowerCase().replace(/\s/g, '-') + '@casa',
      'DTSTAMP:' + st(new Date()), 'DTSTART:' + st(K.time.start), 'DTEND:' + st(K.time.end), 'SUMMARY:' + es('Kasal nina ' + who), 'LOCATION:' + es(a.venue + ', ' + a.address),
      'DESCRIPTION:' + es(W.events.map(function (e) { return e.name + ': ' + e.time + ' ' + e.part + ', ' + e.venue; }).join('\n') + '\nKasuotan: Modern Filipiniana / Barong Tagalog, Formal'),
      'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:' + es('Bukas na ang kasal nina ' + who), 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'];
    K.download(new Blob([L.map(fold).join('\r\n') + '\r\n'], { type: 'text/calendar;charset=utf-8' }), who.replace(/\s/g, '-') + '.ics'); K.toast('Inihanda na ang petsa para sa inyong kalendaryo.');
  });

  /* ---------- entourage ---------- */
  (function () {
    var E = W.entourage, P = $('#prog');
    function list(n, c) { return el('ul', c ? { class: c } : {}, n.map(function (x) { return Array.isArray(x) ? el('li', {}, x.map(function (y) { return el('span', { text: y }); })) : el('li', { text: x }); })); }
    function groups(t, g) { g = (g || []).filter(function (x) { return x[1].length; }); if (g.length) P.appendChild(el('section', {}, [el('h3', { text: t }), el('div', { class: 'two' }, g.map(function (x) { return el('div', {}, [el('h4', { text: x[0] }), list(x[1])]); }))])); }
    groups('Mga Magulang', E.parents);
    if (E.principal.length) P.appendChild(el('section', {}, [el('h3', { text: 'Mga Ninong at Ninang' }), list(E.principal, 'ninong')]));
    groups('Mga Katuwang', E.honour); groups('Secondary Sponsors', E.secondary); groups('Ang Prusisyon', E.party);
  })();

  /* ---------- dress code ---------- */
  function wear(d) {
    $('.terno i').style.backgroundColor = d.hex; $('#telaName').textContent = d.name; $('#telaNote').textContent = d.note;
    var b = $('#telaCopy'); b.textContent = 'Kopyahin ang ' + d.hex; b.dataset.hex = d.hex;
  }
  W.dress.forEach(function (d, i) {
    var r = el('input', { type: 'radio', name: 'tela', value: d.hex, 'aria-label': d.name + ', ' + d.hex }); if (i === 2) r.checked = true;
    r.addEventListener('change', function () { wear(d); }); $('#telas').appendChild(el('label', { style: '--c:' + d.hex }, [r])); if (i === 2) wear(d);
  });
  $('#telaCopy').addEventListener('click', function () { var h = this.dataset.hex; K.copy(h).then(function () { K.toast('Nakopya na ang kulay ' + h + '.'); }, function () { K.toast(h); }); });

  /* ---------- album + viewer (swipe, arrows, pinch, double-tap) ---------- */
  var shots = [], at = 0, V = $('#viewer'), im = $('#vImg'), T = { s: 1, x: 0, y: 0 };
  function url(p, w) { return /[/.]/.test(p.src) ? p.src : 'assets/photos/' + p.src + '-' + w + '.webp?v=2'; }
  function album(list) {
    shots = list; var A = $('#album'); A.textContent = '';
    list.forEach(function (p, i) {
      var g = el('img', { src: url(p, 800), srcset: url(p, 800) + ' 800w, ' + url(p, 1600) + ' 1600w', sizes: i % 7 === 0 || i % 7 === 4 ? '100vw' : '(min-width:900px) 46vw, 60vw', alt: p.alt, loading: 'lazy', style: '--pos:' + (p.pos || '50% 50%'), width: 800, height: 1200 });
      var b = el('button', { type: 'button', class: 'ph', 'aria-label': 'Palakihin: ' + p.alt }, [el('span', { class: 'im' }, [g]), el('span', { class: 'cap', text: p.cap })]);
      b.addEventListener('click', function () { show(i); K.open(V, b); }); A.appendChild(b);
    });
  }
  function set(ms) { im.style.transition = ms ? 'transform ' + ms + 'ms var(--e-edit)' : 'none'; im.style.transform = 'translate(' + T.x + 'px,' + T.y + 'px) scale(' + T.s + ')'; }
  function show(i, dir) {
    at = (i + shots.length) % shots.length; var p = shots[at]; T = { s: 1, x: 0, y: 0 }; set(0);
    im.src = url(p, 1600); im.alt = p.alt; $('#vCap').textContent = p.cap; $('#vN').textContent = (at + 1) + ' / ' + shots.length;
    if (dir && !K.reduced && im.animate) im.animate([{ transform: 'translateX(' + dir * 60 + 'px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' });
  }
  $('#vPrev').addEventListener('click', function () { show(at - 1, -1); }); $('#vNext').addEventListener('click', function () { show(at + 1, 1); });
  document.addEventListener('keydown', function (e) { if (V.hidden) return; if (e.key === 'ArrowLeft') show(at - 1, -1); if (e.key === 'ArrowRight') show(at + 1, 1); });
  (function () {
    var pts = {}, base = null, tap = 0, pane = $('#pane');
    function ids() { return Object.keys(pts); }
    function start() {
      var k = ids(); base = { s: T.s, x: T.x, y: T.y, n: k.length, px: pts[k[0]].x, py: pts[k[0]].y };
      if (k.length > 1) { var a = pts[k[0]], b = pts[k[1]]; base.d = Math.hypot(a.x - b.x, a.y - b.y); base.px = (a.x + b.x) / 2; base.py = (a.y + b.y) / 2; }
    }
    pane.addEventListener('pointerdown', function (e) { pane.setPointerCapture(e.pointerId); pts[e.pointerId] = { x: e.clientX, y: e.clientY }; start(); });
    pane.addEventListener('pointermove', function (e) {
      if (!pts[e.pointerId]) return; pts[e.pointerId] = { x: e.clientX, y: e.clientY }; var k = ids(), a = pts[k[0]], b = pts[k[1]];
      if (b) { var r = pane.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2 + 30, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; T.s = Math.max(1, Math.min(4, base.s * Math.hypot(a.x - b.x, a.y - b.y) / base.d)); var f = T.s / base.s; T.x = mx - cx - (base.px - cx - base.x) * f; T.y = my - cy - (base.py - cy - base.y) * f; }
      else if (T.s > 1) { T.x = base.x + a.x - base.px; T.y = base.y + a.y - base.py; } else T.x = a.x - base.px;
      set(0);
    });
    function up(e) {
      if (!pts[e.pointerId]) return; var dx = e.clientX - base.px, one = base.n === 1, now = Date.now(); delete pts[e.pointerId];
      if (ids().length) { start(); return; }
      if (T.s <= 1.02) {
        T = { s: 1, x: 0, y: 0 };
        if (one && Math.abs(dx) > 48) { show(at + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); return; }
      }
      if (one && Math.abs(dx) < 8) { if (now - tap < 320) { T = T.s > 1 ? { s: 1, x: 0, y: 0 } : { s: 2.4, x: 0, y: 0 }; tap = 0; } else tap = now; }
      set(300);
    }
    pane.addEventListener('pointerup', up); pane.addEventListener('pointercancel', up);
  })();
  album(W.album);

  /* ---------- gift details, only when asked for ---------- */
  $('#giftBtn').addEventListener('click', function () {
    var b = $('#giftBox'), open = b.hidden; b.hidden = !open; this.setAttribute('aria-expanded', String(open)); this.textContent = open ? 'Itago ang detalye' : 'Tingnan ang detalye ng regalo';
    if (open && !b.children.length) {
      if (W.giftsAreSamples) b.appendChild(el('p', { class: 'fine', text: 'Halimbawa lamang ang mga numerong ito. Papalitan ng tunay na account ng ikakasal.' }));
      W.gifts.forEach(function (g) {
        var c = el('button', { type: 'button', class: 'line-btn', text: 'Kopyahin', 'aria-label': 'Kopyahin ang numero ng ' + g.bank });
        c.addEventListener('click', function () { K.copy(g.num.replace(/\s/g, '')).then(function () { K.toast('Nakopya na ang numero ng ' + g.bank + '.'); }, function () { K.toast(g.num); }); });
        var a = el('div', { class: 'acct' }, [el('b', { text: g.bank }), el('div', {}, [c]), el('span', {}, [el('span', { text: g.name }), el('br'), el('span', { class: 'num', text: g.num })])]);
        if (g.qr) a.appendChild(el('img', { src: g.qr, alt: 'QR ng ' + g.bank })); b.appendChild(a);
      });
      if (K.anim) G.from('#giftBox>*', { opacity: 0, y: 14, duration: .7, ease: K.ease.edit, stagger: .06 });
    }
    if (K.ST) K.ST.refresh();
  });

  tick(); setInterval(tick, 1000);

  /* ---------- scroll: titles unmask, photographs open, rules draw. Nothing else moves. ---------- */
  if (K.anim) document.addEventListener('casa:open', function once() {
    document.removeEventListener('casa:open', once);
    var E = K.ease;
    function unmask(n, t, r, b, l, dur, start, y) {                 // one mask, driven as numbers so every browser agrees
      var o = { k: 1 }; function paint() { n.style.clipPath = 'inset(' + (t * o.k) + '% ' + (r * o.k) + '% ' + (b * o.k) + '% ' + (l * o.k) + '%)'; if (y) n.style.transform = 'translateY(' + y * o.k + 'px)'; }
      paint(); G.to(o, { k: 0, duration: dur, ease: E.edit, onUpdate: paint, onComplete: function () { n.style.clipPath = ''; if (y) n.style.transform = ''; }, scrollTrigger: { trigger: n.parentNode, start: start } });
    }
    $$('main section h2').forEach(function (h) { if (!h.closest('.salamat,.bleed')) unmask(h, 0, 0, 100, 0, .9, 'top 80%', 24); });
    $$('.ph .im').forEach(function (n, i) { i % 2 ? unmask(n, 0, 0, 100, 0, 1.2, 'top 86%') : unmask(n, 100, 0, 0, 0, 1.2, 'top 86%'); });
    unmask($('.desk-pic img'), 0, 0, 100, 0, 1.3, 'top 84%');
    G.fromTo('.letter', { y: 70 }, { y: 0, duration: 1.2, ease: E.edit, scrollTrigger: { trigger: '.letter', start: 'top 92%' } });
    $$('[data-drift]').forEach(function (n) { G.fromTo(n, { yPercent: -2.6 }, { yPercent: 2.6, ease: 'none', scrollTrigger: { trigger: n.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } }); });
    $$('.ev').forEach(function (n) { G.fromTo(n, { '--draw': 0 }, { '--draw': 1, ease: 'none', scrollTrigger: { trigger: n, start: 'top 78%', end: 'bottom 62%', scrub: true } }); });
  });
  $('.cue').addEventListener('click', function (e) { e.preventDefault(); $('#liham').scrollIntoView({ behavior: K.reduced ? 'auto' : 'smooth' }); });
})();
