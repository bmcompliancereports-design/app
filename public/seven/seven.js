import {INVITATIONS as ALL,ROOMS} from './registry.js';
import {living} from './living.js';
const $=(s,e=document)=>e.querySelector(s),book=$('#book'),ways=$('#ways'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),seg=(p,a,b)=>cl((p-a)/(b-a)),io=x=>x*x*(3-2*x),out=x=>1-(1-x)**3,px=v=>v.toFixed(2)+'px';
const WORDS=['None','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve'],COUNT=WORDS[ALL.length]||ALL.length;
let W,H,wide,nowSheet=null,LIFE=null;const FORM='https://tally.so/r/rDEQ6R?from=';
const mem=(k,v)=>{try{return v===undefined?JSON.parse(sessionStorage.getItem(k)):sessionStorage.setItem(k,JSON.stringify(v))}catch(e){return null}};
const opened=new Set(mem('seven.opened')||[]);
document.title=`Unfold: ${COUNT.toLowerCase()} ways to open a wedding invitation`;

/* ================= the sheets ================= */
const word=(d,real)=>`<${real?'h2':'div aria-hidden="true"'} class="word">${d.verb}<i>${d.object}</i></${real?'h2':'div'}>`;
const HALVES={pull:1,turn:1,part:1,push:1,break:1};
const num=d=>`<em>${ALL.indexOf(d)+1}</em>`;
const slip=(d,full)=>`<div class="slip" inert><h3>${d.past}</h3>${full?`<p><b>${d.name}.</b> ${d.line}<small>A sample. The couple is fictional.</small></p>`:''}<div>${full?`<a class="go" href="${d.url}">Open the invitation</a>`:''}<button type="button" class="closer" data-look="${d.id}">Look closer</button><button type="button" class="shut">Close it</button></div></div>`;
const foot=d=>`<div class="foot"><div>${num(d)}<p><b>${d.name}</b><span>${d.help}</span></p></div><button type="button">${d.do}</button></div>`;
const rooms=new Map;ALL.forEach(d=>rooms.has(d.room)?rooms.get(d.room).push(d):rooms.set(d.room,[d]));
const S=[];rooms.forEach((ds,k)=>{const sh=document.createElement('section'),g=ROOMS[k]||{ground:ds[0].tone,ink:ds[0].ink};sh.className='sheet room'+k;sh.style.cssText=`--ground:${g.ground};--gink:${g.ink}`;sh.setAttribute('aria-label',ds.map(d=>d.name).join(' and '));book.append(sh);
 ds.forEach(d=>{const el=document.createElement('article'),full=!d.place;el.className='work '+(full?'full':'framed');el.id=d.id;el.dataset.how=d.how;el.style.cssText=`--tone:${d.tone};--ink:${d.ink};--inkw:${d.inkWide||d.ink};--foot:${d.foot||d.ink}`;
  const plate=(k,real)=>`<div class="plate ${k}">${d.how=='wipe'?'<canvas></canvas>':`<img class="art" alt="" draggable="false">`}${d.dial?'<div class="disc"><img class="face" alt="" draggable="false"></div>':''}${d.veil?`<div class="veil" style="background:${d.veil}"></div>`:''}${word(d,real)}<div class="shade"></div></div>`;
  el.innerHTML=`<div class="in"><img alt="" draggable="false"></div>${full?slip(d,1):''}<div class="cover">${plate('a',1)}${HALVES[d.how]?plate('b'):''}${d.cord?'<div class="part cord"><img alt="" draggable="false"></div>':''}${d.seal?'<div class="part s1"><img alt="" draggable="false"></div><div class="part s2"><img alt="" draggable="false"></div>':''}</div>${d.dial?'<div class="grab"></div>':''}${full?foot(d):''}`;
  let tag=null,ground=null;if(!full){ground=document.createElement('div');ground.className='word ground';ground.setAttribute('aria-hidden','true');ground.innerHTML=`${d.verb}<i>${d.object}</i>`;sh.append(ground);tag=document.createElement('div');tag.className='tag '+d.id;tag.innerHTML=foot(d)+slip(d)}
  sh.append(el);if(tag)sh.append(tag);
  const find=c=>el.querySelector(c)||(tag&&tag.querySelector(c));
  S.push({d,i:S.length,el,sh,tag,ground,p:opened.has(d.id)?1:0,v:0,to:opened.has(d.id)?1:0,held:0,taps:0,dir:1,q:find,qa:c=>[...el.querySelectorAll(c)],mark:(c,v)=>{el.classList.toggle(c,v);tag&&tag.classList.toggle(c,v)}})})});
