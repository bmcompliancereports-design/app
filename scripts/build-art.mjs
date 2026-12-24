// Draws every Christmas decoration on the site as SVG. Run: npm run art
import { readFileSync, writeFileSync } from "node:fs";
const C = { crimson: "#B51E36", deep: "#7d1026", green: "#124A36", leaf: "#1f6b4c", mint: "#4fa07a", gold: "#EFC66D", ivory: "#FFF5E4", indigo: "#101B35", amber: "#FFB84D", rose: "#D95C68", blue: "#3d6fb8", teal: "#2b9c8e" };
const out = (n, w, h, body, extra = "") => { const s = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"${extra}>${body}</svg>`; writeFileSync(`public/art/${n}.svg`, s); console.log(n, (s.length / 1024).toFixed(1) + "KB"); };
let seed = 24; const R = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = seed / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
const n = (x) => +x.toFixed(1), P = (r, deg, cx = 0, cy = 0) => [n(cx + r * Math.sin((deg * Math.PI) / 180)), n(cy - r * Math.cos((deg * Math.PI) / 180))];
const pt = (...a) => P(...a).join(" ");

/* ---- parols ---- */
const glow = (id, c, o = 0.75) => `<radialGradient id="${id}"><stop stop-color="${c}" stop-opacity="${o}"/><stop offset=".45" stop-color="${c}" stop-opacity="${o * 0.35}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
/** Five-point star with bamboo ribs. Each arm is two paper facets, so it reads as folded and lit from inside. */
function star(cx, cy, r, light, dark, rib = C.gold, core = "#fff3cf") {
  let s = ""; const q = r * 0.42;
  for (let i = 0; i < 5; i++) {
    const a = i * 72;
    s += `<path d="M${cx} ${cy}L${pt(q, a - 36, cx, cy)}L${pt(r, a, cx, cy)}Z" fill="${light}"/><path d="M${cx} ${cy}L${pt(q, a + 36, cx, cy)}L${pt(r, a, cx, cy)}Z" fill="${dark}"/>`;
  }
  const outline = Array.from({ length: 10 }, (_, i) => pt(i % 2 ? q : r, i * 36, cx, cy)).join("L");
  const ribs = Array.from({ length: 5 }, (_, i) => `M${cx} ${cy}L${pt(r, i * 72, cx, cy)}`).join("");
  return `${s}<circle cx="${cx}" cy="${cy}" r="${r * 0.62}" fill="url(#in)"/><path d="M${outline}Z${ribs}" fill="none" stroke="${rib}" stroke-width="${r * 0.028}" stroke-linejoin="round"/><circle cx="${cx}" cy="${cy}" r="${r * 0.07}" fill="${core}"/>`;
}
/** Paper tassel: a pompom and curling strips of papel de hapon. */
function tassel(x, y, len, a, b, lean = 0) {
  let s = "";
  for (let i = -4; i <= 4; i++) { const w = i * 4.6, e = x + w * 1.7 + lean; s += `<path d="M${n(x + w * 0.4)} ${y}Q${n(x + w * 2.1)} ${n(y + len * 0.45)} ${n(e)} ${n(y + len - Math.abs(i) * 5)}" stroke="${i % 2 ? a : b}" stroke-width="4.4" fill="none" stroke-linecap="round"/>`; }
  for (let i = 0; i < 12; i++) s += `<path d="M${x} ${y}L${pt(11, i * 30, x, y)}" stroke="${i % 2 ? a : b}" stroke-width="5" stroke-linecap="round"/>`;
  return s;
}
const inner = `<radialGradient id="in"><stop stop-color="#fffbe6" stop-opacity=".95"/><stop offset=".5" stop-color="#ffe19a" stop-opacity=".5"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>`;

function classic(name, light, dark, ring, t1, t2, g) {
  const cx = 150, cy = 150; let s = `<defs>${inner}${glow("g", g)}</defs><circle cx="150" cy="150" r="150" fill="url(#g)"/>`;
  s += tassel(...P(94, 144, cx, cy), 118, t1, t2, 8) + tassel(...P(94, 216, cx, cy), 118, t1, t2, -8);
  // crepe-paper ruffle around the bamboo hoop
  for (let i = 0; i < 40; i++) { const [x, y] = P(107, i * 9, cx, cy); s += `<circle cx="${x}" cy="${y}" r="9" fill="${i % 2 ? ring : t2}"/>`; }
  s += `<circle cx="150" cy="150" r="101" fill="none" stroke="${C.gold}" stroke-width="4"/>` + star(cx, cy, 101, light, dark);
  out(`parol-${name}`, 300, 372, s);
}
classic("crimson", "#f0485c", "#c22540", C.gold, C.rose, C.ivory, C.amber);
classic("green", "#45b083", "#1f7d58", C.amber, C.leaf, C.gold, "#c9e08a");
classic("gold", "#ffd977", "#eda63a", C.crimson, C.amber, C.crimson, C.amber);
classic("rose", "#ffa3a0", "#e2616d", C.ivory, C.rose, C.gold, "#ff9d8a");

{ // capiz-shell flower parol
  let s = `<defs>${inner}${glow("g", "#ffdf9e")}</defs><circle cx="150" cy="150" r="150" fill="url(#g)"/>`;
  s += tassel(150, 250, 104, C.ivory, C.gold);
  const petal = (r, w, len, a, f) => `<path transform="rotate(${a} 150 150)" d="M150 ${150 - r}C${150 - w} ${150 - r - len * 0.45} ${150 - w * 0.7} ${150 - r - len} 150 ${150 - r - len}C${150 + w * 0.7} ${150 - r - len} ${150 + w} ${150 - r - len * 0.45} 150 ${150 - r}Z" fill="${f}" stroke="#c98f3c" stroke-width="2"/>`;
  for (let i = 0; i < 12; i++) s += petal(42, 25, 66, i * 30 + 15, i % 2 ? "#ffcf8a" : "#ff9f8f");
  for (let i = 0; i < 12; i++) s += petal(38, 21, 54, i * 30, i % 2 ? "#fff1d2" : "#ffe3ae");
  out("parol-capiz", 300, 360, s + star(150, 150, 62, "#fff6dd", "#ffd98f", "#c98f3c"));
}
{ // San Fernando giant lantern: rings of coloured bulbs
  const X = 400; let s = `<defs>${inner}${glow("g", C.amber, 0.7)}</defs><circle cx="400" cy="400" r="400" fill="url(#g)"/><circle cx="400" cy="400" r="318" fill="#2b0d2a"/>`;
  const wedge = (r0, r1, a, d, f) => `<path d="M${pt(r0, a - d, X, X)}Q${pt((r0 + r1) / 2, a - d * 1.6, X, X)} ${pt(r1, a, X, X)}Q${pt((r0 + r1) / 2, a + d * 1.6, X, X)} ${pt(r0, a + d, X, X)}Z" fill="${f}"/>`;
  for (let i = 0; i < 24; i++) s += wedge(196, 316, i * 15 + 7.5, 6, i % 2 ? C.teal : C.blue);
  for (let i = 0; i < 12; i++) s += wedge(160, 312, i * 30, 9, i % 2 ? "#ff8a3c" : C.crimson) + wedge(168, 270, i * 30, 5, C.gold);
  for (let i = 0; i < 12; i++) s += wedge(92, 196, i * 30 + 15, 10, i % 2 ? "#e2458b" : "#59b36a") + wedge(104, 168, i * 30 + 15, 5.5, C.ivory);
  for (const [r, k, c, z] of [[322, 72, C.gold, 6.5], [284, 48, C.ivory, 4], [204, 48, C.amber, 4.4], [118, 24, C.ivory, 4.4]]) for (let i = 0; i < k; i++) { const [x, y] = P(r, (i * 360) / k, X, X); s += `<circle cx="${x}" cy="${y}" r="${z}" fill="${c}"/>`; }
  out("parol-giant", 800, 800, s + `<circle cx="400" cy="400" r="104" fill="${C.deep}"/>` + star(X, X, 104, "#ffe08a", "#f59f2f", C.ivory));
}

/* ---- foliage ---- */
const needle = (id, a, b, tip) => { // one pine sprig, 140 long, pointing right
  let s = "";
  for (let i = 0; i < 34; i++) for (const d of [-1, 1]) { const x = 6 + i * 3.9, l = 30 * (1 - i / 48) * R(0.8, 1.1); s += `M${n(x)} 0l${n(l * 0.72)} ${n(d * l * 0.7)}`; }
  let t = ""; for (let i = 0; i < 26; i++) for (const d of [-1, 1]) { const x = 8 + i * 5, l = 19 * R(0.8, 1.1); t += `M${n(x)} 0l${n(l * 0.8)} ${n(d * l * 0.5)}`; }
  return `<g id="${id}" fill="none" stroke-linecap="round"><path d="M0 0H138" stroke="#5a3a22" stroke-width="3.5"/><path d="${s}" stroke="${a}" stroke-width="3"/><path d="${t}" stroke="${b}" stroke-width="2.2"/><path d="M128 0h14" stroke="${tip}" stroke-width="3"/></g>`;
};
const petalP = `<path id="pp" d="M0 0C-17 -14 -21 -40 0 -66C21 -40 17 -14 0 0Z"/>`;
const poin = (id, a, b, v) => { // poinsettia bloom, radius ~66
  let s = "";
  for (let i = 0; i < 7; i++) s += `<use href="#pp" transform="rotate(${n(i * 51.4 + 20)})" fill="${b}"/>`;
  for (let i = 0; i < 6; i++) s += `<g transform="rotate(${i * 60}) scale(.8)"><use href="#pp" fill="${a}"/><path d="M0 -6V-56M0 -22l8 -9M0 -22l-8 -9M0 -36l6 -8M0 -36l-6 -8" stroke="${v}" stroke-width="1.8" fill="none"/></g>`;
  for (let i = 0; i < 5; i++) s += `<use href="#pp" transform="rotate(${i * 72 + 30}) scale(.46)" fill="${v}"/>`;
  for (let i = 0; i < 7; i++) { const [x, y] = i ? P(7.5, i * 60) : [0, 0]; s += `<circle cx="${x}" cy="${y}" r="4" fill="${C.gold}" stroke="#7a8a2a" stroke-width="1.5"/>`; }
  return `<g id="${id}">${s}</g>`;
};
const ball = (id, c, d) => `<radialGradient id="${id}g" cx=".35" cy=".3"><stop stop-color="#fff" stop-opacity=".95"/><stop offset=".18" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></radialGradient><g id="${id}"><rect x="-5" y="-30" width="10" height="9" rx="2" fill="#c7973f"/><circle r="23" fill="url(#${id}g)"/><path d="M-22 5Q0 14 22 5" stroke="${C.ivory}" stroke-opacity=".6" stroke-width="2.5" fill="none"/></g>`;
const leafS = `<g id="lf"><path d="M0 0C-26 -22 -24 -58 0 -92C24 -58 26 -22 0 0Z" fill="${C.leaf}"/><path d="M0 -4V-82M0 -26l14 -14M0 -26l-14 -14M0 -46l11 -13M0 -46l-11 -13" stroke="#5fb088" stroke-width="2" fill="none"/></g>`;
const kit = `<defs>${petalP}${needle("s1", "#0d3a2a", "#2a8059", "#79bd8d")}${needle("s2", "#155a3f", "#3f9a6e", "#a5d59b")}${poin("p1", "#dc2f45", "#a3152c", "#f4707c")}${poin("p2", "#fff0dc", "#f3cfae", "#ffb9a8")}${ball("b1", C.gold, "#a86a1c")}${ball("b2", "#e23a50", "#6d0c20")}${ball("b3", "#4f7fd0", "#152a5c")}${leafS}</defs>`;
const use = (id, x, y, rot = 0, sc = 1) => `<use href="#${id}" transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)}) scale(${n(sc * 10) / 10})"/>`;

