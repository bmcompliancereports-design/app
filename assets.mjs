// THE CAMPAIGN. All numbers are 2x-master pixels. `lock` lists the decomposition rules an asset must satisfy; build.mjs tests them.
export const T = { obsidian: '#080707', charcoal: '#141210', paper: '#F1EDE5', vermilion: '#DB2E29' };
// Measured anchors in the cover masters (source pixels)
export const A = {
  habi:       { f: 'covers/habi.jpg', w: 1817, h: 2272, x: 908, y: 1134 },            // knot, cord centreline
  cord:       { f: 'covers/habi-cord.webp', w: 1817, h: 704, x: 908, y: 281 },        // same cord, cut out
  escolta:    { f: 'covers/escolta.jpg', w: 1752, h: 2336, x: 877, y: 1169, r: 421 }, // dial centre, outer radius
  amalfi:     { f: 'covers/amalfi.jpg', w: 2336, h: 1752, x: 1735, y: 695, r: 468 },  // canopy centre, outer radius
  hamog:      { f: 'covers/hamog.jpg', w: 2336, h: 1752, x: 1160, y: 950 },           // Taal island
  hardin:     { f: 'covers/hardin.jpg', w: 1752, h: 2336, x: 876, y: 1180 },          // garland
  intramuros: { f: 'covers/intramuros.jpg', w: 1752, h: 2336, x: 885, y: 1200 },      // seam
  piedra:     { f: 'covers/piedra.jpg', w: 1752, h: 2336, x: 875, y: 1551, r: 146 },  // seal
};
const cap = (n, w = 780, h = 1688) => ({ f: `captures/${n}.png`, w, h, x: 0, y: 0 }), desk = n => cap(n, 2880, 1800);
// img: source point (ax,ay) lands on canvas (cx,cy) at scale s, clipped to box [x,y,w,h]; rot turns the box about its centre
const img = (a, s, cx, cy, box, o = {}) => ({ k: 'img', f: a.f, w: a.w, h: a.h, ax: o.ax ?? a.x, ay: o.ay ?? a.y, s, cx, cy, box, ...o });
const tx = (cls, x, y, w, html, o = {}) => ({ k: 'txt', cls, x, y, w, html, ...o });
const H = (x, y, w, size, html, o) => tx('headline', x, y, w, html, { size, ...o }), Mo = (html, o = {}) => tx('mono', 84, 2047, 1992, html, o);
const em = s => `<i>${s}</i>`;
const F = (w, h) => [0, 0, w, h];
const deco = (type, id, title, w, h, bg, layers, o = {}) => ({ id, title, w, h, bg, layers, group: type, lock: [], shots: [], ...o });
export const ASSETS = [];
const add = (...a) => ASSETS.push(deco(...a));
const SQ = [2160, 2160];

