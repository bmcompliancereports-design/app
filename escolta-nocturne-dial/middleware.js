/* Chat apps read a link's title before any script runs, so a personal link is titled here. */
export const config = { matcher: '/' };
const esc = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export default async function middleware(request) {
  const url = new URL(request.url);
  const q = new URLSearchParams(url.search.replace(/([?&]brand=[^&]*)&((?:\+|%20|\s)[^=&]+)(?=&|$)/i, '$1%26$2'));
  const name = (q.get('brand') || '').normalize('NFC').replace(/[\u0000-\u001f\u007f<>\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60).trim();
  if (!name) return;
  const page = await fetch(new URL('/', url));
  if (!page.ok) return;
  const n = esc(name), html = (await page.text())
    .replace(/<title>[^<]*<\/title>/, () => `<title>${n}, 12 December 2027</title>`)
    .replace(/(<meta property="og:title" content=")[^"]*/, (m, a) => `${a}${n}, 12 December 2027`)
    .replace(/(<meta name="description" content=")[^"]*/, (m, a) => `${a}An evening with ${n}. Open the doors and turn the dial.`)
    .replace('assets/share.jpg', 'assets/share-doors.jpg');
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=0, must-revalidate', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer' } });
}