ways.innerHTML=ALL.map(d=>`<a href="#${d.id}"><span>${d.verb} ${d.object} ${d.name}</span></a>`).join('');

/* where the artwork sits: cover the sheet, keep the chosen point in the middle, never show an edge */
function fit(s){if(s.d.place){const[l,t,ww,hh]=s.d.place[+wide];s.el.style.left=l+'%';s.el.style.top=t+'%';s.el.style.width=ww+'%';s.el.style.height=hh+'%'}const[iw,ih]=s.d.size,[fx,fy,z]=s.d.at[+wide],w=s.w=s.el.clientWidth,h=s.h=s.el.clientHeight,k=Math.max(w/iw,h/ih)*z,A={w:iw*k,h:ih*k};A.x=cl(w/2-fx*A.w,w-A.w,0);A.y=cl(h/2-fy*A.h,h-A.h,0);s.A=A;
 const place=(e,x,y,ww,hh)=>{e.style.left=px(x);e.style.top=px(y);e.style.width=px(ww);e.style.height=px(hh)};
 s.qa('.art').forEach(e=>place(e,A.x,A.y,A.w,A.h));
 const c=WORD[s.d.id][+wide];[...s.qa('.word'),s.ground].filter(Boolean).forEach(e=>{const X=e==s.ground?0:s.el.offsetLeft,Y=e==s.ground?0:s.el.offsetTop,vw=s.sh.clientWidth/100,vh=s.sh.clientHeight/100;e.style.left=px(c[0]*vw-X);e.style.top=px(c[1]*vh-Y);e.style.fontSize=c[2]||'';e.classList.toggle('row',!!c[3]);e.classList.toggle('high',c[3]=='high')});s.q('.in img').style.objectPosition=`50% ${s.d.inside[+wide]}%`;
 if(s.d.cord){const[a,b]=s.d.cord;place(s.q('.cord'),A.x,A.y+a*A.h,A.w,(b-a)*A.h)}
 if(s.d.seal){const[x,y,a,b]=s.d.seal;s.qa('.part').forEach(e=>place(e,A.x+x*A.w,A.y+y*A.h,a*A.w,b*A.h))}
 if(s.d.dial){const[x,y,r]=s.d.dial,R=r*A.w,X=A.x+x*A.w,Y=A.y+y*A.h;s.c=[X,Y,R];s.qa('.disc').forEach(e=>place(e,X-R,Y-R,2*R,2*R));s.qa('.face').forEach(e=>{place(e,A.x-X+R,A.y-Y+R,A.w,A.h);e.style.transformOrigin=`${px(X-A.x)} ${px(Y-A.y)}`});place(s.q('.grab'),X-R*1.12,Y-R*1.12,R*2.24,R*2.24)}
 if(s.d.how=='wipe')fog(s,s.p<.5);
 OPEN[s.d.how](s,s.p)}
/* the word is printed on the cover, so it leaves with the cover. [left %, top %, size] of the sheet, phone then wide. On a framed work the word crosses its edge: one copy lies on the paper, one on the cover */
const WORD={habi:[[5.6,19],[4.2,31]],hamog:[[5.6,3.2],[4.2,5]],escolta:[[5.6,49.5],[63.5,16.8,'min(12.4vw,24vh)']],amalfi:[[5.6,3.2,'','high'],[4.2,12]],hardin:[[5.6,24],[4.2,40]],intramuros:[[26,67.6,'min(26vw,130px)'],[70.5,45,'min(11vw,21vh)']],piedra:[[5.6,66],[20.5,74.5,'min(13.4vw,24vh)','row']]};

