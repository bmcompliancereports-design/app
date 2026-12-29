import {INVITATIONS as ALL,ROOMS,pic} from './registry.js';
import {living} from './living.js';
import {discover} from './discover.js';
const $=(s,e=document)=>e.querySelector(s),book=$('#book'),ways=$('#ways'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),seg=(p,a,b)=>cl((p-a)/(b-a)),io=x=>x*x*(3-2*x),out=x=>1-(1-x)**3,px=v=>v.toFixed(2)+'px';
const WORDS=['None','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve'],COUNT=String(WORDS[ALL.length]||ALL.length);
let W,H,wide,nowSheet=null,LIFE=null,DISC=null,dim=false;const FORM='https://tally.so/r/rDEQ6R?from=';
const mem=(k,v)=>{try{return v===undefined?JSON.parse(sessionStorage.getItem(k)):sessionStorage.setItem(k,JSON.stringify(v))}catch(e){return null}};
const opened=new Set(mem('seven.opened')||[]);
document.title=`Unfold: ${COUNT.toLowerCase()} ways to open a wedding invitation`;

/* ================= the sheets ================= */
const word=(d,real)=>`<${real?'h2':'div aria-hidden="true"'} class="word">${d.verb}<i>${d.object}</i></${real?'h2':'div'}>`;
const HALVES={pull:1,turn:1,part:1,push:1,break:1};
const num=d=>`<em>${ALL.indexOf(d)+1}</em>`;
const slip=(d,full)=>`<div class="slip" inert>${full?`<h3>${d.past}</h3>`:`<div class="pv">${num(d)}<p><b>${d.name}</b><span>${d.past} Preview</span></p></div>`}${full?`<p><b>${d.name}.</b> ${d.line}<small>Preview of a sample. The couple is fictional.</small></p>`:''}<div><a class="go" data-id="${d.id}" href="${d.url}"${full?'':` aria-label="Open invitation: ${d.name}"`}>Open invitation</a><button type="button" class="closer" data-look="${d.id}"${full?'':` aria-label="View details: ${d.name}"`}>View details</button><button type="button" class="shut"${full?'':` aria-label="Close preview: ${d.name}"`}>Close preview</button></div></div>`;
const foot=d=>`<div class="foot"><div>${num(d)}<p><button type="button" class="name" data-look="${d.id}" aria-label="View details: ${d.name}">${d.name}</button><span>${d.help}</span></p></div><button type="button">${d.do}</button></div>`;
const rooms=new Map;ALL.forEach(d=>rooms.has(d.room)?rooms.get(d.room).push(d):rooms.set(d.room,[d]));
const S=[];rooms.forEach((ds,k)=>{const sh=document.createElement('section'),g=ROOMS[k]||{ground:ds[0].tone,ink:ds[0].ink};sh.className='sheet room'+k;sh.style.cssText=`--ground:${g.ground};--gink:${g.ink}`;sh.setAttribute('aria-label',ds.map(d=>d.name).join(' and '));book.append(sh);
 ds.forEach(d=>{const el=document.createElement('article'),full=!d.place;el.className='work '+(full?'full':'framed');el.id=d.id;el.dataset.how=d.how;el.style.cssText=`--tone:${d.tone};--ink:${d.ink};--inkw:${d.inkWide||d.ink};--foot:${d.foot||d.ink}`;
  const plate=(k,real)=>`<div class="plate ${k}">${d.how=='wipe'?'<canvas></canvas>':`<img class="art" alt="" draggable="false">`}${d.dial?'<div class="disc"><img class="face" alt="" draggable="false"></div>':''}${d.veil?`<div class="veil" style="background:${d.veil}"></div>`:''}${word(d,real)}<div class="shade"></div></div>`;
  el.innerHTML=`<div class="in"><img alt="" draggable="false"></div>${full?slip(d,1):''}<div class="cover">${plate('a',1)}${HALVES[d.how]?plate('b'):''}${d.cord?'<div class="part cord"><img alt="" draggable="false"></div>':''}${d.seal?'<div class="part s1"><img alt="" draggable="false"></div><div class="part s2"><img alt="" draggable="false"></div>':''}</div>${d.dial?'<div class="grab"></div>':''}${full?foot(d):''}`;
  let tag=null,ground=null;if(!full){ground=document.createElement('div');ground.className='word ground';ground.setAttribute('aria-hidden','true');ground.innerHTML=`${d.verb}<i>${d.object}</i>`;sh.append(ground);tag=document.createElement('div');tag.className='tag '+d.id;tag.dataset.of=d.id;tag.innerHTML=foot(d)+slip(d)}
  sh.append(el);if(tag)sh.append(tag);
  const find=c=>el.querySelector(c)||(tag&&tag.querySelector(c));
  S.push({d,open:opened.has(d.id),i:S.length,el,sh,tag,ground,p:opened.has(d.id)?1:0,v:0,to:opened.has(d.id)?1:0,held:0,taps:0,dir:1,q:find,qa:c=>[...el.querySelectorAll(c)],mark:(c,v)=>{el.classList.toggle(c,v);tag&&tag.classList.toggle(c,v)}})})});

