(() => {
'use strict';
const C = window.CONFIG, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], root = document.documentElement;
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ease = t => 1 - Math.pow(1 - t, 3);
const RM = matchMedia('(prefers-reduced-motion:reduce)').matches; if (RM) root.classList.add('still');
const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const store = { get(k) { try { return JSON.parse(localStorage.getItem(C.ns + k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(C.ns + k, JSON.stringify(v)); } catch (e) {} }, del(k) { try { localStorage.removeItem(C.ns + k); } catch (e) {} } };
const qs = C.query, clean = (s, n) => (s || '').normalize('NFC').replace(/[\u0000-\u001f\u007f<>\u200b-\u200f\u2028-\u202e]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
const GUEST = clean(qs.get('guest'), 48), MAX = cl(parseInt(qs.get('seats'), 10) || C.seats.fallback, 1, C.seats.max), [A, B] = C.couple;
/* One phone can open several invitations, so each guest's reply is kept under that guest. */
const ME = 'row.' + GUEST.toLowerCase(), DRAFT = 'draft.' + GUEST.toLowerCase();
let L = qs.get('lang') || store.get('lang') || (/^(fil|tl)/i.test(navigator.language || '') ? 'fil' : 'en'); if (!C.text[L]) L = 'en';
const t = (k, v) => (C.text[L][k] || C.text.en[k] || k).replace(/\{(\w)\}/g, (m, x) => v && v[x] !== undefined ? v[x] : x === 'a' ? A : x === 'b' ? B : x === 'c' ? C.title : m), fill = s => (s[L] || s).replace(/\{a\}/g, A).replace(/\{b\}/g, B).replace(/\{c\}/g, C.title);
const seatsText = n => n === 1 ? t('n1') : t('nn', { n });
let toastT; const toast = m => { const e = $('#toast'); e.textContent = m; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2600); };
const save = (blob, name) => { const u = URL.createObjectURL(blob), a = mk('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); };
const uuid = () => crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
const HEX = Loom.RGB.map(c => `rgb(${c})`), NIGHT = `rgb(${C.pot.night})`, INK = HEX[1];
let mine = store.get(ME), others = [], shut = true;

/* ---------- the cloth ---------- */
const cv = $('#loom'); let W, wide, D, H0, HT, G = [], engine, scale = 1, vw = 0, vh = 0, fallback;
const guests = () => [...(C.sample ? C.guests : []), ...others].map(g => ({ ...g, key: g.name || 'Panauhin' + g.dye })).concat(mine ? [{ name: mine.name, dye: mine.dye, msg: mine.msg, key: mine.name, me: true }] : []);
function warp() {
  W = wide ? 150 : 112; const base = Draft.couple(W, A, B); H0 = base.reduce((a, b) => a + b.h, 0); G = guests();
  D = Draft.make(W, base.concat(...G.map(Draft.guest), [{ h: 40, kind: 'field' }]), A, B, true); HT = H0 + G.length * (Draft.ROW + Draft.GAP);
  if (engine) engine.cloth(D); else if (fallback) fallback.src = null;
  $('#cloth').style.setProperty('--ch', 100 + Math.min(G.length * 34, 460) + 'svh'); dirty = true;
}
function start() { engine = Loom.open(cv); if (!engine) fallback = cv.getContext('2d') || {}; }
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); engine = null; }); cv.addEventListener('webglcontextrestored', () => { engine = Loom.open(cv); if (engine) { engine.cloth(D); dirty = true; } });
const view = () => wide ? { cx: .55, F: .95, ti: .5, cw: 2, zf: 1.75 } : { cx: .585, F: 1.12, ti: .5, cw: .8, zf: 1.7 };
let P = 4, dirty = true, force = null, lift = 0, liftTo = -1, lastBeat = 0, swing = 0;
const box = (() => { const o = {}; return () => { o.run = $('#run'); o.cloth = $('#cloth'); const r = o.run.getBoundingClientRect(), c = o.cloth.getBoundingClientRect(); return { run: cl(-r.top / Math.max(1, r.height - vh)), cloth: cl(-c.top / Math.max(1, c.height - vh)), inCloth: c.top < vh * .5 && c.bottom > vh * .5, near: cl(1 - c.top / (vh * .22)), inRun: r.bottom > 0, see: r.bottom > 0 || (c.top < vh && c.bottom > 0) }; }; })();
function paint() {
  const v = view(), H = cv.height, w = cv.width, inRow = Math.max(0, P - H0), own = force && force.dye;
  const beat = Math.abs(Math.sin(P * .5)), dye = own || (P > H0 && G.length ? G[cl(Math.floor((P - H0) / (Draft.ROW + Draft.GAP)), 0, G.length - 1) | 0].dye : 3);
  if (engine) return engine.draw({ M: 2, P, K: w / vw, Q: dye, B: [v.cx, v.F, v.ti, v.cw], A: [v.zf, Math.sin(P * .26) * 1.02], U: .10 + .42 * beat, X: lift > .01 ? sel.y : -99, Y: lift });
  if (!fallback.drawImage) return; // no WebGL: the same cloth, seen flat
  if (!fallback.src) { const s = document.createElement('canvas'); s.width = D.W; s.height = D.H; s.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(Loom.flat(D)), D.W, D.H), 0, 0); fallback.src = s; }
  const th = Math.min(w * .84, H * .8) / D.W, fell = H * .55; fallback.fillStyle = NIGHT; fallback.fillRect(0, 0, w, H); fallback.save(); fallback.imageSmoothingEnabled = false; fallback.beginPath(); fallback.rect(0, fell, w, H); fallback.clip(); fallback.translate((w - th * D.W) / 2, fell + P * th); fallback.scale(1, -1); fallback.drawImage(fallback.src, 0, 0, th * D.W, th * D.H); fallback.restore();
}
/* If a phone cannot keep up, draw fewer pixels rather than fewer frames. */
let slow = 0, fast = 0, prev = 0;
function size(force) {
  const nw = innerWidth, nh = cv.clientHeight || innerHeight, was = wide; vh = innerHeight; if (!force && nw === vw && Math.abs(nh - (cv.nh || 0)) < 2) return; vw = nw; cv.nh = nh; wide = nw >= 900;
  const dp = Math.min(devicePixelRatio || 1, 2) * scale; cv.width = Math.round(nw * dp); cv.height = Math.round(nh * dp); if (was !== wide || !D) warp(); dirty = true;
}
let sel = { i: -1, y: 0 }, station = -1;
function tick(now) {
  requestAnimationFrame(tick); const dt = Math.min(60, now - prev); prev = now; const b = box();
  let to; if (force) { const k = cl((now - force.t) / force.d); to = P = mix(force.a, force.b, k); dirty = true; if (k >= 1) { const f = force; force = null; f.done && f.done(); } }
  else { to = RM ? (b.cloth > 0 || b.inCloth ? HT : H0) : b.cloth > 0 || b.inCloth ? mix(H0, HT, b.cloth) : mix(4, H0, cl(b.run * 1.02)); const gap = to - P; if (Math.abs(gap) > 220 || RM) P = to; else if (Math.abs(gap) > .01) P += gap * (1 - Math.pow(.86, dt / 16.7)); else P = to; }
  if (P !== swing) { if (Math.floor(P / 6.283 * 1) !== Math.floor(swing / 6.283 * 1) && b.see) knock(now); swing = P; dirty = true; }
  const lt = liftTo >= 0 ? 1 : 0; if (Math.abs(lift - lt) > .004) { lift += (lt - lift) * .16; dirty = true; }
  if (dirty && b.see) {
    dirty = false; paint();
    if (dt > 30 && now - lastPaint < 90) slow++; else fast++;
    if (slow > 14 && scale > .45) { scale *= .78; slow = fast = 0; size(true); } if (fast > 90) slow = fast = 0; lastPaint = now;
  }
  if (b.near !== nearWas) { nearWas = b.near; $('#read').style.opacity = $('.nav').style.opacity = b.near; }
  if (!shut && b.inRun && !RM) say(b.run); if (b.inCloth && !force) read(b.cloth);
}
let lastPaint = 0, nearWas = -1;