/* ================= seven ways to open. p = 0 shut, 1 open. Each one is a pure function of p ================= */
const clip=(e,t,r,b,l)=>e.style.clipPath=`inset(${px(t)} ${px(r)} ${px(b)} ${px(l)})`;
const OPEN={
 pull(s,p){const A=s.A,y=A.y+s.d.seam*A.h,a=s.q('.a'),b=s.q('.b'),c=s.q('.cord'),q=io(seg(p,.42,1)),u=seg(p,0,.62);
  clip(a,0,0,s.h-y,0);clip(b,y,0,0,0);a.style.transform=`translateY(${px(-q*(y+20))})`;b.style.transform=`translateY(${px(q*(s.h-y+20))})`;
  c.style.transform=`translateX(${px(s.dir*(u*u*.55+u*.45)*(A.w+s.w)*.62)}) scaleY(${1-.55*seg(p,.02,.45)})`;c.style.visibility=p>.64?'hidden':'';},
 turn(s,p){const x=s.A.x+s.d.seam*s.A.w,a=s.q('.a'),b=s.q('.b'),q=io(seg(p,.4,1)),r=s.dir*io(seg(p,0,.72))*150;
  clip(a,0,s.w-x,0,0);clip(b,0,0,0,x);a.style.transform=`translateX(${px(-q*(x+30))})`;b.style.transform=`translateX(${px(q*(s.w-x+30))})`;s.qa('.face').forEach(f=>f.style.transform=`rotate(${r}deg)`);const g=r*Math.PI/180;if(Math.abs(g-(s.ang||0))>.0005){s.ang=g;LIFE&&!LIFE.active.some(a=>a.s==s)&&LIFE.refresh(s)}},
 part(s,p){const x=s.A.x+s.d.seam*s.A.w,a=s.q('.a'),b=s.q('.b'),q=io(p);
  clip(a,0,s.w-x,0,0);clip(b,0,0,0,x);a.style.transformOrigin='0 0';b.style.transformOrigin='100% 0';
  a.style.transform=`translateX(${px(-q*(x+60))}) rotate(${5*Math.sin(q*Math.PI)}deg)`;b.style.transform=`translateX(${px(q*(s.w-x+60))}) rotate(${-5*Math.sin(q*Math.PI)}deg)`},
 push(s,p){const x=s.A.x+s.d.seam*s.A.w,a=s.q('.a'),b=s.q('.b'),q=io(p)*102;s.q('.cover').style.perspectiveOrigin=`${px(x)} 46%`;
  clip(a,0,s.w-x,0,0);clip(b,0,0,0,x);a.style.transformOrigin='0 50%';b.style.transformOrigin='100% 50%';const o=io(seg(p,.5,1))*s.w*.3;a.style.transform=`translateX(${px(-o)}) rotateY(${q}deg)`;b.style.transform=`translateX(${px(o)}) rotateY(${-q}deg)`;s.qa('.shade').forEach(e=>e.style.opacity=.55*seg(p,0,.8))},
 hold(s,p){const a=s.q('.a'),c=io(seg(p,0,.55)),q=io(seg(p,.55,1)),h=s.h/2*(p<.55?c:1-q);   // the frame narrows until it is dark, then widens on the film
  a.style.visibility=p<.55?'':'hidden';a.style.transform=`scale(${1+.09*c})`;s.q('.cover').style.boxShadow=`inset 0 ${px(h)} 0 #0d0c0b, inset 0 ${px(-h)} 0 #0d0c0b`;bars(s,h)},
 wipe(s,p){s.q('.word').style.opacity=1-seg(p,.05,.6);s.q('canvas').style.opacity=1-seg(p,.72,1)},
 break(s,p){const wx=Math.min(1,p/.4);if(Math.abs(wx-(s.wx||0))>.14||(wx!=(s.wx||0)&&(wx==0||wx==1))){s.wx=wx;LIFE&&LIFE.refresh(s)}const y=s.A.y+s.d.seam*s.A.h,a=s.q('.a'),b=s.q('.b'),c=seg(p,0,.36),f=seg(p,.36,.56),l=io(seg(p,.44,.8)),u=io(seg(p,.66,1));
  clip(a,0,0,s.h-y,0);clip(b,y,0,0,0);b.style.transformOrigin=a.style.transformOrigin=`50% ${px(y)}`;b.style.transform=`translateY(${px(-u*(y+20))}) rotateX(${l*96}deg)`;b.style.visibility=l>.985?'hidden':'';b.lastElementChild.style.opacity=l*.5;
  a.style.transform=`translateY(${px(-u*(y+20))})`;
  s.qa('.part').forEach((e,k)=>{const m=k?1:-1;e.style.clipPath=k?'polygon(47% 0,54% 16%,45% 31%,53% 47%,46% 62%,54% 78%,49% 100%,100% 100%,100% 0)':'polygon(47% 0,54% 16%,45% 31%,53% 47%,46% 62%,54% 78%,49% 100%,0 100%,0 0)';
   e.style.transform=`translate(${m*(c*5+f*46)}%,${px(f*f*s.h*.75)}) rotate(${m*(c*3.5+f*38)}deg) scale(${1-.04*(s.press||0)})`;e.style.visibility=f>=1?'hidden':''})}};
