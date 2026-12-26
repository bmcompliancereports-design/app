/* Chat apps read a link's title and picture before any script runs, so a personal link is named here. */
export const config = { matcher: '/' };
const esc = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), next = () => new Response(null, { headers: { 'x-middleware-next': '1' } });
export default async function middleware(request) {
  const url = new URL(request.url); if (url.pathname !== '/') return next();
  const q = new URLSearchParams(url.search.replace(/([?&]brand=[^&]*)&((?:\+|%20|\s)[^=&]+)(?=&|$)/i, '$1%26$2'));
  const name = (q.get('brand') || '').normalize('NFC').replace(/[\u0000-\u001f\u007f<>\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60).trim();
  if (!name) return next();
  const page = await fetch(new URL('/', url)); if (!page.ok) return next(); const body = await page.text(); if (!body.includes('id="gate"')) return next();
  const p = new URLSearchParams({ brand: name }); for (const k of ['accent', 'kind']) if (q.get(k)) p.set(k, q.get(k).slice(0, 12));
  const n = esc(name), title = `${n}, 19 February 2028`, html = body
    .replace(/<title>[^<]*<\/title>/, () => `<title>${title}</title>`)
    .replace(/(<meta property="og:title" content=")[^"]*/, (m, a) => a + title)
    .replace(/(<meta name="description" content=")[^"]*/, (m, a) => `${a}Pull the thread. ${n} saved you a row in the cloth.`)
    .replace(/(<meta property="og:image" content=")[^"]*/, (m, a) => `${a}${esc(`${url.origin}/api/share?${p}`)}`);
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=0, must-revalidate', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer' } });
}
