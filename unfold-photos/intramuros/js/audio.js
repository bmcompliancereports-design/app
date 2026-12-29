/* Sound. Music streams through one <audio>; door, latch and paper are short buffers.
   Nothing plays before the guest's own tap, and no failure here can hold up the invitation. */
(function () {
  'use strict';
  var K = window.Kit, A = K.W.audio, btn = K.$('#sound'), wave = K.$('#wave');
  var el = new Audio(), ctx = null, gain = null, fxGain = null, buf = {}, on = false, begun = false, raf = 0, pauseT = 0;
  var web = location.protocol !== 'file:';          // Web Audio cannot read files opened straight from disk
  el.loop = true; el.preload = 'none'; el.src = A.music; el.volume = web ? 1 : 0;

  function pref() { return K.store('casa_sound') !== 'off'; }
  function wake() {                                 // must run inside the tap
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!ctx && AC && web) {
      try {
        ctx = new AC(); gain = ctx.createGain(); gain.gain.value = 0; ctx.createMediaElementSource(el).connect(gain); gain.connect(ctx.destination);
        fxGain = ctx.createGain(); fxGain.gain.value = .5; fxGain.connect(ctx.destination);
        Object.keys(A.fx).forEach(function (k) {
          buf[k] = fetch(A.fx[k]).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (b) { return new Promise(function (y, n) { ctx.decodeAudioData(b, y, n); }); }).catch(function () { return null; });
        });
      } catch (e) { ctx = null; el.volume = 0; }
    }
    if (ctx && ctx.state !== 'running') ctx.resume().catch(function () {});
  }
  function fade(to, sec) {
    if (gain) { var t = ctx.currentTime, g = gain.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(to, t + sec); return; }
    cancelAnimationFrame(raf); var a = el.volume, t0 = performance.now();
    (function s() { var k = Math.min(1, (performance.now() - t0) / (sec * 1000)); el.volume = a + (to - a) * k; if (k < 1) raf = requestAnimationFrame(s); })();
  }
  function play(sec) {
    wake(); on = true; ui(); clearTimeout(pauseT);
    var p = el.play(); if (p) p.catch(function () { on = false; ui(); });
    fade(A.volume, sec);
  }
  function stop(sec) { on = false; ui(); fade(0, sec); pauseT = setTimeout(function () { if (!on) el.pause(); }, sec * 1000 + 40); }
  function fx(name, when) {
    if (!ctx || !pref() || !buf[name]) return;
    var t = ctx.currentTime + (when || 0);
    buf[name].then(function (b) { if (!b || ctx.currentTime > t + .25) return; var s = ctx.createBufferSource(); s.buffer = b; s.connect(fxGain); s.start(Math.max(t, ctx.currentTime)); });
  }
  el.addEventListener('error', function () { on = false; ui(); btn.hidden = true; });

  btn.addEventListener('click', function () { if (on) { K.store('casa_sound', 'off'); stop(1.2); } else { K.store('casa_sound', 'on'); play(1.2); } });
  document.addEventListener('visibilitychange', function () { if (!on) return; if (document.hidden) el.pause(); else { if (ctx) ctx.resume(); el.play().catch(function () {}); } });
  addEventListener('pagehide', function () { el.pause(); });

  /* the waveform is a drawn line that settles flat when the music rests */
  var amp = 0, tick = 0;
  function draw(t) {
    amp += ((on ? 1 : 0) - amp) * .07; var d = 'M2 ' + (10 + 0), x;
    for (x = 3; x <= 42; x += 1.5) { var env = Math.sin((x - 2) / 40 * Math.PI); d += 'L' + x + ' ' + (10 + amp * env * (Math.sin(x * .55 + t / 260) * 4.6 + Math.sin(x * .27 - t / 410) * 3)).toFixed(2); }
    wave.setAttribute('d', d);
    if (on || amp > .01) tick = requestAnimationFrame(draw); else { wave.setAttribute('d', 'M2 10H42'); tick = 0; }
  }
  function ui() {
    btn.setAttribute('aria-pressed', String(on)); btn.setAttribute('aria-label', on ? 'Patayin ang musika' : 'Patugtugin ang musika');
    if (K.reduced) wave.setAttribute('d', on ? 'M2 10Q7 2 12 10T22 10T32 10T42 10' : 'M2 10H42'); else if (!tick) tick = requestAnimationFrame(draw);
  }
  ui();
  window.Sound = {
    begin: function () { wake(); if (begun) return; begun = true; if (pref()) play(1.6); },
    fx: fx, state: function () { return { on: on, paused: el.paused, level: gain ? gain.gain.value : el.volume, t: el.currentTime, ctx: ctx && ctx.state, instances: 1 }; }
  };
})();