function bars(s,h){let e=s.bars;if(!e){e=s.bars=[0,1].map(k=>{const b=document.createElement('div');b.style.cssText=`position:absolute;left:0;right:0;${k?'bottom':'top'}:-1px;height:100%;background:#0d0c0b;transform-origin:50% ${k?100:0}%`;s.q('.cover').append(b);return b})}s.q('.cover').style.boxShadow='';e.forEach(b=>b.style.transform=`scaleY(${(h+(h>.5?1:0))/s.h})`)}

/* the glass: the cover is painted once, then a soft finger takes it away */
function fog(s,full){const c=s.q('canvas'),k=Math.min(devicePixelRatio||1,wide?1.25:2);if(!s.img||!s.img.complete||!s.img.naturalWidth)return;c.width=s.w*k;c.height=s.h*k;const g=s.g=c.getContext('2d');s.k=k;s.cells=new Set;if(!full){g.clearRect(0,0,c.width,c.height);return}
 s.wiped=document.createElement('canvas');s.wiped.width=c.width;s.wiped.height=c.height;
 s.compose=()=>{g.globalCompositeOperation='copy';if(s.over)g.drawImage(s.over.gc,0,0,s.over.W,s.over.H,0,0,c.width,c.height);else g.drawImage(s.img,s.A.x*k,s.A.y*k,s.A.w*k,s.A.h*k);g.globalCompositeOperation='destination-out';g.drawImage(s.wiped,0,0)};s.over=null;s.compose();LIFE&&LIFE.refresh(s)}
function rub(s,x0,y0,x1,y1){const g=s.g;if(!g)return;const k=s.k,r=Math.max(46,Math.min(s.w,s.h)*.115),n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)/(r*.22)));g.globalCompositeOperation='destination-out';
 for(let i=1;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n,q=g.createRadialGradient(x*k,y*k,0,x*k,y*k,r*k);q.addColorStop(0,'#000a');q.addColorStop(.6,'#0006');q.addColorStop(1,'#0000');for(const z of[g,s.wiped&&s.wiped.getContext('2d')])if(z){z.fillStyle=q;z.fillRect((x-r)*k,(y-r)*k,2*r*k,2*r*k)}
  for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)s.cells.add(cl(Math.floor((x+a*r*.6)/s.w*9),0,8)+','+cl(Math.floor((y+b*r*.6)/s.h*12),0,11))}
 return s.cells.size/108}

/* ================= one clock for everything that moves ================= */
let raf=0,lastN=0;const wake=()=>{if(!raf){lastN=performance.now();raf=requestAnimationFrame(tick)}};
function tick(n){raf=0;const dt=Math.min(.034,(n-lastN)/1000)||.016;lastN=n;let busy=0;
 for(const s of S){if(s.hold){s.to=cl(s.to+dt/1.15);if(s.to>=.62){s.hold=0;finish(s)}busy=1}
  const e=s.to-s.p;if(Math.abs(e)<.0004&&Math.abs(s.v)<.002){if(s.p!=s.to){s.p=s.to;draw(s)}continue}
  if(calm&&!s.held){s.p=s.to;s.v=0}else{const w=s.held?30:s.d.how=='break'&&s.to==1?3.4:4.3;s.v+=(w*w*e-2*w*s.v)*dt;s.p=cl(s.p+s.v*dt,-.02,1.0)}   // critically damped: it settles, it never bounces
  draw(s);busy=1}
 if(busy)wake()}
