/* The dye pot: turns one colour into the whole palette, and one line of text into names for the loom.
   Used by the page and by api/share.js, so a link's picture always matches the page it opens. */
(typeof window === 'undefined' ? globalThis : window).Dye = (() => {
'use strict';
const lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, gam = v => 255 * (v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055);
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hex = c => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
const lch = c => { const [r, g, b] = c.map(lin), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b), A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s; return [.2104542553 * l + .793617785 * m - .0040720468 * s, Math.hypot(A, B), Math.atan2(B, A)]; };
const out = (L, c, h) => { const a = c * Math.cos(h), b = c * Math.sin(h), l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3; return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s]; };
const lum = c => { const [r, g, b] = c.map(lin); return .2126 * r + .7152 * g + .0722 * b; }, COTTON = lum([244, 239, 230]), BASE = lch(rgb('#1A2744'));
/* Move one shade of the indigo family to a new hue. Its lightness barely moves, and text on it never drops under 7:1. */
function shift(h, to) {
  const [L, c] = lch(rgb(h)), [l2, c2, h2] = lch(rgb(to)); let nc = Math.min(c * c2 / BASE[1], .115), v; const nl = L + (L < .5 ? Math.min(.02, Math.max(-.03, l2 - BASE[0])) * Math.min(1, L / BASE[0]) : 0);
  do { v = out(nl, nc, h2); nc *= .94; } while (nc > .002 && v.some(x => x < -.0005 || x > 1.0005)); v = v.map(x => Math.round(gam(Math.min(1, Math.max(0, x)))));
  while (L < .5 && (COTTON + .05) / (lum(v) + .05) < 7 && (COTTON + .05) / (lum(rgb(h)) + .05) >= 7) v = v.map(x => Math.floor(x * .95)); return v;
}
const parse = s => { s = (s || '').trim().replace(/^#/, ''); if (/^[0-9a-f]{3}$/i.test(s)) s = s.replace(/./g, '$&$&'); return /^[0-9a-f]{6}$/i.test(s) ? '#' + s.toLowerCase() : ''; };
/* 0 cotton, 1 the field, 2 terracotta, 3 ecru, 4 turmeric, 5 moss, 6 stone, 7 bright indigo, 8 the couple's thread, 9 its companion.
   On a red or brown field the terracotta thread would vanish, so the thread turns to turmeric. */
function pot(accent) {
  const to = parse(accent), tone = h => to ? shift(h, to) : rgb(h), [, c, h] = lch(rgb(to || '#1A2744')), d = (h * 57.2958 + 360) % 360, warm = !!to && c > .03 && (d < 95 || d > 335);
  const p = [[244, 239, 230], tone('#1A2744'), [140, 52, 43], [233, 223, 201], [201, 138, 43], [92, 107, 56], [153, 149, 138], [69, 102, 173]];
  p.push(warm ? p[4] : p[2], warm ? p[3] : p[4]);
  const name = c < .025 ? ['Charcoal', 'Uling'] : d < 25 || d >= 345 ? ['Wine', 'Alak'] : d < 75 ? ['Cacao', 'Kakaw'] : d < 110 ? ['Bronze', 'Tanso'] : d < 172 ? ['Forest', 'Gubat'] : d < 235 ? ['Sea', 'Dagat'] : d < 290 ? ['Indigo', 'Indigo'] : ['Plum', 'Duhat'];
  return { accent: to, rgb: p, warm, name, night: tone('#0B101B'), tone: h => hex(tone(h)), rope: warm ? ['#CB9238', '#6E4711'] : ['#B4483B', '#5E1F19'], text: warm ? '#79500F' : '#8C342B' };
}
const tidy = (s, n) => (s || '').normalize('NFC').replace(/[\u0000-\u001f\u007f<>\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim().slice(0, n).trim();
/* A typed link such as ?brand=Miguel & Clara splits at the "&", so put it back together. */
const query = s => new URLSearchParams(s.replace(/([?&]brand=[^&]*)&((?:\+|%20|\s)[^=&]+)(?=&|$)/i, '$1%26$2'));
const halve = s => { const w = s.split(' '); let b = 1, bd = 1e9; for (let i = 1; i < w.length; i++) { const d = Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length); if (d < bd) { bd = d; b = i; } } return w.length > 1 ? [w.slice(0, b).join(' '), w.slice(b).join(' ')] : [s]; };
function names(q) {
  const n = tidy(q.get('brand'), 60); if (!n) return null; const p = q.get('kind') === 'event' ? [n] : n.split(/\s*[&+]\s*|\s+(?:and|at)\s+/i).filter(Boolean), house = p.length !== 2, h = halve(n);
  const first = s => { const m = s.match(/[\p{L}\p{N}]/u); return m ? m[0].toLocaleUpperCase() : ''; };
  return { title: house ? n : p.join(' & '), house, pair: house ? (h.length > 1 ? h : [n, 'Habí']) : p, mark: house ? n.split(/[\s&+]+/).map(first).join('').slice(0, 2) : p.map(first).join('&') };
}
return { pot, parse, tidy, query, names, halve, hex };
})();
if (typeof module !== 'undefined') module.exports = globalThis.Dye;