/* where the artwork sits: cover the sheet, keep the chosen point in the middle, never show an edge */
function fit(s){if(s.d.place){const[l,t,ww,hh]=s.d.place[+wide];s.el.style.left=l+'%';s.el.style.top=t+'%';s.el.style.width=ww+'%';s.el.style.height=hh+'%'}const[iw,ih]=s.d.size,[fx,fy,z]=s.d.at[+wide],w=s.w=s.el.clientWidth,h=s.h=s.el.clientHeight,k=Math.max(w/iw,h/ih)*z,A={w:iw*k,h:ih*k};A.x=cl(w/2-fx*A.w,w-A.w,0);A.y=cl(h/2-fy*A.h,h-A.h,0);s.A=A;
 const place=(e,x,y,ww,hh)=>{e.style.left=px(x);e.style.top=px(y);e.style.width=px(ww);e.style.height=px(hh)};
 s.qa('.art').forEach(e=>place(e,A.x,A.y,A.w,A.h));
 const c=s.d.word[+wide];[...s.qa('.word'),s.ground].filter(Boolean).forEach(e=>{const X=e==s.ground?0:s.el.offsetLeft,Y=e==s.ground?0:s.el.offsetTop,vw=s.sh.clientWidth/100,vh=s.sh.clientHeight/100;e.style.left=px(c[0]*vw-X);e.style.top=px(c[1]*vh-Y);e.style.fontSize=c[2]||'';e.classList.toggle('row',!!c[3]);e.classList.toggle('high',c[3]=='high');if(c[4])e.style.top=px(A.y+c[4][1]*A.h-20-(c[4][0]=='foot'?e.offsetHeight-parseFloat(getComputedStyle(e.lastElementChild).fontSize)*.2:base(e))-Y)});s.q('.in img').style.objectPosition=`50% ${s.d.inside[+wide]}%`;
 if(s.d.cord){const[a,b]=s.d.cord;place(s.q('.cord'),A.x,A.y+a*A.h,A.w,(b-a)*A.h)}
 if(s.d.seal){const[x,y,a,b]=s.d.seal;s.qa('.part').forEach(e=>place(e,A.x+x*A.w,A.y+y*A.h,a*A.w,b*A.h))}
 if(s.d.dial){const[x,y,r]=s.d.dial,R=r*A.w,X=A.x+x*A.w,Y=A.y+y*A.h;s.c=[X,Y,R];s.qa('.disc').forEach(e=>place(e,X-R,Y-R,2*R,2*R));s.qa('.face').forEach(e=>{place(e,A.x-X+R,A.y-Y+R,A.w,A.h);e.style.transformOrigin=`${px(X-A.x)} ${px(Y-A.y)}`});place(s.q('.grab'),X-R*1.12,Y-R*1.12,R*2.24,R*2.24)}
 if(s.d.how=='wipe'){if(!s.open)s.p=s.to=0;fog(s,!s.open)}
 OPEN[s.d.how](s,s.p)}
/* the word is printed on the cover, so it leaves with the cover. On a framed work it crosses the edge: one copy lies on the paper, one on the cover */
const base=e=>{const b=document.createElement('span');b.style.cssText='display:inline-block;width:0;height:0';e.insertBefore(b,e.lastElementChild);const y=b.getBoundingClientRect().bottom-e.getBoundingClientRect().top;b.remove();return y};

/* labels of framed works. Their size is measured as drawn, then they are given room: never over another work, never past the sheet.
   If an opened preview is in the way, the preview gives up its lower edge. Closed covers are never touched */
const GAP=12;
function seat(sh){const ss=S.filter(s=>s.sh==sh&&s.tag);if(!ss.length)return;const w=sh.clientWidth,h=sh.clientHeight,meets=(a,b)=>a.l<b.r-1&&a.r>b.l+1;
 const T=ss.map(s=>{const[l,t,ww,col]=s.d.tag[+wide],e=s.tag;e.classList.toggle('col',!!col);e.style.left=l+'%';e.style.width=ww+'%';e.style.top=t+'%';return{s,l:e.offsetLeft,r:e.offsetLeft+e.offsetWidth,t:e.offsetTop,h:e.offsetHeight}}),R=ss.map(s=>({s,l:s.el.offsetLeft,r:s.el.offsetLeft+s.el.offsetWidth,t:s.el.offsetTop,b:s.el.offsetTop+s.el.offsetHeight}));
 for(let i=T.length;i--;){const a=T[i];let low=h-GAP;T.forEach((b,k)=>{if(k!=i&&b.t>=a.t&&k>i&&meets(a,b))low=Math.min(low,b.t-GAP)});R.forEach(r=>{if(r.s!=a.s&&r.t>R[i].t&&meets(a,r))low=Math.min(low,r.t-GAP)});a.t=Math.max(0,Math.min(a.t,low-a.h))}
 R.forEach(r=>{let b=r.b;const inn=r.s.d.inside[+wide];if(r.s.open)T.forEach(a=>{if(meets(a,r)&&a.t+a.h>r.t&&a.t<b+GAP)b=a.t-GAP});r.s.cut=Math.max(0,r.b-b);
 // Keep both names within the remaining frame on a shallow, shared spread.
 const compact=!wide&&r.s.open&&['hamog','hardin'].includes(r.s.d.id)&&(b-r.t)<(r.r-r.l)*.69;
 const image=r.s.q('.in img');
 r.s.el.classList.toggle('shallow',compact);
 if(compact){
  image.style.height=px(Math.max(1,b-r.t));
  image.src='art/in-'+r.s.d.id+'-d.webp';
 }else{
  image.style.height='';
  if(r.s.on&&r.s.compact)image.src='art/in-'+r.s.d.id+'-'+(wide?r.s.d.insideWide||'d':'m')+'.webp';
 }
 r.s.compact=compact;
 r.s.el.style.clipPath=r.s.cut?`inset(-70px -70px ${px(r.s.cut)} -70px)`:r.s.open?'inset(-70px -70px 0px -70px)':'';/* on a phone the picture moves up a little too, so the names stay whole */r.s.q('.in img').style.objectPosition=`50% ${wide?inn+'%':`calc(${inn}% - ${px(r.s.cut*.5)})`}`});
 T.forEach(a=>a.s.tag.style.top=px(a.t))}

