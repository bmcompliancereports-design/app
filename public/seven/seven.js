import {INVITATIONS as ALL} from './registry.js';
const $=(s,e=document)=>e.querySelector(s),book=$('#book'),ways=$('#ways'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),seg=(p,a,b)=>cl((p-a)/(b-a)),io=x=>x*x*(3-2*x),out=x=>1-(1-x)**3,px=v=>v.toFixed(2)+'px';
const WORDS=['None','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve'],COUNT=WORDS[ALL.length]||ALL.length;
let W,H,wide;const FORM='https://tally.so/r/rDEQ6R?from=';
const mem=(k,v)=>{try{return v===undefined?JSON.parse(sessionStorage.getItem(k)):sessionStorage.setItem(k,JSON.stringify(v))}catch(e){return null}};
const opened=new Set(mem('seven.opened')||[]);
document.title=`Unfold: ${COUNT.toLowerCase()} ways to open a wedding invitation`;

/* ================= the sheets ================= */
const word=(d,real)=>`<${real?'h2':'div aria-hidden="true"'} class="word">${d.verb}<i>${d.object}</i></${real?'h2':'div'}>`;
const HALVES={pull:1,turn:1,part:1,push:1,break:1};
const S=ALL.map((d,i)=>{
 const el=document.createElement('section');el.className='sheet';el.id=d.id;el.dataset.how=d.how;el.style.cssText=`--tone:${d.tone};--ink:${d.ink};--inkw:${d.inkWide||d.ink};--foot:${d.foot||d.ink}`;el.setAttribute('aria-label',d.name);
 const plate=(k,real)=>`<div class="plate ${k}">${d.how=='wipe'?'<canvas></canvas>':`<img class="art" alt="" draggable="false">`}${d.dial?'<div class="disc"><img class="face" alt="" draggable="false"></div>':''}${d.veil?`<div class="veil" style="background:${d.veil}"></div>`:''}${word(d,real)}<div class="shade"></div></div>`;
 el.innerHTML=`<div class="in"><img alt="" draggable="false"></div><div class="cover">${plate('a',1)}${HALVES[d.how]?plate('b'):''}${d.cord?'<div class="part cord"><img alt="" draggable="false"></div>':''}${d.seal?'<div class="part s1"><img alt="" draggable="false"></div><div class="part s2"><img alt="" draggable="false"></div>':''}</div>
 ${d.dial?'<div class="grab"></div>':''}<div class="foot"><div><b>${d.name}</b><span>${d.help}</span></div><button type="button">${d.do}</button></div>
 <div class="slip" inert><h3>${d.past}</h3><p><b>${d.name}.</b> ${d.line}<small>A sample. The couple is fictional.</small></p><div><a href="${d.url}">Open the invitation</a><button type="button">Close it</button></div></div>`;
 book.append(el);
 const s={d,i,el,p:0,v:0,to:opened.has(d.id)?1:0,held:0,near:0,taps:0,ang:0,dir:1,q:c=>el.querySelector(c),qa:c=>[...el.querySelectorAll(c)]};s.p=s.to;return s});

/* a quiet page after the third sheet */
const quiet=document.createElement('section');quiet.className='sheet quiet';quiet.setAttribute('aria-label','From the founder');
quiet.innerHTML=`<img class="cord" src="art/habi-cord.webp" alt="" loading="lazy"><blockquote><em>Siguro, ganun lang talaga ako mag-isip.</em>Even in ordinary things, I tend to see what else they could become.</blockquote><p>Bons, G. Studio</p>`;
S[Math.min(3,S.length)-1].el.after(quiet);

/* the last page: every material, side by side */
const which=document.createElement('section');which.id='which';which.innerHTML=`<h2>Which one feels like you?</h2><ol class="bands">${ALL.map(d=>`<li><a href="#${d.id}" style="--ink:${d.ink};background:${d.tone}"><img alt="" loading="lazy"><b>${d.verb}</b><span>${d.name}</span></a></li>`).join('')}</ol><div class="ask">Or do we make another way in?<br><a href="${FORM}unfold-closing" target="_blank" rel="noopener">Inquire about your invitation</a></div>`;book.append(which);
ways.innerHTML=ALL.map(d=>`<a href="#${d.id}"><span>${d.verb} ${d.object} ${d.name}</span></a>`).join('');

