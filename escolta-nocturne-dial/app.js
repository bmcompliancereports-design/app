(() => {
'use strict';
const C = window.INVITE, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const cl = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const RM = matchMedia('(prefers-reduced-motion:reduce)').matches, DPR = Math.min(devicePixelRatio || 1, 2);
const hm = m => String(m / 60 | 0).padStart(2, '0') + ':' + String(Math.round(m % 60)).padStart(2, '0');
const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const store = { get(k) { try { return JSON.parse(localStorage.getItem(C.ns + k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(C.ns + k, JSON.stringify(v)); } catch (e) {} }, del(k) { try { localStorage.removeItem(C.ns + k); } catch (e) {} } };
const qs = C.query, J = C.tint;
const GUEST = (qs.get('guest') || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 48);
const MAX = cl(parseInt(qs.get('seats'), 10) || C.seats.fallback, 1, C.seats.max);
let L = qs.get('lang') || store.get('lang') || (/^(fil|tl)/i.test(navigator.language || '') ? 'fil' : 'en'); if (!C.text[L]) L = 'en';
const t = (k, v) => C.fill(C.text[L][k] || C.text.en[k] || k, v);
const slug = C.title.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'invitation';
const onLang = [];
let toastT; const toast = m => { const e = $('#toast'); e.textContent = m; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2400); };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function save(blob, name) { const u = URL.createObjectURL(blob), a = mk('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); }

/* ---------- brass, painted once and reused by the doors, dial, seat knob and ticket ---------- */
const STOPS = [[0, '#F4E0B4'], [.055, '#E9D1A2'], [.115, '#A78449'], [.17, '#C9A96E'], [.25, '#8A6B39'], [.38, '#C2A063'], [.5, '#9A7A44'], [.62, '#C2A063'], [.75, '#8A6B39'], [.83, '#C9A96E'], [.885, '#A78449'], [.945, '#E9D1A2'], [1, '#F4E0B4']];
function brass(x, cx, cy, r) {
  let g; if (x.createConicGradient) { g = x.createConicGradient(-Math.PI / 2, cx, cy); STOPS.forEach(s => g.addColorStop(s[0], s[1])); } else { g = x.createLinearGradient(cx - r, cy - r, cx + r, cy + r); STOPS.forEach(s => g.addColorStop(s[0], s[1])); }
  x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.lineWidth = 1;
  for (let i = 1; i < r; i += 1.2) { x.strokeStyle = Math.random() > .5 ? `rgba(255,244,214,${Math.random() * .13})` : `rgba(48,32,8,${Math.random() * .15})`; x.beginPath(); x.arc(cx, cy, i, 0, 7); x.stroke(); }
}
const ring = (x, cx, cy, r, w, c) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke(); };
const cut = (x, s, px, py, lift) => { x.fillStyle = 'rgba(255,243,212,.6)'; x.fillText(s, px, py + lift); x.fillStyle = '#211808'; x.fillText(s, px, py); };
function fit(x, s, max, size, min) { do { x.font = size + 'px Federo,sans-serif'; if (x.measureText(s).width <= max) break; size -= 1; } while (size > min); return size; }

/* ---------- the couple's crest: jade enamel in a brass ring ---------- */
let logo = null;
function medal(x, cx, cy, r) {
  x.save(); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = r * .3; x.shadowOffsetY = r * .08; x.fillStyle = '#0D0D0F'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.shadowColor = 'transparent'; brass(x, cx, cy, r * .95); x.fillStyle = logo ? '#F2ECE1' : J('#13362F'); x.beginPath(); x.arc(cx, cy, r * .78, 0, 7); x.fill();
  if (logo) { x.clip(); const k = r * 1.08 / Math.max(logo.naturalWidth || 1, logo.naturalHeight || 1), w = logo.naturalWidth * k, h = logo.naturalHeight * k; x.drawImage(logo, cx - w / 2, cy - h / 2, w, h); }
  else { x.fillStyle = '#F2ECE1'; x.textAlign = 'center'; x.textBaseline = 'middle'; const f = fit(x, C.mark, r * 1.12, r * .86, 6); x.font = f + 'px Federo,sans-serif'; x.fillText(C.mark, cx, cy + r * .04); }
  x.restore();
}
{ const s = $$('.g-title span'); C.doors.forEach((d, i) => { s[i].textContent = d; }); $('.g-title').style.setProperty('--gs', Math.min(1, 8.6 / Math.max(...C.doors.join(' ').split(' ').map(w => w.length))).toFixed(3)); }

/* ---------- doors ---------- */
const Gate = (() => {
  const el = $('#gate'), knob = $('#knob'); let open = false;
  function paint() {
    if (open) return; const w = innerWidth, h = el.clientHeight, land = w > h * 1.4 && h < 480, r = land ? h * .4 : Math.min(w * .375, h * (h < 700 ? .21 : .235), 230), cy = land ? h / 2 : h * (h < 700 ? .475 : .515);
    el.style.setProperty('--cy', cy + 'px'); el.style.setProperty('--r', r + 'px');
    const c = canvas(w * DPR, h * DPR), x = c.getContext('2d'); x.scale(DPR, DPR); const cx = w / 2;
    const g = x.createRadialGradient(cx, cy, r * .6, cx, cy, Math.max(w, h) * .75); g.addColorStop(0, J('#256C5A')); g.addColorStop(.42, J('#17483D')); g.addColorStop(1, J('#0B211C')); x.fillStyle = g; x.fillRect(0, 0, w, h);
    const far = Math.hypot(w, h), n = 72;
    for (let i = 0; i < n; i++) { const a = (i + .5) / n * Math.PI * 2 - Math.PI / 2; if (i % 2) { x.fillStyle = J('#081C17', .34); x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * far, cy + Math.sin(a) * far); const b = a + Math.PI * 2 / n; x.lineTo(cx + Math.cos(b) * far, cy + Math.sin(b) * far); x.fill(); } }
    x.lineWidth = 1; for (let i = 0; i < 260; i++) { x.strokeStyle = `rgba(${i % 2 ? '255,255,255' : '0,0,0'},${Math.random() * .035})`; const q = Math.random() * w; x.beginPath(); x.moveTo(q, 0); x.lineTo(q, h); x.stroke(); }
    const e = Math.max(7, Math.min(w, h) * .02), bar = (a, b, ww, hh, v) => { const q = v ? x.createLinearGradient(a, 0, a + ww, 0) : x.createLinearGradient(0, b, 0, b + hh); [[0, '#6D5228'], [.25, '#F0DBAE'], [.5, '#A78449'], [.8, '#D8BA7F'], [1, '#5A431F']].forEach(s => q.addColorStop(s[0], s[1])); x.fillStyle = q; x.fillRect(a, b, ww, hh); };
    [0, 1].forEach(s => { const a = s ? cx : 0, ww = w / 2; bar(a, 0, ww, e); bar(a, h - e, ww, e); bar(s ? w - e : 0, 0, e, h, 1); bar(s ? cx + 1 : cx - e * .7 - 1, 0, e * .7, h, 1); });
    x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = r * .22; x.shadowOffsetY = r * .07; x.fillStyle = '#0D0D0F'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.shadowColor = 'transparent';
    brass(x, cx, cy, r * .965); ring(x, cx, cy, r * .955, r * .012, '#F7E7C4'); ring(x, cx, cy, r * .73, r * .045, J('#0F2E28')); ring(x, cx, cy, r * .755, r * .008, '#F3E2BC');
    x.textAlign = 'center'; x.textBaseline = 'middle';
    for (let i = 0; i < 48; i++) { const a = i * Math.PI / 24, k = i % 4 === 0; x.strokeStyle = '#2A1E0A'; x.lineWidth = r * (k ? .014 : .006); x.beginPath(); x.moveTo(cx + Math.cos(a) * r * .93, cy + Math.sin(a) * r * .93); x.lineTo(cx + Math.cos(a) * r * (k ? .82 : .88), cy + Math.sin(a) * r * (k ? .82 : .88)); x.stroke(); }
    const nm = GUEST || t('gate_guest'), sm = Math.max(13, r * .115); x.font = sm + 'px Federo,sans-serif'; cut(x, t('gate_for'), cx, cy - r * .27, .8);
    let lines = [nm]; fit(x, nm, r * 1.22, r * .28, r * .17); if (x.measureText(nm).width > r * 1.22 && nm.includes(' ')) { const p = nm.split(' '); let b = 1, bd = 1e9; for (let i = 1; i < p.length; i++) { const d = Math.abs(p.slice(0, i).join(' ').length - p.slice(i).join(' ').length); if (d < bd) { bd = d; b = i; } } lines = [p.slice(0, b).join(' '), p.slice(b).join(' ')]; }
    const fs = Math.min(...lines.map(s => fit(x, s, r * 1.2, r * (lines.length > 1 ? .21 : .28), 11))); x.font = fs + 'px Federo,sans-serif'; lines.forEach((s, i) => cut(x, s, cx, cy + (i - (lines.length - 1) / 2) * fs * 1.05 + r * .01, 1)); x.font = sm + 'px Federo,sans-serif'; cut(x, t('gate_admit', { n: MAX }), cx, cy + r * .3, .8);
    if (C.mark) medal(x, cx, cy - r * 1.02, r * .2);
    x.fillStyle = 'rgba(0,0,0,.75)'; x.fillRect(cx - .75, 0, 1.5, cy - r * .42); x.fillRect(cx - .75, cy + r * .42, 1.5, h);
    $$('.leaf canvas', el).forEach(d => { d.width = c.width; d.height = c.height; d.getContext('2d').drawImage(c, 0, 0); });
    knob.setAttribute('aria-label', t('gate_aria', { g: nm, n: MAX }));
  }
  function done() { el.remove(); document.documentElement.classList.remove('locked'); size(); paintScene(); if (location.hash && $(location.hash)) $(location.hash).scrollIntoView(); else $('#disc').focus({ preventScroll: true }); $('#disc').blur(); }
  knob.addEventListener('click', () => { if (open) return; open = true; Music.start(); if (RM) return done(); el.classList.add('open'); setTimeout(done, 1500); });
  if (location.hash === '#rsvp' || location.hash === '#open') { open = true; }
  return { paint, skip: () => { if (open) done(); } };
})();

/* ---------- skyline that stands on the rim of the dial ---------- */
const A = m => (m - 960) / 450 * 300;
const LIT = [1030, 1065, 1095, 1130, 1180, 1240];
(() => {
  let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const R = 497, f = n => n.toFixed(1), open = '<svg viewBox="-720 -720 1440 1440" aria-hidden="true">';
  let far = open + `<g fill="${J('#22614F')}">`; for (let a = 0; a < 360;) { const w = 34 + rnd() * 46, h = 46 + rnd() * 62; a += (w + 3) / R * 57.3 / 2; far += `<path transform="rotate(${f(a)})" d="M${f(-w / 2)} ${-R + 6}V${f(-R - h)}h${f(w * .28)}v${f(-8 - rnd() * 10)}h${f(w * .44)}V${f(-R - h)}h${f(w * .28)}V${-R + 6}z"/>`; a += (w + 3) / R * 57.3 / 2; }
  $('.rim.far').innerHTML = far + '</g></svg>';
  let s = open; const kinds = ['tower', 'block', 'theatre', 'dome', 'hotel', 'block', 'theatre', 'tower', 'dome', 'block', 'hotel', 'theatre'], W = { tower: 74, block: 96, theatre: 112, dome: 88, hotel: 128 }, H = { tower: 96, block: 58, theatre: 72, dome: 70, hotel: 84 };
  const total = 24, arc = 2 * Math.PI * R; let list = Array.from({ length: total }, (_, i) => kinds[i % 12]), sum = list.reduce((q, k) => q + W[k], 0), gap = (arc - sum) / total, pos = -W.tower / 2;
  list.forEach((k, i) => {
    const w = W[k], h = H[k] * (.92 + rnd() * .14), mid = pos + w / 2; pos += w + gap; const x0 = -w / 2, y = -R - h, col = J(i % 2 ? '#0E2B25' : '#113730'), win = LIT.map(() => ''), dark = [];
    s += `<g transform="rotate(${f(mid / R * 57.2958)})"><path fill="${col}" d="M${f(x0)} ${-R + 7}V${f(y)}h${w}V${-R + 7}z`;
    if (k === 'tower') { let yy = y; [[.76, 9], [.52, 9], [.3, 9], [.08, 13]].forEach(([q, z]) => { s += `M${f(-w * q / 2)} ${f(yy)}v${-z}h${f(w * q)}v${z}z`; yy -= z; }); }
    if (k === 'hotel') s += `M${f(-w * .32)} ${f(y)}v-9h${f(w * .64)}v9zM${f(-w * .18)} ${f(y - 9)}v-9h${f(w * .36)}v9z`;
    if (k === 'dome') s += `M-22 ${f(y)}a22 20 0 0 1 44 0zM-1 ${f(y - 19)}v-13h2v13z`;
    if (k === 'theatre') s += `M-15 ${f(y)}v-20h30v20z`;
    s += `"/><path stroke="${J('#3E7D6B')}" stroke-width="1" d="M${f(x0)} ${f(y)}h${w}M${f(x0)} ${-R - 19}h${w}" fill="none"/>`;
    const cols = Math.round(w / 12), rows = Math.floor((h - 27) / 13), cw = (w - 8) / cols;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const wx = x0 + 4 + c * cw + cw * .25; if (k === 'theatre' && Math.abs(wx + cw * .25) < 20) continue; const p = `M${f(wx)} ${f(y + 7 + r * 13)}h${f(cw * .5)}v7.5h${f(-cw * .5)}z`; if (rnd() < .74) win[rnd() * LIT.length | 0] += p; dark.push(p); }
    s += `<path fill="${J('#071815')}" d="${dark.join('')}"/>`; win.forEach((d, j) => { if (d) s += `<path class="w${j}" fill="${j % 3 ? '#E9C98A' : '#FBE6B4'}" opacity="0" d="${d}"/>`; });
    if (k === 'theatre') { s += `<path fill="none" class="mq" stroke="#E9C98A" stroke-width="1.4" d="M-11 ${-R - 24}V${f(y - 15)}h22V${-R - 24}M-6 ${-R - 24}V${f(y - 9)}h12V${-R - 24}"/><path class="mq" fill="#F3D79C" d="M${f(-w * .42)} ${-R - 23}h${f(w * .84)}v9h${f(-w * .84)}z"/>`; }
    const n = Math.round(w / 16), aw = w / n; let d = ''; for (let q = 0; q < n; q++) { const ax = x0 + q * aw + aw * .18, ww = aw * .64; d += `M${f(ax)} ${-R + 4}V${f(-R - 8)}a${f(ww / 2)} ${f(ww / 2)} 0 0 1 ${f(ww)} 0V${-R + 4}z`; } s += `<path fill="${J('#071815')}" d="${d}"/><path class="w1" fill="#A88748" opacity="0" d="${d}"/>`;
    s += '</g>';
  });
  for (let i = 0; i < 30; i++) s += `<g transform="rotate(${i * 12 + 6})"><path stroke="#060C0B" stroke-width="2" d="M0 ${-R + 5}v-41M-6 ${-R - 34}h12"/><circle class="lamp" cx="-6" cy="${-R - 38}" r="3.2" fill="#EFE6D2"/><circle class="lamp" cx="6" cy="${-R - 38}" r="3.2" fill="#EFE6D2"/></g>`;
  const tram = a => `<g transform="rotate(${a})"><path fill="#060C0B" d="M-36 ${-R + 5}v-5h72v5z"/><path fill="#EFE6D2" d="M-46 ${-R - 33}h92v4h-92z"/><path fill="#8E2F22" d="M-43 ${-R - 29}h86v29h-86z"/><path fill="#FBE6B4" d="${[0, 1, 2, 3, 4, 5].map(i => `M${-39 + i * 13.3} ${-R - 25}h10.5v12h-10.5z`).join('')}"/><path stroke="#060C0B" stroke-width="1.4" d="M0 ${-R - 33}l14 -19"/></g>`;
  s += tram(A(1105)) + tram(A(1330)); $('.rim.near').innerHTML = s + '</svg>';
})();
const litEls = LIT.map((_, i) => $$('.w' + i)), marq = $$('.mq');
$('.pair').innerHTML = `<g stroke-linecap="round"><g id="legs" stroke="#070909" stroke-width="7.5"><path d="M39 120L39 171"/><path d="M47 120L47 171"/></g><circle cx="43" cy="62" r="9" fill="#070909"/><path fill="#070909" d="M31 74h24l-2 54H33z"/><path fill="#F2ECE1" d="M41 74l3 14 3-14z"/>
<path fill="#F7F1E4" d="M67 82h15c-1 28 4 52 17 91H51c12-30 17-60 16-91z"/><path fill="#DCCFB6" d="M75 104c0 26 5 48 13 69h-9c-6-22-7-45-4-69z"/><ellipse cx="64" cy="86" rx="7" ry="10" transform="rotate(28 64 86)" fill="#F7F1E4"/><ellipse cx="85" cy="86" rx="7" ry="10" transform="rotate(-28 85 86)" fill="#F7F1E4"/><circle cx="74" cy="69" r="8" fill="#1A0F0A"/><circle cx="80" cy="63" r="5" fill="#1A0F0A"/>
<path stroke="#070909" stroke-width="2.4" d="M58 98V16"/><path fill="#F2ECE1" d="M8 47C12 18 34 8 58 8s47 10 51 39c-5-6-12-6-17 0-5-6-12-6-17 0-5-6-12-6-17 0-5-6-12-6-17 0-5-6-12-6-17 0-5-6-11-6-16 0z"/><path fill="none" stroke="#B9AE98" stroke-width="1.2" d="M58 8C46 18 41 32 41 47M58 8c12 10 17 24 17 39M58 8C38 14 26 30 25 47M58 8c20 6 33 22 34 39"/></g>`;
const legs = $$('#legs path');

/* ---------- dial ---------- */
const disc = $('#disc'), plate = $('.plate', disc), nums = $('.nums', disc); let S = 0;
function size() {
  const d = Math.min(disc.clientWidth * DPR, 1900) | 0; if (!d || d === S) return; S = d; [plate, nums].forEach(c => { c.width = c.height = S; }); const r = S / 2, x = plate.getContext('2d'), y = nums.getContext('2d');
  brass(x, r, r, r - 1); ring(x, r, r, r * .99, r * .018, '#070909'); ring(x, r, r, r * .972, r * .004, '#F7E7C4'); ring(x, r, r, r * .74, r * .036, J('#0F2E28')); ring(x, r, r, r * .761, r * .004, '#F3E2BC'); ring(x, r, r, r * .72, r * .004, '#5d4620');
  y.translate(r, r); y.textAlign = 'center'; y.textBaseline = 'middle';
  for (let m = 960; m <= 1410; m += 5) { const a = (A(m) - 90) * Math.PI / 180, b = m % 60 === 0, h = m % 30 === 0; y.strokeStyle = '#2A1E0A'; y.lineWidth = r * (b ? .008 : .0032); y.beginPath(); y.moveTo(Math.cos(a) * r * .96, Math.sin(a) * r * .96); y.lineTo(Math.cos(a) * r * (b ? .905 : h ? .925 : .942), Math.sin(a) * r * (b ? .905 : h ? .925 : .942)); y.stroke(); }
  for (let h = 16; h <= 23; h++) { y.save(); y.rotate(A(h * 60) * Math.PI / 180); y.font = `${.094 * r}px Federo,sans-serif`; cut(y, String(h), 0, -.842 * r, r * .003); y.restore(); }
  C.evening.forEach(e => { y.save(); y.rotate(A(e.t) * Math.PI / 180); y.translate(0, -.74 * r); y.rotate(Math.PI / 4); y.fillStyle = '#F2ECE1'; y.fillRect(-.011 * r, -.011 * r, .022 * r, .022 * r); y.restore(); });
  for (let i = 0; i < 72; i++) { const a = i * Math.PI / 36, k = i % 2 ? .64 : .69; y.strokeStyle = 'rgba(50,34,10,.3)'; y.lineWidth = r * .0024; y.beginPath(); y.moveTo(Math.cos(a) * r * .1, Math.sin(a) * r * .1); y.lineTo(Math.cos(a) * r * .22, Math.sin(a) * r * .22); y.moveTo(Math.cos(a) * r * .6, Math.sin(a) * r * .6); y.lineTo(Math.cos(a) * r * k, Math.sin(a) * r * k); y.stroke(); }
}
const sky = (a, b, n) => { const p = C.tone(a), q = C.tone(b); return `rgb(${p.map((v, i) => Math.round(mix(v, q[i], n)))})`; };
const eve = $('#evening'), scene = $('.scene'), HOLD = .06; let pin = 0, cur = -1;
const room = () => eve.offsetHeight - innerHeight;
const pt = () => RM ? pin : cl(scrollY / room(), 0, 1);
function nudge(minutes) { if (RM) { pin = cl(pin + minutes / 450 * .9, 0, 1); paintScene(); } else scrollBy({ top: minutes / 450 * (1 - HOLD - .04) * room(), behavior: 'instant' }); }
function paintScene() {
  const p = pt(), m = mix(960, 1410, cl((p - HOLD) / (1 - HOLD - .04), 0, 1)), n = cl((m - 1000) / 330, 0, 1);
  let i = 0; if (p >= HOLD) C.evening.forEach((e, j) => { if (m >= e.t - .5) i = j + 1; });
  if (i !== cur) { cur = i; $$('.say').forEach((e, j) => e.classList.toggle('on', j === i)); }
  Music.at((m - 960) / 450); $('.top').classList.toggle('on', scrollY > eve.offsetHeight - 80);
  Bar.at(); if (!RM && scrollY > eve.offsetHeight + 200) return;
  const a = A(m); nums.style.transform = `rotate(${-a}deg)`; $('.rim.near').style.transform = `rotate(${-a}deg)`; $('.rim.far').style.transform = `rotate(${-a * .62}deg)`; $('.rim.far').style.opacity = mix(.8, .34, n);
  $('.sky').style.background = `radial-gradient(130% 62% at 50% 62%,rgba(214,176,112,${mix(.34, .08, cl(n * 1.5, 0, 1))}),rgba(214,176,112,0) 66%),linear-gradient(${sky('#12443A', '#081110', n)},${sky('#133A32', '#0A1B18', n)})`;
  plate.style.filter = `brightness(${mix(1.05, .95, n)})`; $('.glow').style.opacity = mix(.25, .8, n);
  litEls.forEach((els, j) => { const o = cl((m - LIT[j]) / 22, 0, 1).toFixed(2); if (els.o !== o) { els.o = o; els.forEach(e => e.setAttribute('opacity', o)); } }); const mo = cl((m - 1050) / 40, .22, 1).toFixed(2); if (marq.o !== mo) { marq.o = mo; marq.forEach(e => e.setAttribute('opacity', mo)); }
  const k = cl((m - 1100) / 300, 0, 1), mn = $('.moon'); mn.style.opacity = cl(k * 7, 0, 1); mn.style.transform = `translate(${mix(innerWidth + 20, innerWidth * .12, k)}px,${76 + 14 * Math.pow(1 - k, 2)}px)`;
  const st = Math.sin(a * 1.1) * 8; legs[0].setAttribute('d', `M39 120L${39 + st} 171`); legs[1].setAttribute('d', `M47 120L${47 - st} 171`);
  $('.now').textContent = hm(Math.round(m / 5) * 5); $('.hint').style.opacity = p < .05 ? 1 : 0; disc.setAttribute('aria-valuenow', Math.round(m)); disc.setAttribute('aria-valuetext', hm(m) + (i ? ', ' + C.evening[i - 1][L][0] : ''));
}
let rq = 0; const ask = () => { if (!rq) rq = requestAnimationFrame(() => { rq = 0; paintScene(); }); };
addEventListener('scroll', ask, { passive: true });
let gx = null; disc.addEventListener('pointerdown', e => { gx = e.clientX; disc.setPointerCapture(e.pointerId); }); disc.addEventListener('pointermove', e => { if (gx === null) return; const d = e.clientX - gx; gx = e.clientX; nudge(-d / (disc.clientWidth / 2) * 57.3 / 300 * 450); }); ['pointerup', 'pointercancel'].forEach(n => disc.addEventListener(n, () => { gx = null; }));
disc.addEventListener('keydown', e => { const k = { ArrowRight: 15, ArrowUp: 15, ArrowLeft: -15, ArrowDown: -15, PageUp: 60, PageDown: -60 }[e.key]; if (k) { e.preventDefault(); nudge(k); } });

/* ---------- music: muffled on the street, clear in the ballroom ---------- */
const Music = (() => {
  let ctx, lp, g, on = false, busy = false, v = 0, loaded = false; const b = $('#snd');
  const ui = err => { b.classList.toggle('err', !!err); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', t(err ? 'sound_err' : on ? 'sound_on' : 'sound_off')); b.title = b.getAttribute('aria-label'); };
  const set = () => { if (ctx && g) { lp.frequency.setTargetAtTime(700 * Math.pow(18000 / 700, cl(v * 2.2, 0, 1)), ctx.currentTime, .25); g.gain.setTargetAtTime(on ? mix(.5, .85, cl(v * 2, 0, 1)) : 0, ctx.currentTime, .3); } };
  async function start() {
    on = true; ui(); const AC = window.AudioContext || window.webkitAudioContext; if (!AC) { on = false; return ui(1); }
    if (!ctx) ctx = new AC(); try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} ctx.resume(); if (loaded) return set(); if (busy) return; busy = true;
    try {
      const r = await fetch(C.music); if (!r.ok) throw 0; const raw = await r.arrayBuffer(), buf = await new Promise((y, n) => ctx.decodeAudioData(raw, y, n));
      lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700; g = ctx.createGain(); g.gain.value = 0; const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; if (C.music_loop) [s.loopStart, s.loopEnd] = C.music_loop; s.connect(lp); lp.connect(g); g.connect(ctx.destination); s.start(); loaded = true; set();
    } catch (e) { on = false; ui(1); } busy = false;
  }
  b.addEventListener('click', () => { if (on) { on = false; ui(); set(); } else start(); });
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : on && ctx.resume(); }); onLang.push(() => ui());
  return { start, at(x) { v = x; set(); }, state: () => ({ on, loaded, ctx: ctx && ctx.state, hz: lp && Math.round(lp.frequency.value) }) };
})();