// Verb colour rule: vermilion italic where it reaches 3:1 on the image behind it, otherwise paper italic (emInk: 'paper').
/* 1. LAUNCH */
const fan = (a, s, cx, cy, w, h, rot, o = {}) => img(a, s, o.ix ?? cx, o.iy ?? cy, [cx - w / 2, cy - h / 2, w, h], { rot, shadow: 1, ...o });
add('launch', 'launch-01', 'Seven ways in.', ...SQ, 'obsidian', [
  fan(A.escolta, .40, 250, 1180, 660, 930, -13, { ix: 180, iy: 1180 }),
  fan(A.amalfi, .47, 1925, 1180, 640, 820, 13, { ix: 1920, iy: 1120 }),
  fan(A.hamog, .54, 706, 1130, 620, 940, -8, { ix: 515, iy: 1100 }),
  fan(A.hardin, .42, 1360, 1130, 640, 960, 8, { ix: 1612, iy: 1110 }),
  fan(A.intramuros, .43, 920, 1090, 600, 980, -4, { ix: 702, iy: 1080 }),
  fan(A.piedra, .52, 1230, 1090, 620, 980, 4, { ix: 1462, iy: 1250 }),
  img(A.habi, .62, 1080, 980, [780, 420, 600, 1200], { shadow: 1 }),
  H(84, 120, 1992, 120, `Seven ways ${em('in.')}`), Mo('01 / SEVEN WAYS IN'),
], { lock: [['headlineBox', 84, 120, 2076, 280], ['cordY', 980]] , shots: ['habi-mobile-2x'], art: 'cover masters'});
ASSETS.push({ id: 'launch-02', group: 'launch', title: '15 s MP4', w: 1080, h: 1350, video: true, shots: ['habi (record.mjs)'], lock: [['video', 1080, 1350, 60, 15]] });
add('launch', 'launch-03', 'Push. Pull. Wipe. Break.', ...SQ, 'paper', [
  img(A.intramuros, .66, 560, 1130, [130, 520, 860, 1240], { shadow: 1 }),
  img(A.hamog, .62, 1500, 760, [900, 420, 1176, 760], { shadow: 1 }),
  img(cap('piedra-broken-mobile-2x'), .82, 1190, 900, [1190, 900, 640, 1140], { shadow: 1 }),
  img(A.cord, 2160 / 1817, 1080, 980, F(2160, 2160)),
  H(84, 120, 1992, 120, `Push. ${em('Pull.')} Wipe. Break.`, { ink: 'obsidian' }), Mo('03 / SEVEN WAYS IN', { ink: 'obsidian' }),
], { lock: [['cordY', 980]], shots: ['piedra-broken-mobile-2x'] });
add('launch', 'launch-04', 'Roll. Turn. Part.', ...SQ, 'obsidian', [
  img(A.hardin, .80, 1935, 1160, [1600, 520, 760, 1260], { rot: -12, shadow: 1 }),
  img(A.amalfi, .74, 1370, 950, [640, 440, 1090, 1290], { shadow: 1 }),
  img(A.escolta, 420 / 421, 504, 1240, [44, 620, 920, 1240], { rot: 12, shadow: 1 }),
  H(84, 120, 1992, 120, `${em('Roll.')} Turn. Part.`), Mo('04 / SEVEN WAYS IN'),
], { lock: [['radius', 'escolta', 420]], shots: ['amalfi-mobile-2x', 'escolta-turned-mobile-2x', 'hardin-parting-mobile-2x'] });
{ // the measured reservation text (106.2,581.0,177.5,94.4 css) is scaled so its height is exactly 180 and it is centred in the locked box
  const s = 180 / (94.4 * 2), top = 1100 - 581 * 2 * s, left = 1600 - 195 * 2 * s, dw = 1300, dx = left + .12 * dw - dw;
  add('launch', 'launch-05', 'The first name on it might be yours.', ...SQ, 'paper', [
    img(desk('amalfi-desktop-2x'), dw / 2880, dx, 1080, [dx, 1080, dw, dw * .625], { shadow: 1 }),
    img(cap('habi-mobile-2x'), s, left, top, [left, top, 780 * s, 1688 * s], { shadow: 1 }),
    H(84, 120, 1080, 140, `The first name on it might be ${em('yours.')}`, { ink: 'obsidian' }), Mo('05 / SEVEN WAYS IN', { ink: 'obsidian' }),
  ], { lock: [['keepBox', 1280, 1100, 1920, 1280]], shots: ['amalfi-desktop-2x', 'habi-mobile-2x'] });
}
add('launch', 'launch-06', 'G. Studio Unfold. Comment “UNFOLD”.', ...SQ, 'charcoal', [
  { k: 'box', box: [1040, 760, 80, 80], fill: 'vermilion' },
  H(84, 920, 1992, 140, 'G. Studio Unfold.', { align: 'center' }), tx('body', 84, 1120, 1992, 'Comment “UNFOLD”.', { size: 48, align: 'center' }),
  Mo('COMMENT UNFOLD', { align: 'center' }),
], { lock: [['square', 80]] });