function draw(s){const p=cl(s.p);s.q('.cover').style.visibility=p>.997?'hidden':'';OPEN[s.d.how](s,p);s.el.style.setProperty('--p',io(seg(p,.35,1)).toFixed(3));s.mark('moving',p>.12);if(s.ground)s.ground.style.opacity=1-seg(p,.15,.7)}
function finish(s){s.to=1;s.held=0;s.taps=0;s.mark('opened',true);s.q('.slip').inert=false;opened.add(s.d.id);mem('seven.opened',[...opened]);marks();wake();setTimeout(()=>{if(s.byKey)s.q('.slip .go,.slip .closer').focus({preventScroll:true});s.byKey=0},900)}
function shut(s){s.to=0;s.held=0;s.taps=0;s.mark('opened',false);s.q('.slip').inert=true;if(s.d.how=='wipe'){fog(s,true)}wake()}
const isOpen=s=>s.el.classList.contains('opened');
function marks(){[...ways.children].forEach((a,i)=>a.classList.toggle('done',opened.has(ALL[i].id)))}

/* ================= hands ================= */
S.forEach(s=>{const{d,el}=s,area=d.how=='turn'?s.q('.grab'):el;let o=null;
 const at=e=>{const r=el.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
 area.addEventListener('pointerdown',e=>{if(isOpen(s)||e.button||e.target.closest('button,a'))return;const[x,y]=at(e);s.nudge=0;if(LIFE&&d.how!='wipe')LIFE.start(s,[(x-s.A.x)/s.A.w,(y-s.A.y)/s.A.h]);o={x,y,lx:x,ly:y,id:e.pointerId,p:s.p,a:0,last:s.c?Math.atan2(y-s.c[1],x-s.c[0]):0};
  if(d.how=='hold'){s.hold=1;s.to=Math.max(s.p,.02);wake()}
  if(d.how=='break'){const[sx,sy,sw,sh]=d.seal,A=s.A,X=A.x+(sx+sw/2)*A.w,Y=A.y+(sy+sh/2)*A.h;if(Math.hypot(x-X,y-Y)<Math.max(70,sw*A.w*.75)){s.press=1;s.taps++;if(s.taps>=3)finish(s);else{s.to=.15*s.taps+.02;wake()}try{navigator.vibrate&&navigator.vibrate(8*s.taps)}catch(e){}}o=null;return}
  if(e.pointerType=='mouse'||d.how=='turn')try{area.setPointerCapture(e.pointerId)}catch(e){}});
 area.addEventListener('pointermove',e=>{if(!o||o.id!=e.pointerId||d.how=='hold')return;const[x,y]=at(e);
  if(d.how=='wipe'){const c=rub(s,o.lx,o.ly,x,y)||0;o.lx=x;o.ly=y;s.to=Math.min(.6,c*1.05);s.held=1;wake();if(c>.46){o=null;finish(s)}return}
  if(d.how=='turn'){const a=Math.atan2(y-s.c[1],x-s.c[0]);let q=a-o.last;q-=Math.round(q/(2*Math.PI))*2*Math.PI;o.last=a;o.a+=q;if(Math.abs(o.a)>.03)s.dir=Math.sign(o.a);s.to=cl(o.p+Math.abs(o.a)/3.1)}
  else{const dx=x-o.x;if(Math.abs(dx)<5)return;if(d.how=='pull')s.dir=Math.sign(dx);s.to=cl(o.p+Math.abs(dx)/(Math.min(s.w,900)*.62))}
  s.held=1;wake()});
 const up=e=>{s.press=0;if(o&&d.how=='wipe'&&!isOpen(s)&&LIFE)LIFE.start(s,null,[o.lx,o.ly]);if(d.how=='hold'){if(s.hold){s.hold=0;s.to=0;wake()}o=null;return}if(!o)return;o=null;s.held=0;if(d.how=='wipe'){wake();return}s.to>.34?finish(s):(s.to=0,wake())};
 addEventListener('pointerup',up);addEventListener('pointercancel',up);
 el.addEventListener('pointerenter',e=>e.pointerType=='mouse'&&LIFE&&LIFE.start(s,d.how=='wipe'?null:(([x,y])=>[(x-s.A.x)/s.A.w,(y-s.A.y)/s.A.h])(at(e))));
 el.addEventListener('contextmenu',e=>d.how=='hold'&&e.preventDefault());
 s.q('.foot button').onclick=e=>{s.byKey=e.detail==0;if(d.how=='wipe'&&!calm){let u=0,x0=-20,y0=s.h*.2;const f=()=>{if(isOpen(s))return;u+=.016;const x=s.w*(.5+.62*Math.sin(u*9-1.5)),y=s.h*(.2+u*.52);const c=rub(s,x0,y0,x,y);x0=x;y0=y;s.to=Math.min(.6,c||0);wake();c>.46||u>1.3?finish(s):requestAnimationFrame(f)};f()}else finish(s)};
 s.q('.shut').onclick=()=>{shut(s);s.q('.foot button').focus({preventScroll:true})}});

/* a sheet that has just come to rest moves once, a little, to show how it opens */
const seen=new IntersectionObserver(es=>es.forEach(e=>{const s=S.find(s=>s.el==e.target);if(!s||!e.isIntersecting||s.shown||calm||isOpen(s))return;s.shown=1;setTimeout(()=>{if(s.p||s.held||s.hold||isOpen(s)||s.d.how=='wipe')return;s.nudge=1;s.to=s.d.how=='push'?.13:.085;wake();setTimeout(()=>{if(s.nudge&&!s.held){s.to=0;wake()}},650)},500)}),{threshold:.92});

/* artwork loads one sheet ahead, never all at once */
const load=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const s=S.find(s=>s.el==e.target);load.unobserve(e.target);if(s)dress(s)}),{rootMargin:'130% 0px'});
function dress(s){if(s.on)return;s.on=1;const id=s.d.id,src=`art/${id}${wide?'':'-s'}.webp`;
 s.qa('.art,.face').forEach(e=>{e.decoding='async';e.src=src});s.q('.in img').src=`art/in-${id}-${wide?s.d.insideWide||'d':'m'}.webp`;
 if(s.d.how=='wipe'){s.img=new Image;s.img.onload=()=>fog(s,!isOpen(s));s.img.src=src}
 if(s.d.cord)s.q('.cord img').src='art/habi-cord.webp';if(s.d.seal)s.qa('.part img').forEach(e=>e.src='art/piedra-seal.webp')}