/* ---------- place ---------- */
{ const h = $('#names'), lw = Math.max(...C.title.split(' ').map(w => w.length)); h.textContent = C.title; if (lw > 11) h.style.fontSize = `calc(clamp(44px,13vw,58px)*${(11 / lw).toFixed(3)})`; } $('#venue').textContent = C.venue.name; $('#sample').hidden = !C.sample;
const mapURL = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(C.venue.map); $('#map').href = mapURL;
const at = m => new Date(`${C.date}T${hm(m)}:00${C.tz}`);
onLang.push(() => { const d = Math.ceil((at(1020) - Date.now()) / 864e5); $('#left').textContent = d > 1 ? t('left_v', { d }) : d === 1 ? t('left_one') : t('left_0'); });
$('#ics').addEventListener('click', () => {
  const f = d => d.toISOString().replace(/[-:]|\.\d{3}/g, ''), esc = s => s.replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n'), ev = C.evening;
  const l = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Escolta Nocturne//EN', 'BEGIN:VEVENT', `UID:${C.slug}-${C.date}@invitation`, 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(at(960)), 'DTEND:' + f(at(1410)), 'SUMMARY:' + esc(C.house ? `An evening with ${C.title}` : `The wedding of ${C.couple.join(' and ')}`), 'LOCATION:' + esc(`${C.venue.name}, ${C.venue.map}`), 'DESCRIPTION:' + esc(ev.map(e => `${hm(e.t)} ${e.en[0]}`).join('\n')), 'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:Tomorrow at 16:00', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'];
  save(new Blob([l.map(s => s.replace(/(.{70})(?=.)/g, '$1\r\n ')).join('\r\n')], { type: 'text/calendar;charset=utf-8' }), slug + '.ics'); toast(t('ics_ok'));
});