/* 2. CAROUSEL A */
add('A', 'a-01', 'Whose name comes first on a wedding invitation?', ...SQ, 'obsidian', [
  img(A.habi, 1.85, 1680, 980, F(2160, 2160)),
  H(84, 180, 1400, 140, `Whose name comes ${em('first')} on a wedding invitation?`, { emInk: 'paper' }), Mo('01 / THE FIRST NAME THEY SEE'),
], { lock: [['cordY', 980], ['knotX', 1680]], shots: ['habi-mobile-2x'] });
{ const s = 300 / (105.3 * 2);
  add('A', 'a-02', 'Reserved for Ninang Cora', ...SQ, 'obsidian', [
    img(desk('habi-desktop-2x'), s, 1080, 900, [0, 0, 2160, 900 + (900 - 616) * 2 * s], { ax: 1440, ay: 1232 }),
    H(84, 1800, 1992, 112, `In this one, it’s ${em('Ninang Cora’s.')}`), Mo('02 / THE FIRST NAME THEY SEE'),
  ], { lock: [['bandY', 900, 1200]], shots: ['habi-desktop-2x', 'habi-mobile-2x'] }); }
add('A', 'a-03', 'Pull the thread.', ...SQ, 'obsidian', [
  img(desk('habi-pull40-desktop-2x'), 1.5, 1080, 980, F(2160, 2160), { ax: 1440, ay: 900 }),
  H(84, 1180, 640, 140, 'Pull the thread.'),
], { lock: [['cordY', 980], ['knotX', 1080]], shots: ['habi-pull40-desktop-2x', 'habi-pull40-mobile-2x'] });
add('A', 'a-04', 'Then the couple’s names appear.', ...SQ, 'obsidian', [
  img(desk('habi-name-tala-desktop-2x'), 1.44, 1080, 610, [0, 0, 2160, 1080], { ax: 1480, ay: 1290 }),
  img(desk('habi-name-elias-desktop-2x'), 1.31, 1080, 1630, [0, 1080, 2160, 1080], { ax: 1425, ay: 1345 }),
  H(84, 96, 1992, 96, 'Then the couple’s names appear.'),
], { lock: [['uniformScale']], shots: ['habi-name-tala-desktop-2x', 'habi-name-elias-desktop-2x'] });
add('A', 'a-05', 'Where to go. What to wear.', ...SQ, 'charcoal', [
  img(cap('habi-venue-mobile-2x'), 1.22, 84, 84, [84, 84, 951.6, 1500], { ay: 112 }),
  img(cap('habi-attire-mobile-2x'), 1.22, 1124.4, 460, [1124.4, 460, 951.6, 1500], { ay: 112 }), H(1124, 120, 952, 112, 'Where to go.<br>What to wear.'), Mo('05 / THE FIRST NAME THEY SEE'),
], { shots: ['habi-venue-mobile-2x', 'habi-attire-mobile-2x'] });
add('A', 'a-06', 'Who gets yours first?', ...SQ, 'paper', [
  img(cap('habi-reply-mobile-2x'), 1.5, 1180, 0, [1180, 0, 980, 2160], { ay: 112, shadow: 1 }),
  H(84, 180, 1010, 140, `Who gets yours ${em('first?')}`, { ink: 'obsidian' }), tx('body', 84, 540, 1000, 'Comment “UNFOLD”.', { size: 48, ink: 'obsidian' }), Mo('06 / THE FIRST NAME THEY SEE', { ink: 'obsidian' }),
], { lock: [['bg', 'paper']], shots: ['habi-reply-mobile-2x'] });

/* 3. CAROUSEL B: released from HOLD. The Habí Host Desk was captured in preview mode with Cora's own reply (2 of 3 seats). */
const cssAt = (n, k, x, yCss, X, Y, box, o = {}) => img(cap(n), k / 2, X, Y, box, { ax: x * 2, ay: yCss * 2, ...o }); // css point -> canvas point at k canvas px per css px
{ const k = 2.849; add('B', 'b-01', 'Three seats reserved. How many said yes?', ...SQ, 'obsidian', [
  img(desk('habi-desktop-2x'), k / 2, 1080, 1280, [0, 0, 2160, 1810], { ax: 1440, ay: 1402 }),
  H(84, 1835, 1992, 96, `Three seats reserved.<br>How many ${em('said yes?')}`)], { lock: [['numY', 1280]], shots: ['habi-desktop-2x'] }); }
