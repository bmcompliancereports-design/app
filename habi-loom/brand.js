/* Personal previews from the link: ?brand= &accent= &logo= &currency= &kind=event &demo=clean */
(() => {
  'use strict';
  const C = window.CONFIG, q = Dye.query(location.search), who = Dye.names(q); C.query = q; C.clean = q.get('demo') === 'clean'; C.ns = 'habi.';

  /* ---------- colour ---------- */
  C.pot = Dye.pot(q.get('accent')); C.accent = C.pot.accent;
  if (C.accent) {
    const s = document.documentElement.style, p = C.pot; for (const [k, v] of Object.entries({ '--indigo': '#1A2744', '--night': '#0B101B', '--rule': '#8E98AE', '--box': '#121A2B', '--sk': '#1B2438', '--soft': '#C3CAD8', '--dim': '#46526B', '--off': '#7D879C' })) s.setProperty(k, p.tone(v));
    s.setProperty('--clay', p.text); s.setProperty('--thread', `rgb(${p.rgb[8]})`); s.setProperty('--veil', `rgba(${p.night},.997)`);
    document.querySelector('meta[name=theme-color]').content = Dye.hex(p.night);
    const ic = document.querySelector('link[rel=icon]'); ic.href = ic.href.replace('%231A2744', '%23' + Dye.hex(p.rgb[1]).slice(1)).replace('%238C342B', '%23' + Dye.hex(p.rgb[8]).slice(1));
    const d = C.dyes.find(x => x.dye === 1); d.en = [p.name[0], ...C.any_dye.en]; d.fil = [p.name[1], ...C.any_dye.fil];
  }

  /* ---------- names ---------- */
  C.title = C.couple.join(' & ');
  if (who) {
    C.preview = true; C.house = who.house; C.couple = who.pair; C.title = who.title; C.mark = who.mark || 'H'; C.sample = true;
    let h = 0; for (const x of C.title.toLowerCase()) h = (h * 31 + x.codePointAt(0)) >>> 0; C.ns = 'habi.' + h.toString(36) + '.';
    ['en', 'fil'].forEach(l => { const T = C.text[l]; Object.assign(T, C.preview_text[l]); if (C.house) Object.assign(T, C.event_text[l]); });
    if (C.house) { const E = C.event; Object.entries(E.hours).forEach(([i, v]) => Object.assign(C.hours[i], v)); Object.entries(E.faqs).forEach(([i, v]) => { C.faqs[i] = v; }); C.guests = E.guests; C.gifts = []; C.photos = { table: { ...C.photos.table, ...E.table } }; }
  }
  const lg = Dye.tidy(q.get('logo'), 300); if (/^[\p{L}\p{N}&.+]{1,4}$/u.test(lg)) C.mark = lg; else if (/^https:\/\/[^\s"'\\]+\.(png|jpe?g|webp|svg)(\?[^\s"'\\]*)?$/i.test(lg)) C.logo_url = lg;

  /* ---------- currency ---------- */
  const cur = (q.get('currency') || '').toUpperCase(); let known = false; try { known = /^[A-Z]{3}$/.test(cur) && Intl.supportedValuesOf('currency').includes(cur); } catch (e) { known = ['PHP', 'USD', 'EUR', 'GBP', 'AUD', 'CAD', 'SGD', 'JPY', 'HKD', 'AED'].includes(cur); }
  if (known && C.gifts.length) {
    C.currency = cur; const say = l => { let n = cur, s = cur; try { n = new Intl.DisplayNames([l], { type: 'currency' }).of(cur); s = new Intl.NumberFormat(l, { style: 'currency', currency: cur, maximumFractionDigits: 0 }).formatToParts(0).find(p => p.type === 'currency').value; } catch (e) {} return `${n}${s !== cur ? ` (${s})` : ''}`; };
    const bank = (to, value) => ({ to: { en: `Bank transfer in ${say('en')}, ${to}`, fil: `Bank transfer sa ${say('fil')}, ${to}` }, value }); C.gifts = cur === 'PHP' ? [C.gifts[0], bank('{b}', '0000 0000 1212')] : [bank('{a}', '0000 0000 3434'), bank('{b}', '0000 0000 1212')];
  }
})();
