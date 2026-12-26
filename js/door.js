/* The house: two narra doors with real hinges, a sala behind them, and a camera that walks in.
   Doors open outward, towards the guest, the way they do when someone inside opens them for you. */
(function () {
  'use strict';
  var K = window.Kit, $ = K.$, G = K.G, casa = $('#casa'), stage = $('#stage'), world = $('#world');
  var P = 1300, ROOM = -500, CARD = { x: .4995, y: .4144, w: .1215, h: .1235 };
  var S = { a: 0, cam: 0, lit: 0, sheen: 130, mask: 0 }, end = 1500, tl = null, opened = false;
  var leafL = $('#leafL'), leafR = $('#leafR'), spill = $('#spill'), dusk = $('#dusk'), hero = $('#hero'), pic = $('#heroPic'), mono = $('#heroMono');
  var past = [leafL, leafR, $('.wl'), $('.wr'), spill];
  var shades = { f: K.$$('.front .shade'), b: K.$$('.back .shade') };

  /* ---------- every capiz pane is its own shell: 80 crops, none repeated ---------- */
  var atlas = new Image();
  function rng(s) { return function () { s = s * 16807 % 2147483647; return s / 2147483647; }; }
  function pane(cv, set, mirror) {
    var w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!w) return;
    cv.width = w * d; cv.height = h * d;
    var x = cv.getContext('2d'), r = rng(71 + set * 13), m = Math.max(1.5, Math.min(w * .017, h * .03)), fr = m * 1.9, pw = (w - fr * 2 + m) / 5, ph = (h - fr * 2 + m) / 4, i, j;
    x.scale(d, d); x.fillStyle = '#21110b'; x.fillRect(0, 0, w, h);
    for (j = 0; j < 4; j++) for (i = 0; i < 5; i++) {
      var n = set * 20 + j * 5 + i, sx = n % 10 * 128, sy = Math.floor(n / 10) * 128, c = mirror ? 4 - i : i;
      var X = fr + c * pw, Y = fr + j * ph, pwI = pw - m, phI = ph - m, turn = Math.floor(r() * 4), g;
      x.save(); x.beginPath(); x.rect(X, Y, pwI, phI); x.clip(); x.translate(X + pwI / 2, Y + phI / 2); x.rotate(turn * Math.PI / 2);
      var big = Math.max(pwI, phI) / 2 + .5; x.drawImage(atlas, sx + 2, sy + 2, 124, 124, -big, -big, big * 2, big * 2); x.restore();
      // daylight comes from the sala: strongest near the seam, a little uneven from shell to shell
      var inner = set % 2 ? i / 4 : 1 - i / 4, vert = set < 2 ? j / 3 : 1 - j / 3;
      var dim = inner * .16 + (1 - vert) * .07 + r() * .09; if (mirror) dim += .05;
      x.globalCompositeOperation = 'multiply'; x.fillStyle = '#FCEFD6'; x.fillRect(X, Y, pwI, phI); x.globalCompositeOperation = 'source-over'; x.fillStyle = 'rgba(84,48,24,' + dim.toFixed(3) + ')'; x.fillRect(X, Y, pwI, phI);
      g = x.createLinearGradient(X, Y, X + pwI * .3, Y + phI * .34); g.addColorStop(0, 'rgba(30,14,6,.5)'); g.addColorStop(.45, 'rgba(30,14,6,.1)'); g.addColorStop(1, 'rgba(30,14,6,0)'); x.fillStyle = g; x.fillRect(X, Y, pwI, phI);
      x.strokeStyle = 'rgba(18,8,4,.75)'; x.lineWidth = 1; x.strokeRect(X + .5, Y + .5, pwI - 1, phI - 1);
      x.fillStyle = 'rgba(255,244,216,.34)'; x.fillRect(X + 1, Y + phI - 1.6, pwI - 2, .8);
      x.fillStyle = 'rgba(133,88,62,.5)'; x.fillRect(X - .6, Y + phI + .3, pwI + 1.2, .7); x.fillRect(X + pwI + .3, Y, .7, phI);
    }
    x.strokeStyle = 'rgba(0,0,0,.8)'; x.strokeRect(.5, .5, w - 1, h - 1); x.strokeStyle = 'rgba(148,102,74,.45)'; x.strokeRect(1.8, 1.8, w - 3.6, h - 3.6);
  }
  function panes() {
    if (!atlas.naturalWidth || opened) return;
    [[leafL, 0], [leafR, 1]].forEach(function (q) {
      [['.u', 0], ['.d', 2]].forEach(function (v) { pane($('.front ' + v[0], q[0]), q[1] + v[1], false); pane($('.back ' + v[0], q[0]), q[1] + v[1], true); });
    });
  }
  atlas.onload = panes; atlas.src = 'assets/tex/capiz.webp';

  /* ---------- fit the sala so it always fills the doorway and lands on the card ---------- */
  function fit() {
    var vw = casa.clientWidth, vh = casa.clientHeight, dw = leafL.offsetWidth * 2, H = 1.7 * vh, c, s, need = 0;
    for (c = 0; c < 1250; c += 50) { s = P / (P - ROOM - c); need = Math.max(need, Math.min(vw, dw * P / (P - c)) / s); }
    H = Math.max(H, need * 1.03 / .8); var Wd = H * .8, st = casa.style;
    st.setProperty('--sw', Wd + 'px'); st.setProperty('--sh', H + 'px'); st.setProperty('--sx', vw / 2 - CARD.x * Wd + 'px'); st.setProperty('--sy', vh / 2 - CARD.y * H + 'px');
    s = 1.16 * Math.max(vw / (CARD.w * Wd), vh / (CARD.h * H)); end = P - ROOM - P / s;
    panes(); draw();
  }
  function draw() {
    var a = S.a, k = Math.min(1, a / 102);
    world.style.transform = 'translateZ(' + S.cam.toFixed(2) + 'px)';
    leafL.style.transform = 'rotateY(' + -a.toFixed(3) + 'deg)'; leafR.style.transform = 'rotateY(' + a.toFixed(3) + 'deg)';
    past.forEach(function (n, i) { n.style.visibility = S.cam + (i < 2 ? leafL.offsetWidth * Math.sin(Math.min(90, a) * Math.PI / 180) : 0) > 1240 ? 'hidden' : ''; });   // already behind the camera
    shades.f.forEach(function (n) { n.style.opacity = (Math.sin(Math.min(90, a) * Math.PI / 180) * .72).toFixed(3); });   // turned away from the light
    shades.b.forEach(function (n) { n.style.opacity = (.62 - .5 * k).toFixed(3); });                                       // turning into it
    dusk.style.opacity = (.78 * (1 - S.lit)).toFixed(3);
    spill.style.opacity = (Math.sin(Math.min(1, k * 1.15) * Math.PI) * .5 * Math.max(.25, S.lit)).toFixed(3);
    casa.style.setProperty('--sheen', S.sheen + '%');
    if (S.mask) pic.style.clipPath = 'inset(' + S.mask * 44 + '% ' + S.mask * 46 + '%)'; else pic.style.clipPath = '';
  }
  fit(); addEventListener('resize', function () { if (!opened) fit(); });
  if (document.fonts) document.fonts.ready.then(function () { if (!opened) fit(); });

  /* ---------- closed state ---------- */
  var rest = [$('#main'), $('#wakas')];
  function shut() { rest.forEach(function (n) { n.inert = true; }); K.root.classList.add('closed'); scrollTo(0, 0); }
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  shut();
  function finish() {
    if (opened) return; opened = true; casa.hidden = true; $('#skipBtn').hidden = true;
    rest.forEach(function (n) { n.inert = false; }); K.root.classList.remove('closed');
    $('#main').focus({ preventScroll: true }); if (K.ST) K.ST.refresh();
    document.dispatchEvent(new Event('casa:open'));
  }

  function open() {
    if (tl || opened) return;                                       // one opening per tap, however many taps
    tl = true; $('#openBtn').disabled = true; $('#openBtn').classList.add('down');
    window.Sound && Sound.begin();
    if (!K.anim) { if (K.reduced && casa.animate) casa.animate([{ opacity: 1 }, { opacity: 0 }], 400).onfinish = finish; else finish(); return; }
    Sound.fx('latch', .18); Sound.fx('door', 1.3);
    var lines = K.$$('.hero-t .ln>span'), E = K.ease, c = mono.querySelectorAll('.c,.l'), rev = mono.querySelectorAll('.h,.u');
    S.mask = 1; G.set(pic, { autoAlpha: 0 }); G.set(lines, { yPercent: 118 }); G.set('.cue', { autoAlpha: 0 });
    G.set(mono, { opacity: 1 }); G.set(c, { strokeDasharray: 1, strokeDashoffset: 1, strokeWidth: 1.3 }); G.set(rev, { opacity: 0 });
    G.set('#hero .hero-t', { zIndex: 1 });
    $('#skipBtn').hidden = false;
    var at = S.a > 1;                                                // doors already ajar from a drag
    tl = G.timeline({ onUpdate: draw })
      .to(S, { sheen: -30, duration: .45, ease: 'none' }, .2)
      .to('.cover .ln>span,.cover .when>span,.cover .kasal>span', { yPercent: -112, opacity: 0, duration: .6, ease: E.micro, stagger: .03 }, .65)
      .to('.cover .para,.cover .stationery', { opacity: 0, duration: .45, ease: E.micro }, .65)
      .set('#cover', { display: 'none' }, 1.36)
      .to(S, { a: 102, duration: 2.15, ease: at ? E.edit : E.door }, 1.25)
      .to(S, { lit: 1, duration: 1.75, ease: 'sine.inOut' }, 1.8)
      .to(S, { cam: function () { return end; }, duration: 1.45, ease: E.arch }, 3.1)
      .to('#kard', { opacity: 1, duration: .5, ease: 'none' }, 3.75)
      .to(casa, { opacity: 0, duration: .3, ease: 'none' }, 4.5)
      .to(c, { strokeDashoffset: 0, duration: 1.0, ease: 'sine.inOut', stagger: .08 }, 4.45)
      .to(rev, { opacity: 1, duration: .25, stagger: .05 }, 5.3)
      .to(mono, { opacity: 0, duration: .5, ease: E.micro }, 5.75)
      .set(pic, { autoAlpha: 1 }, 5.6)
      .to(S, { mask: 0, duration: 1.35, ease: E.arch }, 5.55)
      .to(lines.slice(0, 2), { yPercent: 0, duration: .85, ease: E.edit, stagger: .12 }, 6.2)
      .to(lines.slice(2), { yPercent: 0, duration: .7, ease: E.edit, stagger: .08 }, 6.8)
      .to('.cue', { autoAlpha: 1, duration: .5 }, 7.0)
      .add(finish, 7.05)
      .set([pic, lines, '.cue'], { clearProps: 'all' }, 7.55);
    window.__tl = tl;
  }
  $('#openBtn').addEventListener('click', open);
  $('#skipBtn').addEventListener('click', function () { if (tl && tl.progress) { tl.progress(1, false); finish(); } });
  $('#replayBtn').addEventListener('click', function () {
    scrollTo(0, 0); opened = false; if (tl && tl.kill) tl.kill(); tl = null; S.a = S.cam = S.lit = S.mask = 0; S.sheen = 130;
    if (G) { G.set([casa, '#cover', '.cover *', '#kard'], { clearProps: 'opacity,transform,display,visibility' }); G.set(mono, { opacity: 0 }); }
    casa.hidden = false; $('#openBtn').disabled = false; $('#openBtn').classList.remove('down'); shut(); fit(); $('#openBtn').focus({ preventScroll: true });
  });

  /* ---------- drag a door: heavy at first, falls back if let go early ---------- */
  var x0 = null;
  stage.addEventListener('pointerdown', function (e) { if (tl || !K.anim) return; x0 = e.clientX; stage.setPointerCapture(e.pointerId); G.killTweensOf(S); });
  stage.addEventListener('pointermove', function (e) { if (x0 === null) return; S.a = 34 * (1 - Math.exp(-Math.abs(e.clientX - x0) / 190)); S.lit = S.a / 60; draw(); });
  ['pointerup', 'pointercancel'].forEach(function (n) {
    stage.addEventListener(n, function (e) {
      if (x0 === null) return; x0 = null;
      if (n === 'pointerup' && S.a > 15) open(); else G.to(S, { a: 0, lit: 0, duration: .9, ease: K.ease.edit, onUpdate: draw });
    });
  });
  window.Door = { state: S, draw: draw };
})();
