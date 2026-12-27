/* RSVP, greetings, guest pass and host desk.
   One small API with two backs: the shared database (W.rsvp.url set) or this device only (preview). */
(function () {
  'use strict';
  var K = window.Kit, $ = K.$, el = K.el, W = K.W, G = K.G, g = K.guest, live = !!(W.rsvp.url && W.rsvp.key);
  var STORE = 'casa_replies_v1';

  function rpc(fn, args) {
    var ac = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (ac) ac.abort(); }, 12000);
    return fetch(W.rsvp.url.replace(/\/$/, '') + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: W.rsvp.key }, body: JSON.stringify(args || {}), signal: ac ? ac.signal : undefined })
      .then(function (r) { return r.text().then(function (x) { var j = null; try { j = JSON.parse(x); } catch (e) {} if (!r.ok) { var er = new Error((j && j.message) || 'http ' + r.status); er.known = !!(j && j.message); throw er; } return j; }); })
      .then(function (v) { clearTimeout(t); return v; }, function (e) { clearTimeout(t); throw e; });
  }
  function local() { var a = K.store(STORE); return Array.isArray(a) ? a : []; }
  function myId() { return g.known ? g.code : 'link:' + (g.name || '').toLowerCase(); }
  var api = live ? {
    guest: function () { return g.code ? rpc('casa_guest', { p_code: g.code }) : Promise.resolve(null); },
    send: function (r) { return rpc('casa_reply', { p_code: g.code, p_attend: r.attend, p_companions: r.companions, p_diet: r.diet, p_message: r.message }); },
    greetings: function () { return rpc('casa_greetings', {}); }
  } : {
    guest: function () { var r = local().filter(function (x) { return x.id === myId(); })[0]; return Promise.resolve(r ? { name: g.known ? g.name : r.name, seats: g.seats, reply: r } : null); },
    send: function (r) {
      return new Promise(function (ok, no) {
        setTimeout(function () {
          if (r.attend === 'yes' && 1 + r.companions.length > g.seats) { var e = new Error('seats'); e.known = true; return no(e); }
          var a = local().filter(function (x) { return x.id !== r.id; }); a.push(r); K.store(STORE, a) ? ok(r) : no(new Error('storage'));
        }, 500);
      });
    },
    greetings: function () { return Promise.resolve(local().filter(function (r) { return r.message; }).reverse()); }
  };

  /* ---------- form ---------- */
  var form = $('#rsvpForm'), btn = $('#sendBtn'), name = $('#rName'), comps = $('#comps'), sending = false, phase = K.phase();
  $('#previewNote').hidden = live;
  function attend() { var r = $('[name=attend]:checked', form); return r ? r.value : ''; }
  function paint() {
    var by = $('#rsvpBy'), after = phase === 'after', locked = live && !g.known;
    $('#rsvpT').textContent = after ? 'Mag-iwan ng pagbati' : g.name ? 'Makakasama ba namin kayo, ' + g.name + '?' : 'Makakasama ba namin kayo?';
    by.textContent = locked ? 'Buksan po ang personal na link na ipinadala sa inyo upang makatugon.' : after ? 'Tapos na ang kasal, ngunit bukás pa ang aklat para sa inyong mensahe.' : 'Mangyaring tumugon bago ang ' + K.say(W.rsvpBy) + '.';
    $('#attF').hidden = after; $('#yesOnly').hidden = after || attend() !== 'yes';
    name.value = name.value || g.name; name.readOnly = g.known; btn.disabled = locked;
    $('#compF').hidden = g.seats < 2; seats();
  }
  function seats() {
    var n = comps.children.length, left = g.seats - 1 - n;
    $('#compL').textContent = g.seats + ' upuan ang nakalaan para sa inyo. Sino po ang inyong kasama?'; $('#addComp').hidden = left < 1;
    $('#addComp').textContent = n ? 'Magdagdag pa (' + left + ' natitira)' : 'Magdagdag ng kasama';
  }
  var cn = 0;
  function addComp(v) {
    if (comps.children.length >= g.seats - 1) return;
    var i = el('input', { id: 'comp' + (++cn), maxlength: 80, 'aria-label': 'Pangalan ng kasama', placeholder: 'Pangalan ng kasama' }), x = el('button', { type: 'button', text: 'Alisin' }), d = el('div', { class: 'comp' }, [i, x]);
    i.value = v || ''; x.addEventListener('click', function () { d.remove(); seats(); $('#addComp').focus(); }); comps.appendChild(d); seats(); return i;
  }
  $('#addComp').addEventListener('click', function () { var i = addComp(); if (i) i.focus(); });
  form.addEventListener('change', function (e) { if (e.target.name === 'attend') { $('#eAtt').textContent = ''; $('#yesOnly').hidden = attend() !== 'yes'; if (K.ST) K.ST.refresh(); } });
  name.addEventListener('input', function () { $('#eName').textContent = ''; name.removeAttribute('aria-invalid'); });

  function fill(r) {
    if (!r) return; name.value = g.known ? g.name : r.name || name.value; var a = $('[name=attend][value="' + r.attend + '"]', form); if (a) a.checked = true;
    comps.textContent = ''; (r.companions || []).forEach(addComp); $('#rDiet').value = r.diet || ''; $('#rMsg').value = r.message || '';
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault(); if (sending) return;
    var nm = name.value.replace(/\s+/g, ' ').trim(), at = phase === 'after' ? 'note' : attend(); $('#eSend').textContent = '';
    if (!nm) { $('#eName').textContent = 'Pakilagay po ang inyong pangalan.'; name.setAttribute('aria-invalid', 'true'); }
    if (!at) $('#eAtt').textContent = 'Pakipili po kung makakadalo kayo.';
    if (!nm || !at) { (nm ? $('[name=attend]', form) : name).focus(); return; }
    if (at === 'note' && !$('#rMsg').value.trim()) { $('#eSend').textContent = 'Pakisulat po ang inyong mensahe.'; $('#rMsg').focus(); return; }
    if (!g.known) { g.name = nm; }
    var r = { id: myId(), name: nm, attend: at, companions: at === 'yes' ? K.$$('input', comps).map(function (i) { return i.value.replace(/\s+/g, ' ').trim(); }).filter(Boolean) : [], diet: at === 'yes' ? $('#rDiet').value.trim() : '', message: $('#rMsg').value.trim(), at: new Date().toISOString() };
    sending = true; btn.disabled = true; $('span', btn).textContent = 'Ipinapadala…'; form.setAttribute('aria-busy', 'true');
    api.send(r).then(function () { g.reply = r; done(r, true); book(); }, function (er) {
      $('#eSend').textContent = /seats/.test(er.message) ? 'Hanggang ' + g.seats + ' upuan lamang po ang nakalaan. Pakibawasan ang mga kasama.' : /closed/.test(er.message) ? 'Sarado na po ang pagtugon. Mangyaring kausapin ang ikakasal.' : /code/.test(er.message) ? 'Hindi po namin makilala ang link na ito. Pakihingi muli sa ikakasal.' : 'Hindi po naipadala ang inyong tugon. Narito pa ang lahat ng isinulat ninyo; pakisubukan muli.';
    }).then(function () { sending = false; btn.disabled = false; $('span', btn).textContent = 'Ipadala ang Tugon'; form.removeAttribute('aria-busy'); });
  });

  /* ---------- only a saved reply reaches the envelope ---------- */
  function thanks(r) {
    $('#saT').textContent = 'Maraming salamat, ' + r.name + '.';
    $('#saP').textContent = r.attend === 'yes' ? 'Ikinalulugod naming makasama ' + (r.companions.length ? 'kayo' : 'ka') + ' sa isa sa pinakamahalagang araw ng aming buhay.' : r.attend === 'no' ? 'Hahanapin namin kayo roon, at dala namin ang inyong pagbati.' : 'Iingatan namin ang inyong mensahe.';
    $('#saD').textContent = (r.attend === 'yes' ? 1 + r.companions.length + ' upuan' + (r.companions.length ? ', kasama si ' + r.companions.join(', ') : '') + '. ' : '') + (live ? '' : 'Preview: sa device na ito lamang nakatala.');
    $('#passDl').hidden = r.attend !== 'yes';
  }
  function done(r, show) {
    thanks(r); var S = $('#sobre'), Z = $('#salamat');
    if (!show || !K.anim) { form.hidden = true; Z.hidden = false; if (show) Z.focus({ preventScroll: true }), Z.scrollIntoView({ block: 'center' }); if (K.ST) K.ST.refresh(); return; }
    var E = K.ease, box = $('.tugon-in'), h = form.offsetHeight; box.style.height = h + 'px'; S.hidden = false;
    G.set('.s-flap', { rotationX: 180, zIndex: 0 }); G.set('.s-card', { yPercent: -78, zIndex: 1, opacity: 0 }); G.set('.emboss', { opacity: 0, zIndex: 6 }); G.set(['.s-back', '.s-flap', '.s-front'], { opacity: 0 }); G.set('.s-front', { zIndex: 2 });
    G.timeline()
      .to(form, { scale: .62, opacity: 0, duration: .75, ease: E.arch, transformOrigin: '50% 50%' }, 0)
      .to(box, { height: 560, duration: .8, ease: E.arch, onComplete: function () { box.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }, .1)
      .to(['.s-back', '.s-flap', '.s-front', '.s-card'], { opacity: 1, duration: .4 }, .45)
      .add(function () { window.Sound && Sound.fx('paper'); }, 1.15)
      .to('.s-card', { yPercent: 0, duration: 1.05, ease: E.arch }, 1.2)
      .set('.s-flap', { zIndex: 5 }, 2.25)
      .to('.s-flap', { rotationX: 0, duration: .85, ease: E.arch }, 2.25)
      .to('.emboss', { opacity: 1, duration: .6 }, 3.0)
      .to(S, { opacity: 0, duration: .5 }, 4.3)
      .add(function () { S.hidden = true; form.hidden = true; G.set([form, S], { clearProps: 'all' }); box.style.height = ''; Z.hidden = false; Z.focus({ preventScroll: true }); G.from(Z, { opacity: 0, y: 18, duration: .8, ease: E.edit }); K.ST.refresh(); }, 4.8);
  }
  $('#editBtn').addEventListener('click', function () { $('#salamat').hidden = true; form.hidden = false; fill(g.reply); paint(); form.scrollIntoView({ block: 'start', behavior: K.reduced ? 'auto' : 'smooth' }); (g.known ? $('[name=attend]:checked', form) || $('#rMsg') : name).focus({ preventScroll: true }); if (K.ST) K.ST.refresh(); });

  /* ---------- greetings ---------- */
  function book() {
    api.greetings().then(function (a) { return a || []; }, function () { return []; }).then(function (a) {
      var w = $('#wall'); w.textContent = ''; if (!live) a = a.concat(W.greetings);
      $('#pagbati').hidden = !a.length;
      a.forEach(function (r) { w.appendChild(el('article', { class: 'wish' }, [el('q', { text: r.message }), el('b', { text: r.name })])); });
    });
  }

  /* ---------- guest pass: the same card, as a picture to keep ---------- */
  $('#passDl').addEventListener('click', function () {
    var r = g.reply, F = '"Bodoni Moda"', T = '"Cormorant Garamond"', B = '"EB Garamond"', paper = new Image();
    Promise.all(['100px ' + F, 'italic 40px ' + T, '40px ' + T, '30px ' + B].map(function (f) { return document.fonts.load(f); }).concat(new Promise(function (y) { paper.onload = paper.onerror = y; paper.src = 'assets/tex/paper.webp'; }))).then(function () {
      var c = document.createElement('canvas'), x = c.getContext('2d'), Wd = 1080, H = 1440; c.width = Wd; c.height = H;
      x.fillStyle = '#F5EFE3'; x.fillRect(0, 0, Wd, H); if (paper.naturalWidth) { x.fillStyle = x.createPattern(paper, 'repeat'); x.fillRect(0, 0, Wd, H); }
      x.strokeStyle = '#B59560'; x.lineWidth = 2; x.strokeRect(44, 44, Wd - 88, H - 88);
      function t(s, y, f, col) { x.font = f; x.fillStyle = col || '#392B23'; x.fillText(s, 110, y, Wd - 220); }
      t(K.bind.groom, 270, '150px ' + F); t('& ' + K.bind.bride, 420, '150px ' + F); t(K.bind.fulldate, 510, '44px ' + T);
      x.fillStyle = '#B59560'; x.fillRect(110, 575, Wd - 220, 2);
      t('Nakalaan para kay', 660, 'italic 40px ' + T, '#7A5F33'); t(r.name, 745, '78px ' + T); t(1 + r.companions.length + ' upuan', 805, '36px ' + B); if (r.companions.length) t('Kasama: ' + r.companions.join(', '), 855, '32px ' + B);
      x.fillStyle = '#B59560'; x.fillRect(110, 920, Wd - 220, 2);
      W.events.forEach(function (e, i) { t(e.name + ', ' + e.time + ' ' + e.part, 1005 + i * 130, '46px ' + T); t(e.venue + ', Intramuros', 1055 + i * 130, '34px ' + B); });
      t('Modern Filipiniana / Barong Tagalog', 1300, 'italic 38px ' + T, '#7A5F33');
      c.toBlob(function (b) { K.download(b, 'Paanyaya-' + r.name.replace(/[^\p{L}\p{N}]+/gu, '-') + '.png'); K.toast('Inihanda na ang inyong guest pass.'); }, 'image/png');
    });
  });

  /* ---------- host desk ---------- */
  var key = '', rows = [];
  function linkFor(c, n) { var u = new URL(location.href); u.hash = ''; u.search = ''; if (c) u.searchParams.set('g', c); else u.searchParams.set('to', n); return u.href; }
  function desk() {
    var yes = rows.filter(function (r) { return r.attend === 'yes'; }), heads = yes.reduce(function (s, r) { return s + 1 + (r.companions || []).length; }, 0), no = rows.filter(function (r) { return r.attend === 'no'; }).length, wait = rows.filter(function (r) { return !r.attend; }).length;
    $('#hTally').textContent = heads + ' dadalo mula sa ' + yes.length + ' tugon, ' + no + ' hindi makakadalo' + (live ? ', ' + wait + ' wala pang tugon' : '') + '.';
    var L = $('#hList'); L.textContent = ''; if (!rows.length) L.appendChild(el('li', { text: 'Wala pang tugon.' }));
    rows.forEach(function (r) {
      var a = el('span', { text: r.name }); if ((r.companions || []).length) a.appendChild(el('small', { text: 'Kasama: ' + r.companions.join(', ') })); if (r.diet) a.appendChild(el('small', { text: 'Pagkain: ' + r.diet }));
      L.appendChild(el('li', {}, [a, el('span', { text: r.attend === 'yes' ? 1 + (r.companions || []).length + (r.seats ? ' sa ' + r.seats : '') + ' upuan' : r.attend === 'no' ? 'Hindi' : r.attend === 'note' ? 'Mensahe' : 'Hinihintay' })]));
    });
    $('#hCsv').disabled = !rows.length; $('#hClear').hidden = live || !rows.length;
  }
  function pull() { return live ? rpc('casa_host_list', { p_key: key }).then(function (a) { rows = a || []; desk(); }) : (rows = local().slice().reverse(), desk(), Promise.resolve()); }
  $('#hSeatsF').hidden = !live; $('#hNote').textContent = live ? '' : 'Preview: mga tugon mula sa device na ito lamang. Makikita ng ikakasal ang lahat ng tugon kapag nakakonekta na ang database.';
  $('#hostBtn').addEventListener('click', function () { $('#hLink').hidden = true; if (live && !key) { $('#hKeyF').hidden = false; $('#hBody').hidden = true; } else pull().catch(function () { K.toast('Hindi makuha ang listahan. Pakisubukan muli.'); }); K.open($('#host'), this); });
  $('#hKeyF').addEventListener('submit', function (e) { e.preventDefault(); key = $('#hKey').value.trim(); $('#hErr').textContent = ''; pull().then(function () { $('#hKeyF').hidden = true; $('#hBody').hidden = false; $('#hKey').value = ''; }, function (er) { key = ''; $('#hErr').textContent = er.known ? 'Hindi tama ang susi.' : 'Walang koneksyon. Pakisubukan muli.'; }); });
  $('#hAdd').addEventListener('submit', function (e) {
    e.preventDefault(); var n = $('#hName').value.replace(/\s+/g, ' ').trim(); if (!n) { K.toast('Ilagay muna ang pangalan ng panauhin.'); $('#hName').focus(); return; }
    (live ? rpc('casa_host_add', { p_key: key, p_name: n, p_seats: +$('#hSeats').value || 1 }) : Promise.resolve(null)).then(function (c) {
      var u = linkFor(c, n), box = $('#hLink'); box.value = u; box.hidden = false; $('#hName').value = '';
      K.copy(u).then(function () { K.toast('Nakopya na ang link para kay ' + n + '.'); }, function () { box.select(); }); if (live) pull();
    }, function () { K.toast('Hindi nagawa ang link. Pakisubukan muli.'); });
  });
  $('#hCsv').addEventListener('click', function () {
    function cell(v) { v = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }
    var R = [['Pangalan', 'Tugon', 'Bilang', 'Mga kasama', 'Pagkain', 'Mensahe', 'Petsa']].concat(rows.map(function (r) { return [r.name, { yes: 'Dadalo', no: 'Hindi', note: 'Mensahe' }[r.attend] || 'Hinihintay', r.attend === 'yes' ? 1 + (r.companions || []).length : 0, (r.companions || []).join('; '), r.diet, r.message, r.at]; }));
    K.download(new Blob(['\ufeff' + R.map(function (r) { return r.map(cell).join(','); }).join('\r\n')], { type: 'text/csv;charset=utf-8' }), 'mga-panauhin.csv');
  });
  $('#hClear').addEventListener('click', function () { K.store(STORE, null); g.reply = null; pull(); book(); $('#salamat').hidden = true; form.hidden = false; form.reset(); comps.textContent = ''; paint(); K.toast('Nabura na sa device na ito.'); });

  /* ---------- start ---------- */
  document.addEventListener('casa:phase', function (e) { phase = e.detail; paint(); });
  phase = K.phase(); paint(); book();
  // Never greet a known guest as a stranger: the name waits for the list, then settles in. Remembered for the next visit.
  var gn = $('#guestName'), NAMES = 'casa_name_v1', wait = 0;
  function reveal() { clearTimeout(wait); gn.style.transition = 'opacity .7s ease'; gn.style.opacity = ''; }
  if (live && g.code) {
    var was = K.store(NAMES);
    if (was && was.code === g.code && was.name) { g.name = was.name; K.showGuest(); }
    else { gn.style.opacity = 0; wait = setTimeout(reveal, 5000); }
  }
  api.guest().then(function (r) {
    if (!r) { reveal(); if (live && g.code) K.toast('Hindi po namin makilala ang link na ito.'); return; }
    if (live) { g.known = true; } if (r.name) g.name = r.name; g.seats = r.seats || g.seats; K.showGuest(); reveal(); if (live) K.store(NAMES, { code: g.code, name: g.name }); name.value = g.name; paint();
    if (r.reply && r.reply.attend) { g.reply = { id: myId(), name: r.name, attend: r.reply.attend, companions: r.reply.companions || [], diet: r.reply.diet || '', message: r.reply.message || '' }; if (phase !== 'after') done(g.reply, false); }
  }, function () { reveal(); if (live) $('#eSend').textContent = 'Hindi makuha ang inyong paanyaya. Pakisuri ang koneksyon at i-refresh ang pahina.'; });
})();