/* ---------- the day ---------- */
const stops = () => [{ d: GUEST || t('guest'), h: t('s0'), p: t('s0p') }, ...C.hours.map(h => ({ time: h.time, h: h[L][0], p: h[L][1] })), { d: t('day'), h: t('s9'), p: t('s9p') }];
function say(v) { const s = stops(), i = Math.min(s.length - 1, Math.floor(v * s.length * .9999)); $('#tip').classList.toggle('off', v > .02); if (i === station) return; station = i; const d = mk('div'); d.append(s[i].time ? mk('time', '', s[i].time) : mk('span', 'd', s[i].d), mk('h2', '', s[i].h), mk('p', '', s[i].p)); $('#say').replaceChildren(d); }

/* ---------- drag the shuttle: a sideways stroke weaves ---------- */
let sx = null; for (const st of $$('.stage')) {
  st.addEventListener('pointerdown', e => { if (!e.target.closest('button')) sx = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, on: false }; });
  st.addEventListener('pointermove', e => { if (!sx) return; const dx = e.clientX - sx.x; if (!sx.on && Math.abs(e.clientX - sx.x0) > 10 && Math.abs(e.clientX - sx.x0) > Math.abs(e.clientY - sx.y0)) { sx.on = true; try { st.setPointerCapture(e.pointerId); } catch (q) {} } if (sx.on) { scrollBy(0, Math.abs(dx) * 1.5); sx.x = e.clientX; } });
  const end = e => { if (sx && !sx.on && e.type === 'pointerup' && st.closest('#cloth') && Math.hypot(e.clientX - sx.x0, e.clientY - sx.y0) < 8) touch(e.clientX, e.clientY); sx = null; }; st.addEventListener('pointerup', end); st.addEventListener('pointercancel', () => sx = null);
}
/* Where on the cloth is this finger? The shader's camera, run backwards. */
function rowAt(x, y) { const v = view(), h = cv.clientHeight, qx = (x - vw / 2) / h, qy = -(y - h * v.cx) / h, c = Math.cos(v.ti), s = Math.sin(v.ti), dy = c * qy - s * v.F, dz = s * qy + c * v.F; if (dy > -.001) return -1; const k = -1 / dy, r = P + (dz * k - v.zf) / (v.cw / W); return r > P || Math.abs(qx * k) > v.cw / 2 ? -1 : r; }
function touch(x, y) { const r = rowAt(x, y); if (r < H0) return; pick(cl(Math.floor((r - H0) / (Draft.ROW + Draft.GAP)), 0, G.length - 1)); }

/* ---------- everyone's rows ---------- */
let held = 0;
function pick(i) { held = scrollY + 1; show(i); }
function read(v) { if (held) { if (Math.abs(scrollY + 1 - held) < 40) return; held = 0; } if (RM) { if (sel.i < 0) show(G.length - 1); return; } const i = Math.floor((mix(H0, HT, v) - H0 - 3) / (Draft.ROW + Draft.GAP)); show(i < 0 ? -1 : Math.min(i, G.length - 1)); }
function show(i, again) {
  if (i === sel.i && !again) return; sel = { i, y: i < 0 ? 0 : H0 + i * (Draft.ROW + Draft.GAP) }; liftTo = i; dirty = true; const r = $('#read'), g = G[i];
  if (!g) r.replaceChildren(mk('h2', '', t('cloth_h')), mk('p', '', t('cloth_p')));
  else { const words = g.name ? g.msg || t('nowords') : t('hidden'), h = mk('h2', '', words); r.replaceChildren(h, mk('p', '', g.name ? (g.me ? t('you', { g: g.name }) : g.name) : t('hiddenp'))); }
  $('#prev').disabled = i <= 0; $('#next').disabled = i >= G.length - 1;
}
const step = d => pick(cl(sel.i + d, 0, G.length - 1)); $('#prev').onclick = () => step(-1); $('#next').onclick = () => step(1);

