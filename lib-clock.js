(()=>{const R=requestAnimationFrame.bind(window),D0=Date.now(),RD=Date;let T=0,id=1,q=new Map(),tm=new Map(),auto=true;
performance.now=()=>T;window.requestAnimationFrame=f=>{q.set(++id,f);return id};window.cancelAnimationFrame=i=>q.delete(i);
const add=(f,ms,a,rep)=>{tm.set(++id,{f,at:T+Math.max(+ms||0,1),a,rep:rep?Math.max(+ms||0,4):0});return id};
window.setTimeout=(f,ms,...a)=>add(f,ms,a);window.setInterval=(f,ms,...a)=>add(f,ms,a,1);window.clearTimeout=window.clearInterval=i=>{tm.delete(i)};
window.Date=class extends RD{constructor(...a){a.length?super(...a):super(D0+T)}static now(){return D0+T}};
const L=new Map(),run=f=>{try{f()}catch(e){console.error(e)}};
window.__tick=(dt,css)=>{const end=T+dt;for(let n=0;n<500;n++){let k=0,m=null;for(const[i,t]of tm)if(t.at<=end&&(!m||t.at<m.at)){m=t;k=i}if(!m)break;T=Math.max(T,m.at);if(m.rep)m.at+=m.rep;else tm.delete(k);run(()=>typeof m.f==='function'&&m.f(...m.a))}
T=end;const c=[...q];q=new Map();for(const[,f]of c)run(()=>f(T));
if(css)for(const a of document.getAnimations()){if(a.playState==='finished'||a.playState==='idle')continue;let t=L.get(a);if(t===undefined){a.pause();t=0}else t+=dt;const e=a.effect&&a.effect.getComputedTiming().endTime;if(isFinite(e)&&t>=e){L.delete(a);run(()=>a.finish())}else{L.set(a,t);a.currentTime=t}}};
window.__freeze=()=>{auto=false};let p=0;const loop=t=>{if(!auto)return;window.__tick(p?Math.min(t-p,50):16,false);p=t;R(loop)};R(loop)})()