/* where the artwork sits: cover the sheet, keep the chosen point in the middle, never show an edge */
function fit(s){const[iw,ih]=s.d.size,[fx,fy,z]=s.d.at[+wide],w=s.w=s.el.clientWidth,h=s.h=s.el.clientHeight,k=Math.max(w/iw,h/ih)*z,A={w:iw*k,h:ih*k};A.x=cl(w/2-fx*A.w,w-A.w,0);A.y=cl(h/2-fy*A.h,h-A.h,0);s.A=A;
 const place=(e,x,y,ww,hh)=>{e.style.left=px(x);e.style.top=px(y);e.style.width=px(ww);e.style.height=px(hh)};
 s.qa('.art').forEach(e=>place(e,A.x,A.y,A.w,A.h));
 const c=WORD[s.d.id][+wide];s.qa('.word').forEach(e=>{e.style.left=c[0];e.style.top=c[1];e.style.fontSize=c[2]||'';e.classList.toggle('row',!!c[3]);e.classList.toggle('high',c[3]=='high')});s.q('.in img').style.objectPosition=`50% ${s.d.inside[+wide]}%`;
 if(s.d.cord){const[a,b]=s.d.cord;place(s.q('.cord'),A.x,A.y+a*A.h,A.w,(b-a)*A.h)}
 if(s.d.seal){const[x,y,a,b]=s.d.seal;s.qa('.part').forEach(e=>place(e,A.x+x*A.w,A.y+y*A.h,a*A.w,b*A.h))}
 if(s.d.dial){const[x,y,r]=s.d.dial,R=r*A.w,X=A.x+x*A.w,Y=A.y+y*A.h;s.c=[X,Y,R];s.qa('.disc').forEach(e=>place(e,X-R,Y-R,2*R,2*R));s.qa('.face').forEach(e=>{place(e,A.x-X+R,A.y-Y+R,A.w,A.h);e.style.transformOrigin=`${px(X-A.x)} ${px(Y-A.y)}`});place(s.q('.grab'),X-R*1.12,Y-R*1.12,R*2.24,R*2.24)}
 if(s.d.how=='wipe')fog(s,s.p<.5);
 OPEN[s.d.how](s,s.p)}
/* the word is printed on the cover, so it leaves with the cover. [left, top, align] phone, then wide */
const WORD={habi:[['22px','19%'],['4.2vw','31%']],hamog:[['22px','7%'],['4.2vw','6%']],escolta:[['22px','6%'],['3.6vw','7%','min(14.5vw,27vh)']],amalfi:[['22px','3.2%','','high'],['4.2vw','12%']],hardin:[['22px','68%'],['3.6vw','45%']],intramuros:[['22px','59%'],['4.2vw','47%']],piedra:[['22px','66%'],['20.5vw','74.5%','min(13.4vw,24vh)','row']]};

