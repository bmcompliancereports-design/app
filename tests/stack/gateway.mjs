// Stand-in for Supabase's API gateway: maps /auth, /rest and /storage to the containers.
import http from "node:http";
const routes = { "/auth/v1": 55441, "/rest/v1": 55442, "/storage/v1": 55443 };
http.createServer((req, res) => {
  const prefix = Object.keys(routes).find((p) => req.url.startsWith(p));
  if (!prefix) return res.writeHead(404).end();
  const headers = { ...req.headers };
  if (!headers.authorization && headers.apikey) headers.authorization = `Bearer ${headers.apikey}`;
  const up = http.request(
    { host: "127.0.0.1", port: routes[prefix], path: req.url.slice(prefix.length) || "/", method: req.method, headers },
    (r) => { res.writeHead(r.statusCode, r.headers); r.pipe(res); },
  );
  up.on("error", () => res.writeHead(502).end());
  req.pipe(up);
}).listen(55440, "127.0.0.1");