/* ---------- dress: cloth woven pixel by pixel, then cut into the garment ---------- */
const woven = {};
function weave(f) {
  if (woven[f.id]) return woven[f.id]; const W = 640, H = 800, c = canvas(W, H), x = c.getContext('2d'), im = x.createImageData(W, H), d = im.data, b = [1, 3, 5].map(i => parseInt(f.hex.slice(i, i + 2), 16));
  for (let y = 0; y < H; y++) for (let q = 0; q < W; q++) {
    const u = q + Math.sin(y * .006) * 34 + Math.sin(y * .017 + q * .004) * 8, fold = Math.sin(u * .021) * .5 + Math.sin(u * .047 + 1.7) * .3 + Math.sin(u * .009 + y * .003) * .5; let k = 1, e = 0;
    if (f.weave === 'satin') { k = .86 + fold * .2; e = Math.pow(Math.max(0, fold), 3) * 95 + ((q + y * 3) % 5 === 0 ? 4 : 0); }
    if (f.weave === 'crepe') { k = .9 + fold * .26 + (Math.random() - .5) * .2; e = Math.pow(Math.max(0, fold), 4) * 26; }
    if (f.weave === 'velvet') { k = .75 + (Math.random() - .5) * .18; e = Math.pow(Math.max(0, -fold), 2.2) * 62 + Math.random() * 5; }
    if (f.weave === 'pina') { const th = (q % 4 === 0 ? -.09 : 0) + (y % 4 === 0 ? -.09 : 0) + (Math.random() - .5) * .05; k = .93 + fold * .07 + th; }
    const o = (y * W + q) * 4; d[o] = b[0] * k + e; d[o + 1] = b[1] * k + e * .94; d[o + 2] = b[2] * k + e * .8; d[o + 3] = 255;
  }
  x.putImageData(im, 0, 0); return woven[f.id] = c;
}
let cutId = 'terno', fab = C.fabrics[0].id;
function garment() {
  const f = C.fabrics.find(q => q.id === fab), c = $('#fig'), W = 1000, H = 1250; c.width = W; c.height = H; const x = c.getContext('2d'); x.scale(1.25, 1.25);
  const lum = parseInt(f.hex.slice(3, 5), 16) > 130, thread = lum ? 'rgba(90,66,28,' : 'rgba(233,210,158,', P = s => new Path2D(s), cloth = weave(f);
  const dressIn = (path, dx, sh) => { const l = canvas(W, H), y = l.getContext('2d'); y.scale(1.25, 1.25); y.fillStyle = '#000'; y.fill(path); y.globalCompositeOperation = 'source-in'; y.drawImage(cloth, dx, 0, 800, 1000); if (sh) { y.globalCompositeOperation = 'source-atop'; y.fillStyle = sh; y.fillRect(0, 0, 800, 1000); } x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 34; x.shadowOffsetY = 12; x.drawImage(l, 0, 0); x.restore(); };
  const shade = (x0, x1, a) => { const g = x.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(.3, 'rgba(0,0,0,0)'); g.addColorStop(.7, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); return g; };
  if (cutId === 'terno') {
    dressIn(P('M322 246C352 262 368 292 400 292C432 292 448 262 478 246L488 330C484 372 470 400 468 436C476 500 500 560 508 640C518 760 552 880 612 976C480 1000 300 1000 188 976C248 880 282 760 292 640C300 560 324 500 332 436C330 400 316 372 312 330Z'), 0, shade(250, 550, .42));
    const sl = P('M326 250C300 196 236 150 168 176C108 200 92 280 118 346C176 352 262 348 316 342C308 312 312 276 326 250Z'); dressIn(sl, -90, 'rgba(0,0,0,.06)');
    x.save(); x.translate(800, 0); x.scale(-1, 1); x.restore(); const sr = P('M474 250C500 196 564 150 632 176C692 200 708 280 682 346C624 352 538 348 484 342C492 312 488 276 474 250Z'); dressIn(sr, 90, 'rgba(0,0,0,.06)');
    x.lineWidth = 1.6; [0, 1].forEach(s => { for (let i = 0; i < 9; i++) { const a = i / 8, ex = mix(176, 124, a) + Math.sin(a * 3) * -22, ey = mix(184, 336, a), X = q => s ? 800 - q : q; x.strokeStyle = thread + '.42)'; x.beginPath(); x.moveTo(X(320), mix(262, 334, a)); x.quadraticCurveTo(X(236), mix(196, 336, a), X(ex), ey); x.stroke(); } });
    x.strokeStyle = thread + '.6)'; x.lineWidth = 2; x.stroke(P('M331 436C370 446 430 446 469 436M330 426C370 436 430 436 470 426')); x.strokeStyle = thread + '.3)'; for (let i = 0; i < 7; i++) { const a = i / 6; x.beginPath(); x.moveTo(mix(346, 454, a), 446); x.bezierCurveTo(mix(322, 478, a), 600, mix(306, 494, a), 780, mix(226, 574, a), 976); x.stroke(); }
  } else {
    x.fillStyle = '#121215'; x.fill(P('M296 690H504L518 984H414L400 760L386 984H282Z')); x.strokeStyle = 'rgba(255,255,255,.1)'; x.lineWidth = 2; x.stroke(P('M340 720L332 982M460 720L468 982'));
    dressIn(P('M300 222C262 236 232 262 222 306L166 640L226 654L300 372Z'), -60, 'rgba(0,0,0,.16)'); dressIn(P('M500 222C538 236 568 262 578 306L634 640L574 654L500 372Z'), 60, 'rgba(0,0,0,.16)');
    dressIn(P('M346 190L454 190C480 212 510 222 528 238L530 420L540 764H512L508 722V764H292V722L288 764H260L270 420L272 238C290 222 320 212 346 190Z'), 0, shade(250, 550, .34));
    x.fillStyle = 'rgba(0,0,0,.4)'; x.fill(P('M352 190H448L400 258Z')); dressIn(P('M344 186L356 168L402 250L378 274Z'), 20); dressIn(P('M456 186L444 168L398 250L422 274Z'), 20);
    x.strokeStyle = thread + '.85)'; x.lineWidth = 2; x.stroke(P('M388 268V560H412V268')); for (let i = 0; i < 5; i++) { x.fillStyle = thread + '1)'; x.beginPath(); x.arc(400, 292 + i * 58, 4, 0, 7); x.fill(); }
    x.lineWidth = 1.7; [-1, 1].forEach(s => { for (let i = 0; i < 8; i++) { const cy = 300 + i * 44, X = 400 + s * 46; x.strokeStyle = thread + '.75)'; for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4; x.beginPath(); x.ellipse(X + Math.cos(a) * 9, cy + Math.sin(a) * 9, 7, 3, a, 0, 7); x.stroke(); } x.beginPath(); x.moveTo(X + s * 24, cy - 21); x.quadraticCurveTo(X + s * 34, cy, X + s * 24, cy + 21); x.stroke(); } x.stroke(P(s < 0 ? 'M174 604L232 616M171 616L230 629' : 'M626 604L568 616M629 616L570 629')); });
  }
  const bg = $('#cloth'); bg.width = 640; bg.height = 800; const y = bg.getContext('2d'); y.drawImage(cloth, 0, 0); y.fillStyle = f.id === 'obsidian' ? J('#246252', .72) : lum ? 'rgba(20,14,6,.62)' : 'rgba(5,8,8,.38)'; y.fillRect(0, 0, 640, 800);
  c.setAttribute('aria-label', `${t(cutId)}: ${f[L][0]}, ${f[L][cutId === 'terno' ? 1 : 2]}`); $('#clothname').textContent = `${f[L][0]}, ${f[L][cutId === 'terno' ? 1 : 2]}`;
  $$('.tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.cut === cutId)); $$('#bolts button').forEach(b => { const q = C.fabrics.find(z => z.id === b.dataset.id); b.setAttribute('aria-pressed', q.id === fab); b.setAttribute('aria-label', q[L][0]); });
}
$$('.tabs button').forEach(b => b.addEventListener('click', () => { cutId = b.dataset.cut; garment(); }));
let dressed = false; function dressUp() { if (dressed) return; dressed = true; C.fabrics.forEach(f => { const b = mk('button'); b.type = 'button'; b.dataset.id = f.id; const c = canvas(240, 200); c.getContext('2d').drawImage(weave(f), 0, 0, 480, 400, 0, 0, 240, 200); b.append(c); b.addEventListener('click', () => { fab = f.id; garment(); }); $('#bolts').append(b); }); garment(); }
onLang.push(() => { if (dressed) garment(); });
new IntersectionObserver((e, o) => { if (e.some(q => q.isIntersecting)) { o.disconnect(); dressUp(); } }, { rootMargin: '900px' }).observe($('#dress'));