add('B', 'b-02', 'Start with the reply.', ...SQ, 'charcoal', [
  cssAt('habi-desk-cora-mobile-2x', 5, 24, 484, 204, 1280, [84, 1070, 1866, 460]), H(84, 180, 1992, 140, `Start with ${em('the reply.')}`), Mo('02 / HOW MANY ARE COMING')], { lock: [['numY', 1280]], shots: ['habi-desk-cora-mobile-2x'] });
add('B', 'b-03', 'Seats reserved. Seats confirmed.', ...SQ, 'charcoal', [
  cssAt('habi-reply-two-mobile-2x', 4.2, 20, 428, 124, 1280, [84, 850, 976, 560]), cssAt('habi-desk-cora-mobile-2x', 4.2, 20, 484, 1140, 1280, [1100, 1120, 976, 290]),
  H(84, 180, 1992, 140, `Seats reserved.<br>${em('Seats confirmed.')}`), Mo('03 / HOW MANY ARE COMING')], { lock: [['numY', 1280]], shots: ['habi-reply-two-mobile-2x', 'habi-desk-cora-mobile-2x'] });
add('B', 'b-04', 'One detail for the caterer.', ...SQ, 'charcoal', [
  cssAt('habi-desk-cora-mobile-2x', 5, 24, 785, 204, 1280, [84, 1080, 1866, 460]), H(84, 180, 1992, 140, `One detail for ${em('the caterer.')}`), Mo('04 / HOW MANY ARE COMING')], { lock: [['numY', 1280]], shots: ['habi-desk-cora-mobile-2x'] });
add('B', 'b-05', 'See how replies work.', ...SQ, 'paper', [
  cssAt('habi-reply-two-mobile-2x', 5, 24, 200, 204, 1130, [84, 1050, 1950, 560], { shadow: 1 }), H(84, 180, 1992, 140, `See how ${em('replies')} work.`, { ink: 'obsidian' }), tx('body', 84, 380, 1500, 'Comment “UNFOLD”.', { size: 48, ink: 'obsidian' }), Mo('05 / HOW MANY ARE COMING', { ink: 'obsidian' })], { lock: [['bg', 'paper']], shots: ['habi-reply-two-mobile-2x'] });

/* 4. CAROUSEL C */
add('C', 'c-01', 'What do you need before you send the link?', ...SQ, 'paper', [
  img(A.amalfi, 1.05, 1640, 560, [1080, 0, 1080, 1080], { r: '0 0 0 380px' }),
  H(84, 1240, 1992, 140, 'September 17–19, 2027', { ink: 'obsidian' }), H(84, 1520, 1150, 96, `What do you need before you ${em('send the link?')}`, { ink: 'obsidian' })], { lock: [['cornerRadius', 380], ['largest', 'date'], ['bg', 'paper']], shots: ['amalfi-mobile-2x'] });
add('C', 'c-02', 'First, choose how it opens.', ...SQ, 'paper', [
  img(A.amalfi, 1.75, 560, 1220, [0, 620, 1240, 1540], { r: '0 380px 0 0' }), img(cap('amalfi-gate-mobile-2x'), 1.02, 1200, 380, [1200, 380, 795.6, 1696], { shadow: 1 }),
  H(84, 150, 1060, 140, `First, choose how it ${em('opens.')}`, { ink: 'obsidian' })], { lock: [['cornerRadius', 380]], shots: ['amalfi-gate-mobile-2x'] });
