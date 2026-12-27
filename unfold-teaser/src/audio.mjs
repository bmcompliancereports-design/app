import http from 'http';import fs from 'fs';import path from 'path';import {createRequire} from 'module';import {fileURLToPath} from 'url';
const require=createRequire(import.meta.url);let pw;try{pw=require('playwright')}catch{pw=createRequire('/opt/node22/lib/node_modules/')('playwright')}
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..');fs.mkdirSync(path.join(root,'build/audio'),{recursive:true});
const srv=http.createServer((q,r)=>{if(q.method==='POST'){const b=[];q.on('data',d=>b.push(d)).on('end',()=>{fs.writeFileSync(path.join(root,'build/audio',path.basename(q.url)+'.f32'),Buffer.concat(b));r.end()});return;}fs.readFile(path.join(root,q.url),(e,d)=>{if(e){r.statusCode=404;return r.end()}r.setHeader('content-type',q.url.endsWith('js')?'text/javascript':'text/html');r.end(d)})});
await new Promise(r=>srv.listen(0,r));const br=await pw.chromium.launch(),pg=await br.newPage();await pg.goto(`http://localhost:${srv.address().port}/src/audio.html`);
for(const s of ['foley','bed'])await pg.evaluate(async s=>{const d=await renderAudio(s);await fetch('/'+s,{method:'POST',body:d.buffer});},s);
await br.close();srv.close();