/* ---------- reply ---------- */
async function rpc(fn, body) {
  if (C.preview) { await new Promise(r => setTimeout(r, 450)); return 'ok'; } /* previews never write to the couple's database */
  const ac = new AbortController(), to = setTimeout(() => ac.abort(), 12000);
  try { const r = await fetch(`${C.api.url}/rest/v1/rpc/${fn}`, { method: 'POST', signal: ac.signal, headers: { apikey: C.api.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_event: C.slug, ...body }) }); if (!r.ok) throw new Error(r.status); return await r.json(); } finally { clearTimeout(to); }
}
const uuid = () => crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
let mine = store.get('reply'), seats = MAX; const form = $('#form');
const k2 = $('#knob2'); { const c = $('canvas', k2), z = 112 * DPR; c.width = c.height = z; const x = c.getContext('2d'), r = z / 2; x.fillStyle = '#0D0D0F'; x.beginPath(); x.arc(r, r, r, 0, 7); x.fill(); brass(x, r, r, r * .95); ring(x, r, r, r * .68, r * .03, 'rgba(60,40,10,.5)'); for (let i = 0; i < 36; i++) { const a = i * Math.PI / 18; x.strokeStyle = '#2A1E0A'; x.lineWidth = r * .022; x.beginPath(); x.moveTo(r + Math.cos(a) * r * .9, r + Math.sin(a) * r * .9); x.lineTo(r + Math.cos(a) * r * .79, r + Math.sin(a) * r * .79); x.stroke(); } x.fillStyle = '#0D0D0F'; x.beginPath(); x.moveTo(r, r * .1); x.lineTo(r * .9, r * .34); x.lineTo(r * 1.1, r * .34); x.fill(); }
function setSeats(n) { seats = cl(n, 1, MAX); $('b', k2).textContent = seats; $('canvas', k2).style.transform = `rotate(${(seats - 1) * 30}deg)`; k2.setAttribute('aria-valuenow', seats); k2.setAttribute('aria-valuemin', 1); k2.setAttribute('aria-valuemax', MAX); k2.setAttribute('aria-label', t('seats')); $('#less').disabled = seats <= 1; $('#more').disabled = seats >= MAX; $('#less').setAttribute('aria-label', t('less')); $('#more').setAttribute('aria-label', t('more')); }
$('#less').onclick = () => setSeats(seats - 1); $('#more').onclick = () => setSeats(seats + 1);
k2.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); setSeats(seats + d); } });
{ let a0 = null, s0; const an = e => { const b = k2.getBoundingClientRect(); return Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2); }; let acc = 0; k2.addEventListener('pointerdown', e => { a0 = an(e); s0 = seats; acc = 0; k2.setPointerCapture(e.pointerId); }); k2.addEventListener('pointermove', e => { if (a0 === null) return; const a = an(e); let d = a - a0; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; a0 = a; acc += d; setSeats(s0 + Math.round(acc / (Math.PI / 6))); }); ['pointerup', 'pointercancel'].forEach(n => k2.addEventListener(n, () => { a0 = null; })); }
const going = () => $('input[name=go]:checked').value === '1'; $$('input[name=go]').forEach(r => r.addEventListener('change', () => $('.going').classList.toggle('off', !going())));
function fill() { const m = mine || {}; $('#f-name').value = m.name || GUEST; $('#f-diet').value = m.diet || ''; $('#f-song').value = m.song || ''; $(`input[name=go][value="${m.going === false ? 0 : 1}"]`).checked = true; $('.going').classList.toggle('off', m.going === false); setSeats(m.seats || MAX); }
fill();
let failed = null; const errs = () => { $('#send').textContent = t($('#send').disabled ? 'sending' : failed ? 'retry' : 'send'); $('#e-send').textContent = failed ? t(failed) : ''; };
$('#f-name').addEventListener('input', () => { $('#e-name').textContent = ''; $('#f-name').removeAttribute('aria-invalid'); });
form.addEventListener('submit', async e => {
  e.preventDefault(); if ($('#send').disabled) return; const name = $('#f-name').value.trim().replace(/\s+/g, ' ');
  if (!name) { $('#e-name').textContent = t('e_name'); $('#f-name').setAttribute('aria-invalid', 'true'); $('#f-name').focus(); return; }
  mine = { token: mine && mine.token || uuid(), name, going: going(), seats: going() ? seats : 0, diet: $('#f-diet').value.trim(), song: $('#f-song').value.trim(), sent: false }; store.set('reply', mine);
  failed = null; $('#send').disabled = true; errs();
  try { const r = await rpc('send_reply', { p_token: mine.token, p_name: mine.name, p_going: mine.going, p_seats: mine.seats, p_diet: mine.diet, p_song: mine.song }); if (r !== 'ok') failed = r === 'busy' ? 'e_busy' : 'e_net'; } catch (q) { failed = 'e_net'; }
  $('#send').disabled = false; errs(); if (failed) return; mine.sent = true; store.set('reply', mine); showDone(true);
});
function showDone(fresh) {
  const ok = mine && mine.sent; form.hidden = !!ok; $('#done').hidden = !ok; gifts(); if (!ok) return; $('#done-h').textContent = t(mine.going ? 'saved_yes' : 'saved_no', { g: mine.name }); $('#press').hidden = $('#save').hidden = !mine.going;
  if (mine.going) Ticket.show(mine, fresh); if (fresh) { $('#done').focus({ preventScroll: true }); $('#done').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); }
}
$('#done').style.scrollMarginTop = '84px';
$('#change').addEventListener('click', () => { mine.sent = false; fill(); showDone(); $('#f-name').focus(); });
$('#clear').addEventListener('click', () => { store.del('reply'); store.del('tg'); mine = null; failed = null; fill(); errs(); showDone(); strips(); toast(t('cleared')); });