/* ---------- the thread that keeps the invitation shut ---------- */
const gate = $('#gate'), rc = $('#rope'), rx = rc.getContext('2d'); let pull = 0, pulled = 0, grab = null, seam = 0, leaving = 0, dp = 1;
const bowR = (w, h) => Math.min(w * .235, h * .115, 128);
function wrap() {
  const w = innerWidth, h = innerHeight, tight = h < 700; seam = Math.round(h * (tight ? .47 : .5)); gate.style.setProperty('--seam', seam + 'px'); gate.style.setProperty('--wy', Math.round(Math.min(h * .12, 105) + bowR(w, h) * .28 + (tight ? 14 : 30)) + 'px');
  dp = Math.min(devicePixelRatio || 1, 2); const th = w >= 900 ? 5 : 4, TW = Math.ceil(w / th / 2) * 2, bar = $('#bar').offsetHeight, top = Math.ceil(seam / th), use = Math.floor((seam - bar) / th), low = Math.ceil((h - seam) / th);
  const pat = Math.round(use * (tight ? .17 : .24)), room = Math.ceil(bowR(w, h) * .78 / th), mid = use - pat - 6 - room, s = Math.min(Math.round(TW * .31), Math.floor(mid / 1.7)), e = { noEdge: true };
  const up = Draft.make(TW, [{ h: top - use, kind: 'field', ...e }, { h: pat, ...e }, { ...Draft.line(), ...e }, s < 14 ? { h: mid, kind: 'field', ...e } : { h: mid, word: Draft.art ? '\u0001' : C.mark || 'HABÍ', s, field: true, ...e }, { h: room, kind: 'field', ...e }, { ...Draft.line(), ...e }], A, B), hem = Math.round(low * .2);
  const dn = Draft.make(TW, [{ ...Draft.line(), ...e }, { h: low - 6 - hem, kind: 'field', ...e }, { ...Draft.line(), ...e }, { h: hem, ...e }], A, B);
  [['.top', up], ['.bot', dn]].forEach(([q, d]) => { const p = $('#gate ' + q), c = Loom.plate(d, d.W * th * dp, d.H * th * dp, th * dp); c.style.width = d.W * th + 'px'; const o = p.querySelector('canvas'); if (o) o.remove(); p.prepend(c); });
  rc.width = w * dp; rc.height = h * dp; rope();
}
function strand(pts, w, c, dark, shade = 1) {
  const path = (o = 0) => { rx.beginPath(); pts.forEach((p, i) => i ? rx.lineTo(p[0] + o, p[1] + o) : rx.moveTo(p[0] + o, p[1] + o)); }; rx.lineCap = rx.lineJoin = 'round';
  if (shade) { rx.strokeStyle = 'rgba(5,8,16,.42)'; rx.lineWidth = w * 1.1; path(w * .38); rx.stroke(); }
  rx.strokeStyle = dark; rx.lineWidth = w; path(); rx.stroke(); rx.strokeStyle = c; rx.lineWidth = w * .74; path(-w * .05); rx.stroke();
  let len = 0; rx.lineWidth = w * .17; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]); len += d; if (len < w * .5) continue; len = 0; const ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, k = w * .42; rx.strokeStyle = 'rgba(58,14,10,.55)'; rx.beginPath(); rx.moveTo(b[0] - uy * k - ux * k * .55, b[1] + ux * k - uy * k * .55); rx.lineTo(b[0] + uy * k + ux * k * .55, b[1] - ux * k + uy * k * .55); rx.stroke(); rx.strokeStyle = 'rgba(255,190,165,.32)'; rx.beginPath(); rx.moveTo(b[0] - uy * k * .5 + ux * k * .1, b[1] + ux * k * .5 + uy * k * .1); rx.lineTo(b[0] + uy * k * .5 + ux * k * .9, b[1] - ux * k * .5 + uy * k * .9); rx.stroke(); }
}
const bez = (a, b, c, d, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, v = 1 - u; return [0, 1].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]); });
function rope() {
  const w = innerWidth, h = innerHeight; rx.setTransform(dp, 0, 0, dp, 0, 0); rx.clearRect(0, 0, w, h); const R = bowR(w, h), T = Math.max(9, R * .13), [col, dk] = C.pot.rope, cx = w / 2, p = pull;
  if (leaving) { // the freed thread drops to the loom and becomes the first row
    const v = view(), c = Math.cos(v.ti), s = Math.sin(v.ti), fy = (v.F * (c - s * v.zf) / (s + c * v.zf) + v.cx) * (cv.clientHeight || h), k = cl((performance.now() - leaving) / 1500), e = k * k * (3 - 2 * k), y = mix(seam, fy, e), sag = Math.sin(k * 3.14) * 34, half = mix(w / 2 + 20, v.cw * .5 / (Math.hypot(1, v.zf)) * v.F * (cv.clientHeight || h) * 1.02, e); rx.globalAlpha = cl((1 - k) * 6); strand(bez([cx - half, y], [cx - half * .4, y + sag], [cx + half * .4, y + sag], [cx + half, y], 90), mix(T, 4, e), col, dk); rx.globalAlpha = 1; return;
  }
  const l1 = cl(1 - p * 1.75), l2 = cl(1 - (p - .42) * 1.9), y = seam, drop = Math.min(h * .12, 105), sag = p * 10;
  strand(bez([-20, y], [w * .25, y + sag], [w * .75, y + sag], [w + 20, y], 120), T, col, dk);
  const tail = (s, k) => { const x = cx + s * R * (.5 + (s > 0 ? Math.min(1, pulled / 60) * .75 : 0)), ey = y + drop * (s < 0 ? .86 : 1) + (s > 0 ? pulled : pulled * .15) + (1 - k) * drop * .5; return bez([cx, y], [cx + s * R * .25, y + drop * .3], [x + s * R * .12, mix(y, ey, .6)], [x + (s > 0 && grab ? grab.dx * .5 : 0), ey], 60); };
  const fade = cl((1 - p) * 7); rx.globalAlpha = fade; [[-1, l2], [1, l1]].forEach(([s, k]) => { const q = tail(s, k); strand(q, T, col, dk); const z = q[q.length - 1]; for (let i = -2; i <= 2; i++) strand(bez(z, [z[0] + i * 2, z[1] + T * .8], [z[0] + i * 3.4, z[1] + T * 1.4], [z[0] + i * 4, z[1] + T * 2.1], 8), T * .2, col, dk, 0); });
  [[-1, l2], [1, l1]].forEach(([s, k]) => { if (k < .02) return; const r = R * k; strand([...bez([cx, y], [cx + s * r * .5, y - r * .95], [cx + s * r * 1.5, y - r * .7], [cx + s * r * 1.28, y - r * .02], 34), ...bez([cx + s * r * 1.28, y - r * .02], [cx + s * r * 1.1, y + r * .5], [cx + s * r * .4, y + r * .28], [cx, y], 34).slice(1)], T, col, dk); });
  const kz = cl(1.25 - p * 1.1, 0, 1); for (let i = -1; i <= 1; i++) strand(bez([cx + i * T * .8 - 2, y - T * 1.35 * kz], [cx + i * T * .8 + T * .35, y - T * .6], [cx + i * T * .8 + T * .35, y + T * .6], [cx + i * T * .8 - 2, y + T * 1.35 * kz], 16), T * .92, col, dk, .6);
  rx.globalAlpha = 1;
}
let gr = 0; const loopGate = f => { cancelAnimationFrame(gr); const g = () => { if (f() !== false) gr = requestAnimationFrame(g); }; g(); };
function release(full) { const a = pull, z = pulled, t0 = performance.now(), d = full ? mix(850, 260, a) : 420; grab = null; loopGate(() => { const k = cl((performance.now() - t0) / d), e = full ? k * k * (3 - 2 * k) : ease(k); pull = mix(a, full ? 1 : 0, e); pulled = full ? z + e * 60 : mix(z, 0, e); rope(); if (k >= 1) { if (full) part(); return false; } }); }
let opened = false;
function untie() { if (opened) return; opened = true; play(true); if (RM) { pull = 1; part(); } else release(true); }
function part() {
  P = RM ? H0 : 0; leaving = RM ? 0 : performance.now(); if (RM) rc.remove(); gate.classList.add('open'); document.body.classList.remove('shut'); shut = false; scrollTo(0, 0); $('#open').remove();
  if (!RM) { loopGate(() => { rope(); return performance.now() - leaving < 1550 ? undefined : false; }); force = { a: 0, b: 4, t: performance.now() + 700, d: 1300 }; }
  setTimeout(() => { gate.remove(); }, RM ? 650 : 1800); station = -1;
}
const ob = $('#open');
ob.addEventListener('pointerdown', e => { if (opened) return; cancelAnimationFrame(gr); grab = { y: e.clientY, x: e.clientX, dx: 0, far: 0, t: performance.now() }; try { ob.setPointerCapture(e.pointerId); } catch (q) {} });
ob.addEventListener('pointermove', e => { if (!grab || opened) return; const d = Math.max(0, e.clientY - grab.y) + Math.abs(e.clientX - grab.x) * .35; grab.dx = e.clientX - grab.x; grab.far = Math.max(grab.far, d); pulled = Math.min(d, 190); pull = cl(d / 200) * .9; rope(); });
const up = e => { if (!grab || opened) return; const tap = grab.far < 8, far = pull > .3; if (tap || far) untie(); else release(false); }; ob.addEventListener('pointerup', up); ob.addEventListener('pointercancel', () => { if (grab && !opened) release(false); });
ob.addEventListener('click', e => { if (e.detail === 0 || !grab) untie(); }); ob.addEventListener('contextmenu', e => e.preventDefault());