/* ================= seven ways to open. p = 0 shut, 1 open. Each one is a pure function of p ================= */
const clip=(e,t,r,b,l)=>e.style.clipPath=`inset(${px(t)} ${px(r)} ${px(b)} ${px(l)})`;
const OPEN={
 pull(s,p){const A=s.A,y=A.y+s.d.seam*A.h,a=s.q('.a'),b=s.q('.b'),c=s.q('.cord'),q=io(seg(p,.42,1)),u=seg(p,0,.62);
  clip(a,0,0,s.h-y,0);clip(b,y,0,0,0);a.style.transform=`translateY(${px(-q*(y+20))})`;b.style.transform=`translateY(${px(q*(s.h-y+20))})`;
  c.style.transform=`translateX(${px(s.dir*(u*u*.55+u*.45)*(A.w+s.w)*.62)}) scaleY(${1-.55*seg(p,.02,.45)})`;c.style.visibility=p>.64?'hidden':'';},
 turn(s,p){const x=s.A.x+s.d.seam*s.A.w,a=s.q('.a'),b=s.q('.b'),q=io(seg(p,.4,1)),r=s.dir*io(seg(p,0,.72))*150;
  clip(a,0,s.w-x,0,0);clip(b,0,0,0,x);a.style.transform=`translateX(${px(-q*(x+30))})`;b.style.transform=`translateX(${px(q*(s.w-x+30))})`;s.qa('.face').forEach(f=>f.style.transform=`rotate(${r}deg)`)},
 part(s,p){const x=s.A.x+s.d.seam*s.A.w,a=s.q('.a'),b=s.q('.b'),q=io(p);
  clip(a,0,s.w-x,0,0);clip(b,0,0,0,x);a.style.transformOrigin='0 0';b.style.transformOrigin='100% 0';
  a.style.transform=`translateX(${px(-q*(x+60))}) rotate(${5*Math.sin(q*Math.PI)}deg)`;b.style.transform=`translateX(${px(q*(s.w-x+60))}) rotate(${-5*Math.sin(q*Math.PI)}deg)`},
 push(s,p){const x=s.A.x+s.d.seam*s.A.w,a=s.q('.a'),b=s.q('.b'),q=io(p)*102;s.q('.cover').style.perspectiveOrigin=`${px(x)} 46%`;
  clip(a,0,s.w-x,0,0);clip(b,0,0,0,x);a.style.transformOrigin='0 50%';b.style.transformOrigin='100% 50%';const o=io(seg(p,.5,1))*s.w*.3;a.style.transform=`translateX(${px(-o)}) rotateY(${q}deg)`;b.style.transform=`translateX(${px(o)}) rotateY(${-q}deg)`;s.qa('.shade').forEach(e=>e.style.opacity=.55*seg(p,0,.8))},
 hold(s,p){const a=s.q('.a'),c=io(seg(p,0,.55)),q=io(seg(p,.55,1)),h=s.h/2*(p<.55?c:1-q);   // the frame narrows until it is dark, then widens on the film
  a.style.visibility=p<.55?'':'hidden';a.style.transform=`scale(${1+.09*c})`;s.q('.cover').style.boxShadow=`inset 0 ${px(h)} 0 #0d0c0b, inset 0 ${px(-h)} 0 #0d0c0b`;bars(s,h)},
 wipe(s,p){s.q('.word').style.opacity=1-seg(p,.05,.6);s.q('canvas').style.opacity=1-seg(p,.72,1)},
 break(s,p){const y=s.A.y+s.d.seam*s.A.h,a=s.q('.a'),b=s.q('.b'),c=seg(p,0,.36),f=seg(p,.36,.56),l=io(seg(p,.44,.8)),u=io(seg(p,.66,1));
  clip(a,0,0,s.h-y,0);clip(b,y,0,0,0);b.style.transformOrigin=a.style.transformOrigin=`50% ${px(y)}`;b.style.transform=`translateY(${px(-u*(y+20))}) rotateX(${l*96}deg)`;b.style.visibility=l>.985?'hidden':'';b.lastElementChild.style.opacity=l*.5;
  a.style.transform=`translateY(${px(-u*(y+20))})`;
  s.qa('.part').forEach((e,k)=>{const m=k?1:-1;e.style.clipPath=k?'polygon(47% 0,54% 16%,45% 31%,53% 47%,46% 62%,54% 78%,49% 100%,100% 100%,100% 0)':'polygon(47% 0,54% 16%,45% 31%,53% 47%,46% 62%,54% 78%,49% 100%,0 100%,0 0)';
   e.style.transform=`translate(${m*(c*5+f*46)}%,${px(f*f*s.h*.75)}) rotate(${m*(c*3.5+f*38)}deg) scale(${1-.04*(s.press||0)})`;e.style.visibility=f>=1?'hidden':''})}};
function bars(s,h){let e=s.bars;if(!e){e=s.bars=[0,1].map(k=>{const b=document.createElement('div');b.style.cssText=`position:absolute;left:0;right:0;${k?'bottom':'top'}:-1px;height:100%;background:#0d0c0b;transform-origin:50% ${k?100:0}%`;s.q('.cover').append(b);return b})}s.q('.cover').style.boxShadow='';e.forEach(b=>b.style.transform=`scaleY(${(h+(h>.5?1:0))/s.h})`)}

