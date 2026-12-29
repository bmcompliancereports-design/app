/* The picture a chat app shows for a personal link: the names in that link, woven in its colour. */
const zlib = require('zlib'), Dye = require('../dye.js'), Draft = require('../loom.js'), W = 1200, H = 630;
const crc = b => zlib.crc32(b) >>> 0, chunk = (t, d) => { const h = Buffer.alloc(8), c = Buffer.alloc(4); h.writeUInt32BE(d.length); h.write(t, 4, 'latin1'); c.writeUInt32BE(crc(Buffer.concat([h.subarray(4), d]))); return Buffer.concat([h, d, c]); };
function picture(names, pot, th = 6) {
  const TW = W / th, TH = H / th, [a, b] = names.pair, s = 24, l = [...Draft.lines(a, TW, s), ...Draft.lines(b, TW, s)], room = 66, each = Math.floor(room / l.length), pat = Math.floor((TH - room - 6) / 2), e = { noEdge: true };
  const d = Draft.make(TW, [{ h: pat, ...e }, { ...Draft.line(), ...e }, ...l.map(word => ({ h: each, word, s: Math.min(s, Math.floor(each * .68)), field: true, ...e })), { ...Draft.line(), ...e }, { h: TH - pat - 6 - each * l.length, ...e }], a, b);
  const at = (x, y) => d.D[(Math.min(TH - 1, Math.max(0, y)) * TW + Math.min(TW - 1, Math.max(0, x))) * 4] > 127, o = Buffer.alloc((W * 3 + 1) * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = x / th | 0, Y = y / th | 0, k = (Y * TW + X) * 4, up = at(X, Y), fx = (x % th + .5) / th * 2 - 1, fy = (y % th + .5) / th * 2 - 1, across = up ? fy : fx, along = up ? fx : fy; let q = .52 + .52 * Math.sqrt(Math.max(0, 1 - across * across * .92));
    const end = along < 0 ? (up ? !at(X - 1, Y) : at(X, Y - 1)) : up ? !at(X + 1, Y) : at(X, Y + 1); if (end) q *= 1 - .42 * Math.pow(Math.abs(along), 3);
    const c = pot.rgb[Math.round((up ? d.D[k + 1] : d.D[k + 2]) / Draft.STEP)], p = y * (W * 3 + 1) + 1 + x * 3; for (let i = 0; i < 3; i++) o[p + i] = Math.min(255, c[i] * q);
  }
  const ih = Buffer.alloc(13); ih.writeUInt32BE(W, 0); ih.writeUInt32BE(H, 4); ih[8] = 8; ih[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(o, { level: 7 })), chunk('IEND', Buffer.alloc(0))]);
}
module.exports = (req, res) => {
  const q = Dye.query(new URL(req.url, 'http://x').search), names = Dye.names(q);
  if (!names) { res.statusCode = 302; res.setHeader('location', '/assets/share.jpg'); return res.end(); }
  res.setHeader('content-type', 'image/png'); res.setHeader('cache-control', 'public, max-age=86400, s-maxage=2592000'); res.setHeader('x-content-type-options', 'nosniff'); res.end(picture(names, Dye.pot(q.get('accent'))));
};
module.exports.picture = picture;