{ // corner bough, for the top-left; mirrored for the right
  let s = kit;
  for (let i = 0; i < 30; i++) { const t = i / 29; s += use(i % 2 ? "s1" : "s2", R(-10, 40) + t * 330, R(-10, 30) + (1 - t) * 20, R(20, 95) - t * 40, R(1, 1.6)); }
  for (let i = 0; i < 30; i++) { const t = i / 29; s += use(i % 2 ? "s2" : "s1", R(-10, 36), t * 330, R(-10, 70) + t * 25, R(1, 1.6) - t * 0.4); }
  for (const [x, y, r, z] of [[120, 80, 130, 1], [44, 190, 170, 1.1], [250, 50, 120, 0.9], [60, 60, 200, 1]]) s += use("lf", x, y, r, z);
  s += use("b1", 200, 128, 0, 1.2) + use("b2", 128, 196, 0, 1.1) + use("b3", 320, 84, 0, 0.9) + use("b1", 52, 318, 0, 1);
  s += use("p1", 88, 84, 10, 1.25) + use("p2", 200, 52, 30, 0.8) + use("p1", 40, 214, 50, 0.9) + use("p1", 300, 30, 0, 0.7);
  out("bough", 610, 580, s);
}
{ // long garland, tiles sideways
  let s = `${kit}<g transform="translate(0 66)">`; const W = 1200;
  const both = (f) => { f(0); f(-W); f(W); };
  const items = [];
  for (let i = 0; i < 74; i++) items.push([i % 2 ? "s1" : "s2", i * 16.2, 92 + R(-14, 26), R(-75, 75) + (i % 3 ? 0 : 180), R(0.8, 1.25)]);
  for (let i = 0; i < 12; i++) items.push(["lf", i * 100 + 40, 100, R(-70, 70), 0.9]);
  for (const [x, b] of [[90, "b1"], [250, "b2"], [430, "b3"], [560, "b1"], [700, "b2"], [850, "b1"], [1010, "b3"], [1130, "b2"]]) items.push([b, x, 128 + R(-16, 14), 0, 1]);
  for (const [x, y, p, z] of [[170, 86, "p1", 1.1], [345, 104, "p2", 0.8], [500, 80, "p1", 0.9], [640, 96, "p1", 1.2], [775, 88, "p2", 0.8], [930, 88, "p1", 1.1], [1075, 100, "p1", 0.8]]) items.push([p, x, y, R(60), z]);
  for (const it of items) both((o) => { if (it[1] + o > -190 && it[1] + o < W + 190) s += use(it[0], it[1] + o, ...it.slice(2)); });
  out("garland", W, 330, s + "</g>");
}
{ // wreath for the door
  let s = kit;
  for (let i = 0; i < 84; i++) { const a = i * 4.29, [x, y] = P(116 + R(-12, 12), a, 200, 200); s += use(i % 2 ? "s1" : "s2", x, y, a + R(-38, 38), R(0.5, 0.75)); }
  for (let i = 0; i < 6; i++) { const [x, y] = P(118, i * 60 + 30, 200, 200); s += use(["b1", "b2", "b3"][i % 3], x, y, 0, 0.8); }
  for (let i = 0; i < 6; i++) { const [x, y] = P(118, i * 60, 200, 200); s += use(i % 3 === 1 ? "p2" : "p1", x, y, i * 20, 0.65); }
  out("wreath", 400, 400, s);
}