/* ---------- sound ---------- */
let au, on = false, ac; const sb = $('#sound');
const mark = s => { on = s; sb.setAttribute('aria-pressed', s); sb.setAttribute('aria-label', t(s ? 'son' : 'soff')); };
function play(first) {
  if (!au) { au = new Audio(C.music); au.loop = true; au.preload = 'auto'; au.volume = 0; au.onerror = () => { au = null; mark(false); sb.setAttribute('aria-label', t('serr')); if (!first) toast(t('serr')); }; }
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) {}
  const a = au, q = a.play(); mark(true); const t0 = performance.now(), f = () => { if (!on || a !== au) return; const k = cl((performance.now() - t0) / 2400); a.volume = k * .62; if (k < 1) requestAnimationFrame(f); }; f();
  if (q) q.catch(() => { mark(false); if (first) addEventListener('click', () => { if (!on) play(); }, { once: true }); });
}
sb.onclick = () => { if (on) { au && au.pause(); mark(false); } else play(); };
document.addEventListener('visibilitychange', () => { if (!au || !on) return; document.hidden ? au.pause() : au.play().catch(() => mark(false)); });
/* The beater's wooden knock, very quiet, only while the music is on */
function knock(now, loud) { if (!on || !ac || ac.state !== 'running' || now - lastBeat < 130) return; lastBeat = now; const T = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(190, T); o.frequency.exponentialRampToValueAtTime(74, T + .07); g.gain.setValueAtTime(loud ? .16 : .05, T); g.gain.exponentialRampToValueAtTime(.0004, T + .13); o.connect(g).connect(ac.destination); o.start(T); o.stop(T + .15); }

/* ---------- the details ---------- */
const flatOf = (c, bands, th, opt = {}) => { const w = c.clientWidth * dp || 200, h = c.clientHeight * dp || 100, px = th * dp, TW = Math.ceil(w / px / 2) * 2, d = Draft.make(TW, bands(TW, Math.ceil(h / px)), opt.a || A, opt.b || B), s = Loom.plate(d, d.W * px, d.H * px, px); c.width = w; c.height = h; c.getContext('2d').drawImage(s, (w - s.width) / 2, 0); };
let dye = 1, seen = false;
function wear() {
  const d = C.dyes[dye], [n, a, b] = d[L]; $$('#dyes button').forEach((e, i) => { e.setAttribute('aria-pressed', i === dye); e.setAttribute('aria-label', C.dyes[i][L][0]); });
  $('#wear').replaceChildren(mk('p', 'big', n), mk('h4', '', t('terno')), mk('p', '', a), mk('h4', '', t('barong')), mk('p', '', b)); $('#bolt').setAttribute('aria-label', t('cloth', { c: n }));
  if (seen) flatOf($('#bolt'), (w, h) => { const ink = d.dye, e = { noEdge: true, warp: ink === 3 ? 6 : ink, weft: ink === 3 ? 3 : 3 }; const p = Math.round(h * .3); return [{ h: p, ...e }, { ...Draft.line(ink === 2 ? 1 : 2), ...e, weft: ink === 2 ? 1 : 2 }, { h: Math.round(h * .12), kind: 'field', ...e, weft: e.warp }, { ...Draft.line(), ...e, weft: ink === 2 ? 1 : 2 }, { h: h - p - 6 - Math.round(h * .12), ...e }]; }, 6);
}
C.dyes.forEach((d, i) => { const b = mk('button'); b.type = 'button'; b.style.setProperty('--c', HEX[d.dye]); b.onclick = () => { dye = i; wear(); }; $('#dyes').append(b); });
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); seen = true; wear(); } }, { rootMargin: '600px' }).observe($('.dress'));
const at = time => new Date(`${C.date}T${time}:00${C.tz}`), z = d => d.toISOString().replace(/[-:]|\.\d+/g, '');
function left() { const day = d => new Date(d).toLocaleDateString('en-CA', { timeZone: 'Asia/Manila' }), n = Math.round((new Date(C.date) - new Date(day(Date.now()))) / 864e5); $('#left').textContent = n > 1 ? t('left', { d: n }) : n === 1 ? t('left1') : n === 0 ? t('left0') : t('past'); }
$('#ics').onclick = () => { const f = s => s.replace(/([,;\\])/g, '\\$1'), l = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Habi//Invitation//EN', 'BEGIN:VEVENT', `UID:${C.slug}-${C.date}@invitation`, 'DTSTAMP:' + z(new Date()), 'DTSTART:' + z(at(C.start)), 'DTEND:' + z(at(C.end)), 'SUMMARY:' + f(C.title), 'LOCATION:' + f(`${C.venue.name}, ${C.venue.map}`), 'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:' + f(C.title), 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR']; save(new Blob([l.join('\r\n') + '\r\n'], { type: 'text/calendar' }), 'habi.ics'); toast(t('icsok')); };
$('#vname').textContent = C.venue.name; $('#map').href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(C.venue.map);
function faqs() {
  const open = $$('#faqs details').map(d => d.open), f = $('#faqs'); f.replaceChildren(...C.faqs.map(q => { const d = mk('details'), b = mk('div'); b.append(mk('p', '', fill(q[L][1]))); d.append(mk('summary', '', fill(q[L][0])), b); return d; }));
  if (!C.gifts.length) { [...f.children].forEach((e, i) => e.open = !!open[i]); return; } const d = mk('details'), b = mk('div'); d.append(mk('summary', '', t('gifts')), b); b.append(mk('p', '', mine ? t('giftopen') : t('giftp')));
  if (mine) C.gifts.forEach(g => { const e = mk('button', 'gift'), s = mk('span', '', fill(g.to)); e.type = 'button'; e.append(s, mk('b', '', g.value)); e.onclick = async () => { try { await navigator.clipboard.writeText(g.value); toast(t('copied')); } catch (q) { toast(t('nocopy')); } }; b.append(e); }); f.append(d); [...f.children].forEach((e, i) => e.open = !!open[i]);
}

/* Photos weave in row by row the first time they are seen */
const figs = $$('[data-ph]'); figs.forEach(f => { const p = (C.photos || {})[f.dataset.ph]; if (!p) { f.remove(); return; } const i = mk('img'), u = n => `assets/photos/${p.src}-${n}.jpg`; i.loading = 'lazy'; i.decoding = 'async'; i.width = p.w; i.height = p.h; i.sizes = f.classList.contains('full') ? '(min-width:900px) 100vw, 190vw' : '(min-width:900px) 46vw, 100vw'; i.srcset = `${u('s')} ${p.w > p.h ? 1350 : 900}w, ${u('l')} ${p.w > p.h ? 2000 : 1360}w`; i.src = u('s'); f.append(i, mk('figcaption', '')); });
if (C.house) { $('.worn').remove(); root.classList.add('solo'); }
const phIO = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; phIO.unobserve(e.target); const i = e.target.querySelector('img'), go = () => { e.target.classList.add('in'); setTimeout(() => e.target.classList.add('set'), 1700); }; i.complete && i.naturalWidth ? go() : (i.onload = go, i.onerror = () => e.target.remove()); }), { threshold: .18 }); figs.forEach(f => f.isConnected && phIO.observe(f));
const captions = () => figs.forEach(f => { if (!f.isConnected) return; const p = C.photos[f.dataset.ph][L]; f.firstChild.alt = fill(p[0]); f.lastChild.textContent = p[1] ? fill(p[1]) : ''; });

