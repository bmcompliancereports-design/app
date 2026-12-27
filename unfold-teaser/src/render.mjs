// node src/render.mjs --stills 0.2,1.1 [--end launch]  |  --range 0-900 --out build/seg0.mkv
import http from 'http'; import fs from 'fs'; import path from 'path'; import {spawn} from 'child_process'; import {createRequire} from 'module'; import {fileURLToPath} from 'url';
const require=createRequire(import.meta.url); let pw; try{pw=require('playwright')}catch{pw=createRequire('/opt/node22/lib/node_modules/')('playwright')}
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'), arg=n=>{const i=process.argv.indexOf('--'+n);return i<0?null:process.argv[i+1]};
const FPS=60, LAN='scale=1080:1350:flags=lanczos+accurate_rnd+full_chroma_int:param0=3'; let sink=null; const FR=Buffer.allocUnsafeSlow(2160*2700*4);   // one reused frame buffer
const srv=http.createServer((q,r)=>{ if(q.method==='POST'){let n=0;q.on('data',d=>{d.copy(FR,n);n+=d.length}).on('end',async()=>{await sink(FR);r.end('ok')});return;}
  const f=path.join(root,q.url==='/'?'src/index.html':q.url.split('?')[0]); fs.readFile(f,(e,d)=>{if(e){r.statusCode=404;return r.end()} r.setHeader('content-type',({'.html':'text/html','.js':'text/javascript','.png':'image/png'})[path.extname(f)]||'application/octet-stream');r.end(d)}); });
await new Promise(r=>srv.listen(0,r)); const base=`http://localhost:${srv.address().port}`;
const br=await pw.chromium.launch({args:['--force-color-profile=srgb','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}); const pg=await br.newPage(); pg.on('pageerror',e=>{console.error(e);process.exit(1)}); await pg.goto(base);
const info=await pg.evaluate(c=>init(c),{END_MODE:arg('end')||'prelaunch'}); if(!arg('quiet'))console.log(JSON.stringify(info));
const enc=(o)=>spawn('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','2160x2700','-r',String(FPS),'-i','-','-vf',LAN,...o],{stdio:['pipe','inherit','inherit']});
const done=p=>new Promise((r,j)=>{p.stdin.end();p.on('close',c=>c?j(c):r())});
if(arg('seamtest')){ // magenta behind the sheet: any gap between panels would let it through
  const r=await pg.evaluate(async()=>{const m=document.createElement('canvas');m.width=2160;m.height=2700;const x=m.getContext('2d');x.fillStyle='#f0f';x.fillRect(0,0,2160,2700);P.table=m;let bad=0,n=0,cols=0;
    for(let f=168;f<=290;f+=5){render(f/60);const d=g.getImageData(0,600,2160,1400).data,hit=X=>{for(let y=0;y<1400;y+=7){const i=(y*2160+X)*4;if(d[i]-d[i+1]>40&&d[i+2]-d[i+1]>40)return true}return false};let a=0,b=2159;while(a<b&&hit(a))a++;while(b>a&&hit(b))b--;for(let X=a;X<=b;X++){cols++;if(hit(X))bad++}n++}return {frames:n,columns:cols,open:bad}});
  console.log('SEAMTEST',JSON.stringify(r)); }
else if(arg('stills')){ const dir=arg('dir')||path.join(root,'build/stills'); fs.mkdirSync(dir,{recursive:true});
  for(const t of arg('stills').split(',')){ const p=enc(['-frames:v','1',path.join(dir,`t${(+t).toFixed(3)}.png`)]); sink=b=>new Promise(r=>p.stdin.write(b,r)); const a=Date.now(); await pg.evaluate(([f,u])=>push(f,60,u),[Math.round(t*60),base+'/f']); await done(p); if(!arg('quiet'))console.log(t,Date.now()-a,'ms'); } }
else { const [a,b]=arg('range').split('-').map(Number), p=enc(['-c:v','ffv1','-level','3','-g','1','-pix_fmt','bgr0',arg('out')]);
  sink=b=>new Promise(r=>p.stdin.write(b,r)); const t0=Date.now(); let last=null; for(let f=a;f<b;f++){ const k=await pg.evaluate(f=>holdKey(f/60),f); if(k&&k===last)await sink(FR); else await pg.evaluate(([f,u])=>push(f,60,u),[f,base+'/f']); last=k; if((f-a)%30==0)console.log(f,((Date.now()-t0)/(f-a+1)|0)+'ms/f'); } await done(p); }
await br.close(); srv.close();