/* ---------- ticket ---------- */
const Ticket = (() => {
  const c = $('#ticket'), x = c.getContext('2d'), W = 1200, H = 1800, feed = $('.feed'); let run = 0;
  const code = m => { let h = 2166136261; for (const q of m.token) { h ^= q.charCodeAt(0); h = Math.imul(h, 16777619); } return 'EN-' + (h >>> 0).toString(36).toUpperCase().padStart(7, '0').slice(0, 7); };
  function paint(m) {
    const k = code(m), g = x.createLinearGradient(0, 0, W, H); [[0, '#E9D3A2'], [.22, '#C9A96E'], [.45, '#DFC48D'], [.7, '#B89253'], [1, '#D9BD85']].forEach(s => g.addColorStop(s[0], s[1])); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.lineWidth = 1; for (let i = 0; i < 1500; i++) { x.strokeStyle = i % 2 ? 'rgba(255,246,220,.09)' : 'rgba(70,46,12,.08)'; const q = Math.random() * W, y = Math.random() * H, l = 60 + Math.random() * 500; x.beginPath(); x.moveTo(q, y); x.lineTo(q, y + l); x.stroke(); }
    x.save(); x.translate(W / 2, 1180); x.strokeStyle = 'rgba(50,34,10,.17)'; x.lineWidth = 2; for (let i = 0; i < 120; i++) { x.rotate(Math.PI / 60); x.beginPath(); x.moveTo(0, -330); x.lineTo(0, -1500); x.stroke(); } x.restore();
    x.textAlign = 'left'; x.textBaseline = 'alphabetic'; const ln = C.house || !C.preview ? C.doors : [C.doors[0] + ' &', C.doors[1]], ts = Math.min(...ln.map(s => fit(x, s, C.mark ? 790 : 1020, 170, 54))); x.font = ts + 'px Federo,sans-serif'; cut(x, ln[0], 84, 236, 3); cut(x, ln[1], 84, 236 + ts * .92, 3); if (C.mark) { medal(x, 1000, 196, 116); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; }
    x.fillStyle = '#211808'; x.font = '500 38px "Plus Jakarta Sans",sans-serif'; x.fillText(t('gate_for'), 90, 520); const fs = fit(x, m.name, 1020, 128, 46); x.font = fs + 'px Federo,sans-serif'; cut(x, m.name, 86, 640, 2);
    const cy = 1180, r = 330; x.fillStyle = '#0D0D0F'; x.beginPath(); x.arc(W / 2, cy, r + 8, 0, 7); x.fill(); brass(x, W / 2, cy, r); x.strokeStyle = '#2A1E0A'; for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, b = i % 5 === 0; x.lineWidth = b ? 5 : 2; x.beginPath(); x.moveTo(W / 2 + Math.cos(a) * r * .95, cy + Math.sin(a) * r * .95); x.lineTo(W / 2 + Math.cos(a) * r * (b ? .86 : .9), cy + Math.sin(a) * r * (b ? .86 : .9)); x.stroke(); }
    const P = 372; x.fillStyle = '#F2ECE1'; x.fillRect(W / 2 - P / 2, cy - P / 2, P, P); try { const q = qrcode(0, 'M'); q.addData(`${unescape(encodeURIComponent(C.title.toUpperCase()))}|${k}|${unescape(encodeURIComponent(m.name))}|ADMIT ${m.seats}|${C.date}`); q.make(); const n = q.getModuleCount(), z = Math.floor((P - 44) / n), o = (P - z * n) / 2; x.fillStyle = '#0D0D0F'; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (q.isDark(i, j)) x.fillRect(W / 2 - P / 2 + o + j * z, cy - P / 2 + o + i * z, z, z); } catch (e) { x.fillStyle = '#0D0D0F'; x.font = '500 44px "JetBrains Mono",monospace'; x.textAlign = 'center'; x.fillText(k, W / 2, cy); }
    x.textAlign = 'left'; x.font = '62px Federo,sans-serif'; cut(x, L === 'fil' ? '12 Disyembre 2027' : '12 December 2027', 86, 1652, 2); x.fillStyle = '#211808'; x.font = '500 36px "Plus Jakarta Sans",sans-serif'; x.fillText(`16:00, ${C.venue.name}`, 88, 1712); x.textAlign = 'right'; x.font = '62px Federo,sans-serif'; cut(x, t('gate_admit', { n: m.seats }), W - 86, 1652, 2); x.fillStyle = '#211808'; x.font = '500 34px "JetBrains Mono",monospace'; x.fillText(k, W - 88, 1712);
    c.setAttribute('aria-label', t('ticket_alt', { g: m.name, n: m.seats }));
  }
  const hole = i => { const px = 112 + i * 108, py = 762; x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(px, py, 33, 0, 7); x.fill(); x.globalCompositeOperation = 'source-over'; x.strokeStyle = 'rgba(60,40,12,.75)'; x.lineWidth = 4; x.beginPath(); x.arc(px, py, 35, Math.PI * .9, Math.PI * 1.9); x.stroke(); x.strokeStyle = 'rgba(255,246,220,.8)'; x.beginPath(); x.arc(px, py, 35, -.1, Math.PI * .9); x.stroke(); };
  async function show(m, fresh) {
    const me = ++run; await fonts; if (me !== run) return; paint(m); feed.classList.remove('go', 'hit');
    if (!fresh || RM) { for (let i = 0; i < m.seats; i++) hole(i); return; }
    void feed.offsetWidth; feed.classList.add('go'); await new Promise(r => setTimeout(r, 1700));
    for (let i = 0; i < m.seats; i++) { if (me !== run) return; hole(i); feed.classList.remove('hit'); void feed.offsetWidth; feed.classList.add('hit'); await new Promise(r => setTimeout(r, 190)); }
  }
  const tilt = v => feed.style.setProperty('--sx', cl(v, 0, 1) * 100 + '%'); $('#press').addEventListener('pointermove', e => { const b = feed.getBoundingClientRect(); tilt(1 - (e.clientX - b.left) / b.width); }); addEventListener('scroll', () => { if ($('#done').hidden) return; const b = feed.getBoundingClientRect(); tilt(1 - (b.top + b.height / 2) / innerHeight); }, { passive: true });
  $('#save').addEventListener('click', () => { const o = canvas(W, H), y = o.getContext('2d'); y.fillStyle = J('#13362F'); y.fillRect(0, 0, W, H); y.drawImage(c, 0, 0); o.toBlob(async b => { const n = slug + '-ticket.png'; try { const f = new File([b], n, { type: 'image/png' }); if (matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f] }); return; } } catch (e) { if (e.name === 'AbortError') return; } save(b, n); toast(t('ticket_ok')); }, 'image/png'); });
  return { show };
})();