/* ---------- the reply ---------- */
const form = $('#form'); let seats = MAX, sending = false, rowDye = C.rowDyes[0].dye;
async function rpc(fn, body) { const k = new AbortController(), to = setTimeout(() => k.abort(), 12000); try { const r = await fetch(`${C.api.url}/rest/v1/rpc/${fn}`, { method: 'POST', signal: k.signal, headers: { apikey: C.api.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_event: C.slug, ...body }) }); if (!r.ok) throw new Error(r.status); return await r.json(); } finally { clearTimeout(to); } }
const going = () => { const e = form.elements.going.value; return e === '' ? null : e === '1'; };
C.rowDyes.forEach((d, i) => { const l = mk('label'), r = mk('input'), s = mk('span'); r.type = 'radio'; r.name = 'dye'; r.value = d.dye; r.checked = !i; s.append(mk('canvas'), mk('em', '')); l.append(r, s); $('#fdye div').append(l); r.onchange = () => { rowDye = d.dye; keep(); }; });
let swT; function swatches() { clearTimeout(swT); swT = setTimeout(() => { const key = clean(form.elements.name.value, 48) || 'Guest'; $$('#fdye canvas').forEach((c, i) => flatOf(c, (w, h) => [{ h, kind: 'row', weft: C.rowDyes[i].dye, a: key, b: key, noEdge: true }], 3)); }, 180); }
function draw() { $('#seats').textContent = seats; $('#less').disabled = seats <= 1; $('#more').disabled = seats >= MAX; $('#cap').textContent = MAX === 1 ? t('cap1') : t('cap', { n: MAX }); $('#only').hidden = going() === false; $('#count').textContent = t('left_c', { n: 140 - $('#msg').value.length }); $('#send').textContent = t(sending ? 'sending' : mine ? 'change' : 'send'); }
const keep = () => { store.set(DRAFT, { name: $('#fname').value, going: going(), seats, diet: $('#diet').value, msg: $('#msg').value, dye: rowDye }); draw(); };
$('#less').onclick = () => { seats = Math.max(1, seats - 1); keep(); }; $('#more').onclick = () => { seats = Math.min(MAX, seats + 1); keep(); };
form.addEventListener('input', e => { if (e.target.id === 'fname') { bad('#ename', '#fname'); swatches(); } if (e.target.name === 'going') bad('#egoing'); keep(); });
const bad = (e, f, m = '') => { $(e).textContent = m; if (f) m ? $(f).setAttribute('aria-invalid', 'true') : $(f).removeAttribute('aria-invalid'); };
function restore() { const s = store.get(DRAFT) || mine || {}; $('#fname').value = s.name || GUEST; if (s.going === true || s.going === false) form.elements.going.value = s.going ? '1' : '0'; seats = cl(s.seats || MAX, 1, MAX); $('#diet').value = s.diet || ''; $('#msg').value = s.msg || ''; const i = C.rowDyes.findIndex(d => d.dye === s.dye); if (i > 0) { rowDye = s.dye; form.elements.dye[i].checked = true; } }
form.addEventListener('submit', async e => {
  e.preventDefault(); if (sending) return; const name = clean($('#fname').value, 48), go = going(); bad('#esend'); bad('#ename', '#fname', name ? '' : t('ename')); bad('#egoing', null, go === null ? t('egoing') : '');
  if (!name || go === null) { const f = name ? form.elements.going[0] : $('#fname'); f.focus({ preventScroll: true }); f.closest('.f,fieldset').scrollIntoView({ block: 'center', behavior: RM ? 'auto' : 'smooth' }); return; }
  const token = (mine && mine.token) || store.get('token.' + ME) || uuid(); store.set('token.' + ME, token); const next = { token, name, going: go, seats: go ? seats : 0, diet: go ? clean($('#diet').value, 80) : '', dye: rowDye, msg: clean($('#msg').value, 140) };
  sending = true; $('#send').disabled = true; draw(); let r; try { r = C.preview ? await new Promise(k => setTimeout(k, 900, 'ok')) : await rpc('loom_reply', { p_token: token, p_name: next.name, p_going: go, p_seats: next.seats, p_diet: next.diet, p_dye: next.dye, p_msg: next.msg }); } catch (q) { r = 'net'; } sending = false; $('#send').disabled = false;
  if (r !== 'ok') { bad('#esend', null, t(r === 'busy' ? 'ebusy' : 'enet')); draw(); return; }
  mine = next; store.set(ME, mine); store.del(DRAFT); document.activeElement && document.activeElement.blur(); draw(); faqs(); warp(); await card(); throwRow();
});
/* Your own row goes in: the shuttle crosses with your colour, then the beater sets it. */
function throwRow() {
  const c = $('#cloth'); scrollTo({ top: c.offsetTop + c.offsetHeight - innerHeight - 1, behavior: 'instant' }); held = scrollY + 1; const i = G.length - 1; if (RM) { show(i, true); return; }
  show(-1, true); $('#read').replaceChildren(mk('h2', '', t('sending'))); force = { a: HT - Draft.ROW - Draft.GAP, b: HT, t: performance.now() + 350, d: 3200, dye: mine.dye, done() { knock(performance.now(), true); held = scrollY + 1; show(i, true); } };
}