add('C', 'c-03', 'Send your names, venue and plans.', ...SQ, 'paper', [
  img(cap('amalfi-mobile-2x'), 1.3, 1000, 84, [1000, 84, 1014, 600], { ay: 130, shadow: 1 }), img(cap('amalfi-mobile-2x'), 1.3, 1000, 740, [1000, 740, 1014, 380], { ay: 1320, shadow: 1 }), img(cap('amalfi-weekend-mobile-2x'), 1.3, 1000, 1176, [1000, 1176, 1014, 900], { ay: 700, shadow: 1 }),
  H(84, 180, 840, 140, `Send your names, venue and ${em('plans.')}`, { ink: 'obsidian' }), Mo('03 / FROM YOUR DATE TO THEIR PHONES', { ink: 'obsidian' })], { shots: ['amalfi-mobile-2x', 'amalfi-weekend-mobile-2x'] });
add('C', 'c-04', 'Try it on your phone.', ...SQ, 'obsidian', [
  img(cap('amalfi-weekend-mobile-2x'), 1.18, 1155.6, 84, [1155.6, 84, 920.4, 1992]), H(84, 180, 980, 140, `Try it on ${em('your phone.')}`), Mo('04 / FROM YOUR DATE TO THEIR PHONES')], { shots: ['amalfi-weekend-mobile-2x'] });
add('C', 'c-05', 'Ready to send yours? Message me your date.', ...SQ, 'paper', [
  img(desk('amalfi-desktop-2x'), 1.2, 0, 1760, [0, 1760, 2160, 400], { ax: 1000, ay: 1170 }),
  H(84, 180, 1992, 140, `Ready to send yours?<br>${em('Message me your date.')}`, { ink: 'obsidian' }), tx('body', 84, 560, 1992, 'unfold-gstudioph.netlify.app', { size: 48, ink: 'obsidian' })], { lock: [['bg', 'paper']], shots: ['amalfi-desktop-2x'] });

/* 5. CAROUSEL D */
const rate = (n, p, line) => [H(84, 1480, 1500, 140, em(n), { ink: 'obsidian' }), H(84, 1680, 1500, 140, p, { ink: 'obsidian', price: 1 }), tx('body', 84, 1880, 1500, line, { size: 48, ink: 'obsidian' })], PL = { lock: [['priceY', 1680], ['sameX', 84]] };
add('D', 'd-01', 'What changes when the budget changes?', ...SQ, 'paper', [
  { k: 'box', box: [1000, 760, 1076, 1316], fill: 'paper', shadow: 1 }, { k: 'box', box: [1090, 850, 986, 1226], fill: 'paper', shadow: 1 }, img(A.piedra, .98, 1630, 1450, [1180, 940, 896, 1136], { ax: 860, ay: 900, shadow: 1 }),
  H(84, 180, 1700, 140, `What changes when the ${em('budget')} changes?`, { ink: 'obsidian' })], { lock: [['bg', 'paper']] });
add('D', 'd-02', 'Essential. Start with a design you love.', ...SQ, 'paper', [img(A.intramuros, .57, 1577, 749, [1078, 84, 998, 1330], { ax: 876, ay: 1168, shadow: 1 }), ...rate('Essential.', '₱4,500', 'Start with a design you love.')], { ...PL });
add('D', 'd-03', 'Signature. Make the details yours.', ...SQ, 'paper', [img(cap('amalfi-gate-mobile-2x'), .78, 760, 84, [760, 84, 608.4, 1316], { shadow: 1 }), img(cap('amalfi-gate-variant-mobile-2x'), .78, 1467.6, 84, [1467.6, 84, 608.4, 1316], { shadow: 1 }), ...rate('Signature.', '₱7,500', 'Make the details yours.')], { ...PL, shots: ['amalfi-gate-mobile-2x', 'amalfi-gate-variant-mobile-2x'] });
add('D', 'd-04', 'Bespoke. Start with your story.', ...SQ, 'paper', [H(84, 180, 1400, 140, `Start with ${em('your story.')}`, { ink: 'obsidian' }), ...rate('Bespoke.', 'From ₱15,000', '').slice(0, 2)], { ...PL });
add('D', 'd-05', 'Tell me your date and what you have in mind.', ...SQ, 'paper', [H(84, 860, 1800, 140, `Tell me ${em('your date')} and what you have in mind.`, { ink: 'obsidian' })], { lock: [['bg', 'paper']] });