/* going to a sheet: sticky sheets all report the same top, so places are counted, not measured */
const order=()=>[...book.children],PEEK=72,topOf=el=>{let y=0;for(const c of order()){if(c==el)return Math.max(0,y-PEEK);y+=c.offsetHeight}return y};
const goTo=id=>{const at=document.getElementById(id),el=at&&(at.closest('.sheet')||at);if(el)scrollTo({top:topOf(el),behavior:calm?'auto':'smooth'})};
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;e.preventDefault();goTo(a.getAttribute('href').slice(1))});
let queued=0;function onScroll(){queued=0;const y=scrollY+H*.5;document.body.classList.add('scrolling');clearTimeout(onScroll.t);onScroll.t=setTimeout(()=>{document.body.classList.remove('scrolling');LIFE&&LIFE.look()},260);
 let acc=0,now=null;for(const c of order()){if(y>=acc)now=c;acc+=c.offsetHeight}if(y>acc)now=null;nowSheet=now;
 const s=S.find(s=>s.sh==now);ways.classList.toggle('show',!!s);if(s)ways.style.setProperty('--now',s.d.place?(ROOMS[s.d.room]||{}).ink:isOpen(s)?'#F5F0E6':(wide&&s.d.inkWide)||s.d.ink);[...ways.children].forEach((a,k)=>a.classList.toggle('here',S[k].sh==now));
 const R=dial.getBoundingClientRect();if(!calm&&R.bottom>0&&R.top<H)dial.firstElementChild.style.transform=`rotate(${((H-R.top)/H*70-40).toFixed(2)}deg)`;
 mem('seven.at',scrollY/H)}