/* ---------- the card ---------- */
let cardBlob = null; const codeOf = m => 'HB-' + m.token.replace(/-/g, '').slice(0, 4).toUpperCase() + '-' + m.token.slice(-4).toUpperCase();
async function card() {
  const s = $('#card'); s.hidden = !mine; $('#clear').hidden = !mine; if (!mine) return; const m = mine; $('#ch').textContent = t(m.going ? 'done' : 'donen', { g: m.name }); $('#cp').textContent = t(m.going ? 'cardp' : 'cardn'); $('#save').hidden = $('#cimg').hidden = !m.going; if (!m.going) return;
  try { await Promise.all(['500 80px "Familjen Grotesk"', '600 40px "Familjen Grotesk"', '400 30px "Martian Mono"'].map(f => document.fonts.load(f, 'Aña'))); } catch (e) {}
  const c = document.createElement('canvas'), w = 1080, h = 1920; c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = NIGHT; x.fillRect(0, 0, w, h); const X = 60, Y = 60, CW = 960, CH = 1800, tooth = 24;
  x.save(); x.beginPath(); x.moveTo(X, Y); x.lineTo(X + CW, Y); x.lineTo(X + CW, Y + CH - tooth); for (let i = 0; i < CW / tooth; i++) x.lineTo(X + CW - (i + .5) * tooth, i % 2 ? Y + CH - tooth : Y + CH), x.lineTo(X + CW - (i + 1) * tooth, Y + CH - tooth); x.closePath(); x.clip(); x.fillStyle = '#F4EFE6'; x.fillRect(X, Y, CW, CH);
  const th = 8, TW = CW / th, tl = [...Draft.lines(A, TW, 26), ...Draft.lines(B, TW, 26)], tags = tl.map(word => ({ h: Math.floor(78 / tl.length), word, s: Math.min(26, Math.floor(78 / tl.length * .66)), field: true })), d = Draft.make(TW, [{ h: 20 }, Draft.line(), ...tags, { h: 4, kind: 'field' }, Draft.line(), { h: 14, kind: 'row', weft: m.dye, a: m.name, b: m.name }, Draft.line()], A, B); x.drawImage(Loom.plate(d, CW, d.H * th, th), X, Y);
  let y = Y + d.H * th + 84; const L0 = X + 60; x.fillStyle = INK; x.textBaseline = 'alphabetic'; x.font = '600 36px "Familjen Grotesk"'; x.fillText(t('admit'), L0, y); let fs = 104; const wrapT = () => { x.font = `500 ${fs}px "Familjen Grotesk"`; x.letterSpacing = -fs * .035 + 'px'; const o = []; let l = ''; for (const q of m.name.split(' ')) { const n = l ? l + ' ' + q : q; if (x.measureText(n).width > CW - 120 && l) { o.push(l); l = q; } else l = n; } o.push(l); return o; }; let ls = wrapT(); while ((ls.length > 2 || ls.some(l => x.measureText(l).width > CW - 120)) && fs > 34) { fs -= 4; ls = wrapT(); }
  y += fs + 6; ls.forEach((l, i) => { x.fillText(l, L0, y + i * fs); }); x.letterSpacing = '0px';
  const q = qrcode(0, 'M'); qrcode.stringToBytes = qrcode.stringToBytesFuncs ? qrcode.stringToBytesFuncs['UTF-8'] || qrcode.stringToBytes : qrcode.stringToBytes; q.addData(`HABI|${codeOf(m)}|${m.name}|${m.seats}|${C.date}`); q.make(); const n = q.getModuleCount(), cell = Math.floor(400 / n), qs0 = cell * n, qx = X + CW - 60 - qs0, qy = Y + CH - tooth - 64 - qs0; x.fillStyle = INK; for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) x.fillRect(qx + k * cell, qy + r * cell, cell, cell);
  x.font = '500 58px "Familjen Grotesk"'; x.letterSpacing = '-1.5px'; x.fillText(seatsText(m.seats), L0, qy + 48); x.letterSpacing = '0px'; x.font = '400 33px "Familjen Grotesk"'; const dd = t('day').split(', '); [dd[0] + ',', dd[1], C.start, '', C.venue.name, ...C.venue.map.split(', ').map((s, i, a) => i < a.length - 1 ? s + ',' : s)].forEach((l, i) => x.fillText(l, L0, qy + 112 + i * 38)); x.font = '400 26px "Martian Mono"'; x.fillStyle = C.pot.text; x.fillText(codeOf(m), L0, qy + qs0 - 2); x.restore();
  cardBlob = await new Promise(r => c.toBlob(r, 'image/png')); const im = $('#cimg'); if (im.src) URL.revokeObjectURL(im.src); im.src = URL.createObjectURL(cardBlob); im.alt = t('cardalt', { g: m.name, n: seatsText(m.seats) });
}
$('#save').onclick = async () => { if (!cardBlob) return; const f = new File([cardBlob], 'habi-card.png', { type: 'image/png' }); if (/iP(hone|ad|od)/.test(navigator.userAgent) && navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch (e) {} return; } save(cardBlob, 'habi-card.png'); toast(t('saved')); };
$('#edit').onclick = () => { $('#form').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); };
$('#clear').onclick = () => { store.del(ME); store.del(DRAFT); store.del('token.' + ME); mine = null; form.reset(); rowDye = C.rowDyes[0].dye; restore(); draw(); faqs(); warp(); card(); sel.i = -2; toast(t('cleared')); };