/* ================= seven ways to open. p = 0 shut, 1 open. Each one is a pure function of p ================= */
const clip=(e,t,r,b,l)=>e.style.clipPath=`inset(${px(t)} ${px(r)} ${px(b)} ${px(l)})`;
const OPEN={
 pull(s,p){const A=s.A,y=A.y+s.d.seam*A.h,a=s.q('.a'),b=s.q('.b'),c=s.q('.cord'),q=io(seg(p,.42,1)),u=seg(p,0,.62);
  clip(a,0,0,s.h-y,0);clip(b,y,0,0,0);a.style.transform=`translateY(${px(-q*(y+20))})`;b.style.transform=`translateY(${px(io(seg(p,.49,1))*(s.h-y+20))})`;
  c.style.transform=`translateX(${px(s.dir*(u*u*.55+u*.45)*(A.w+s.w)*.62)}) scaleY(${1-.18*seg(p,.02,.45)})`;c.style.visibility=p>.64?'hidden':'';},
 turn(s,p){const x=s.A.x+s.d.seam*s.A.w,a=s.q('.a'),b=s.q('.b'),q=io(seg(p,.53,1)),r=s.dir*Math.min(p*178,105);
  clip(a,0,s.w-x,0,0);clip(b,0,0,0,x);a.style.transform=`translateX(${px(-q*(x+30))})`;b.style.transform=`translateX(${px(q*(s.w-x+30))})`;s.qa('.face').forEach(f=>f.style.transform=`rotate(${r}deg)`);const g=r*Math.PI/180;if(Math.abs(g-(s.ang||0))>.0005){s.ang=g;LIFE&&!LIFE.active.some(a=>a.s==s)&&LIFE.refresh(s)}},
 part(s,p){const x=s.A.x+s.d.seam*s.A.w,a=s.q('.a'),b=s.q('.b'),q=io(p),trail=io(seg(p,.095,1));
  const edge=[0,-.019,.032,.016,-.024,.009,-.017,.022,0].map((v,i)=>px(x+v*s.w)+' '+(12.5*i)+'%').join(',');
  a.style.clipPath='polygon(0 0,'+edge+',0 100%)';b.style.clipPath='polygon(100% 0,'+edge+',100% 100%)';a.style.transformOrigin='0 0';b.style.transformOrigin='100% 0';
  a.style.transform=`translateX(${px(-q*(x+60))}) rotate(${5*Math.sin(q*Math.PI)}deg)`;b.style.transform=`translateX(${px(trail*(s.w-x+60))}) rotate(${-8*Math.sin(trail*Math.PI)}deg)`},
 push(s,p){const x=s.A.x+s.d.seam*s.A.w,a=s.q('.a'),b=s.q('.b'),q=io(p)*102;s.q('.cover').style.perspectiveOrigin=`${px(x)} 46%`;
  clip(a,0,s.w-x,0,0);clip(b,0,0,0,x);a.style.transformOrigin='0 50%';b.style.transformOrigin='100% 50%';const o=io(seg(p,.5,1))*s.w*.3;a.style.transform=`translateX(${px(-o)}) rotateY(${q}deg)`;b.style.transform=`translateX(${px(o)}) rotateY(${-102*io(seg(p,.075,1))}deg)`;s.qa('.shade').forEach(e=>e.style.opacity=.55*seg(p,0,.8))},
 hold(s,p){const a=s.q('.a'),c=io(seg(p,0,.55)),q=io(seg(p,.55,1)),h=s.h/2*(p<.55?c:1-q);   // the frame narrows until it is dark, then widens on the film
  a.style.visibility=p<.55?'':'hidden';a.style.transform=`scale(${1+.09*c})`;s.q('.cover').style.boxShadow=`inset 0 ${px(h)} 0 #0d0c0b, inset 0 ${px(-h)} 0 #0d0c0b`;bars(s,h)},
 wipe(s,p){s.q('.word').style.opacity=1-seg(p,.05,.6);s.q('canvas').style.opacity=1-seg(p,.72,1)},
 break(s,p){const wx=Math.min(1,p/.4);if(Math.abs(wx-(s.wx||0))>.14||(wx!=(s.wx||0)&&(wx==0||wx==1))){s.wx=wx;LIFE&&LIFE.refresh(s)}const y=s.A.y+s.d.seam*s.A.h,a=s.q('.a'),b=s.q('.b'),c=seg(p,0,.36),f=seg(p,.36,.56),l=io(seg(p,.44,.8)),u=io(seg(p,.66,1));
  clip(a,0,0,s.h-y,0);clip(b,y,0,0,0);b.style.transformOrigin=a.style.transformOrigin=`50% ${px(y)}`;b.style.transform=`translateY(${px(-u*(y+20))}) rotateX(${l*96}deg)`;b.style.visibility=l>.985?'hidden':'';b.lastElementChild.style.opacity=l*.5;
  a.style.transform=`translateY(${px(-u*(y+20))})`;
  s.qa('.part').forEach((e,k)=>{const m=k?1:-1;e.style.clipPath=k?'polygon(47% 0,54% 16%,45% 31%,53% 47%,46% 62%,54% 78%,49% 100%,100% 100%,100% 0)':'polygon(47% 0,54% 16%,45% 31%,53% 47%,46% 62%,54% 78%,49% 100%,0 100%,0 0)';
   e.style.transform=`translate(${m*(c*5+f*46)}%,${px(f*f*s.h*(k?.77:.62))}) rotate(${m*(c*3.5+f*(k?42:29))}deg) scale(${1-.04*(s.press||0)})`;e.style.visibility=f>=1?'hidden':''})}};
function bars(s,h){let e=s.bars;if(!e){e=s.bars=[0,1].map(k=>{const b=document.createElement('div');b.style.cssText=`position:absolute;left:0;right:0;${k?'bottom':'top'}:-1px;height:100%;background:#0d0c0b;transform-origin:50% ${k?100:0}%`;s.q('.cover').append(b);return b})}s.q('.cover').style.boxShadow='';e.forEach(b=>b.style.transform=`scaleY(${(h+(h>.5?1:0))/s.h})`)}

/* the glass: the cover is painted once, then a soft finger takes it away */
function fog(s,full){const c=s.q('canvas'),k=Math.min(devicePixelRatio||1,wide?1.25:2);if(!s.img||!s.img.complete||!s.img.naturalWidth)return;c.width=s.w*k;c.height=s.h*k;const g=s.g=c.getContext('2d');s.k=k;s.cells=new Set;if(!full){/* opened: nothing left to draw, so keep nothing */c.width=c.height=0;s.wiped=null;return}
 s.wiped=document.createElement('canvas');s.wiped.width=c.width;s.wiped.height=c.height;
 s.compose=()=>{if(!s.wiped||!c.width)return;g.globalCompositeOperation='copy';if(s.over)g.drawImage(s.over.gc,0,0,s.over.W,s.over.H,0,0,c.width,c.height);else g.drawImage(s.img,s.A.x*k,s.A.y*k,s.A.w*k,s.A.h*k);g.globalCompositeOperation='destination-out';g.drawImage(s.wiped,0,0)};s.over=null;s.compose();LIFE&&LIFE.refresh(s)}
function rub(s,x0,y0,x1,y1){const g=s.g;if(!g)return;const k=s.k,r=Math.max(46,Math.min(s.w,s.h)*.115),n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)/(r*.22)));g.globalCompositeOperation='destination-out';
 for(let i=1;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n,R=Math.ceil(r*k);
  if(s.radius!==R){s.radius=R;const z=s.brush=document.createElement('canvas');z.width=z.height=R*2;const ctx=z.getContext('2d'),q=ctx.createRadialGradient(R,R,0,R,R,R);q.addColorStop(0,'#000a');q.addColorStop(.6,'#0006');q.addColorStop(1,'#0000');ctx.fillStyle=q;ctx.fillRect(0,0,2*R,2*R)}
  g.drawImage(s.brush,x*k-R,y*k-R);s.wiped?.getContext('2d').drawImage(s.brush,x*k-R,y*k-R);
  for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)s.cells.add(cl(Math.floor((x+a*r*.6)/s.w*9),0,8)+','+cl(Math.floor((y+b*r*.6)/s.h*12),0,11))}
 return s.cells.size/108}