const dial=$('.how .dial');
addEventListener('scroll',()=>{if(!queued)queued=requestAnimationFrame(onScroll)},{passive:true});

function layout(){W=innerWidth;H=$('#wall').clientHeight;wide=matchMedia('(orientation:landscape) and (min-height:521px)').matches;S.forEach(fit);if(LIFE)S.forEach(LIFE.refresh);onScroll()}
let rz,lw=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(innerWidth!=lw||wide){lw=innerWidth;layout();hits()}},120)});

/* ================= the original opening, untouched, playing in its own page ================= */
const frame=$('#opening');let O=null;
function hits(){if(!O||!document.body.classList.contains('open'))return;const c=[...O.document.querySelectorAll('.card')];$('#hits').innerHTML='';ALL.forEach((d,i)=>{const e=c.find(e=>(e.getAttribute('aria-label')||e.textContent).startsWith(d.name));if(!e)return;const r=e.getBoundingClientRect();if(r.top>H||r.left>W)return;const a=document.createElement('a');a.href='#'+d.id;a.setAttribute('aria-label',`${d.name}. ${d.verb} ${d.object}`);a.style.cssText=`left:${px(r.left)};top:${px(r.top)};width:${px(r.width)};height:${px(r.height)}`;$('#hits').append(a)})}
function ready(){if(document.body.classList.contains('open'))return;document.body.classList.remove('shut');document.body.classList.add('open');setTimeout(hits,400);
 const y=mem('seven.at');if(y&&performance.getEntriesByType('navigation')[0]?.type!='navigate')scrollTo(0,y*H)}
/* the landing is composed here. The opening file itself is not edited: its card positions and words are set before it plays */
const LAND={d:{habi:[7,44,37,46],hamog:[40,58,37,25],escolta:[82,49,28,37],amalfi:[103,42,62,42],hardin:[141,5,27,31]},m:{habi:[33,30,74,90],escolta:[6,66,40,54],hamog:[20,128,60,40],amalfi:[6,176,80,54]}};
function meet(){O=frame.contentWindow;const D=O.document,st=D.createElement('style');st.textContent=`#start,#pages,#again,#info{visibility:hidden!important;pointer-events:none!important}#scroll.open{overflow:hidden!important}#what .h::after{content:none!important}#what .do{display:none!important}
 #what{pointer-events:none}#wall .nm{opacity:0!important}#what .kick{font-weight:500;letter-spacing:.02em}#what h1{font:500 17.4vw/.88 Bodoni,serif!important;letter-spacing:-.035em!important;margin:10px 0 14px -.04em!important}#what .h p{margin:0}#what .q{font-weight:500!important}
 @media(orientation:landscape) and (min-height:521px){#what .t{left:4.2vw!important;top:4vh!important}#what .h{left:4.2vw!important;top:7.5vh!important}#what h1{font-size:min(9.3vw,17vh)!important;line-height:.9!important}#what h1 br.m{display:none}#what .q{position:absolute;left:.3em;top:calc(100% + 1.2vh);white-space:nowrap}#what .by{position:fixed;right:4.2vw;bottom:92px}.nm{white-space:nowrap}}`;D.head.append(st);
 try{O.eval(`(L=>PIECES.forEach(p=>{if(L.d[p.id])p.d=L.d[p.id];if(L.m[p.id])p.m=L.m[p.id]}))(${JSON.stringify(LAND)})`)}catch(e){}
 const w=D.querySelector('#what');if(w){w.children[0].innerHTML='<p class="kick">G. STUDIO PRESENTS</p>';w.children[1].innerHTML=`<h1>${COUNT} ways<br class="m"> to open<br>a wedding<br class="m"> invitation.</h1><p class="q">Which one feels like you?</p><p class="by">Interactive wedding invitations by G. Studio.</p>`;O.dispatchEvent(new O.Event('resize'))}
 const wait=()=>D.querySelector('#scroll').classList.contains('open')&&D.querySelector('#skip').style.display=='none'?ready():setTimeout(wait,120);wait()}

