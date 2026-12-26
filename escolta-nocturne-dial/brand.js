/* Personal previews from the link: ?brand= &accent= &logo= &currency= &kind=event &demo=clean */
(() => {
  'use strict';
  const C = window.INVITE;
  /* A typed link such as ?brand=Miguel & Clara splits at the "&", so put it back together. */
  const raw = location.search.replace(/([?&]brand=[^&]*)&((?:\+|%20|\s)[^=&]+)(?=&|$)/i, '$1%26$2'), q = new URLSearchParams(raw);
  const tidy = (s, n) => (s || '').normalize('NFC').replace(/[\u0000-\u001f\u007f<>\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim().slice(0, n).trim();
  C.query = q; C.clean = q.get('demo') === 'clean'; C.ns = 'en27_';

  /* ---------- colour: move the whole jade family to the chosen hue, keep every shade as light or dark as it was ---------- */
  const lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, gam = v => 255 * (v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055);
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const lch = c => { const [r, g, b] = c.map(lin), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b), A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s; return [.2104542553 * l + .793617785 * m - .0040720468 * s, Math.hypot(A, B), Math.atan2(B, A)]; };
  const out = (L, c, h) => { const a = c * Math.cos(h), b = c * Math.sin(h), l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3; return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s]; };
  const lum = c => { const [r, g, b] = c.map(lin); return .2126 * r + .7152 * g + .0722 * b; }, IVORY = lum([242, 236, 225]);
  const BASE = lch(rgb('#13362F'));
  let hex = (q.get('accent') || '').replace(/^#/, ''); if (/^[0-9a-f]{3}$/i.test(hex)) hex = hex.replace(/./g, '$&$&'); hex = /^[0-9a-f]{6}$/i.test(hex) ? '#' + hex.toLowerCase() : '';
  const shift = (h, to) => { const [L, c] = lch(rgb(h)), [l2, c2, h2] = lch(rgb(to)); let nc = Math.min(c * c2 / BASE[1], .125), nl = L + Math.min(.015, Math.max(-.05, l2 - BASE[0])) * Math.min(1, L / BASE[0]), v; do { v = out(nl, nc, h2); nc *= .94; } while (nc > .002 && v.some(x => x < -.0005 || x > 1.0005)); v = v.map(x => Math.round(gam(Math.min(1, Math.max(0, x)))));
    /* text on this colour must stay at 7:1 whenever it did in jade */
    while ((IVORY + .05) / (lum(v) + .05) < 7 && (IVORY + .05) / (lum(rgb(h)) + .05) >= 7) v = v.map(x => Math.floor(x * .95)); return v; };
  const memo = {}; C.tone = h => memo[h] || (memo[h] = hex ? shift(h, hex) : rgb(h)); C.preview_tone = (h, to) => `rgb(${shift(h, to)})`;
  C.tint = (h, a) => a === undefined ? `rgb(${C.tone(h)})` : `rgba(${C.tone(h)},${a})`; C.accent = hex;
  if (hex) {
    const s = document.documentElement.style; Object.entries({ '--jade': '#13362F', '--ink': '#13362F', '--mut': '#4C6159', '--mut2': '#3D544B', '--deep': '#0D1F1B' }).forEach(([k, v]) => s.setProperty(k, C.tint(v))); s.setProperty('--inkr', C.tone('#13362F').join(','));
    document.querySelector('meta[name=theme-color]').content = '#' + C.tone('#13362F').map(v => v.toString(16).padStart(2, '0')).join('');
    const ic = document.querySelector('link[rel=icon]'); ic.href = ic.href.replace('%2313362F', '%23' + C.tone('#13362F').map(v => v.toString(16).padStart(2, '0')).join(''));
    const [, c, h] = lch(rgb(hex)), d = (h * 57.2958 + 360) % 360, nm = c < .02 ? ['Smoke', 'Usok'] : d < 12 || d >= 340 ? ['Rosewood', 'Rosewood'] : d < 38 ? ['Oxblood', 'Oxblood'] : d < 72 ? ['Rust', 'Kalawang'] : d < 108 ? ['Ochre', 'Okre'] : d < 150 ? ['Moss', 'Lumot'] : d < 200 ? ['Jade', 'Jade'] : d < 288 ? ['Midnight', 'Hatinggabi'] : ['Plum', 'Duhat'];
    const f = C.fabrics.find(x => x.id === 'jade'); f.hex = '#' + C.tone('#1D5A4C').map(v => v.toString(16).padStart(2, '0')).join(''); f.en[0] = nm[0]; f.fil[0] = nm[1];
  }

  /* ---------- names ---------- */
  const name = tidy(q.get('brand'), 60); C.doors = ['Escolta', 'Nocturne']; C.title = 'Escolta Nocturne';
  if (name) {
    const pair = q.get('kind') === 'event' ? [name] : name.split(/\s*[&+]\s*|\s+(?:and|at)\s+/i).filter(Boolean);
    C.preview = true; C.house = pair.length !== 2; C.couple = C.house ? [name] : pair; C.title = C.house ? name : pair.join(' & ');
    let h = 0; for (const x of C.title.toLowerCase()) h = (h * 31 + x.codePointAt(0)) >>> 0; C.ns = 'en27_' + h.toString(36) + '_';
    if (C.house) { const w = name.split(' '); let b = 1, bd = 1e9; for (let i = 1; i < w.length; i++) { const d = Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length); if (d < bd) { bd = d; b = i; } } C.doors = w.length > 1 ? [w.slice(0, b).join(' '), w.slice(b).join(' ')] : [name, 'Nocturne']; } else C.doors = pair;
    const first = s => { const m = s.match(/[\p{L}\p{N}]/u); return m ? m[0].toLocaleUpperCase() : ''; }; C.mark = (C.house ? name.split(/[\s&+]+/).map(first).join('').slice(0, 2) : pair.map(first).join('')) || 'EN';
    ['en', 'fil'].forEach(l => { const T = C.text[l]; T.tag = C.title; T.where_kept = T.p_kept; T.h_is = T.p_desk; if (C.title.length < 19) T.bar_p = T.bar_b; T.sample = T.p_sample; if (C.house) Object.assign(T, C.event_text[l]); });
    if (C.house) { Object.entries(C.event_text.evening).forEach(([i, v]) => Object.assign(C.evening[i], v)); C.telegrams = C.event_text.telegrams; Object.entries(C.event_text.faqs).forEach(([i, v]) => { C.faqs[i] = v; }); C.gifts = []; }
    document.title = `${C.title}, 12 December 2027`;
  }
  const lg = tidy(q.get('logo'), 300); if (/^[\p{L}\p{N}&.+]{1,4}$/u.test(lg)) C.mark = lg; else if (/^https:\/\/[^\s"'\\]+\.(png|jpe?g|webp|svg)(\?[^\s"'\\]*)?$/i.test(lg)) { C.logo_url = lg; C.mark = C.mark || 'EN'; }

  /* ---------- currency ---------- */
  const cur = (q.get('currency') || '').toUpperCase(); let known = false; try { known = /^[A-Z]{3}$/.test(cur) && Intl.supportedValuesOf('currency').includes(cur); } catch (e) { known = ['PHP', 'USD', 'EUR', 'GBP', 'AUD', 'CAD', 'SGD', 'JPY', 'HKD', 'AED'].includes(cur); }
  if (known && C.gifts.length) {
    C.currency = cur; const say = l => { let n = cur, s = cur; try { n = new Intl.DisplayNames([l], { type: 'currency' }).of(cur); s = new Intl.NumberFormat(l, { style: 'currency', currency: cur, maximumFractionDigits: 0 }).formatToParts(0).find(p => p.type === 'currency').value; } catch (e) {} return `Bank transfer, ${n}${s !== cur ? ` (${s})` : ''}`; };
    const bank = to => ({ en: say('en'), fil: say('fil'), to, value: to === '{a}' ? '0000 0000 3434' : '0000 0000 1212' }); C.gifts = cur === 'PHP' ? [C.gifts[0], bank('{b}')] : [bank('{a}'), bank('{b}')];
  }
  const vars = { a: C.couple[0], b: C.couple[1] || C.couple[0], c: C.title }; C.fill = (s, v) => s.replace(/\{(\w)\}/g, (m, n) => v && v[n] !== undefined ? v[n] : vars[n] !== undefined ? vars[n] : m);
})();