/* ================= one clock for everything that moves ================= */
const rates={pull:9.5,wipe:10,turn:9,hold:11,part:8.3,push:8,break:7.7};let raf=0,lastN=0;const wake=()=>{if(!raf){lastN=0;raf=requestAnimationFrame(tick)}};   // time is only ever measured from one frame to the next, never against another clock
function tick(n){raf=0;const gap=lastN?(n-lastN)/1000:0,dt=gap>0?Math.min(.075,gap):.016;lastN=n;let busy=0;
 for(const s of S){if(s.hold){s.to=cl((n-s.holdStart)/710)*.36;if(n-s.holdStart>=710){s.hold=0;finish(s)}busy=1}
  const e=s.to-s.p;if(Math.abs(e)<.0004&&Math.abs(s.v)<.002){if(s.p!=s.to){s.p=s.to;draw(s)}continue}
  if(calm&&!s.held){s.p=s.to;s.v=0}else{const w=s.held?62:s.nudge?8:s.to===0?14:rates[s.d.how],b=s.v-w*e,k=Math.exp(-w*dt);s.p=cl(s.to+(b*dt-e)*k);s.v=(s.v-w*b*dt)*k}   // critically damped: it settles, it never bounces
  draw(s);busy=1}
 if(busy&&!raf)raf=requestAnimationFrame(tick)}
function draw(s){const p=cl(s.p);s.q('.cover').style.visibility=p>.997?'hidden':'';OPEN[s.d.how](s,p);s.el.style.setProperty('--p',io(seg(p,.35,1)).toFixed(3));if(s.ground)s.ground.style.opacity=1-seg(p,.15,.7);stage(s)}
/* idle, gesture, partial, completing, opened, closing. The label leaves only when the cover really is going: a wax seal tapped once, or a half wiped glass, keeps its instructions and its button */
function stage(s){const p=s.p,st=s.open?(p>.985?'opened':'completing'):s.auto?'completing':s.act||s.hold?'gesture':s.to>.03&&!s.nudge?'partial':p>.03&&!s.nudge?'closing':'idle';if(st!=s.state){s.state=s.el.dataset.state=st;if(s.tag)s.tag.dataset.state=st}
 const late=!s.tag&&p>.3&&(st=='gesture'||st=='closing');s.mark('late',late);if(s.back&&!late&&!s.open){s.back=0;if(idle())focusOn(control(s))}}
/* focus goes only to something that can be seen, and never away from a visitor who has already moved on */
const shown=e=>!!e&&e.isConnected&&!e.disabled&&!e.closest('[inert]')&&(e.checkVisibility?e.checkVisibility({visibilityProperty:true}):!!e.offsetParent&&getComputedStyle(e).visibility!='hidden');
const control=s=>(s.open?['.slip .go','.slip .closer','.slip .shut']:['.foot>button','.foot .name']).map(s.q).find(shown),idle=(was)=>{const a=document.activeElement;return!a||a==document.body||a==was||!shown(a)},focusOn=e=>e&&e.focus({preventScroll:true});
function later(s,ms){clearTimeout(later.t);const was=document.activeElement;later.t=setTimeout(()=>{if(idle(was)&&nowSheet==s.sh&&!document.querySelector('dialog[open]'))focusOn(control(s))},ms)}
addEventListener('pointerdown',()=>clearTimeout(later.t),true);
function finish(s){if(s.open)return;s.nudge=0;s.open=true;s.to=1;s.held=s.act=s.auto=0;s.taps=0;s.back=0;s.mark('opened',true);s.q('.slip').inert=false;opened.add(s.d.id);mem('seven.opened',[...opened]);marks();stage(s);seat(s.sh);wake();if(s.byKey)later(s,calm?60:900);s.byKey=0}
function shut(s){clearTimeout(later.t);s.nudge=0;s.back=1;s.open=false;s.to=0;s.held=s.act=s.auto=0;s.taps=0;s.mark('opened',false);s.q('.slip').inert=true;if(s.d.how=='wipe')fog(s,true);stage(s);seat(s.sh);wake()}
const isOpen=s=>s.open;
function marks(){DISC&&DISC.opened()}

