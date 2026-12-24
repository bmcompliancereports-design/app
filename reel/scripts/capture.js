// Captures the live G. Studio builds frame by frame on a controlled clock (true 60 fps).
// node scripts/capture.js <hero|arrival|rates|costing> [outDir]
const {chromium}=require('playwright');const fs=require('fs');
const PULO='https://pulo-sereno-gstudio-concept.vercel.app',BC='https://batchcraft-plate-study.vercel.app';
const JOBS={
  // dt = page-milliseconds advanced per output frame
  hero:{url:PULO,w:540,h:645,frames:60,dt:1000/60},
  arrival:{url:PULO,w:540,h:645,frames:40,dt:1000/60},
  rates:{url:PULO,w:480,h:640,dsf:2.0625,frames:156,dt:1000/60},
  costing:{url:BC,w:1280,h:800,frames:166,dt:1400/60},
};
(async()=>{
  const id=process.argv[2],J=JOBS[id],dir=(process.argv[3]||'capture')+'/'+id;fs.mkdirSync(dir,{recursive:true});
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const p=await b.newPage({viewport:{width:J.w,height:J.h},deviceScaleFactor:J.dsf||2});
  await p.clock.install();
  await p.goto(J.url,{waitUntil:'load'});await p.waitForTimeout(3500);
  if(id==='costing'){await p.getByText(/SKIP INTRO/i).first().click();await p.waitForTimeout(3000);}
  if(id==='arrival'){await p.mouse.move(270,300);await p.mouse.wheel(0,600);await p.waitForTimeout(3500);}
  if(id==='rates'){await p.evaluate(()=>{const h=[...document.querySelectorAll('h1,h2,h3,h4,a,p')].find(e=>/Treetop Casita/.test(e.textContent)&&e.textContent.length<60);h.scrollIntoView({block:'center'});});await p.waitForTimeout(2500);}
  await p.clock.pauseAt(new Date(await p.evaluate(()=>Date.now())+60));
  const settle=()=>p.evaluate(dt=>{document.getAnimations().forEach(a=>{if(a.playState==='running'){a.pause();a.__h=1}if(a.__h){try{const e=a.effect.getComputedTiming().endTime;const t=a.currentTime+dt;if(t>=e)a.finish();else a.currentTime=t}catch{}}})},J.dt);
  for(let f=0;f<J.frames;f++){
    if(id==='arrival'&&f>=4&&f<30)await p.evaluate(()=>window.scrollBy({top:14,behavior:'instant'}));
    if(id==='rates'){const x=f/140;if(x<1)await p.mouse.wheel(0,Math.round(12*Math.sin(Math.PI*x)**1.3));}
    if(id==='costing'&&f===14){await p.getByRole('button',{name:/add portion/i}).first().dispatchEvent('click');}
    await p.clock.runFor(Math.round((f+1)*J.dt)-Math.round(f*J.dt));await settle();
    await p.screenshot({path:`${dir}/${String(f).padStart(4,'0')}.jpg`,type:'jpeg',quality:95});
  }
  await b.close();console.log(id,'done');
})().catch(e=>{console.error(e);process.exit(1)});
