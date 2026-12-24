const W = 1080, H = 1920;

/** Break text to fit a width. Honours line breaks and splits words that are too long on their own. */
export function wrap(measure: (s: string) => number, text: string, max: number): string[] {
  const lines: string[] = [];
  for (const part of text.split("\n")) {
    let line = "";
    for (let word of part.split(" ")) {
      const next = line ? `${line} ${word}` : word;
      if (measure(next) <= max) { line = next; continue; }
      if (line) lines.push(line);
      while (measure(word) > max) { const chars = [...word]; let n = chars.length; while (n > 1 && measure(chars.slice(0, n).join("")) > max) n--; lines.push(chars.slice(0, n).join("")); word = chars.slice(n).join(""); }
      line = word;
    }
    lines.push(line);
  }
  return lines;
}
const family = (v: string, fallback: string) => `${getComputedStyle(document.documentElement).getPropertyValue(v).trim() || fallback}, ${fallback}`;
const load = async (src: string) => { const i = new Image(); i.src = src; await i.decode(); return i; };

/** The 1080 × 1920 Christmas card, drawn on the visitor's own device. The QR opens the same greeting. */
export async function drawShareCard({ name, message, url }: { name: string; message: string; url: string }): Promise<Blob> {
  const serif = family("--font-fraunces", "Georgia, serif"), sans = family("--font-jakarta", "system-ui, sans-serif");
  const fonts = Promise.all([document.fonts.load(`900 80px ${serif}`), document.fonts.load(`800 40px ${sans}`)]).catch(() => {});
  await Promise.race([fonts, new Promise((r) => setTimeout(r, 1500))]);
  const { default: QR } = await import("qrcode");
  const [pattern, giant, bough, garland, red, gold, hall, qr] = await Promise.all([...["wrap", "parol-giant", "bough", "garland", "parol-crimson", "parol-gold", "hall"].map((n) => load(`/art/${n}.svg`)), QR.toDataURL(url, { margin: 2, width: 236, errorCorrectionLevel: "M", color: { dark: "#101B35", light: "#ffffff" } }).then(load)]) as [HTMLImageElement, HTMLImageElement, HTMLImageElement, HTMLImageElement, HTMLImageElement, HTMLImageElement, HTMLImageElement, HTMLImageElement];
  const canvas = Object.assign(document.createElement("canvas"), { width: W, height: H }), c = canvas.getContext("2d");
  if (!c) throw new Error("no canvas");
  const text = (font: string, spacing = 0) => { c.font = font; if ("letterSpacing" in c) c.letterSpacing = `${spacing}px`; };
  const measure = (s: string) => c.measureText(s).width;

  c.fillStyle = "#B51E36"; c.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += 220) for (let x = 0; x < W; x += 220) c.drawImage(pattern, x, y, 220, 220);
  c.drawImage(giant, W / 2 - 520, -190, 1040, 1040);
  const shade = c.createLinearGradient(0, 0, 0, 900); shade.addColorStop(0, "rgba(90,8,28,.35)"); shade.addColorStop(0.45, "rgba(90,8,28,.55)"); shade.addColorStop(1, "rgba(181,30,54,0)"); c.fillStyle = shade; c.fillRect(0, 0, W, 900);
  c.drawImage(bough, -30, -30, 505, 480); c.save(); c.translate(W + 30, -30); c.scale(-1, 1); c.drawImage(bough, 0, 0, 505, 480); c.restore();

  // cut-paper lettering, as on the site
  const sign = (s: string, x: number, y: number, size: number, fill: string) => { text(`900 ${size}px ${serif}`, -size * 0.02); c.textAlign = "center"; for (let d = Math.round(size * 0.09); d > 0; d--) { c.fillStyle = d > size * 0.045 ? "#560819" : "#7d1026"; c.fillText(s, x, y + d); } c.fillStyle = fill; c.fillText(s, x, y); };
  let k = 160; text(`900 ${k}px ${serif}`, -k * 0.02); while (measure("NAMAMASKO") > 900) { k -= 2; text(`900 ${k}px ${serif}`, -k * 0.02); }
  sign("NAMAMASKO", W / 2, 232, k, "#FFF5E4"); sign("PO!", W / 2, 232 + 138, 160, "#EFC66D");
  c.drawImage(hall, -60, 322, 1200, 600);

  // the letter
  const X = 90, Y = 850, LW = 900, LH = 640, pad = 70, inner = LW - pad * 2;
  c.shadowColor = "rgba(50,0,10,.5)"; c.shadowBlur = 50; c.shadowOffsetY = 24; c.fillStyle = "#EFC66D"; c.beginPath(); c.roundRect(X - 14, Y - 14, LW + 28, LH + 28, 26); c.fill(); c.shadowColor = "transparent";
  c.fillStyle = "#FFF5E4"; c.beginPath(); c.roundRect(X, Y, LW, LH, 16); c.fill();
  text(`800 40px ${sans}`); const from = wrap(measure, `Mula kay ${name}`, inner - 40), signTop = Y + LH - pad - 24 - (from.length - 1) * 50, space = signTop - 90 - (Y + pad);
  let size = 132, lines: string[] = [];
  for (; size >= 34; size -= 2) {
    text(`800 ${size}px ${serif}`, -size * 0.02); lines = wrap(measure, message, inner);
    const splits = message.split(/\s/).some((w) => measure(w) > inner);
    if (lines.length * size * 1.08 <= space && !(splits && size > 60)) break;
  }
  c.fillStyle = "#B51E36"; const top = Y + pad + (space - lines.length * size * 1.08) / 2;
  lines.forEach((l, i) => c.fillText(l, W / 2, top + size * 0.86 + i * size * 1.08));
  text(`800 40px ${sans}`); c.fillStyle = "#124A36"; from.forEach((l, i) => c.fillText(l, W / 2, signTop + i * 50));
  c.drawImage(red, -46, 1290, 250, 310); c.drawImage(gold, W - 204, 1290, 250, 310);

  // the foot
  c.fillStyle = "#0b3125"; c.fillRect(0, 1590, W, H - 1590);
  for (let x = -120; x < W; x += 1000) c.drawImage(garland, x, 1420, 1000, 275);
  c.drawImage(qr, 92, 1656, 190, 190); c.textAlign = "left"; c.fillStyle = "#EFC66D"; text(`800 50px ${serif}`); c.fillText("I-scan at buksan", 318, 1722);
  c.fillStyle = "#FFF5E4"; text(`700 32px ${sans}`); c.fillText("Pasko sa Batong Malake 2026", 318, 1776); c.fillText("Los Baños, Laguna", 318, 1820);
  return new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error("no image"))), "image/png"));
}