/* ---------- gifts, questions, telegrams ---------- */
function gifts() {
  const ok = !!(mine && mine.sent), box = $('#gifts'); $('#gift-p').textContent = t(ok ? 'gift_open' : 'gift_p'); box.textContent = ''; if (!ok) return;
  C.gifts.forEach(g => { const b = mk('button'), l = mk('span'); b.type = 'button'; l.append(mk('small', '', C.fill(`${g[L]}, ${g.to}`)), mk('b', '', g.value)); b.append(l, mk('em', '', t('copy'))); b.addEventListener('click', async () => { try { await navigator.clipboard.writeText(g.value); toast(t('copied')); } catch (e) { toast(t('copy_no')); } }); box.append(b); });
}
onLang.push(() => { const f = $('#faq'), open = $$('details', f).map(d => d.open); f.textContent = ''; C.faqs.forEach((q, i) => { const d = mk('details'); d.open = !!open[i]; d.append(mk('summary', '', q[L][0]), mk('p', '', C.fill(q[L][1]))); f.append(d); }); });
const wire = s => s.trim().replace(/\s+/g, ' ').replace(/\s*[.!?]+\s*/g, ' STOP. ').replace(/(STOP\.)?\s*$/, m => m.trim() ? 'STOP.' : ' STOP.').trim();
function strips(neu) { const box = $('#strips'); box.textContent = ''; [...(store.get('tg') || []).map(q => ({ ...q, me: 1 })), ...C.telegrams].forEach((q, i) => { const a = mk('article', 'strip' + (q.me ? ' mine' : '')), p = mk('p', '', wire(q.msg)); a.append(p, mk('footer', '', `${t('tg_from')} ${q.from}${q.city ? ', ' + q.city : ''}`)); box.append(a); if (neu && i === 0 && !RM) { const s = p.textContent; let n = 0; p.setAttribute('aria-label', s); const iv = setInterval(() => { p.textContent = s.slice(0, n += 2); if (n >= s.length) clearInterval(iv); }, 28); } }); }
const tleft = () => { $('#t-left').textContent = t('tg_left', { n: 180 - $('#t-msg').value.length }); }; $('#t-msg').addEventListener('input', () => { tleft(); store.set('draft', $('#t-msg').value); }); $('#t-msg').value = store.get('draft') || ''; $('#t-name').value = GUEST; onLang.push(tleft, () => strips());
$('#tform').addEventListener('submit', async e => {
  e.preventDefault(); const from = $('#t-name').value.trim(), msg = $('#t-msg').value.trim(), city = $('#t-city').value.trim(), er = $('#t-err'), b = $('#t-send'); er.className = 'err'; if (!from || !msg) { er.textContent = t('tg_e'); (msg ? $('#t-name') : $('#t-msg')).focus(); return; }
  b.disabled = true; b.textContent = t('sending'); er.textContent = ''; let r; try { r = await rpc('send_telegram', { p_name: from, p_city: city, p_msg: msg }); } catch (q) { r = 'net'; } b.disabled = false; b.textContent = t('tg_send');
  if (r !== 'ok') { er.textContent = t(r === 'busy' ? 'e_busy' : 'tg_e_net'); return; }
  store.set('tg', [{ from, city, msg }, ...(store.get('tg') || [])].slice(0, 6)); store.del('draft'); $('#t-msg').value = ''; tleft(); strips(true); er.className = 'err ok'; er.textContent = t('tg_ok'); if (innerWidth < 800) $('#strips').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' });
});