/* ---- the street: once with lights on, once dark for the installation ---- */
const windows = []; let dark = false;
const lit = (x, y, w, h, on) => { // capiz window
  if (dark) { windows.push([x, y, w, h]); on = false; }
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${on ? "#ffc864" : "#25304f"}"/>`; const k = Math.max(2, Math.round(w / 9)), m = Math.max(2, Math.round(h / 9));
  let d = ""; for (let i = 1; i < k; i++) d += `M${n(x + (w * i) / k)} ${y}v${h}`; for (let i = 1; i < m; i++) d += `M${x} ${n(y + (h * i) / m)}h${w}`;
  return s + `<path d="${d}" stroke="${on ? "#a05a22" : "#141d38"}" stroke-width="1.6"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#3a1d16" stroke-width="3"/>`;
};
const palm = (x, y, h, c) => { let s = `<path d="M${x} ${y}q${h * 0.06} ${-h * 0.5} ${h * 0.02} ${-h}" stroke="${c}" stroke-width="${h * 0.035}" fill="none"/>`; const X = x + h * 0.02, Y = y - h; for (const a of [-172, -150, -122, -95, -62, -35, -8, 18, 198]) { const r = h * 0.42, ex = X + r * Math.cos((a * Math.PI) / 180), ey = Y + r * Math.sin((a * Math.PI) / 180) + r * 0.45; s += `<path d="M${n(X)} ${n(Y)}Q${n((X + ex) / 2)} ${n(Math.min(Y, ey) - r * 0.35)} ${n(ex)} ${n(ey)}Q${n((X + ex) / 2)} ${n(Math.min(Y, ey) - r * 0.1)} ${n(X)} ${n(Y)}Z" fill="${c}"/>`; } return s; };
function house(x, base, w, h, wall, roof, on) { // stone below, wood and capiz above, like a bahay na bato
  const u = h * 0.46, g = h - u; let s = `<path d="M${x - w * 0.1} ${base - h}L${x + w * 0.14} ${base - h - w * 0.34}H${x + w * 0.86}L${x + w * 1.1} ${base - h}Z" fill="${roof}"/><path d="M${x + w * 0.02} ${n(base - h - w * 0.17)}H${x + w * 0.98}M${x - w * 0.04} ${n(base - h - w * 0.08)}H${x + w * 1.04}" stroke="#000" stroke-opacity=".18" stroke-width="3"/>`;
  s += `<rect x="${x - 4}" y="${base - h}" width="${w + 8}" height="${u}" fill="${wall}"/><rect x="${x}" y="${base - g}" width="${w}" height="${g}" fill="#5b3b45"/><rect x="${x - 8}" y="${base - g - 5}" width="${w + 16}" height="9" fill="#e9b25c" fill-opacity=".85"/>`;
  const k = Math.max(2, Math.round(w / 62)), ww = (w - 14) / k; for (let i = 0; i < k; i++) s += lit(n(x + 9 + i * ww), n(base - h + u * 0.2), n(ww - 10), n(u * 0.6), on(i));
  const dw = w * 0.2; s += `<path d="M${n(x + w / 2 - dw / 2)} ${base}v${n(-g * 0.62)}a${n(dw / 2)} ${n(dw / 2)} 0 0 1 ${n(dw)} 0V${base}Z" fill="#ffb84d"/>` + lit(n(x + w * 0.08), n(base - g * 0.75), n(w * 0.2), n(g * 0.4), on(9)) + lit(n(x + w * 0.72), n(base - g * 0.75), n(w * 0.2), n(g * 0.4), on(7));
  // Christmas lights along the eave
  for (let i = 0; i <= w / 13; i++) s += `<circle cx="${n(x - w * 0.08 + i * 13 * 1.16)}" cy="${n(base - h + 5 + Math.sin(i) * 2)}" r="3.4" fill="${[C.amber, "#ff6b78", "#7fd6a8", "#fff1c4"][i % 4]}"/>`;
  return s;
}
for (const name of ["street", "street-dark"]) {
  dark = name === "street-dark"; seed = 99;
  const W = 2000, H = 760;
  // Mount Makiling: the long, uneven ridge seen from town
  let s = `<defs><linearGradient id="mk" x2="0" y2="1"><stop stop-color="#31477f"/><stop offset="1" stop-color="#5b4a83"/></linearGradient><radialGradient id="warm" cx=".5" cy="1" r=".75"><stop stop-color="#ffb066" stop-opacity=".85"/><stop offset=".5" stop-color="#e0647a" stop-opacity=".4"/><stop offset="1" stop-color="#e0647a" stop-opacity="0"/></radialGradient></defs>`;
  s += `<path d="M0 520C160 480 270 400 390 330C450 296 500 300 548 262C590 226 640 200 690 214C730 226 752 196 800 172C850 146 900 176 942 168C1000 158 1040 206 1090 214C1160 226 1200 286 1290 316C1420 360 1560 430 1700 462C1820 488 1920 500 2000 520V760H0Z" fill="url(#mk)"/><path d="M0 590C300 520 460 440 700 470C980 500 1160 420 1420 520C1640 590 1840 560 2000 600V760H0Z" fill="#33386f"/><rect y="200" width="2000" height="560" fill="url(#warm)"/>`;
  s += palm(70, 700, 300, "#1a2447") + palm(420, 700, 250, "#1f2a52") + palm(1580, 700, 280, "#1a2447") + palm(1930, 700, 330, "#1a2447") + palm(1270, 700, 210, "#1f2a52");
  // church
  s += `<path d="M880 700V470L1000 390L1120 470V700Z" fill="#8b5a68"/><rect x="800" y="410" width="86" height="290" fill="#7a4b5d"/><path d="M790 412L843 340L896 412Z" fill="#4a2440"/><path d="M843 340v-34M831 318h24" stroke="${C.gold}" stroke-width="5"/><path d="M822 470a21 21 0 0 1 42 0v40h-42Z" fill="#ffc864"/><circle cx="1000" cy="500" r="30" fill="#ffc864"/><path d="M962 700V610a38 38 0 0 1 76 0V700Z" fill="#ffd98a"/><path d="M866 474L1000 384L1134 474" stroke="#4a2440" stroke-width="16" fill="none"/>`;
  s += `<g transform="translate(1000 500) scale(.42) translate(-150 -150)"><defs>${inner}</defs>${star(150, 150, 90, "#f0485c", "#c22540")}</g>`;
  const on = () => R() > 0.35;
  s += house(150, 715, 260, 250, "#8c4a3c", "#5a2333", on) + house(470, 712, 210, 205, "#3f7a68", "#26394f", on) + house(700, 716, 130, 165, "#b06a45", "#5a2333", on);
  s += house(1160, 714, 180, 200, "#a65a5f", "#33264e", on) + house(1390, 716, 250, 245, "#3d6f73", "#5a2333", on) + house(1690, 714, 220, 215, "#a8683f", "#2b2f55", on);
  s += `<path d="M0 712C500 692 1500 692 2000 712V760H0Z" fill="#2a1c3c"/>`;
  out(name, W, H, s, ` preserveAspectRatio="xMidYMax slice"`);
}
{ // door leaf: carved wood below, coloured capiz above
  let s = `<rect width="300" height="720" fill="#8f1a2f"/><path d="M0 0H300V720H0Z" fill="none" stroke="#5e0d1d" stroke-width="22"/><rect x="30" y="30" width="240" height="380" fill="#4a1420"/>`;
  const col = ["#ffdf9a", "#fff0cc", "#ffc873", "#ffe8b8", "#ffb6a0", "#bfe3b4"];
  for (let y = 0; y < 6; y++) for (let x = 0; x < 4; x++) { const X = 36 + x * 58, Y = 36 + y * 62; s += `<rect x="${X}" y="${Y}" width="52" height="56" fill="${col[(x * 5 + y * 3 + (x * y) % 2) % 6]}"/><path d="M${X} ${Y + 56}Q${X + 6} ${Y + 10} ${X + 52} ${Y}" stroke="#fff" stroke-opacity=".4" stroke-width="3" fill="none"/>`; }
  s += `<rect x="30" y="440" width="240" height="250" fill="#a5233a"/><rect x="48" y="458" width="204" height="214" fill="none" stroke="${C.gold}" stroke-width="4"/>`;
  for (let i = 0; i < 8; i++) s += `<path transform="rotate(${i * 45} 150 565)" d="M150 565C128 540 128 505 150 484C172 505 172 540 150 565Z" fill="${i % 2 ? C.gold : "#d8475a"}"/>`;
  out("door-leaf", 300, 720, s + `<circle cx="150" cy="565" r="15" fill="${C.ivory}"/>`, ` preserveAspectRatio="none"`);
}
{ // wrapping paper, tiles
  let s = ""; const mini = (x, y, r, a, b) => `<g transform="translate(${x} ${y}) rotate(${n(R(-20, 20))})">${star(0, 0, r, a, b, "none", a)}</g>`.replaceAll('fill="url(#in)"', 'fill="none"');
  for (const [x, y, k] of [[60, 60, 0], [180, 180, 0], [180, 60, 1], [60, 180, 1]]) s += k ? `<g stroke="#fff" stroke-opacity=".28" stroke-width="3" stroke-linecap="round">${[0, 45, 90, 135].map((a) => `<path d="M${pt(12, a, x, y)}L${pt(12, a + 180, x, y)}"/>`).join("")}</g>` : mini(x, y, 27, "#fff", "#ffe3b0").replace("<g ", '<g opacity=".2" ');
  out("wrap", 240, 240, s);
}
out("wire", 100, 100, `<path d="M0 4Q50 34 100 4" fill="none" stroke="#c98f4a" stroke-width="2" vector-effect="non-scaling-stroke"/>`, ` preserveAspectRatio="none"`);
{ // dome of stars, tiles
  let s = ""; for (let i = 0; i < 90; i++) { const r = R(0.6, 2); s += `<circle cx="${n(R(800))}" cy="${n(R(800))}" r="${n(r)}" fill="#fff5e4" opacity="${n(R(0.3, 1))}"/>`; }
  out("stars", 800, 800, s);
}
// Nearest the middle first, so the first greetings light windows that phones can see.
windows.sort((a, b) => Math.abs(a[0] + a[2] / 2 - 1000) - Math.abs(b[0] + b[2] / 2 - 1000));
writeFileSync("lib/street-windows.ts", `// Written by scripts/build-art.mjs: x, y, width, height on the 2000 × 760 street.\nexport const STREET_WINDOWS: readonly (readonly [number, number, number, number])[] = ${JSON.stringify(windows)};\n`);
console.log(windows.length, "windows");
{ // loose spray, for corners where nothing hides a cut edge
  let s = kit;
  for (let i = 0; i < 34; i++) { const a = i * 10.6 + R(-8, 8); s += use(i % 2 ? "s1" : "s2", 220 + 20 * Math.cos(a / 57.3), 190 + 16 * Math.sin(a / 57.3), a, R(0.8, 1.25)); }
  for (const a of [40, 150, 215, 320]) s += use("lf", 220, 190, a, 1.1);
  s += use("b1", 132, 232, 0, 1) + use("b3", 312, 226, 0, 0.9) + use("b2", 226, 268, 0, 1);
  s += use("p2", 152, 152, 20, 0.9) + use("p1", 290, 150, 40, 0.9) + use("p1", 218, 192, 0, 1.25);
  out("spray", 440, 380, s);
}
{ // The barangay hall, drawn from a photo of the real building and dressed for Christmas. The door is 580 to 820, 412 to 700.
  const sign = JSON.parse(readFileSync("scripts/sign-letters.json", "utf8"));
  const label = (k, x, y, size) => { const t = sign[k], q = size / 1000; return `<path transform="translate(${n(x - (t.width * q) / 2)} ${y}) scale(${q} ${-q})" d="${t.d}" fill="#fff"/>`; };
  const glass = (x, y, w, h, cols) => { let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#warm)" stroke="#1d232b" stroke-width="7"/>`; for (let i = 1; i < cols; i++) s += `<path d="M${n(x + (w * i) / cols)} ${y}V${y + h}" stroke="#1d232b" stroke-width="6"/>`; return s + `<path d="M${x + 12} ${y + h * 0.55}L${x + w * 0.35} ${y + 8}" stroke="#fff" stroke-opacity=".35" stroke-width="7"/>`; };
  const pot = (x, y, r) => { let s = ""; for (const a of [-70, -48, -25, 0, 25, 48, 70]) s += `<path d="M${x} ${y}Q${pt(r * 0.7, a * 0.6, x, y)} ${pt(r, a, x, y)}" stroke="${a % 2 ? "#3f9a6e" : "#2a8059"}" stroke-width="9" fill="none" stroke-linecap="round"/>`; return `${s}<path d="M${x - 20} ${y - 4}h40l-6 34h-28z" fill="${C.crimson}"/>`; };
  let s = `<defs>${inner}<linearGradient id="warm" x2="0" y2="1"><stop stop-color="#ffe6a8"/><stop offset="1" stop-color="#f6b04f"/></linearGradient><linearGradient id="rf" x2="0" y2="1"><stop stop-color="#7d8ba0"/><stop offset="1" stop-color="#4d5a6e"/></linearGradient></defs>`;
  // raised roof with its clerestory, then the broad lower roof
  s += `<rect x="350" y="176" width="720" height="44" fill="#39434f"/><path d="M362 186H1058" stroke="#ffd98a" stroke-width="9" stroke-opacity=".8"/><path d="M300 150L1130 164L1090 184H340Z" fill="#5a677b"/><path d="M300 150L1130 164V171L304 158Z" fill="#8f9db1"/>`;
  s += `<path d="M20 286Q360 206 700 204Q1040 206 1380 286Z" fill="url(#rf)"/>`;
  for (let i = -9; i <= 9; i++) s += `<path d="M${700 + i * 36} ${n(206 + i * i * 0.35)}L${700 + i * 70} 286" stroke="#2f3947" stroke-opacity=".45" stroke-width="2.5"/>`;
  s += `<path d="M8 284H1392L1376 310H24Z" fill="#252c36"/><path d="M8 284H1392" stroke="#97a5b8" stroke-width="4"/>`;
  // walls, columns, glass front
  s += `<rect x="60" y="310" width="1280" height="390" fill="#e9dcc8"/><rect x="60" y="310" width="1280" height="34" fill="#c4b49c"/>`;
  s += glass(96, 420, 130, 190, 3) + glass(322, 408, 180, 292, 3) + glass(1180, 420, 126, 190, 3);
  for (const x of [250, 1100]) s += `<rect x="${x}" y="310" width="58" height="390" fill="#2e3742"/><path d="M${x} 480h58M${x} 580h58" stroke="#48535f" stroke-width="3"/>`;
  s += `<rect x="520" y="310" width="360" height="390" fill="#39434f"/>` + glass(580, 412, 240, 288, 4);
  // bulletin board
  s += `<rect x="904" y="430" width="172" height="196" rx="4" fill="${C.green}" stroke="#0b3125" stroke-width="6"/><circle cx="930" cy="456" r="12" fill="${C.ivory}"/><path d="M954 456h100" stroke="${C.ivory}" stroke-width="7"/>`;
  for (let i = 0; i < 6; i++) s += `<rect x="${918 + (i % 3) * 50}" y="${482 + Math.floor(i / 3) * 68}" width="42" height="56" fill="#fffbf3"/><path d="M${924 + (i % 3) * 50} ${496 + Math.floor(i / 3) * 68}h30m-30 11h30m-30 11h20" stroke="#b9a994" stroke-width="3"/>`;
  // aircon
  s += `<rect x="150" y="344" width="92" height="62" rx="5" fill="#f4f1ea" stroke="#a9a294" stroke-width="3"/><circle cx="184" cy="375" r="23" fill="#4a525c"/><path d="M184 355v40M164 375h40M170 361l28 28M198 361l-28 28" stroke="#9aa3ad" stroke-width="2.5"/>`;
  // sign
  s += `<rect x="512" y="312" width="376" height="86" fill="#1f262f"/><path d="M512 312h376" stroke="#ffe3a0" stroke-width="4"/>` + label("PAMAHALAANG BARANGAY NG", 700, 348, 21.5) + label("BATONG MALAKE", 700, 383, 31);
  // Christmas lights along both eaves, parols on the columns, plants
  for (let i = 0; i <= 62; i++) if (24 + i * 21.8 < 504 || 24 + i * 21.8 > 896) s += `<circle cx="${n(24 + i * 21.8)}" cy="${n(316 + Math.abs(Math.sin(i * 0.79)) * 9)}" r="5.4" fill="${[C.amber, "#ff6b78", "#7fd6a8", "#fff1c4"][i % 4]}"/>`;
  for (const [x, a, b] of [[279, "#f0485c", "#c22540"], [1129, "#ffd977", "#eda63a"]]) s += `<circle cx="${x}" cy="420" r="48" fill="url(#in)"/>${star(x, 420, 40, a, b)}`;
  s += pot(352, 672, 62) + pot(1052, 672, 62) + pot(110, 676, 56) + pot(1290, 676, 56);
  // the flag keeps its true colours and carries no decoration
  s += `<g transform="translate(44)"><path d="M452 700V92" stroke="#d5dbe2" stroke-width="7"/><circle cx="452" cy="88" r="7" fill="#f2e2a8"/><path d="M455 98C485 90 505 108 535 100S570 96 578 98V131C550 127 540 139 512 135S478 127 455 131Z" fill="#0038a8"/><path d="M455 131C478 127 490 139 512 135S550 127 578 131V164C560 160 545 172 515 168S480 160 455 164Z" fill="#ce1126"/><path d="M455 98L503 132L455 164Z" fill="#fff"/><circle cx="470" cy="131" r="6.5" fill="#fcd116"/><path d="M470 121v20M460 131h20M463 124l14 14M477 124l-14 14" stroke="#fcd116" stroke-width="1.8"/></g>`;
  out("hall", 1400, 700, s);
}