/* ================= hands ================= */
S.forEach(s=>{const{d,el}=s,area=d.how=='turn'?s.q('.grab'):el;let o=null;
 const at=e=>{const r=el.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
 area.addEventListener('pointerdown',e=>{if(!e.isPrimary||s.auto||isOpen(s)||e.button||e.target.closest('button,a'))return;const[x,y]=at(e);s.nudge=0;if(LIFE&&d.how!='wipe')LIFE.start(s,[(x-s.A.x)/s.A.w,(y-s.A.y)/s.A.h]);s.act=1;o={x,y,lx:x,ly:y,id:e.pointerId,p:s.p,a:0,last:s.c?Math.atan2(y-s.c[1],x-s.c[0]):0};
  if(d.how=='hold'){s.holdStart=performance.now();s.hold=1;s.to=Math.max(s.p,.02);wake()}
  if(d.how=='break'){const[sx,sy,sw,sh]=d.seal,A=s.A,X=A.x+(sx+sw/2)*A.w,Y=A.y+(sy+sh/2)*A.h;if(Math.hypot(x-X,y-Y)<Math.max(70,sw*A.w*.75)){s.press=1;draw(s)}else{o=null;s.act=0}return}
  if(e.pointerType=='mouse'||d.how=='turn')try{area.setPointerCapture(e.pointerId)}catch(e){}});
 if(d.how==='hold')document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&s.hold){o=null;s.hold=s.act=s.to=0;wake()}
 });
 area.addEventListener('pointermove',e=>{if(!o||o.id!=e.pointerId||d.how=='hold')return;const[x,y]=at(e);
  if(d.how=='break'){if(Math.hypot(x-o.x,y-o.y)>12){o=null;s.act=s.press=0;draw(s)}return}
  if(d.how=='wipe'){const c=rub(s,o.lx,o.ly,x,y)||0;o.lx=x;o.ly=y;s.to=Math.min(.6,c*1.05);s.held=1;wake();if(c>.46){o=null;finish(s)}return}
  if(d.how=='turn'){const a=Math.atan2(y-s.c[1],x-s.c[0]);let q=a-o.last;q-=Math.round(q/(2*Math.PI))*2*Math.PI;o.last=a;o.a+=q;if(Math.abs(o.a)>.03)s.dir=Math.sign(o.a);s.to=cl(o.p+Math.abs(o.a)/3.1)}
  else{const dx=x-o.x;if(Math.abs(dx)<5)return;if(d.how=='pull')s.dir=Math.sign(dx);s.to=cl(o.p+Math.abs(dx)/(Math.min(s.w,900)*.62))}
  s.held=1;wake()});
 const up=e=>{if(!e.isPrimary)return;if(o&&e.pointerId!=null&&o.id!=e.pointerId)return;if(d.how==='break'&&o){const [x,y]=at(e),tap=e.type==='pointerup'&&Math.hypot(x-o.x,y-o.y)<=12;o=null;s.act=s.press=0;if(tap&&!s.open){if(++s.taps===3)finish(s);else{s.to=.15*s.taps+.02;wake()}}draw(s);return}
 s.press=0;s.act=0;if(o&&d.how=='wipe'&&!isOpen(s)&&LIFE)LIFE.start(s,null,[o.lx,o.ly]);if(d.how=='hold'){if(s.hold){
   s.hold=0;
   if(e.type==='pointerup'&&performance.now()-s.holdStart>=710)finish(s);
   else{s.to=0;wake()}
  }o=null;return}if(!o)return;o=null;s.held=0;if(d.how=='wipe'){stage(s);wake();return}e.type!='pointercancel'&&s.to>.34?finish(s):(s.to=0,wake())};
 addEventListener('pointerup',up);addEventListener('pointercancel',up);
 el.addEventListener('pointerenter',e=>e.pointerType=='mouse'&&LIFE&&LIFE.start(s,d.how=='wipe'?null:(([x,y])=>[(x-s.A.x)/s.A.w,(y-s.A.y)/s.A.h])(at(e))));
 el.addEventListener('contextmenu',e=>d.how=='hold'&&e.preventDefault());
 s.q('.foot>button').onclick=e=>{if(s.auto||isOpen(s))return;s.nudge=0;s.byKey=e.detail==0;if(d.how=='wipe'&&!calm){s.auto=1;stage(s);let last=performance.now(),u=0,x0=-20,y0=s.h*.2;const f=()=>{if(isOpen(s)||!s.auto)return;const now=performance.now();u+=Math.min(.05,Math.max(0,(now-last)/1000));last=now;const x=s.w*(.5+.62*Math.sin(u*9-1.5)),y=s.h*(.2+u*.52);const c=rub(s,x0,y0,x,y);x0=x;y0=y;s.to=Math.min(.6,c||0);wake();c>.46||u>1.3?finish(s):requestAnimationFrame(f)};f()}else finish(s)};
 s.q('.shut').onclick=()=>shut(s)});

/* a sheet that has just come to rest moves once, a little, to show how it opens */
const seen=new IntersectionObserver(es=>es.forEach(e=>{const s=S.find(s=>s.el==e.target);if(!s||!e.isIntersecting||s.shown||calm||isOpen(s))return;s.shown=1;setTimeout(()=>{if(s.p||s.held||s.hold||s.act||isOpen(s)||s.d.how=='wipe')return;s.nudge=1;s.to=s.d.how=='push'?.13:.085;wake();setTimeout(()=>{if(s.nudge&&!s.held&&!s.open&&!s.auto){s.nudge=0;s.to=0;wake()}},650)},500)}),{threshold:.92});

/* artwork loads one sheet ahead, never all at once */
const load=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const s=S.find(s=>s.el==e.target);load.unobserve(e.target);if(s)dress(s)}),{rootMargin:'130% 0px'});
function dress(s){if(s.on)return;s.on=1;const id=s.d.id,src=`art/${id}${wide?'':'-s'}.webp`;
 const show=()=>s.el.classList.add('ready'),art=s.qa('.art,.face');art.forEach(e=>{e.decoding='sync';e.src=src});if(s.d.how!='wipe')Promise.all(art.map(e=>e.decode().catch(()=>{}))).then(()=>requestAnimationFrame(show));s.q('.in img').src=`art/in-${id}-${s.compact?'d':wide?s.d.insideWide||'d':'m'}.webp`;
 if(s.d.how=='wipe'){s.img=new Image;s.img.onload=()=>{fog(s,!isOpen(s));show()};s.img.onerror=show;s.img.src=src}
 if(s.d.cord)s.q('.cord img').src='art/habi-cord.webp';if(s.d.seal)s.qa('.part img').forEach(e=>e.src='art/piedra-seal.webp')}

/* going to a sheet: sticky sheets all report the same top, so places are counted, not measured */
const order=()=>[...book.children],PEEK=28,topOf=el=>{let y=0;for(const c of order()){if(c==el)return Math.max(0,y-PEEK);y+=c.offsetHeight}return y};
const goTo=id=>{const at=document.getElementById(id),el=at&&(at.closest('.sheet')||at);if(el)scrollTo({top:book.contains(el)?topOf(el):el.getBoundingClientRect().top+scrollY,behavior:calm?'auto':'smooth'})};
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||a.dataset.go)return;e.preventDefault();const id=a.getAttribute('href').slice(1),s=S.find(s=>s.d.id==id);if(s&&a.closest('#hits')&&!calm){
 const r=a.getBoundingClientRect(),tile=document.createElement('div');
 tile.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:20000;background:'+s.d.tone+' url('+pic(s.d,!wide)+') center/cover';
 const frame=r=>'inset('+[r.top,W-r.right,innerHeight-r.bottom,r.left].map(px).join(' ')+')';
 document.body.append(tile);scrollTo({top:topOf(s.sh),behavior:'instant'});
 const dest=s.el.getBoundingClientRect();
 tile.animate([{clipPath:frame(r)},{clipPath:frame(dest),opacity:1,offset:.7},{clipPath:frame(dest),opacity:0}],{duration:520,easing:'cubic-bezier(.24,.65,.3,1)'}).finished.finally(()=>tile.remove())
 }else goTo(id);if(s&&e.detail==0){a.blur();later(s,calm?120:900)}});