/* the glass: the cover is painted once, then a soft finger takes it away */
function fog(s,full){const c=s.q('canvas'),k=Math.min(devicePixelRatio||1,wide?1.25:2);if(!s.img||!s.img.complete||!s.img.naturalWidth)return;c.width=s.w*k;c.height=s.h*k;const g=s.g=c.getContext('2d');s.k=k;s.cells=new Set;if(!full){g.clearRect(0,0,c.width,c.height);return}
 g.globalCompositeOperation='source-over';g.drawImage(s.img,s.A.x*k,s.A.y*k,s.A.w*k,s.A.h*k)}
function rub(s,x0,y0,x1,y1){const g=s.g;if(!g)return;const k=s.k,r=Math.max(46,Math.min(s.w,s.h)*.115),n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)/(r*.22)));g.globalCompositeOperation='destination-out';
 for(let i=1;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n,q=g.createRadialGradient(x*k,y*k,0,x*k,y*k,r*k);q.addColorStop(0,'#000a');q.addColorStop(.6,'#0006');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect((x-r)*k,(y-r)*k,2*r*k,2*r*k);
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
function draw(s){const p=cl(s.p);s.q('.cover').style.visibility=p>.997?'hidden':'';OPEN[s.d.how](s,p);s.el.style.setProperty('--p',io(seg(p,.35,1)).toFixed(3));s.el.classList.toggle('moving',p>.12)}
function finish(s){s.to=1;s.held=0;s.taps=0;s.el.classList.add('opened');s.q('.slip').inert=false;opened.add(s.d.id);mem('seven.opened',[...opened]);marks();wake();setTimeout(()=>{if(s.byKey)s.q('.slip a').focus({preventScroll:true});s.byKey=0},900)}
function shut(s){s.to=0;s.held=0;s.taps=0;s.el.classList.remove('opened');s.q('.slip').inert=true;if(s.d.how=='wipe'){fog(s,true)}wake()}
const isOpen=s=>s.el.classList.contains('opened');
function marks(){[...ways.children].forEach((a,i)=>a.classList.toggle('done',opened.has(ALL[i].id)));which.querySelectorAll('.bands b').forEach((b,i)=>b.textContent=opened.has(ALL[i].id)?ALL[i].past:ALL[i].verb)}

/* ================= hands ================= */
S.forEach(s=>{const{d,el}=s,area=d.how=='turn'?s.q('.grab'):el;let o=null;
 const at=e=>{const r=el.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
 area.addEventListener('pointerdown',e=>{if(isOpen(s)||e.button||e.target.closest('button,a'))return;const[x,y]=at(e);s.nudge=0;o={x,y,lx:x,ly:y,id:e.pointerId,p:s.p,a:0,last:s.c?Math.atan2(y-s.c[1],x-s.c[0]):0};
  if(d.how=='hold'){s.hold=1;s.to=Math.max(s.p,.02);wake()}
  if(d.how=='break'){const[sx,sy,sw,sh]=d.seal,A=s.A,X=A.x+(sx+sw/2)*A.w,Y=A.y+(sy+sh/2)*A.h;if(Math.hypot(x-X,y-Y)<Math.max(70,sw*A.w*.75)){s.press=1;s.taps++;if(s.taps>=3)finish(s);else{s.to=.15*s.taps+.02;wake()}try{navigator.vibrate&&navigator.vibrate(8*s.taps)}catch(e){}}o=null;return}
  if(e.pointerType=='mouse'||d.how=='turn')try{area.setPointerCapture(e.pointerId)}catch(e){}});
 area.addEventListener('pointermove',e=>{if(!o||o.id!=e.pointerId||d.how=='hold')return;const[x,y]=at(e);
  if(d.how=='wipe'){const c=rub(s,o.lx,o.ly,x,y)||0;o.lx=x;o.ly=y;s.to=Math.min(.6,c*1.05);s.held=1;wake();if(c>.46){o=null;finish(s)}return}
  if(d.how=='turn'){const a=Math.atan2(y-s.c[1],x-s.c[0]);let q=a-o.last;q-=Math.round(q/(2*Math.PI))*2*Math.PI;o.last=a;o.a+=q;if(Math.abs(o.a)>.03)s.dir=Math.sign(o.a);s.to=cl(o.p+Math.abs(o.a)/3.1)}
  else{const dx=x-o.x;if(Math.abs(dx)<5)return;if(d.how=='pull')s.dir=Math.sign(dx);s.to=cl(o.p+Math.abs(dx)/(Math.min(s.w,900)*.62))}
  s.held=1;wake()});
 const up=e=>{s.press=0;if(d.how=='hold'){if(s.hold){s.hold=0;s.to=0;wake()}o=null;return}if(!o)return;o=null;s.held=0;if(d.how=='wipe'){wake();return}s.to>.34?finish(s):(s.to=0,wake())};
 addEventListener('pointerup',up);addEventListener('pointercancel',up);
 el.addEventListener('contextmenu',e=>d.how=='hold'&&e.preventDefault());
 s.q('.foot button').onclick=e=>{s.byKey=e.detail==0;if(d.how=='wipe'&&!calm){let u=0,x0=-20,y0=s.h*.2;const f=()=>{if(isOpen(s))return;u+=.016;const x=s.w*(.5+.62*Math.sin(u*9-1.5)),y=s.h*(.2+u*.52);const c=rub(s,x0,y0,x,y);x0=x;y0=y;s.to=Math.min(.6,c||0);wake();c>.46||u>1.3?finish(s):requestAnimationFrame(f)};f()}else finish(s)};
 s.q('.slip button').onclick=()=>{shut(s);s.q('.foot button').focus({preventScroll:true})}});

/* a sheet that has just come to rest moves once, a little, to show how it opens */
const seen=new IntersectionObserver(es=>es.forEach(e=>{const s=S.find(s=>s.el==e.target);if(!s||!e.isIntersecting||s.shown||calm||isOpen(s))return;s.shown=1;setTimeout(()=>{if(s.p||s.held||s.hold||isOpen(s)||s.d.how=='wipe')return;s.nudge=1;s.to=s.d.how=='push'?.13:.085;wake();setTimeout(()=>{if(s.nudge&&!s.held){s.to=0;wake()}},650)},500)}),{threshold:.92});

/* artwork loads one sheet ahead, never all at once */
const load=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const s=S.find(s=>s.el==e.target);load.unobserve(e.target);if(s)dress(s)}),{rootMargin:'130% 0px'});
function dress(s){if(s.on)return;s.on=1;const id=s.d.id,src=`art/${id}${wide?'':'-s'}.webp`;
 s.qa('.art,.face').forEach(e=>{e.decoding='async';e.src=src});s.q('.in img').src=`art/in-${id}-${wide?'d':'m'}.webp`;
 if(s.d.how=='wipe'){s.img=new Image;s.img.onload=()=>fog(s,!isOpen(s));s.img.src=src}
 if(s.d.cord)s.q('.cord img').src='art/habi-cord.webp';if(s.d.seal)s.qa('.part img').forEach(e=>e.src='art/piedra-seal.webp')}