/* ---------- the hosts ---------- */
const desk = $('#desk'), body = $('#dbody'); let pass = '', rows = [], demo = false;
const sampleDesk = () => { demo = true; rows = [...(C.preview && mine ? [{ ...mine, id: 'me', shown: true }] : []), ...C.guests.map((g, i) => ({ ...g, id: i, going: i !== 3, seats: i === 3 ? 0 : [2, 1, 2, 0, 1, 6][i], diet: i === 1 ? 'Shellfish' : '', shown: i < 4 }))]; $('#dpass').hidden = true; body.hidden = false; table(); };
$('#host').onclick = () => { desk.showModal(); if (C.preview) return sampleDesk(); if (location.hash !== '#host') $('#pw').focus(); }; $('#dx').onclick = () => desk.close(); desk.addEventListener('close', () => { pass = ''; rows = []; $('#pw').value = ''; body.hidden = true; $('#dpass').hidden = false; bad('#dpe'); });
$('#dpass').onsubmit = e => { e.preventDefault(); pass = $('#pw').value.trim(); if (pass) load(); }; $('#peek').onclick = sampleDesk;
async function load() { demo = false; $('#dpass').hidden = true; body.hidden = false; body.replaceChildren(...[1, 2, 3, 4].map(() => mk('div', 'sk'))); let r; try { r = await rpc('loom_desk', { p_pass: pass }); } catch (e) { r = { state: 'hnet' }; } if (!desk.open) return; if (r.state !== 'ok') { $('#dpass').hidden = false; body.hidden = true; bad('#dpe', null, t(r.state)); return; } rows = r.rows; table(); }
function table(q = '') {
  const yes = rows.filter(r => r.going), s = mk('div', 'stats'); [[yes.length, 'hy'], [rows.length - yes.length, 'hn'], [yes.reduce((a, r) => a + r.seats, 0), 'hs']].forEach(([n, k]) => { const d = mk('div'); d.append(mk('b', '', n), mk('span', '', t(k))); s.append(d); });
  const f = mk('label', 'f'), i = mk('input'), list = mk('div'), a = mk('div', 'acts'); i.type = 'search'; f.append(mk('span', '', t('find')), i); i.oninput = () => fillRows(i.value);
  const c = mk('button', 'btn', t('csv')); c.type = 'button'; c.onclick = () => { const e = v => { let x = String(v ?? ''); if (/^[=+\-@\t]/.test(x)) x = "'" + x; return '"' + x.replace(/"/g, '""') + '"'; }; save(new Blob(['\ufeff' + [['Name', 'Coming', 'Seats', 'Cannot eat', 'Words', 'Shown in cloth'], ...rows.map(r => [r.name, r.going ? 'Yes' : 'No', r.seats, r.diet, r.msg, r.shown ? 'Yes' : 'No'])].map(l => l.map(e).join(',')).join('\r\n')], { type: 'text/csv' }), 'habi-guests.csv'); }; a.append(c); if (!demo) { const rf = mk('button', 'btn', t('refresh')); rf.type = 'button'; rf.onclick = load; a.append(rf); }
  body.replaceChildren(...(demo ? [mk('p', 'note', t('hsample'))] : []), s, ...(rows.length ? [f, list, a] : [mk('p', '', t('none')), a])); fillRows('');
  function fillRows(v) { const w = v.trim().toLowerCase(), hit = rows.filter(r => r.name.toLowerCase().includes(w)); list.replaceChildren(...hit.map(r => { const g = mk('div', 'g'), h = mk('h3'), k = mk('i'); k.style.setProperty('--c', HEX[r.dye]); h.append(k, r.name); g.append(h, mk('p', '', r.going ? `${t('hy')}, ${seatsText(r.seats)}` : t('hn'))); if (r.diet) g.append(mk('p', '', `${t('cant')}: ${r.diet}`)); if (r.msg) { g.append(mk('p', '', r.msg)); const l = mk('label', 'tog'), x = mk('input'); x.type = 'checkbox'; x.checked = r.shown; l.append(x, t('show')); g.append(l); x.onchange = async () => { const v = x.checked; if (!demo) { x.disabled = true; let o; try { o = await rpc('loom_show', { p_pass: pass, p_id: r.id, p_on: v }); } catch (e) { o = 'net'; } x.disabled = false; if (o !== 'ok') { x.checked = !v; toast(t(o === 'wait' ? 'wait' : 'hnet')); return; } } r.shown = v; }; } return g; }), ...(hit.length ? [] : [mk('p', '', t('nof'))])); }
}

/* ---------- a name of your own ---------- */
if (C.mark) { const m = $('.mark'); m.replaceChildren(mk('span', 'nm', C.title), mk('span', 'ini', C.mark)); m.setAttribute('aria-label', C.title); m.classList.toggle('long', C.title.length > 34); }
/* A logo given as a picture is read onto the thread grid and woven into the gate. If it cannot be read, the initials stay. */
if (C.logo_url) { const i = new Image(); i.crossOrigin = 'anonymous'; i.referrerPolicy = 'no-referrer'; i.onload = () => {
  const nw = i.naturalWidth || 200, nh = i.naturalHeight || 200, k = 480 / Math.max(nw, nh), c = document.createElement('canvas'), w = c.width = Math.max(1, Math.round(nw * k)), h = c.height = Math.max(1, Math.round(nh * k)), x = c.getContext('2d', { willReadFrequently: true }); let D; try { x.drawImage(i, 0, 0, w, h); D = x.getImageData(0, 0, w, h).data; } catch (e) { return; }
  const o = [0, (w - 1) * 4, (h - 1) * w * 4, (w * h - 1) * 4], solid = o.every(p => D[p + 3] > 200), M = new Uint8Array(w * h); let n = 0, x0 = w, x1 = 0, y0 = h, y1 = 0;
  for (let y = 0; y < h; y++) for (let q = 0; q < w; q++) { const p = (y * w + q) * 4; if (D[p + 3] > 120 && (!solid || Math.hypot(D[p] - D[0], D[p + 1] - D[1], D[p + 2] - D[2]) > 90)) { M[y * w + q] = 1; n++; x0 = Math.min(x0, q); x1 = Math.max(x1, q); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1; if (n < 60 || n / (bw * bh) > .93) return;
  Draft.art = s => { const H = Math.max(6, Math.round(s * 1.3)), W2 = Math.max(4, Math.round(H * bw / bh)), P = new Uint8Array(W2 * H); for (let y = 0; y < H; y++) for (let q = 0; q < W2; q++) { let a = 0, t = 0; for (let v = Math.floor(y0 + y * bh / H); v < y0 + (y + 1) * bh / H; v++) for (let u = Math.floor(x0 + q * bw / W2); u < x0 + (q + 1) * bw / W2; u++) { a += M[v * w + u] || 0; t++; } P[y * W2 + q] = a / t > .42 ? 1 : 0; } return { w: W2, H, up: Math.round((H - s) / 2), P }; };
  const s = mk('span', 'logo'), v = i.cloneNode(); v.alt = ''; s.append(v); $('.mark').prepend(s); $('.mark').classList.add('pic'); if ($('#open') && !opened) wrap();
}; i.src = C.logo_url; }

/* ---------- the studio bar, and weaving your own names ---------- */
const Studio = (() => {
  const el = $('#studio'), d = $('#tryd'), made = $('#made'); let gone = false, on = false; try { gone = sessionStorage.getItem('habi_bar') === '0'; } catch (e) {}
  if (!C.studio.show || C.clean) { el.remove(); d.remove(); made.remove(); return { at() {}, speak() {} }; }
  el.hidden = made.hidden = false; const to = f => { const u = new URL(C.studio.intake); if (C.preview) u.searchParams.set('names', C.title); if (C.accent) u.searchParams.set('accent', C.accent.slice(1)); if (C.logo_url || C.query.get('logo')) u.searchParams.set('logo', C.logo_url || C.mark); if (C.currency) u.searchParams.set('currency', C.currency); u.searchParams.set('from', f); return u.href; };
  $('#s-go').href = to('habi-bar'); made.href = to('habi-footer');
  const small = () => innerWidth < 900, typing = () => { const a = document.activeElement; return small() && a && a.matches('input:not([type=radio]),textarea'); }, rp = $('#reply'), replying = () => { const r = rp.getBoundingClientRect(); return small() && r.top < innerHeight * .7 && r.bottom > innerHeight * .4; };
  function at() { const v = !gone && !shut && scrollY > 60 && !typing() && !replying(), mini = $('#run').getBoundingClientRect().bottom > innerHeight * .6; if (el.classList.contains('mini') !== mini) el.classList.toggle('mini', mini); if (v === on) return; on = v; el.classList.toggle('on', v); el.inert = !v; root.classList.toggle('barred', v); }
  addEventListener('scroll', at, { passive: true }); addEventListener('resize', at); ['focusin', 'focusout'].forEach(n => document.addEventListener(n, () => setTimeout(at, 60)));
  $('#s-x').onclick = () => { gone = true; try { sessionStorage.setItem('habi_bar', '0'); } catch (e) {} at(); };
  const HUES = [['#1a2744', 'Indigo', 'Indigo'], ['#0f4d3a', 'Forest', 'Gubat'], ['#5c101c', 'Wine', 'Alak'], ['#4a1d52', 'Plum', 'Duhat'], ['#5a3216', 'Cacao', 'Kakaw'], ['#26272b', 'Charcoal', 'Uling']]; let hue = C.accent || HUES[0][0], pt;
  const a = $('#try-a'), b = $('#try-b'), g = $('#try-g'), own = $('#try-own'), er = $('#try-e'), one = s => Dye.tidy(s, 40), both = () => [one(a.value), one(b.value)].filter(Boolean);
  HUES.forEach(h => { const l = mk('label'), i = mk('input'), s = mk('i'); i.type = 'radio'; i.name = 'hue'; i.value = h[0]; s.style.background = `rgb(${Dye.pot(h[0]).rgb[1]})`; i.onchange = () => { hue = own.value = h[0]; paintTry(0); }; l.append(i, s); $('#hues').append(l); });
  own.oninput = () => { hue = own.value; paintTry(90); }; [a, b].forEach(i => i.addEventListener('input', () => { er.textContent = ''; paintTry(130); }));
  /* The swatch is woven by the same loom as the page, so what they see here is what their guests get. */
  function paintTry(ms) { clearTimeout(pt); $$('#hues input').forEach(i => { i.checked = i.value === hue; }); pt = setTimeout(() => { if (!d.open) return; let th = 3 * Math.min(devicePixelRatio || 1, 2); const n = both(), p = n.length === 1 ? Dye.names(new URLSearchParams({ brand: n[0], kind: 'event' })).pair : n.length ? n : C.couple, c = $('#try-c'), k = Math.min(devicePixelRatio || 1, 2), w = Math.round(c.clientWidth * k), h = Math.round(c.clientHeight * k), e = { noEdge: true }; let TW, H, s, W1; for (let i = 0; i < 2; i++) { TW = Math.ceil(w / th / 2) * 2; H = Math.ceil(h / th); s = Math.round(H * .2); W1 = [...Draft.lines(p[0], TW, s), ...Draft.lines(p[1], TW, s)]; if (W1.length < 3) break; th = 2 * k; } /* long names: finer thread */ const used = Math.round(H * (W1.length > 2 ? .68 : .56)), pat = Math.floor((H - used - 6) / 2);
    const D2 = Draft.make(TW, [{ h: pat, ...e }, { ...Draft.line(), ...e }, ...W1.map(word => ({ h: Math.floor(used / W1.length), word, s: Math.min(s, Math.floor(used / W1.length * .66)), field: true, ...e })), { ...Draft.line(), ...e }, { h: H - pat - 6 - W1.length * Math.floor(used / W1.length), ...e }], p[0], p[1]), o = Loom.plate(D2, D2.W * th, D2.H * th, th, Dye.pot(hue)); c.width = w; c.height = h; c.getContext('2d').drawImage(o, (w - o.width) / 2, 0); }, ms); }
  function link() { const n = both(); if (!n.length) { er.textContent = t('try_e'); a.focus(); return ''; } const u = new URL(location.pathname, location.origin), p = u.searchParams; p.set('brand', n.join(' & ')); if (n.length === 1 && /[&+]|\s(and|at)\s/i.test(n[0])) p.set('kind', 'event'); if (hue !== HUES[0][0]) p.set('accent', hue.slice(1)); const w = Dye.tidy(g.value, 48); if (w) { p.set('guest', w); p.set('seats', MAX); } if (C.currency) p.set('currency', C.currency); if (L !== 'en') p.set('lang', L); return u.href; }
  const show = () => { if (C.preview) { a.value = C.house ? C.title : A; b.value = C.house ? '' : B; } g.value = GUEST; own.value = hue; er.textContent = ''; d.showModal(); root.style.overflow = 'hidden'; paintTry(0); if (!C.preview) a.focus({ preventScroll: true }); }; $('#s-try').onclick = show;
  $('#try-x').onclick = () => d.close(); d.addEventListener('close', () => { root.style.overflow = ''; });
  $('#tryf').onsubmit = e => { e.preventDefault(); const u = link(); if (u) location.assign(u); };
  $('#try-copy').onclick = async e => { const u = link(), z = e.currentTarget; if (!u) return; try { await navigator.clipboard.writeText(u); z.textContent = t('try_ok'); } catch (x) { prompt(t('try_copy'), u); } setTimeout(() => { z.textContent = t('try_copy'); }, 2200); };
  return { at, speak() { ['#s-x', '#try-x'].forEach((q, i) => $(q).setAttribute('aria-label', t(i ? 'close' : 'bar_x'))); $('#try-c').setAttribute('aria-label', t('try_alt')); $$('#hues input').forEach((i, n) => i.setAttribute('aria-label', HUES[n][L === 'fil' ? 2 : 1])); } };
})();

/* ---------- language ---------- */
function speak() {
  root.lang = L; document.title = t('title'); $$('[data-t]').forEach(e => e.textContent = t(e.dataset.t)); $$('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === L)); $('.lang').setAttribute('aria-label', t('lang')); mark(on); Studio.speak();
  $('#gname') && ($('#gname').textContent = GUEST || t('guest'), $('#gseats').textContent = seatsText(MAX)); $('#open') && $('#open').setAttribute('aria-label', t('gate', { g: GUEST || t('guest'), n: seatsText(MAX) }));
  $('#tip').textContent = t('drag'); $('#lt').textContent = t('s0'); $('#lp').textContent = t('s0p'); $('#hours').replaceChildren(...C.hours.map(h => { const l = mk('li'), d = mk('div'); d.append(mk('b', '', h[L][0]), mk('p', '', h[L][1])); l.append(mk('time', '', h.time), d); return l; }));
  $('#less').setAttribute('aria-label', t('less')); $('#more').setAttribute('aria-label', t('more')); $('#prev').setAttribute('aria-label', t('prev')); $('#next').setAttribute('aria-label', t('next')); $('#dx').setAttribute('aria-label', t('close')); $$('#fdye em').forEach((e, i) => { e.style.fontStyle = 'normal'; e.textContent = C.rowDyes[i][L]; });
  if (!C.sample) $('#fs').hidden = true; $('#kept').textContent = C.preview ? t('kept') : ''; ['#ename', '#egoing', '#esend', '#dpe'].forEach(e => bad(e)); $('#fname').removeAttribute('aria-invalid'); station = -1; left(); captions(); faqs(); wear(); draw(); card(); show(sel.i, true); if (desk.open && !body.hidden) table();
}
$$('.lang button').forEach(b => b.onclick = () => { L = b.dataset.lang; store.set('lang', L); speak(); });

/* ---------- begin ---------- */
history.scrollRestoration = 'manual'; restore(); start(); size(true); wrap(); speak(); swatches(); requestAnimationFrame(tick);
document.fonts.ready.then(() => { if (mine) card(); });
let rs; addEventListener('resize', () => { size(); clearTimeout(rs); rs = setTimeout(() => { if ($('#open') && !opened && innerWidth !== rc.width / dp) wrap(); else if ($('#open') && !opened) wrap(); if (seen) wear(); swatches(); }, 180); });
if (!C.preview) rpc('loom_cloth', { p_token: mine ? mine.token : null }).then(r => { others = (r || []).filter(x => !x.mine); if (others.length && !force) { warp(); show(sel.i, true); } }).catch(() => {});
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const el = $(a.getAttribute('href')); if (!el) return; e.preventDefault(); if (shut) untie(); const y = el.id === 'run' ? 0 : el.getBoundingClientRect().top + scrollY - (el.id === 'reply' ? 0 : 0); setTimeout(() => { scrollTo({ top: y, behavior: 'instant' }); el.tabIndex = -1; el.focus({ preventScroll: true }); }, 0); }));
window.__habi = { get P() { return P; }, get scale() { return scale; }, get H0() { return H0; }, get HT() { return HT; }, W: () => W, rowAt, get G() { return G; } };
})();
