// Sets the founder's own published writing as print sheets. Words are taken verbatim from the site data; no photographs, because those belong to other photographers.
const {chromium} = require("playwright"), fs = require("fs"), path = require("path"), root = path.join(__dirname, "../..");
const items = JSON.parse(fs.readFileSync(root + "/public/assets/v20b/writings.json", "utf8")), out = root + "/public/intermediates/v20b/";
const font = (n, s, w, f) => `@font-face{font-family:${n};font-style:${s};font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(root + "/public/assets/fonts/" + f).toString("base64")})}`;
const css = font("S", "normal", 400, "SourceSerif4-400-normal.woff2") + font("S", "italic", 400, "SourceSerif4-400-italic.woff2") + font("S", "normal", 700, "SourceSerif4-700-normal.woff2") + font("A", "normal", 600, "Archivo-SemiBold.woff2");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
(async () => {
  const b = await chromium.launch(), p = await b.newPage({viewport: {width: 900, height: 1200}});
  for (const [i, a] of items.entries()) {
    const long = a.title.length > 30, dark = i % 4 === 2, ink = dark ? "#F1EDE5" : "#141210", bg = dark ? "#9E1512" : ["#EFE9DC", "#E6DECE", "", "#F3EFE6"][i % 4];
    const text = a.body.join("\n\n"), brief = text.length < 1500;
    await p.setContent(`<style>${css}*{margin:0;box-sizing:border-box}body{width:900px;height:1200px;background:${bg};color:${ink};padding:52px 50px;font-family:S;overflow:hidden;display:flex;flex-direction:column}
      .k{font:600 21px A;border-bottom:3px solid ${ink};padding-bottom:14px}h1{font:700 ${long ? 86 : 116}px/.95 S;letter-spacing:-.025em;margin:30px 0 22px;text-wrap:balance}.d{font:italic 400 33px/1.25 S;margin-bottom:26px;max-width:740px}
      .b{flex:1;min-height:0;overflow:hidden;columns:${brief ? 1 : 2};column-gap:34px;column-fill:auto;font-size:${brief ? 43 : 22}px;line-height:${brief ? 1.32 : 1.38};border-top:1px solid ${ink};padding-top:20px}.b p{margin-bottom:.7em}</style>
      <div class=k>${a.kind === "journal" ? "Journal" : "Essay"}, Bons</div><h1>${esc(a.title)}</h1>${a.deck ? `<div class=d>${esc(a.deck)}</div>` : ""}<div class=b>${text.split("\n\n").map((t) => `<p>${esc(t)}</p>`).join("")}</div>`);
    await p.evaluate(() => document.fonts.ready); await p.screenshot({path: `${out}w${i}.png`});
  }
  await b.close(); console.log(items.length, "sheets");
})();