/* 6. PAIRING */
add('pairing', 'pair-01', 'Do you picture rain or sunshine?', ...SQ, 'obsidian', [
  img(cap('escolta-turned-mobile-2x'), 3, 540, 420, [0, 300, 1080, 1640], { ax: 387, ay: 777 }), img(A.amalfi, 1.0, 1620, 420, [1080, 300, 1080, 1640], { ay: 227 }), H(84, 110, 1992, 112, `Do you picture rain ${em('or sunshine?')}`)], { lock: [['umbrellaTop', 420]], shots: ['escolta-turned-mobile-2x'] });
add('pairing', 'pair-02', 'Rain in Escolta.', ...SQ, 'obsidian', [img(A.escolta, 420 / 421, 1287, 1164, [414, 0, 1746, 2160]), H(84, 180, 1992, 140, `${em('Rain')} in Escolta.`, { emInk: 'paper' })], { lock: [['radius', 'escolta', 420], ['dialX', 1287]], shots: ['escolta-gate-mobile-2x'] });
add('pairing', 'pair-03', 'Sun in Praiano.', ...SQ, 'paper', [img(A.amalfi, 420 / 468, 1287, 1164, [0, 542, 1824, 1569]), H(84, 180, 1992, 140, `${em('Sun')} in Praiano.`, { ink: 'obsidian' })], { lock: [['radius', 'amalfi', 420], ['dialX', 1287]] });
add('pairing', 'pair-04', 'Turn the dial. Roll the film.', ...SQ, 'charcoal', [img(cap('escolta-gate-mobile-2x'), .95, 260, 440, [260, 440, 741, 1603]), img(cap('amalfi-gate-mobile-2x'), .95, 1159, 440, [1159, 440, 741, 1603]), H(84, 150, 1992, 140, `Turn the dial. ${em('Roll the film.')}`)], { shots: ['escolta-gate-mobile-2x', 'amalfi-gate-mobile-2x'] });
add('pairing', 'pair-05', 'City or coast?', ...SQ, 'paper', [img(A.escolta, 1.55, 560, 1100, [84, 640, 960, 1200], { ax: 1230, ay: 1560 }), img(A.amalfi, 1.15, 1596, 1240, [1116, 640, 960, 1200], { ax: 1130, ay: 980 }), H(84, 180, 1992, 140, `City ${em('or coast?')}`, { ink: 'obsidian' }), tx('mono', 84, 1880, 960, 'ESCOLTA NOCTURNE', { ink: 'obsidian' }), tx('mono', 1116, 1880, 960, 'THE AMALFI BEACH CLUB', { ink: 'obsidian' })], { lock: [['bg', 'paper']] });

/* POSTERS 2160x2700 + STORIES 2160x3840 (recomposed, never stretched) */
const PW = 2160, PH = 2700, SH = 3840;
const poster = (n, slug, title, P, S, o) => { add('poster', `p${n}-${slug}`, title, PW, PH, ...P, o); for (const [i, s] of S.entries()) add('story', `s${n}-${slug}${i ? '-f' + (i + 1) : ''}`, title + (i ? `, frame ${i + 1}` : ''), PW, SH, ...s, { ...o, lock: (o.lock || []).filter(l => l[0] === 'x') , ...(s[2] || {}) }); };
const mono = (y, t, o) => tx('mono', 84, y, 1992, t, o);
poster('01', 'intramuros', 'Push.', ['obsidian', [img(A.intramuros, 2160 / 1752 * 1.05, 1080, 1290, F(PW, PH)),
  H(170, 1560, 800, 140, em('Push.')), H(1200, 1930, 850, 140, 'The wedding starts on the other side.'), mono(2586, 'CASA INTRAMUROS')]],
  [['obsidian', [img(A.intramuros, 3840 / 2336 * 1.03, 1080, 1960, F(PW, SH)), H(200, 2300, 800, 140, em('Push.'), { emInk: 'paper' }), H(1220, 2300, 800, 140, 'Who’s on the other side?')]]],
  { shots: ['intramuros-open-mobile-2x'] });