let queued=0;function onScroll(){queued=0;const y=scrollY+H*.5;document.body.classList.add('scrolling');clearTimeout(onScroll.t);onScroll.t=setTimeout(()=>{document.body.classList.remove('scrolling');LIFE&&LIFE.look()},260);
 let acc=0,now=null;for(const c of order()){if(y>=acc)now=c;acc+=c.offsetHeight}if(y>acc)now=null;if(now!=nowSheet||!onScroll.n){onScroll.n=1;nowSheet=now;spare()}
 const s=S.find(s=>s.sh==now);ways.classList.toggle('paired',!!s?.d.place);ways.classList.toggle('show',!!s);if(s)ways.style.setProperty('--now',s.d.place?(ROOMS[s.d.room]||{}).ink:isOpen(s)?s.d.mark||'#F5F0E6':(!wide&&s.d.mark)||s.d.ink);ways.querySelectorAll('i').forEach((a,k)=>a.classList.toggle('here',S[k].sh==now));if(s)theme.content=s.d.place?(ROOMS[s.d.room]||{}).ground:s.d.tone;
 const R=dial.getBoundingClientRect();if(!calm&&R.bottom>0&&R.top<H)dial.firstElementChild.style.transform=`rotate(${((H-R.top)/H*70-40).toFixed(2)}deg)`;
 paperwork();clearTimeout(onScroll.save);onScroll.save=setTimeout(saveY,150)}
function saveY(){mem('seven.at',scrollY/H)}addEventListener('pagehide',saveY)
/* the second half: a letter that finishes opening, three sheets that slide out, and a line of places that takes the colour of the page it is on */
const nav=$('#nav'),pages=[...document.querySelectorAll('#rest>section')],leaf=$('.letter .paper'),pile=$('.pile');
function paperwork(){const at=pages.find(e=>e.getBoundingClientRect().bottom>60)||pages.at(-1),c=at.dataset.g.split(',');if(nav.g!=at){nav.g=at;nav.style.cssText=`--g:${c[0]};--i:${c[1]}`;const k=at.id=='studio'?'studio':at.id=='yours'?'inquire':'rates';nav.querySelectorAll('a').forEach(a=>a.dataset.go==k?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));if(!nowSheet)theme.content=c[0]}
 if(calm)return;for(const[e,a,b]of[[leaf,.92,.30],[pile,.86,.42]]){const r=e.getBoundingClientRect();if(r.bottom<-40||r.top>H+40)continue;e.style.setProperty('--p',out(cl((a-r.top/H)/(a-b))).toFixed(3))}}
/* pictures drawn by hand are kept for this sheet and its neighbours only */
function spare(){const o=order(),i=nowSheet?o.indexOf(nowSheet):o.length,near=s=>Math.abs(o.indexOf(s.sh)-i)<2;S.forEach(s=>{if(s.d.how=='wipe'&&!s.open&&s.wiped!==undefined){const c=s.q('canvas');if(!near(s)&&!s.cells.size&&c.width){c.width=c.height=0;s.wiped=null}else if(near(s)&&!c.width)fog(s,true)}});LIFE&&LIFE.spare(near)}
const dial=$('.steps .dial'),theme=$('meta[name=theme-color]');
addEventListener('scroll',()=>{if(!queued)queued=requestAnimationFrame(onScroll)},{passive:true});

const sheets=[...book.querySelectorAll('.sheet')];
function layout(){const previous=wide;W=innerWidth;H=$('#wall').clientHeight;wide=matchMedia('(orientation:landscape) and (min-height:521px)').matches;S.forEach(fit);if(previous!==wide)S.filter(s=>s.on).forEach(s=>{s.on=0;dress(s)});sheets.forEach(seat);if(LIFE)S.forEach(LIFE.refresh);onScroll()}
let rz,lw=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(innerWidth!=lw||wide||H!=$('#wall').clientHeight){lw=innerWidth;layout();hits()}},120)});

/* ================= the original opening, untouched, playing in its own page ================= */
const frame=$('#opening');let O=null;
const behind=on=>[...sheets,$('#rest'),ways,$('#front')].forEach(e=>e.inert=on);   // until the paper opens, only the paper can be reached
function hits(){if(!O||!document.body.classList.contains('open'))return;const c=[...O.document.querySelectorAll('.card')];$('#hits').innerHTML='';ALL.forEach((d,i)=>{const e=c.find(e=>(e.getAttribute('aria-label')||e.textContent).startsWith(d.name));if(!e)return;const r=e.getBoundingClientRect(),caption=e.querySelector('.vb')?.getBoundingClientRect();if(r.top>H||r.left>W)return;const a=document.createElement('a');a.href='#'+d.id;a.setAttribute('aria-label',`${d.name}. ${d.verb} ${d.object}`);a.style.cssText=`left:${px(r.left)};top:${px(r.top)};width:${px(r.width)};height:${px(Math.max(r.height,(caption?.bottom||r.bottom)-r.top))}`;for(const type of ['pointerenter','pointerleave','focus','blur'])a.addEventListener(type,()=>e.classList.toggle('inspect',type==='pointerenter'||type==='focus'));$('#hits').append(a)})}
function ready(){if(document.body.classList.contains('open'))return;document.body.classList.remove('shut');document.body.classList.add('open');behind(false);
 /* the opening stays as a picture. Its own links and buttons are put away, so nothing is offered twice */
 const had=document.activeElement==frame;frame.blur();frame.inert=true;frame.tabIndex=-1;frame.setAttribute('aria-hidden','true');try{O.document.body.inert=true}catch(e){}
 const wall=$('#wall'),h=document.createElement('h1');h.className='vh';h.textContent=`${COUNT} ways to open a wedding invitation.`;wall.prepend(h);wall.tabIndex=-1;hits();if(had)focusOn(wall);setTimeout(hits,400);
 DISC.arrive()}
/* the landing is composed here. The opening file itself is not edited: its card positions and words are set before it plays.
   The paper has six folds, so the page is set on them: one letter of Unfold on each fold, every cover between two creases, and all of them whole.
   [folds it begins and ends on, row] on a phone. On a laptop the words take two folds and the covers the other four */