/* ---------- host desk ---------- */
const Desk = (() => {
  const d = $('#desk'), b = $('#d-body'); let pass = '', data = null, demo = false, find = '';
  const SAMPLE = { replies: [['Tita Lolit Ramos', 1, 2, 'No shellfish', 'Dahil Sa Iyo'], ['Arnel Reyes', 0, 0, '', ''], ['Bianca Tan', 1, 1, 'Vegetarian', 'Moonlight Serenade'], ['The Villanueva Cousins', 1, 6, '', 'Anything loud'], ['Dr. Ignacio Cruz', 1, 2, 'Low salt', ''], ['Marites Dela Peña', 1, 3, 'Peanut allergy', 'Bésame Mucho']].map(q => ({ name: q[0], going: !!q[1], seats: q[2], diet: q[3], song: q[4] })), telegrams: C.telegrams.map(q => ({ name: q.from, city: q.city, msg: q.msg })) };
  const preview = () => { demo = true; const m = store.get('reply'); data = { replies: [...(m && m.sent ? [m] : []), ...SAMPLE.replies], telegrams: [...(store.get('tg') || []).map(q => ({ name: q.from, city: q.city, msg: q.msg })), ...SAMPLE.telegrams] }; view(); };
  function lock(err) { b.textContent = ''; const f = mk('form', 'lock'), l = mk('label', 'f'), i = mk('input'), er = mk('p', 'err', err ? t(err) : ''), a = mk('div', 'acts'), go = mk('button', 'btn', t('h_open')), s = mk('button', 'btn line', t('h_sample')); f.noValidate = true; er.setAttribute('role', 'alert'); i.type = 'password'; i.autocomplete = 'current-password'; i.id = 'd-pass'; s.type = 'button'; l.append(mk('span', '', t('h_pass')), i); a.append(go, s); f.append(mk('p', '', t('h_p')), l, er, a); b.append(f); s.onclick = () => { demo = true; data = SAMPLE; view(); }; f.onsubmit = e => { e.preventDefault(); if (!i.value) return i.focus(); pass = i.value; load(); }; i.focus(); }
  async function load() { demo = false; b.textContent = ''; b.setAttribute('aria-busy', 'true'); for (let i = 0; i < 6; i++) b.append(mk('div', 'sk')); let r; try { r = await rpc('host_desk', { p_pass: pass }); } catch (e) { r = { state: 'net' }; } b.removeAttribute('aria-busy'); if (r.state !== 'ok') return lock({ bad: 'h_bad', wait: 'h_wait' }[r.state] || 'h_net'); data = r; view(); }
  function rows(ul) { ul.textContent = ''; const l = data.replies.filter(q => q.name.toLowerCase().includes(find.toLowerCase())); if (!l.length) { ul.append(mk('p', 'note', t(data.replies.length ? 'h_nof' : 'h_none'))); return; } l.forEach(q => { const li = mk('li'); li.append(mk('b', '', q.name), mk('span', 's n', q.going ? `${t('seats')}: ${q.seats}` : t('h_no'))); const x = [q.diet && `${t('diet_c')}: ${q.diet}`, q.song && `${t('song_c')}: ${q.song}`].filter(Boolean).join('. '); if (x) li.append(mk('span', 'x', x)); ul.append(li); }); }
  function view() {
    b.textContent = ''; if (demo) b.append(mk('p', '', t('h_is'))); const y = data.replies.filter(q => q.going), sum = mk('div', 'sum'); [[y.reduce((n, q) => n + q.seats, 0), 'h_seats'], [y.length, 'h_yes'], [data.replies.length - y.length, 'h_no']].forEach(q => { const v = mk('div'); v.append(mk('b', 'n', q[0]), mk('span', '', t(q[1]))); sum.append(v); });
    const tools = mk('div', 'dtools'), l = mk('label', 'f'), i = mk('input'), csv = mk('button', 'btn', t('h_csv')), re = mk('button', 'btn line', t('h_refresh')), ul = mk('ul', 'rows'); i.type = 'search'; i.value = find; l.append(mk('span', '', t('h_find')), i); i.oninput = () => { find = i.value; rows(ul); }; tools.append(l, csv); if (!demo) { tools.append(re); re.onclick = load; }
    csv.onclick = () => { const q = s => { s = String(s ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; }; save(new Blob(['\ufeff' + [[t('guest_c'), t('reply_c'), t('seats'), t('diet_c'), t('song_c')], ...data.replies.map(r => [r.name, t(r.going ? 'h_yes' : 'h_no'), r.seats, r.diet, r.song])].map(r => r.map(q).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }), slug + '-guests.csv'); };
    b.append(sum, tools, ul, mk('h3', 'dh', t('h_tg'))); rows(ul); if (!data.telegrams.length) b.append(mk('p', 'note', t('h_tg0'))); const tl = mk('ul', 'rows'); data.telegrams.forEach(q => { const li = mk('li'); li.append(mk('b', '', q.name + (q.city ? ', ' + q.city : '')), mk('span', 'x', q.msg)); tl.append(li); }); b.append(tl);
  }
  const open = () => { find = ''; data = null; d.showModal(); document.documentElement.style.overflow = 'hidden'; C.preview ? preview() : lock(); }; $('#peek').hidden = !C.preview; $('#peek').addEventListener('click', open); $('#host').addEventListener('click', open); $('#d-close').addEventListener('click', () => d.close()); d.addEventListener('close', () => { document.documentElement.style.overflow = ''; pass = ''; data = null; b.textContent = ''; }); d.addEventListener('click', e => { if (e.target === d) d.close(); });
  onLang.push(() => { if (d.open) data ? view() : lock(); });
})();

/* ---------- the studio bar, and trying your own names on the doors ---------- */
const Bar = (() => {
  const el = $('#bar'), d = $('#tryd'), root = document.documentElement, live = C.studio.show && !C.clean; let gone = false, on = false; try { gone = sessionStorage.getItem('en27_bar') === '0'; } catch (e) {}
  if (!live) { el.remove(); d.remove(); return { at() {} }; }
  el.hidden = false; const to = f => { const u = new URL(C.studio.intake); if (C.preview) u.searchParams.set('names', C.title); if (C.accent) u.searchParams.set('accent', C.accent.slice(1)); if (C.mark && !C.logo_url) u.searchParams.set('logo', C.mark); if (C.currency) u.searchParams.set('currency', C.currency); u.searchParams.set('from', f); return u.href; };
  $('#b-go').href = to('dial-bar'); $('#made').href = to('dial-footer'); $('#made').hidden = false;
  const typing = () => { const a = document.activeElement; return innerWidth < 800 && a && a.matches('input:not([type=radio]),textarea'); };
  const rs = $('#rsvp'), replying = () => { if (innerWidth >= 800 || form.hidden) return false; const r = rs.getBoundingClientRect(); return r.top < innerHeight * .6 && r.bottom > innerHeight * .5; };
  function at() { const from = RM ? 40 : innerWidth < 800 && innerHeight < 620 ? eve.offsetHeight - 80 : room() * .05, v = !gone && !root.classList.contains('locked') && scrollY > from && !typing() && !replying(); if (v !== on) { on = v; el.classList.toggle('on', v); el.inert = !v; root.classList.toggle('barred', v); } }
  ['focusin', 'focusout'].forEach(n => document.addEventListener(n, () => setTimeout(at, 60)));
  $('#b-x').addEventListener('click', () => { gone = true; try { sessionStorage.setItem('en27_bar', '0'); } catch (e) {} at(); });
  const HUES = [['#13362f', 'Jade', 'Jade'], ['#5c101c', 'Oxblood', 'Oxblood'], ['#142a4f', 'Midnight', 'Hatinggabi'], ['#45204a', 'Plum', 'Duhat'], ['#3a3f16', 'Moss', 'Lumot'], ['#5a2c12', 'Rust', 'Kalawang']]; let hue = C.accent || HUES[0][0];
  const a = $('#try-a'), b = $('#try-b'), g = $('#try-g'), own = $('#try-own'), er = $('#try-e'), clean = s => s.replace(/\s+/g, ' ').trim();
  HUES.forEach(h => { const l = mk('label'), i = mk('input'), s = mk('i'); i.type = 'radio'; i.name = 'hue'; i.value = h[0]; s.style.background = C.preview_tone('#13362F', h[0]); i.addEventListener('change', () => { hue = own.value = h[0]; show(); }); l.append(i, s); $('#hues').append(l); });
  own.addEventListener('input', () => { hue = own.value; show(); });
  function show() { const s = $$('.tdoors span'), n = [clean(a.value), clean(b.value)]; if (!n[1] && n[0].includes(' ')) { const w = n[0].split(' '), k = Math.ceil(w.length / 2); n[0] = w.slice(0, k).join(' '); n[1] = w.slice(k).join(' '); } s.forEach((e, i) => { e.textContent = n[i] || ''; e.style.background = C.preview_tone('#17483D', hue); }); $('.tdoors b').textContent = n.map(x => x.slice(0, 1).toUpperCase()).join(''); $$('#hues input').forEach(i => { i.checked = i.value === hue; }); }
  [a, b].forEach(i => i.addEventListener('input', () => { er.textContent = ''; show(); }));
  function link() { const n = [clean(a.value), clean(b.value)].filter(Boolean); if (!n.length) { er.textContent = t('try_e'); a.focus(); return ''; } const u = new URL(location.pathname, location.origin), p = u.searchParams; p.set('brand', n.join(' & ')); if (n.length === 1 && /[&+]|\s(and|at)\s/i.test(n[0])) p.set('kind', 'event'); if (hue !== HUES[0][0]) p.set('accent', hue.slice(1)); if (clean(g.value)) { p.set('guest', clean(g.value)); p.set('seats', MAX); } if (C.currency) p.set('currency', C.currency); if (L !== 'en') p.set('lang', L); return u.href; }
  $('#b-try').addEventListener('click', () => { if (C.preview) { a.value = C.couple[0].slice(0, 28); b.value = C.couple[1] || ''; } g.value = GUEST; own.value = hue; er.textContent = ''; show(); d.showModal(); root.style.overflow = 'hidden'; if (!C.preview) a.focus(); });
  $('#try-x').addEventListener('click', () => d.close()); d.addEventListener('click', e => { if (e.target === d) d.close(); }); d.addEventListener('close', () => { root.style.overflow = ''; });
  $('#tryf').addEventListener('submit', e => { e.preventDefault(); const u = link(); if (u) location.assign(u); });
  $('#try-copy').addEventListener('click', async e => { const u = link(), btn = e.currentTarget; if (!u) return; try { await navigator.clipboard.writeText(u); btn.textContent = t('try_ok'); } catch (x) { prompt(t('try_copy'), u); } setTimeout(() => { btn.textContent = t('try_copy'); }, 2200); });
  onLang.push(() => { $('#b-x').setAttribute('aria-label', t('bar_x')); $$('#hues input').forEach((i, n) => i.setAttribute('aria-label', HUES[n][L === 'fil' ? 2 : 1])); });
  return { at };
})();
if (C.mark) { const m = $('.mono'); m.hidden = false; m.textContent = C.mark; $('.mast').classList.toggle('long', C.title.length > 10); $('.mast').setAttribute('aria-label', C.title); }
if (!C.gifts.length) $('#giftbox').hidden = true;
if (C.logo_url) { const i = new Image(); i.crossOrigin = 'anonymous'; i.referrerPolicy = 'no-referrer'; i.onload = () => { logo = i; const m = $('.mono'), k = new Image(); k.crossOrigin = 'anonymous'; k.referrerPolicy = 'no-referrer'; k.alt = ''; k.src = C.logo_url; m.textContent = ''; m.append(k); if ($('#gate')) Gate.paint(); if (mine && mine.sent && mine.going) Ticket.show(mine); }; i.src = C.logo_url; }

/* ---------- language and start ---------- */
function lang() {
  document.documentElement.lang = L; $$('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); }); disc.setAttribute('aria-label', t('dial'));
  const says = $('#says'); $$('.say:not(.first)', says).forEach(e => e.remove()); C.evening.forEach((e, i) => { const s = mk('div', 'say'); s.append(mk('h2', '', e[L][0]), mk('p', '', e[L][1])); if (!i) { const a = mk('a', 'btn sm', t('claim')); a.href = '#rsvp'; s.append(a); } says.append(s); }); cur = -1;
  $('#list').innerHTML = ''; C.evening.forEach(e => { const li = mk('li'); li.append(mk('b', 'n', hm(e.t)), mk('b', '', e[L][0]), mk('p', '', e[L][1])); $('#list').append(li); });
  const b = $('#lang'); b.textContent = L === 'en' ? 'FIL' : 'EN'; b.setAttribute('aria-label', L === 'en' ? 'Basahin sa Filipino (FIL)' : 'Read in English (EN)'); b.lang = L === 'en' ? 'fil' : 'en'; $('#seats-n').textContent = MAX === 1 ? t('seats_1') : t('seats_n', { n: MAX }); setSeats(seats); errs(); onLang.forEach(f => f()); showDone(); Gate.paint(); paintScene();
}
$('#lang').addEventListener('click', () => { L = L === 'en' ? 'fil' : 'en'; store.set('lang', L); lang(); });
const fonts = Promise.race([Promise.all(['40px Federo', '500 20px "JetBrains Mono"', '500 20px "Plus Jakarta Sans"'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 3000))]).catch(() => {});
size(); lang(); fonts.then(() => { S = 0; size(); Gate.paint(); paintScene(); Gate.skip(); });
let rz, rw = innerWidth; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (rw !== innerWidth) { rw = innerWidth; S = 0; } size(); Gate.paint(); paintScene(); }, 120); });
window.__en = { Music };
})();
