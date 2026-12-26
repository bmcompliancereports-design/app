/* Shared kit: dates, guest, monogram, eases, dialogs, toasts, copy, download. */
(function () {
  'use strict';
  var W = window.WEDDING, root = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var q = new URLSearchParams(location.search);
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var G = window.gsap, ST = window.ScrollTrigger;
  if (G && ST) G.registerPlugin(ST);

  function el(tag, attrs, kids) {
    var n = document.createElement(tag), k;
    for (k in attrs || {}) { if (k === 'text') n.textContent = attrs[k]; else n.setAttribute(k, attrs[k]); }
    (kids || []).forEach(function (c) { n.appendChild(c); });
    return n;
  }
  function store(k, v) {
    try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); return true; }
    catch (e) { return v === undefined ? null : false; }
  }

  /* cubic-bezier as a GSAP ease, so CSS and timelines share one motion language */
  function bez(x1, y1, x2, y2) {
    function f(a, b, t) { var u = 1 - t; return 3 * u * u * t * a + 3 * u * t * t * b + t * t * t; }
    return function (x) {
      if (x <= 0) return 0; if (x >= 1) return 1;
      var lo = 0, hi = 1, t = x, i;
      for (i = 0; i < 22; i++) { if (f(x1, x2, t) < x) lo = t; else hi = t; t = (lo + hi) / 2; }
      return f(y1, y2, t);
    };
  }
  var ease = { arch: bez(.65, 0, .25, 1), door: bez(.52, 0, .42, 1), edit: bez(.22, 1, .36, 1), micro: bez(.2, 0, 0, 1) };

  /* ---------- dates, always in Philippine time ---------- */
  var p = q.get('petsa');
  if (p && /^\d{4}-\d{2}-\d{2}$/.test(p) && !isNaN(new Date(p + 'T00:00:00+08:00'))) W.date = p;
  var MONTHS = ['Enero', 'Pebrero', 'Marso', 'Abril', 'Mayo', 'Hunyo', 'Hulyo', 'Agosto', 'Setyembre', 'Oktubre', 'Nobyembre', 'Disyembre'];
  var DAYS = ['Linggo', 'Lunes', 'Martes', 'Miyerkules', 'Huwebes', 'Biyernes', 'Sabado'];
  function say(iso) { var a = iso.split('-').map(Number); return a[2] + ' ' + MONTHS[a[1] - 1] + ' ' + a[0]; }
  var at = function (t) { return new Date(W.date + 'T' + t + ':00+08:00'); };
  var time = { day0: at('00:00'), start: at(W.start), end: at(W.end) };
  function phase(now) { now = now || Date.now(); return now < +time.day0 ? 'before' : now < +time.end ? 'day' : 'after'; }

  var bind = {
    groom: W.groom.short, bride: W.bride.short, groomFull: W.groom.full, brideFull: W.bride.full, groomParents: W.groom.parents, brideParents: W.bride.parents,
    gi: W.groom.short[0], bi: W.bride.short[0], date: say(W.date), fulldate: DAYS[new Date(W.date + 'T00:00:00Z').getUTCDay()] + ', ' + say(W.date)
  };
  $$('[data-b]').forEach(function (n) { n.textContent = bind[n.dataset.b]; });
  document.title = bind.groom + ' & ' + bind.bride + ' · ' + bind.date;
  $('#tag').textContent = W.hashtag;

  /* ---------- monogram: Bodoni capitals, the L passing over the C above and under it below ---------- */
  var L = 'M45 0V15H224V1485H45V1500H594V1485H415V15H724Q842 15 915 47Q988 79 1027 137Q1066 195 1080 275Q1094 355 1094 450H1110V0Z';
  var C = 'M771 -20Q568 -20 415 80Q262 179 177 353Q92 527 92 750Q92 973 177 1147Q262 1321 415 1420Q568 1520 771 1520Q872 1520 962 1484Q1052 1449 1118 1386L1233 1500H1247V1090H1232Q1230 1210 1167 1303Q1104 1395 1004 1447Q904 1498 791 1498Q661 1498 571 1434Q480 1369 426 1261Q371 1152 346 1019Q321 887 321 750Q321 614 346 481Q371 348 426 239Q480 131 571 66Q661 2 791 2Q894 2 978 34Q1062 66 1123 123Q1184 180 1217 254Q1251 327 1252 410H1267V0H1253L1147 123Q1081 57 985 18Q888 -20 771 -20Z';
  $$('svg[data-mono]').forEach(function (s, i) {
    s.setAttribute('viewBox', '60 -1790 1520 2010');
    if (W.groom.short[0] !== 'L' || W.bride.short[0] !== 'C') {      // other couples: live type until their own cypher is drawn
      s.innerHTML = '<text x="820" y="-300" text-anchor="middle" font-family="Bodoni Moda,serif" font-size="1100" stroke-width="12">' + bind.gi + bind.bi + '</text>'; return;
    }
    s.innerHTML = '<defs><clipPath id="cy' + i + '"><rect x="560" y="-500" width="560" height="760"/></clipPath></defs>' +
      '<path class="c" pathLength="1" vector-effect="non-scaling-stroke" transform="scale(1 -1)" d="' + C + '"/>' +
      '<path class="h" transform="translate(470 210) scale(1.22 -1.27)" d="' + L + '" style="stroke:var(--halo,#F5EFE3);fill:var(--halo,#F5EFE3)" stroke-width="44"/>' +
      '<path class="l" pathLength="1" vector-effect="non-scaling-stroke" transform="translate(470 210) scale(1.22 -1.27)" d="' + L + '"/>' +
      '<g class="u" clip-path="url(#cy' + i + ')"><path transform="scale(1 -1)" d="' + C + '" style="stroke:var(--halo,#F5EFE3);fill:var(--halo,#F5EFE3)" stroke-width="44"/><path transform="scale(1 -1)" vector-effect="non-scaling-stroke" d="' + C + '"/></g>';
  });

  /* ---------- guest: ?g=CODE (personal link) or ?to=Name (simple link) ---------- */
  var guest = { code: (q.get('g') || '').trim().toUpperCase().slice(0, 40), name: (q.get('to') || '').replace(/\s+/g, ' ').trim().slice(0, 80), seats: W.openLinkSeats, reply: null, known: false };
  function showGuest() {
    if (!guest.name) return;
    $('#guestName').textContent = guest.name; $('#letterGuest').textContent = guest.name;
  }
  if (!W.rsvp.url && guest.code) (W.previewGuests || []).forEach(function (g) { if (g.code === guest.code) { guest.name = g.name; guest.seats = g.seats; guest.known = true; } });
  showGuest();

  /* ---------- small services ---------- */
  var tt;
  function toast(m) { var t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('on'); }, 3600); }
  function copy(t) {
    if (navigator.clipboard && isSecureContext) return navigator.clipboard.writeText(t).catch(function () { return old(t); });
    return old(t);
  }
  function old(t) {
    return new Promise(function (ok, no) {
      var a = el('textarea', { style: 'position:fixed;top:0;opacity:0' }); a.value = t; a.readOnly = true;
      (layers[layers.length - 1] || document.body).appendChild(a); a.select(); a.setSelectionRange(0, 9999);
      var done = false; try { done = document.execCommand('copy'); } catch (e) {} a.remove(); done ? ok() : no();
    });
  }
  function download(blob, name) {
    var u = URL.createObjectURL(blob), a = el('a', { href: u, download: name }); document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 3000);
  }

  var layers = [];
  function open(l, from) { l._from = from || document.activeElement; l.hidden = false; layers.push(l); root.classList.add('locked'); $('[data-close]', l).focus({ preventScroll: true }); if (!reduced && l.animate) l.animate([{ opacity: 0 }, { opacity: 1 }], 280); }
  function close(l) { layers = layers.filter(function (x) { return x !== l; }); l.hidden = true; if (!layers.length) root.classList.remove('locked'); if (l._from) l._from.focus({ preventScroll: true }); }
  $$('.layer').forEach(function (l) { $('[data-close]', l).addEventListener('click', function () { close(l); }); });
  document.addEventListener('keydown', function (e) {
    var l = layers[layers.length - 1]; if (!l) return;
    if (e.key === 'Escape') close(l);
    if (e.key === 'Tab') {
      var f = $$('a[href],button,input,textarea', l).filter(function (n) { return n.offsetParent && !n.disabled; }), a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });

  window.Kit = { $: $, $$: $$, el: el, store: store, W: W, G: G, ST: ST, anim: !!(G && ST) && !reduced, reduced: reduced, ease: ease, time: time, phase: phase, say: say, bind: bind,
    guest: guest, showGuest: showGuest, toast: toast, copy: copy, download: download, open: open, close: close, root: root, mono: { L: L, C: C } };
})();