poster('02', 'hardin', 'Part.', ['obsidian', [img(A.hardin, 1.5, 846, 948, F(PW, PH), { ay: 1168 }),
  H(330, 2110, 1150, 140, `${em('Part.')}<br>The invitation is behind the leaves.`), mono(2586, 'HARDIN')]],
  [['obsidian', [img(A.hardin, 1.66, 1080, 1676, [0, 0, PW, 3400], { ay: 1296 }), { k: 'fade', box: [0, 3080, PW, 322], to: 'obsidian' }, H(500, 2790, 1160, 140, `${em('Part.')}<br>The invitation is behind the leaves.`, { align: 'center' }), { k: 'slot', box: [580, 1800, 1000, 420], label: 'IG POLL STICKER: Garden or courtyard?' }]]],
  { shots: ['hardin-parting-mobile-2x'] });
poster('03', 'habi', 'Pull.', ['paper', [img(A.habi, 1.52, 1330, 1120, [0, 0, PW, 1960]),
  H(84, 2080, 1992, 140, `${em('Pull.')}<br>How do you open a link?`, { ink: 'obsidian' }), mono(2586, 'HABÍ', { ink: 'obsidian' })]],
  [['obsidian', [img(A.habi, 1.71, 1080, 1900, F(PW, SH)), H(84, 1140, 1992, 140, em('Pull.'), { align: 'center', emInk: 'paper' }), H(84, 2500, 1992, 140, 'How do you open a link?', { align: 'center' }), { k: 'slot', box: [630, 2700, 900, 220], label: 'IG LINK STICKER' }]]],
  { shots: ['habi-mobile-2x', 'habi-pull40-mobile-2x'] });
poster('04', 'escolta', 'Turn.', ['obsidian', [img(A.escolta, 2.14, 1420, 1830, F(PW, PH)), { k: 'arc', cx: 1420, cy: 1830, r: 990, size: 96, text: 'Escolta Nocturne', from: -152 },
  H(84, 150, 1992, 140, `${em('Turn.')}<br>The doors open at four.`, { emInk: 'paper' })]],
  [['obsidian', [img(A.escolta, 1.95, 1200, 2050, F(PW, SH)), { k: 'arc', cx: 1200, cy: 2050, r: 900, size: 96, text: 'Escolta Nocturne', from: -150 }, H(84, 560, 1992, 140, `${em('Turn.')}<br>The doors open at four.`, { emInk: 'paper' })]],
   ['obsidian', [img(cap('escolta-turned-mobile-2x'), 2.77, 0, 0, F(PW, SH), { ay: 150 })], { still: 1 }]],
  { shots: ['escolta-turned-mobile-2x'] });
poster('05', 'piedra', 'Break.', ['paper', [img(A.piedra, 2.3, 900, 1230, F(PW, PH)),
  H(330, 1590, 1500, 140, `${em('Break')} the seal to open your letter.`, { ink: 'obsidian' }), mono(2586, 'CASA DE PIEDRA')]],
  [['paper', [img(A.piedra, 1.9, 1080, 2500, F(PW, SH)), H(120, 540, 500, 140, `${em('Break')}<br>the<br>seal.`, { ink: 'obsidian' })]]],
  { shots: ['piedra-broken-mobile-2x'] });
poster('06', 'amalfi', 'Roll.', ['paper', [img(A.amalfi, 1.42, 1180, 986, [0, 0, PW, 2060], { ax: 1560 }),
  H(84, 2170, 1992, 140, `${em('Roll.')}<br>Save the date. Roll the film.`, { ink: 'obsidian' }), mono(2586, 'THE AMALFI BEACH CLUB', { ink: 'obsidian' })]],
  [['vermilion', [img(A.amalfi, 2.21, 1600, 1530, F(PW, SH)), H(84, 2860, 900, 140, `${em('Roll.')}<br>Save the date. Roll the film.`, { emInk: 'paper' })]],
   ['obsidian', [img(cap('amalfi-mobile-2x'), 2.77, 0, 0, F(PW, SH), { ay: 135 })], { still: 1 }]],
  { shots: ['amalfi-mobile-2x'] });
