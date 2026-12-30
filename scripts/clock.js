// Injected before any page script. Runs live until __freeze(), then time moves only when __step(ms) is called.
(() => {
  const rNow = performance.now.bind(performance), rRAF = window.requestAnimationFrame.bind(window), RD = Date;
  const d0 = RD.now(), n0 = rNow();
  let v = n0, frozen = false, id = 1, raf = new Map(), tm = new Map();
  performance.now = () => v;
  class VD extends RD { constructor(...a) { a.length ? super(...a) : super(d0 + v - n0); } static now() { return Math.round(d0 + v - n0); } }
  window.Date = VD;
  window.requestAnimationFrame = f => { raf.set(++id, f); return id; };
  window.cancelAnimationFrame = i => raf.delete(i);
  window.setTimeout = (f, d = 0, ...a) => { tm.set(++id, { f, a, at: v + Math.max(0, +d || 0) }); return id; };
  window.setInterval = (f, d = 0, ...a) => { d = Math.max(4, +d || 0); tm.set(++id, { f, a, at: v + d, every: d }); return id; };
  window.clearTimeout = window.clearInterval = i => tm.delete(i);
  const run = (f, a) => { try { typeof f === 'function' ? f(...a) : (0, eval)(f); } catch (e) { console.error(e); } };
  const pump = () => {
    for (let k = 0; k < 500; k++) {
      let b = null, bi; for (const [i, t] of tm) if (t.at <= v && (!b || t.at < b.at)) { b = t; bi = i; }
      if (!b) break; if (b.every) b.at = Math.max(b.at + b.every, v); else tm.delete(bi); run(b.f, b.a); if (b.every && b.at <= v) b.at = v + b.every;
    }
    const q = raf; raf = new Map(); for (const f of q.values()) run(f, [v]);
  };
  const seen = new WeakMap(), done = new WeakSet();
  const anims = dt => { for (const a of document.getAnimations()) {
    if (done.has(a)) continue;
    let t = seen.has(a) ? seen.get(a) + dt : (a.currentTime || 0);
    seen.set(a, t); if (a.playState === 'running') a.pause();
    const end = a.effect ? a.effect.getComputedTiming().endTime : Infinity;
    if (t >= end) { done.add(a); try { a.finish(); } catch (e) {} } else a.currentTime = t;
  } };
  const live = () => { if (frozen) return; v = rNow(); pump(); rRAF(live); }; rRAF(live);
  window.__freeze = () => { frozen = true; v = rNow(); anims(0); };
  window.__step = ms => { v += ms; anims(ms); pump(); anims(0); };
})();