/* going to a sheet: sticky sheets all report the same top, so places are counted, not measured */
const order=()=>[...book.children],PEEK=72,topOf=el=>{let y=0;for(const c of order()){if(c==el)return Math.max(0,y-PEEK);y+=c.offsetHeight}return y};
const goTo=id=>{const el=document.getElementById(id);if(el)scrollTo({top:topOf(el),behavior:calm?'auto':'smooth'})};
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;e.preventDefault();goTo(a.getAttribute('href').slice(1))});
let queued=0;function onScroll(){queued=0;const y=scrollY+H*.5,all=order();let acc=0,now=null;document.body.classList.add('scrolling');clearTimeout(onScroll.t);onScroll.t=setTimeout(()=>document.body.classList.remove('scrolling'),260);for(const c of all){if(y>=acc)now=c;acc+=c.offsetHeight}
 const i=S.findIndex(s=>s.el==now);ways.classList.toggle('show',i>=0);ways.style.setProperty('--now',i>=0?(isOpen(S[i])?'#F5F0E6':(wide?S[i].d.inkWide:0)||S[i].d.ink):'#111');[...ways.children].forEach((a,k)=>a.classList.toggle('here',k==i));
 const q=(scrollY-topOf(quiet))/H;if(Math.abs(q)<1.2&&!calm)quiet.firstElementChild.style.transform=`translateX(${(-q*16).toFixed(2)}%)`;
 mem('seven.at',scrollY/H)}