function compose(){const D=O.document,W=O.innerWidth,H=O.innerHeight,m=W<H||H<521,u=(m?Math.min(W,W<H?W:460):H)/100,w=D.querySelector('#what'),k=m?'m':'d';if(!w)return;
 O.eval('layout()');const top=w.offsetTop+w.offsetHeight+22,side=6*u;
 const put={};
 // Each plate reserves a caption outside the image. Preserve native fold geometry.
 const set=(id,x,y,width,height)=>put[id]=[x/u,(y+(m?0:2.5*u))/u,width/u,height/u];
 if(m){
  const h=(H-top-89)/3, A=W-side*2,g=W*.035,cap=H<680?31:36;
  const row=(n,ids,weights)=>{
   let x=side;
   ids.forEach((id,i)=>{let width=(A-g*(ids.length-1))*weights[i];set(id,x,top+n*h,width,Math.max(48,h-cap));x+=width+g})
  };
  row(0,['habi','hamog'],[.41,.59]);
  row(1,['escolta','amalfi'],W<380?[.40,.60]:[.34,.66]);
  row(2,['hardin','intramuros','piedra'],[.32,.34,.34]);
 }else{
  const x=W*.332,a=W*.626,g=W*.017,c=(a-2*g)/3,Y=H*.065,cap=Math.max(40,H*.065),bottom=H*.865;
  set('habi',x,Y,c,H*.44);
  set('hardin',x,Y+H*.44+cap,c,bottom-Y-H*.44-cap);
  set('hamog',x+c+g,Y+H*.044,c,H*.206);
  set('amalfi',x+c+g,Y+H*.25+cap,c,H*.213);
  set('intramuros',x+c+g,Y+H*.463+2*cap,c,bottom-Y-H*.426-2*cap);
  set('escolta',x+2*(c+g),Y,c,H*.305);
  set('piedra',x+2*(c+g),Y+H*.305+cap,c,bottom-Y-H*.305-cap);
 }
 O.eval(`(L=>PIECES.forEach(p=>{if(L[p.id])p.${k}=L[p.id]}))(${JSON.stringify(put)});layout()`)}
function meet(){O=frame.contentWindow;const D=O.document,st=D.createElement('style');st.textContent=`#start,#pages,#again,#info,.card.blank{visibility:hidden!important;pointer-events:none!important}#scroll.open{overflow:hidden!important}#what .h::after{content:none!important}#what .do{display:none!important}
 #what{pointer-events:none;opacity:1!important;z-index:9!important}.pan b.emb,.pan b.ink{transition:opacity .25s}.lead .pan b.emb,.lead .pan b.ink{opacity:0!important}#skip,#snd{background:none!important}.lead #skip,.lead #snd{color:var(--carbon)!important}#wall .nm{display:none}
 /* the word on the folded paper rises to the head of the page, letter by letter, each on its own fold */
 .mast{display:grid;grid-template-columns:repeat(6,1fr);width:100vw;height:var(--mh);margin-left:calc(-6*var(--u));font:500 var(--fs)/1 Bodoni,serif;color:var(--carbon);text-align:center}.mast span{display:block;opacity:0;transform-origin:50% 50%;transform:translateY(calc(50vh - var(--my))) scale(var(--up));line-height:var(--mh)}
 .lead .mast span{opacity:1;color:#E34224;transform:none;transition:transform 1.15s cubic-bezier(.65,0,.2,1),color 1s .35s,opacity .2s;transition-delay:calc(var(--i)*55ms),calc(.35s + var(--i)*55ms),0s}
 #what .h{opacity:0;transform:translateY(14px)}.lead #what .h{opacity:1;transform:none;transition:opacity .8s .75s,transform .9s .75s cubic-bezier(.22,1,.36,1)}
 #what h1{font:500 min(9.5vw,6.6vh)/.98 Bodoni,serif!important;letter-spacing:-.03em!important;margin:min(4.6vw,2.6vh) 0 min(3vw,1.7vh) -.03em!important}#what .h p{margin:0;line-height:1.45}#what .q{font-weight:500!important}
 /* its name, small, like a label beside a work. It appears once the cover is home */
 .vb{position:absolute;inset:auto 0 0;padding:6vw 2vw 2vw 2.3vw;font:500 clamp(15px,4vw,21px)/1.04 Bodoni,serif;letter-spacing:-.005em;text-wrap:balance;color:#F5F0E6;background:linear-gradient(#11111000,#111110b8);opacity:0;transition:opacity .45s}.vb.hamog{background:linear-gradient(#16262d00,#16262dc4 78%)}.vb.piedra{padding-top:9vw;background:linear-gradient(#1a161200,#1a1612b8 48%,#1a1612e0)}.filming .card:not(.typing) .vb{opacity:1}.named .vb{opacity:1!important}
 :root{--u:1vw;--fs:min(21.4vw,16vh);--up:calc(min(23.33vw,35vh)/var(--fs));--mh:min(17.4vw,12.4vh);--my:calc(max(18px,4.4vw) + var(--mh)/2)}
 @media not all and (orientation:landscape) and (min-height:521px){#what h1 br.d{display:none}#what h1{white-space:nowrap}#what .h p{font-size:min(16px,4.05vw)!important}}
 @media(orientation:landscape) and (min-height:521px){:root{--fs:27vh;--mh:24vh;--my:calc(1.5vh + var(--mh)/2)}.mast{margin:0}#what .t{left:0!important;top:1.5vh!important}#what .h{left:4.2vw!important;top:29vh!important}#what h1{font-size:min(5.35vw,10.4vh)!important;line-height:.92!important;margin:0 0 2.8vh -.03em!important}#what .by{white-space:normal;width:15em}.vb,.vb.piedra{font-size:clamp(16px,1.5vw,26px);padding:3.6vw 1vw 1vw}}
 @media(prefers-reduced-motion:reduce){.mast span,#what .h,.vb{transition:none!important}}`;D.head.append(st);
 const print=D.createElement('link');print.rel='stylesheet';print.href=new URL('cover-print.css',import.meta.url).href;print.onload=()=>{compose();hits()};D.head.append(print);
 const calc_=()=>{const m=O.innerWidth<O.innerHeight||O.innerHeight<521,fs=m?Math.min(O.innerWidth*.214,O.innerHeight*.16):O.innerHeight*.27;D.documentElement.style.setProperty('--up',(Math.min(O.innerWidth/6*1.4,O.innerHeight*.35)/fs).toFixed(4))};calc_();
 const w=D.querySelector('#what');if(w){w.children[0].innerHTML=`<div class="mast" role="img" aria-label="Unfold">${[...'unfold'].map((c,i)=>`<span style="--i:${i}">${c}</span>`).join('')}</div>`;w.children[1].innerHTML=`<h1>${COUNT} ways<br class="d"> to open<br> a <i>wedding</i><br class="d"> invitation.</h1><p class="q">Choose a cover to open it.</p><p class="by">Interactive wedding invitations by G. Studio.</p>`;
  const c=[...D.querySelectorAll('.card')];ALL.forEach((d,i)=>{const e=c.find(e=>(e.getAttribute('aria-label')||'').startsWith(d.name));if(!e)return;const v=D.createElement('div');v.className='vb '+d.id;v.setAttribute('aria-hidden','true');v.style.setProperty('--i',i);v.dataset.no=String(i+1).padStart(2,"0");v.textContent=d.name;e.append(v)});
  try{compose();D.fonts.ready.then(compose);O.addEventListener('resize',()=>{calc_();compose()})}catch(e){}}
 /* the headline takes over from the pressed word as the covers arrive, so the paper is never left empty */
 let G=null;try{G=O.eval('({at:()=>t-PLAY,type:TYPE,cards,id:PIECES.map(p=>p.id)})')}catch(e){}
 const lead=()=>{let t=0;try{t=O.eval('t')}catch(e){}const on=t>=2.2;if(on!=D.body.classList.contains('lead'))D.body.classList.toggle('lead',on);if(G&&on){const at=G.at();G.cards.forEach((c,i)=>{const y=G.type[G.id[i]];c.classList.toggle('typing',!!y&&at>y[0]-.45&&at<y[1]-.1)})}if(!document.body.classList.contains('open'))requestAnimationFrame(lead)};lead();
 const wait=()=>D.querySelector('#scroll').classList.contains('open')&&D.querySelector('#skip').style.display=='none'?ready():setTimeout(wait,120);wait()}