poster('07', 'hamog', 'Wipe.', ['obsidian', [img(A.hamog, 1.72, 1080, 1330, F(PW, PH)),
  H(84, 250, 1992, 140, `${em('Wipe.')}<br>Clear a little mist. Find the lake.`, { ink: 'obsidian', emInk: 'obsidian' }), mono(2586, 'HAMOG')]],
  [['obsidian', [img(A.hamog, 2.41, 1080, 1920, F(PW, SH)), H(84, 2760, 1992, 140, `${em('Wipe.')}<br>Clear a little mist. Find the lake.`, { emInk: 'paper' })]]],
  { shots: ['hamog-midwipe-mobile-2x'] });
const strips = (y, h, axis) => [['intramuros', 1.3], ['habi', 1.3], ['hamog', 1.55], ['piedra', 1.9], ['amalfi', 1.75], ['escolta', 1.3], ['hardin', 1.3]].map(([k, s], i) => { const a = A[k], x = Math.round(i * PW / 7), w = Math.round((i + 1) * PW / 7) - x; const m = Math.max(s, (axis - y) / a.y, (y + h - axis) / (a.h - a.y)); return img(a, m, x + w / 2, axis, [x, y, w, h]); });
poster('08', 'collection', 'Seven ways in.', ['paper', [...strips(0, 2080, 1200),
  H(84, 2180, 1992, 140, `Seven ways ${em('in.')}<br>Which one feels like you?`, { ink: 'obsidian' }), mono(2586, 'G. STUDIO UNFOLD', { ink: 'obsidian' })]],
  [['obsidian', [...strips(1240, 2600, 2400), { k: 'slot', box: [84, 960, 1000, 200], label: 'IG LINK STICKER' }, H(84, 560, 1992, 140, `Seven ways ${em('in.')}<br>Which one feels like you?`)]]],
  { lock: [['axis', 1200], ['strips', 7]], shots: [] });
const HM = `${em('Look closer.')}<br>How many threads does it take to spell a name?`, TALA = desk('habi-name-tala-desktop-2x');
poster('09', 'weaving', 'Look closer.', ['obsidian', [img(TALA, 3.1, 1080, 600, [0, 0, PW, 1220], { ax: 1010, ay: 1300 }), img(TALA, 1.44, 1080, 2230, [0, 1840, PW, 860], { ax: 1480, ay: 1290 }), H(84, 1300, 1992, 140, HM)]],
  [['obsidian', [img(TALA, 3.4, 1080, 1500, [0, 0, PW, 2700], { ax: 1010, ay: 1290 }), H(84, 2780, 1992, 140, HM)]],
   ['obsidian', [img(TALA, 1.44, 1080, 1900, [0, 1260, PW, 1370], { ax: 1480, ay: 1290 })]]],
  { shots: ['habi-name-tala-desktop-2x'] });
const sw = (y, h) => ({ k: 'swatches', box: [0, y, PW, h], src: 'captures/amalfi-attire-mobile-2x.png', y: 1000 });
poster('10', 'dress-code', 'What to wear.', ['paper', [img(cap('amalfi-attire-mobile-2x'), 1.5, 906, 620, [906, 620, 1170, 1180], { ay: 104, shadow: 1 }), sw(1960, 740),
  H(84, 150, 1992, 140, em('What to wear.')), H(84, 700, 800, 112, 'What does coastal black tie look like?', { ink: 'obsidian' })]],
  [['paper', [H(84, 560, 1500, 140, `${em('What to wear.')}<br>What does coastal black tie look like?`, { ink: 'obsidian' }), img(cap('amalfi-attire-mobile-2x'), 1.9, 339, 1160, [339, 1160, 1482, 980], { ay: 104, shadow: 1 }), tx('body', 84, 2270, 1992, 'Save this.', { size: 48, ink: 'obsidian', align: 'center' }), sw(2440, 1400)]]],
  { shots: ['amalfi-attire-mobile-2x'] });