addEventListener('scroll',()=>{if(!queued)queued=requestAnimationFrame(onScroll)},{passive:true});

function layout(){W=innerWidth;H=$('#wall').clientHeight;wide=matchMedia('(orientation:landscape) and (min-height:521px)').matches;S.forEach(fit);
 which.querySelectorAll('.bands img').forEach((e,i)=>{const d=ALL[i],a=e.parentNode,w=wide?W*.33:W,k=Math.max(w/d.size[0],(wide?H*.62:92)/d.size[1])*1;e.style.width=px(d.size[0]*k);const f=BAND[d.id]||[.5,.5];const bw=wide?W*.33:W,bh=wide?H*.62:92;e.style.left=px(cl((wide?W/ALL.length*.5:w/2)-f[0]*d.size[0]*k,bw-d.size[0]*k,0));e.style.top=px(cl(bh/2-f[1]*d.size[1]*k,bh-d.size[1]*k,0));if(!e.src)e.src=`art/${d.id}-s.webp`});onScroll()}
const BAND={habi:[.5,.32],hamog:[.5,.5],escolta:[.5,.5],amalfi:[.62,.3],hardin:[.5,.2],intramuros:[.5,.3],piedra:[.5,.46]};
let rz,lw=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(innerWidth!=lw||wide){lw=innerWidth;layout();hits()}},120)});

/* ================= the original opening, untouched, playing in its own page ================= */
const frame=$('#opening');let O=null;
function hits(){if(!O||!document.body.classList.contains('open'))return;const c=[...O.document.querySelectorAll('.card')];$('#hits').innerHTML='';ALL.forEach((d,i)=>{const e=c.find(e=>(e.getAttribute('aria-label')||e.textContent).startsWith(d.name));if(!e)return;const r=e.getBoundingClientRect();if(r.top>H||r.left>W)return;const a=document.createElement('a');a.href='#'+d.id;a.setAttribute('aria-label',`${d.name}. ${d.verb} ${d.object}`);a.style.cssText=`left:${px(r.left)};top:${px(r.top)};width:${px(r.width)};height:${px(r.height)}`;$('#hits').append(a)})}
function ready(){if(document.body.classList.contains('open'))return;document.body.classList.remove('shut');document.body.classList.add('open');setTimeout(hits,400);
 const y=mem('seven.at');if(y&&performance.getEntriesByType('navigation')[0]?.type!='navigate')scrollTo(0,y*H)}
function meet(){O=frame.contentWindow;const D=O.document,st=D.createElement('style');st.textContent='#start,#pages,#again,#info{visibility:hidden!important;pointer-events:none!important}#scroll.open{overflow:hidden!important}#what .do{display:none!important}';D.head.append(st);
 const w=D.querySelector('#what');if(w){w.querySelector('h1').innerHTML=`${COUNT} ways to open<br>a wedding invitation.`;w.querySelector('.h p').textContent='Which one feels like you?';const x=D.createElement('style');x.textContent='#what .h::after{content:none!important}';D.head.append(x);O.dispatchEvent(new O.Event('resize'))}
 const wait=()=>D.querySelector('#scroll').classList.contains('open')&&D.querySelector('#skip').style.display=='none'?ready():setTimeout(wait,120);wait()}
layout();lw=innerWidth;marks();S.forEach(s=>{if(opened.has(s.d.id)){s.el.classList.add('opened');s.q('.slip').inert=false;s.shown=1;draw(s)}seen.observe(s.el);load.observe(s.el)});
if(frame.contentDocument&&frame.contentDocument.readyState=='complete'&&frame.contentDocument.querySelector('#sheet'))meet();else frame.addEventListener('load',meet,{once:true});
document.fonts.ready.then(()=>S.forEach(fit));