/* ================= up close: one invitation, its material and its real first screen ================= */
const look=$('#look');
function closer(id){const d=ALL.find(x=>x.id==id),c=([x,y,z],k)=>`<div class="macro m${k}"><img src="art/${id}${k?'-s':wide?'':'-s'}.webp" alt="" data-at="${x},${y},${z}"></div>`;
 look.style.cssText=`--tone:${d.tone};--ink:${d.ink=='#111110'&&d.id!='amalfi'?'#111110':d.ink}`;
 look.innerHTML=`${c(d.closer[0],0)}<div class="tell"><p class="n">${num(d)}</p><h2>${d.name}</h2><p class="l">${d.line}</p><dl><dt>Opens by</dt><dd>${{pull:'pulling a cord',wipe:'wiping the mist',turn:'touching a dial',hold:'rolling the film',part:'walking through flowers',push:'opening the doors',break:'breaking a seal'}[d.how]}</dd><dt>Made of</dt><dd>${d.material.toLowerCase()}</dd></dl><a class="cta" href="${d.url}">Open the invitation</a><p class="fine">A sample. The couple is fictional.</p></div><figure class="first"><img src="art/in-${id}-m.webp" alt="The first screen inside ${d.name}"><figcaption>Inside</figcaption></figure>${c(d.closer[1],1)}<button type="button" class="back">Back to the collection</button>`;
 look.showModal();look.scrollTop=0;look.querySelectorAll('[data-at]').forEach(e=>{const[x,y,z]=e.dataset.at.split(',').map(Number),b=e.parentNode,k=Math.max(b.clientWidth/d.size[0],b.clientHeight/d.size[1])*z,w=d.size[0]*k,h=d.size[1]*k;e.style.width=px(w);e.style.left=px(cl(b.clientWidth/2-x*w,b.clientWidth-w,0));e.style.top=px(cl(b.clientHeight/2-y*h,b.clientHeight-h,0))});
 history.pushState({look:id},'');$('.back',look).onclick=()=>history.back()}
addEventListener('popstate',()=>look.open&&look.close());look.addEventListener('cancel',e=>{e.preventDefault();history.back()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-look]');if(b)closer(b.dataset.look)});

/* ================= the last page: a sketch of theirs ================= */
const pick=$('#pick'),skin=$('.skin'),who=$('.who'),way=$('.way'),names=$('#names');
pick.innerHTML=ALL.map((d,i)=>`<label style="--i:url(art/${d.id}-s.webp)"><input type="radio" name="way" value="${d.id}"><span>${d.verb}</span></label>`).join('')+`<label class="new"><input type="radio" name="way" value=""><span>Something new</span></label>`;
const GER={Pull:'a pull',Wipe:'a wipe',Turn:'a turn',Roll:'a film',Part:'a garden',Push:'a push',Break:'a seal'};
function sketch(){const v=(pick.querySelector(':checked')||{}).value,d=ALL.find(x=>x.id==v),n=names.value.trim();who.textContent='';if(n)who.textContent=n;else who.innerHTML='Yours<br>goes here.';way.textContent=d?`Opens with ${GER[d.verb]||'a touch'}.`:v===''?'Opens in a way nobody has tried yet.':'';skin.style.backgroundImage=d?`url(art/${d.id}-s.webp)`:'';skin.style.backgroundPosition=d?`${d.closer[0][0]*100}% ${d.closer[0][1]*100}%`:'';skin.classList.toggle('on',!!d)}
pick.onchange=names.oninput=sketch;
$('#replay').onclick=()=>{try{sessionStorage.removeItem('unfold.seen');sessionStorage.removeItem('seven.at')}catch(e){}scrollTo(0,0);location.reload()};
layout();lw=innerWidth;LIFE=window.unfoldLiving=living({S,wide:()=>wide,calm,current:()=>nowSheet,isOpen});marks();S.forEach(s=>{if(opened.has(s.d.id)){s.mark('opened',true);s.q('.slip').inert=false;s.shown=1;draw(s)}seen.observe(s.el);load.observe(s.el)});
if(frame.contentDocument&&frame.contentDocument.readyState=='complete'&&frame.contentDocument.querySelector('#sheet'))meet();else frame.addEventListener('load',meet,{once:true});
document.fonts.ready.then(()=>S.forEach(fit));
