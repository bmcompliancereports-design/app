const {chromium}=require('playwright'),fs=require('fs');const U='https://habi-loom.vercel.app/?guest=Ninang+Cora&seats=3',m=JSON.parse(fs.readFileSync('tmap.json'));
const HIDE='#studio,#bar,#tip,#say,.skip,[id*="netlify"]{display:none!important} *{cursor:none!important}';
const rep=(t,a,b)=>{if(!t.includes(a))throw Error('hook '+a.slice(0,50));return t.replace(a,b)};
async function page(b,w,h,d,phone){const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:d}),p=await c.newPage();await p.addInitScript({path:'/home/user/app/scripts/clock.js'});
 await p.route('**/app.js',async r=>{const q=await r.fetch();let t=await q.text();t=rep(t,'dp = Math.min(devicePixelRatio || 1, 2);','dp = Math.min(devicePixelRatio || 1, 4);');
 if(phone){t=rep(t,'(tight ? .47 : .5)','.39');t=rep(t,'const l1 = cl(1 - p * 1.75), l2 = cl(1 - (p - .42) * 1.9)','const l2 = cl(1 - p * 1.75), l1 = cl(1 - (p - .42) * 1.9)');
  t=rep(t,'const fade = cl((1 - p) * 7);',`const fade = 1, qo = cl((p - .885) / .115), OX = qo * qo * w * 1.15, OY = qo * h * .05, TP = window.__tip, tail0 = tail; const tailF = (s, k) => { if (s > 0 || !TP) return tail0(s, k); const e = TP.e, nx = w * .3, ny = y + drop * 1.0, ex = mix(nx, TP.x, e), ey = mix(ny, TP.y, e), sl = 26 * (1 - p); return bez([cx, y], [cx + (ex - cx) * .12, y + (ey - y) * .55 + sl], [cx + (ex - cx) * .6, ey + sl], [ex, ey], 70); };`);
  t=rep(t,'const q = tail(s, k); strand(q','const q = tailF(s, k).map(e => [e[0] + OX, e[1] + OY]); strand(q');t=rep(t,'let opened = false;','let opened = false; window.__pull=(v,tip)=>{pull=v;pulled=0;window.__tip=tip;rope()};window.__untie=()=>untie();')}
 await r.fulfill({response:q,body:t})});
 await p.goto(U,{waitUntil:'load'});await p.addStyleTag({content:HIDE});await p.evaluate(()=>document.fonts.ready.then(()=>{dispatchEvent(new Event('resize'))}));await p.waitForTimeout(2200);
 const g=await p.evaluate(()=>[document.querySelector('#gname').innerText,document.querySelector('#gseats').innerText].join());if(g!=='Ninang Cora,3 seats')throw Error(g);await p.evaluate(()=>__freeze());return p}
const J=(p,f)=>p.screenshot({path:f,type:'jpeg',quality:95});const n=i=>String(i).padStart(3,'0'),ss=x=>x*x*(3-2*x),cl=x=>Math.max(0,Math.min(1,x));
const tip=k=>({x:m.px[k],y:m.py[k],e:ss(cl(k/16))});
(async()=>{fs.mkdirSync('rope',{recursive:true});fs.mkdirSync('loom',{recursive:true});const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const step=+process.argv[2]||1;
 const A=async o=>{const p=await page(b,390,873,3,true);await p.addStyleTag({content:'.how{visibility:hidden!important}'});for(let k=o*step;k<120;k+=2*step){await p.evaluate(([v,t])=>__pull(v,t),[m.p[k],tip(k)]);await J(p,`rope/${n(k)}.jpg`)}};
 const C=async()=>{const p=await page(b,400,600,4,false);await p.screenshot({path:'card.png'})};
 const B=async()=>{const p=await page(b,390,873,3,true);await p.addStyleTag({content:'.how{visibility:hidden!important}'});await p.evaluate(([v,t])=>{__pull(v,t);__untie()},[m.p[119],tip(119)]);
  const KEY=[[0,84],[30,104],[62,136],[88,290],[127,326]];const row=i=>{for(let k=1;k<KEY.length;k++)if(i<=KEY[k][0]){const[a,c]=[KEY[k-1],KEY[k]];return a[1]+(c[1]-a[1])*(i-a[0])/(c[0]-a[0])}return 326},sm=i=>{let s=0,w=0;for(let d=-6;d<=6;d++){const g=7-Math.abs(d);s+=g*row(Math.max(0,Math.min(127,i+d)));w+=g}return s/w};
  for(let i=0;i<70;i++)await p.evaluate(()=>{__step(32);__step(32)});
  const S=(P)=>p.evaluate(P=>{const r=document.querySelector('#run');scrollTo(0,(P-4)/(353-4)/1.02*(r.offsetHeight-innerHeight));__step(16.7)},P);
  for(let i=0;i<20;i++)await S(4+80*i/20);
  for(let i=0;i<128;i++){await S(sm(i));if(i%step===0)await J(p,`loom/${n(i)}.jpg`)}};
 const t=Date.now();await Promise.all(process.argv[3]==='loom'?[B()]:[A(+process.argv[3])]);console.log((Date.now()-t)/1000|0,'s');await b.close()})().catch(e=>{console.log(e.message);process.exit(1)});