/* every picture here is a real screen of a real sample */
const REAL={name:['habi','their name and their seats, before anything opens.','Habí’s cover, reserved for Ninang Cora, three seats'],schedule:['amalfi','each part of the weekend, with its day and hour.','The weekend in detail: welcome spritz, ceremony, farewell brunch'],way:['intramuros','Google Maps, Apple Maps or Waze, in one tap.','San Agustin Church and Casa Manila Patio, each with links to three map apps'],entourage:['hamog','ninong, ninang and abay, all in one place.','A list of ninong and ninang over a dark lake'],wear:['intramuros','the dress code, with cloth to match it to.','A dress guide with four cloths and the colour olive chosen'],calendar:['habi','one button puts the day in their calendar.','Casa Sinulid, Saturday, 19 February 2028, with an Add to calendar button'],reply:['amalfi','the reply form already knows who is answering.','A reply form with the name Ninang Cora filled in']};
const see=$('#see'),real=$('#real'),shown_=k=>{const[id,say,alt]=REAL[k],d=ALL.find(x=>x.id==id),im=real.firstElementChild;see.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.see==k));if(im.dataset.k!=k){im.dataset.k=k;const src=`art/real-${k}.webp`,go=()=>{im.src=src;im.alt=alt;if(!calm)im.animate([{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0% 0)'}],{duration:520,easing:'cubic-bezier(.65,0,.2,1)'})};if(im.src.endsWith(src))im.alt=alt;else{const n=new Image;n.onload=n.onerror=()=>im.dataset.k==k&&go();n.src=src;real.style.backgroundImage=`url(${im.getAttribute('src')})`}}real.lastElementChild.innerHTML=`<a href="${d?d.url:'#'}" target="_blank" rel="noopener">${d?d.name:''}</a>, ${say}`};
see.onclick=e=>{const b=e.target.closest('button');if(b)shown_(b.dataset.see)};shown_('name');
/* the sample really takes a name and a number of seats from its link. Nothing is kept here */
{const n=$('#t-name'),o=$('#t-n'),a=$('#t-go'),f=$('#try'),base=ALL.find(d=>d.id=='habi');let k=2;const put=()=>{const w=n.value.replace(/\s+/g,' ').trim()||'Ninang Cora',u=new URL(base?base.url:'https://habi-loom.vercel.app/');u.searchParams.set('guest',w);u.searchParams.set('seats',k);a.href=u;a.textContent=`Open Habí for ${w}`;o.textContent=k;f.querySelector('[data-n="-1"]').disabled=k<2;f.querySelector('[data-n="1"]').disabled=k>9};n.oninput=put;f.onclick=e=>{const b=e.target.closest('[data-n]');if(b){k=cl(k+ +b.dataset.n,1,10);put()}};put()}
$('#replay').onclick=()=>{try{sessionStorage.setItem('seven.replay','1');sessionStorage.removeItem('seven.at');history.replaceState({v:'hub',y:0},'',location.pathname)}catch(e){}scrollTo(0,0);location.reload()};
behind(true);layout();lw=innerWidth;LIFE=window.unfoldLiving=living({S,wide:()=>wide,calm,current:()=>dim?null:nowSheet,isOpen});DISC=window.unfoldDiscover=discover({S,control,shown,wide:()=>wide,calm,topOf,isOpen,opened,mem,LIFE,quiet:v=>{dim=v;LIFE.look()}});S.forEach(s=>{if(opened.has(s.d.id)){s.mark('opened',true);s.q('.slip').inert=false;s.shown=1}draw(s);seen.observe(s.el);load.observe(s.el)});
if(frame.contentDocument&&frame.contentDocument.readyState=='complete'&&frame.contentDocument.querySelector('#sheet'))meet();else frame.addEventListener('load',meet,{once:true});
document.fonts.ready.then(()=>{S.forEach(fit);sheets.forEach(seat)});

// Stacked paper keeps its viewport coordinates even when a later sheet covers it.
// Reposition only for a keyboard traversal that actually lands behind paper.
let tabbing=false;
addEventListener('keydown',e=>{tabbing=e.key==='Tab'},true);
addEventListener('pointerdown',()=>{tabbing=false},true);
document.addEventListener('focusin',({target:t})=>{
 if(!tabbing||t.closest('dialog')||!document.body.classList.contains('open'))return;
 tabbing=false;
 requestAnimationFrame(()=>{
  if(t!==document.activeElement)return;
  const r=t.getBoundingClientRect(), at=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
  if(at&&t.contains(at))return;
  const page=t.closest('.sheet,#wall');
  if(page)scrollTo({top:topOf(page),behavior:'instant'});
  else if(t.closest('#rest')&&!t.closest('#nav'))t.scrollIntoView({block:'center',behavior:'instant'});
 });
});
