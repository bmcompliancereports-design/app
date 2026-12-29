/* Phase 04. Looking closer, finding the next one, and always knowing the way back.
   The browser's own history is the truth: collection, or one invitation up close. The invitation itself is its own page. */
import {INVITATIONS as ALL,CUTS,NEXT,pic} from './registry.js';
const $=(s,e=document)=>e.querySelector(s),px=v=>v.toFixed(2)+'px',cl=(v,a,b)=>Math.min(b,Math.max(a,v)),two=n=>String(n).padStart(2,'0');
const EASE='cubic-bezier(.22,1,.36,1)',MOVE='cubic-bezier(.65,0,.35,1)';
const BY={open:'opening it by hand',pull:'pulling a cord',wipe:'wiping the mist',turn:'touching a dial',hold:'rolling the film',part:'walking through flowers',push:'opening the doors',break:'breaking a seal'};
export function discover({S,control,shown,wide,calm,topOf,isOpen,opened,mem,LIFE,quiet}){
 const look=$('#look'),index=$('#index'),cut=$('#cut'),tip=$('#tip'),ways=$('#ways'),of=id=>S.find(s=>s.d.id==id),left=new Set(mem('seven.left')||[]);
 const seen=()=>new Set([...opened,...left]),here={id:null,fly:null},by={};
 /* every opening is one numbered operation. Anything that changes where the visitor is makes older numbers worthless, so a late callback can never act */
 let op=0,wait=0;const cancel=()=>{clearTimeout(wait);wait=0;return++op},agrees=(v,id)=>{const st=history.state||{};return st.v==v&&(id==null||st.id==id)};
 const free=was=>{const a=document.activeElement;return!a||a==document.body||a==was||look.contains(a)||!shown(a)},focusOn=e=>e&&e.focus({preventScroll:true});
 const W=()=>innerWidth,H=()=>innerHeight;
 /* ---- where am I ---- */
 const url=q=>location.pathname+(q||''),keep=()=>{try{history.replaceState({...history.state,y:scrollY},'')}catch(e){}},push=(st,q)=>{keep();try{history.pushState(st,'',url(q))}catch(e){}};
 history.scrollRestoration='manual';if(!history.state||!('v' in history.state))history.replaceState({v:'hub',y:scrollY},'');
 const jump=y=>scrollTo({top:y,behavior:'instant'}),sheetTop=s=>topOf(s.sh);
 /* ---- how many so far. It counts covers opened here and links followed. It never says an invitation was finished ---- */
 function tally(note){const n=ALL.filter(d=>seen().has(d.id)).length;[...ways.querySelectorAll('i')].forEach((e,i)=>e.classList.toggle('done',seen().has(ALL[i].id)));$('.n',ways).textContent=`${n}/${ALL.length}`;ways.setAttribute('aria-label',`Index. ${n} of ${ALL.length} explored`);
  const f=`${two(n)} / ${two(ALL.length)} explored`;document.querySelectorAll('.tally').forEach(e=>e.textContent=f);if(note&&n){const c=$('#count');c.textContent=f;c.classList.add('on');clearTimeout(tally.t);tally.t=setTimeout(()=>c.classList.remove('on'),2600)}}
 ways.style.setProperty('--n',ALL.length);ways.innerHTML=ALL.map(()=>'<i></i>').join('')+'<span class="n"></span>';
 /* ---- which one next: the nearest unopened, going forward from here ---- */
 function next(id){const i=ALL.findIndex(d=>d.id==id),v=seen();for(let k=1;k<=ALL.length;k++){const d=ALL[(i+k)%ALL.length];if(!v.has(d.id)&&d.id!=id)return{d,line:(CUTS[id+'>'+d.id]||{}).say||NEXT[d.id]||'Here is another way in.'}}return{d:null,line:NEXT.yours}}
 const suggestion=id=>{const n=next(id);return`<button type="button" class="on" data-next="${n.d?n.d.id:'yours'}" data-from="${id}"><span class="th">${n.d?`<img src="${pic(n.d,1)}" alt="" style="object-position:${n.d.closer[0][0]*100}% ${n.d.closer[0][1]*100}%">`:''}</span><span><b>${n.line}</b><small>${n.d?n.d.name:'A design of your own'}</small></span></button>`};
 function hint(id){if(!seen().has(id)){tip.classList.remove('on');return}tip.innerHTML=suggestion(id)+'<button type="button" class="x" aria-label="Not now"></button>';tip.classList.add('on');tip.y=scrollY;const n=next(id).d;[of(id).d,n].forEach(d=>d&&(new Image().src=pic(d,!wide())));tip.inert=false}
 const unhint=()=>{tip.classList.remove('on');tip.inert=true};
 addEventListener('scroll',()=>{if(tip.classList.contains('on')&&Math.abs(scrollY-tip.y)>innerHeight*.35)unhint()},{passive:true});
 /* ---- geometry shared by the sheet and the close view ---- */
 const R=(l,t,w,h)=>({l,t,w,h}),rect=e=>{const r=e.getBoundingClientRect();return R(r.left,r.top,r.width,r.height)};
 const from=s=>{const r=rect(s.el);if(isOpen(s)){const i=rect(s.q('.in img')),low=rect(s.el);i.h=Math.min(i.h,low.t+low.h-(s.cut||0)-i.t);return{src:s.q('.in img').currentSrc||s.q('.in img').src,box:rect(s.q('.in img')),clip:i,fit:s.q('.in img').style.objectPosition,inner:1}}return{src:pic(s.d,!wide()),clip:r,box:R(r.l+s.A.x,r.t+s.A.y,s.A.w,s.A.h)}};
 const inset=(c)=>`inset(${px(c.t)} ${px(W()-c.l-c.w)} ${px(H()-c.t-c.h)} ${px(c.l)})`,at=(b,k)=>`translate(${px(b.l)},${px(b.t)}) scale(${b.w/k.w},${b.h/k.h})`;
 function build(s){const d=s.d,c=(z,k)=>`<div class="macro m${k}"><img src="${pic(d,k||!wide())}" alt="" draggable="false"></div>`;
  look.style.cssText=`--tone:${d.tone};--ink:${d.air?d.air[2]:d.ink};--a:${d.air?d.air[0]:d.tone};--b:${d.air?d.air[1]:d.tone}`;look.dataset.id=d.id;look.setAttribute('aria-label',d.name+', up close');
  look.innerHTML=`<div class="air"></div>${c(d.closer[0],0)}<div class="tell"><p class="n"><em>${ALL.indexOf(d)+1}</em></p><h2 tabindex="-1">${d.name}</h2><p class="l">${d.line}</p><dl><dt>Opens by</dt><dd>${BY[d.how]||BY.open}</dd><dt>Made of</dt><dd>${d.material.toLowerCase()}</dd></dl><a class="cta go" data-id="${d.id}" href="${d.url}">Open the invitation</a><p class="fine">A sample. The couple is fictional.</p></div><figure class="first"><img src="art/in-${d.id}-m.webp" alt="The first screen inside ${d.name}"><figcaption>Inside</figcaption></figure>${c(d.closer[1],1)}<div class="then"></div><button type="button" class="back">Back to the collection</button>`;
  look.showModal();look.scrollTop=0;place(s);after(s.d.id)}
 function place(s){look.querySelectorAll('.macro').forEach((b,k)=>{const[x,y,z]=s.d.closer[k],e=b.firstElementChild,q=Math.max(b.clientWidth/s.d.size[0],b.clientHeight/s.d.size[1])*z,w=s.d.size[0]*q,h=s.d.size[1]*q;e.style.width=px(w);e.style.height=px(h);e.style.left=px(cl(b.clientWidth/2-x*w,b.clientWidth-w,0));e.style.top=px(cl(b.clientHeight/2-y*h,b.clientHeight-h,0))})}
 const after=id=>{const t=$('.then',look);if(t)t.innerHTML=seen().has(id)?`<p class="tally"></p>${suggestion(id)}`:'';tally()};
 /* ---- stage A: the material answers. Stage B: the same picture travels into the close view ---- */
 function target(s,inner){const e=inner?$('.first',look):$('.m0',look),c=rect(e);return{clip:c,box:rect(e.querySelector('img'))}}
 function fly(s,back){const A=from(s),B=target(s,A.inner),done=()=>{here.fly=null;f.remove();look.classList.remove('flying');look.style.removeProperty('--go')};
  const f=document.createElement('div');f.className='fly';f.innerHTML=`<img alt="" src="${A.src}">`;const i=f.firstChild,K={w:A.box.w,h:A.box.h};i.style.width=px(K.w);i.style.height=px(K.h);if(A.fit){i.style.objectFit='cover';i.style.objectPosition=A.fit}look.append(f);look.classList.add('flying');
  const o={duration:calm?1:back?360:440,easing:back?MOVE:EASE,fill:'both'};const k=back?[1,0]:[0,1],cs=[inset(A.clip),inset(B.clip)],tr=[at(A.box,K),at(B.box,K)];
  const n=[f.animate(k.map(x=>({clipPath:cs[x]})),o),i.animate(k.map(x=>({transform:tr[x]})),o),$('.air',look).animate(k.map(x=>({opacity:x})),{...o,duration:o.duration*.9})];
  look.querySelectorAll('.tell>*,.first,.m0,.m1,.then,.back').forEach((e,x)=>{const own=e.matches(A.inner?'.first':'.m0');n.push(e.animate(back?[{opacity:1},{opacity:0}]:own?[{opacity:0},{opacity:0,offset:.98},{opacity:1}]:[{opacity:0,transform:e.matches('.tell>*')?'translateY(14px)':'none'},{opacity:1,transform:'none'}],own&&back?{duration:1,fill:'both'}:{duration:calm?1:back?200:420,delay:calm||back||own?0:200+x*38,easing:EASE,fill:'both',...(own&&!back?{duration:o.duration}:{})}))});
  here.fly={n,s,back,stop(){n.forEach(a=>a.cancel());done()}};const all=n[1].finished.then(()=>Promise.all(n.map(a=>a.finished))).then(()=>{if(back)look.close();n.forEach(a=>a.cancel());done()}).catch(()=>{});return back?n[1].finished.then(()=>all).catch(()=>{}):all}
 function open(id,o={}){const s=of(id);if(!s)return;if(here.id==id&&look.open&&!(here.fly&&here.fly.back))return;const my=cancel();if(here.fly)here.fly.stop();if(look.open)look.close();here.id=id;quiet(true);unhint();
  const go=()=>{wait=0;if(my!=op||!agrees('look',id))return;build(s);if(!o.still)fly(s);else focusOn($('.back',look))};
  if(o.still||calm)go();else{LIFE.start(s);const e=isOpen(s)?s.q('.in img'):s.q('.cover');e.animate([{scale:1},{scale:1.014}],{duration:220,easing:EASE});wait=setTimeout(go,75)}}
 function shut(still){if(here.fly&&here.fly.back)return;const my=cancel(),id=here.id;here.id=null;quiet(false);if(!look.open)return;const s=of(id||look.dataset.id);if(here.fly)here.fly.stop();const top=look.scrollTop;look.scrollTop=0;
  const end=()=>{if(my!=op)return;if(look.open)look.close();const b=by[s.d.id];focusOn(shown(b)?b:control(s));hint(s.d.id)};
  if(still||calm||top>H()*.5)end();else fly(s,true).then(end)}
 /* ---- matched cuts: two real pictures meet at one shape ---- */
 let cutting=null;const drop=()=>cutting&&cutting.drop();
 function view(d,[u,v,r],z){const w=d.size[0],h=d.size[1],m=Math.min(W(),H())*z,k=m/(r*w);return R(W()/2-u*w*k,H()/2-v*h*k,w*k,h*k)}
 const cover=b=>{/* never show an edge of the photograph */const k=Math.max(1,W()/b.w,H()/b.h),c=R(W()/2-(W()/2-b.l)*k,H()/2-(H()/2-b.t)*k,b.w*k,b.h*k);c.l=cl(c.l,W()-c.w,0);c.t=cl(c.t,H()-c.h,0);return c};
 async function match(a,b){const sa=of(a),sb=of(b),t=CUTS[a+'>'+b]||{out:[...sa.d.closer[0].slice(0,2),.3],in:[...sb?sb.d.closer[0].slice(0,2):[.5,.5],.3],kind:'soft'};
  if(!sb)window.dispatchEvent(new CustomEvent('material',{detail:a}));const land=()=>{if(sb)jump(sheetTop(sb));else{const e=$('#yours');jump(e.getBoundingClientRect().top+scrollY)}};
  const home=was=>{if(!free(was))return;focusOn(sb?control(sb):$('#t-end'))};
  drop();cancel();if(here.fly)here.fly.stop();if(calm){if(look.open)look.close();here.id=null;quiet(false);land();home(document.activeElement);return}
  /* named and stoppable before the first picture is waited for. drop() only cleans up; end() cleans up and arrives */
  const an=[];let was=null;const T=cutting={on:true,drop(){if(!T.on)return;T.on=false;if(cutting==T)cutting=null;an.forEach(n=>n.cancel());cut.classList.remove('on','out');document.body.append(cut);cut.innerHTML=''},end(){if(!T.on)return;T.drop();if(look.open)look.close();was=was||document.activeElement;here.id=null;quiet(false);land();home(was)}};
  cut.innerHTML=`<div><img alt="" src="${pic(sa.d,!wide())}"></div><div>${sb?`<img alt="" src="${pic(sb.d,!wide())}">`:'<p></p>'}</div>`;const[x,y]=cut.children;x.style.background=(sa.d.air||[])[0];const ia=x.firstChild,ib=y.firstChild;
  await Promise.race([Promise.all([ia.decode(),sb?ib.decode():0]).catch(()=>{}),new Promise(r=>setTimeout(r,900))]);if(!T.on)return;if(!ia.naturalWidth||sb&&!ib.naturalWidth){T.end();return}
  const run=(e,k,o)=>{const n=e.animate(k,{fill:'both',...o});an.push(n);return n.finished.catch(()=>{})};
  if(look.open)look.append(cut);cut.classList.add('on');const end=cover(view(sa.d,t.out,t.z||.30)),st=(()=>{const c=R(W()/2-(W()/2-end.l)*.72,H()/2-(H()/2-end.t)*.72,end.w*.72,end.h*.72);return cover(c)})(),set=(i,b)=>{i.style.width=px(b.w);i.style.height=px(b.h)};set(ia,end);y.style.visibility='hidden';
  run(x,[{opacity:0},{opacity:1}],{duration:130});await run(ia,[{transform:at(st,end)},{transform:at(end,end)}],{duration:230,easing:'cubic-bezier(.5,0,.3,1)'});if(!T.on)return;
  document.body.append(cut);if(look.open)look.close();was=document.activeElement;here.id=null;quiet(false);land();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));if(!T.on)return;
  if(!sb)ib.style.background=getComputedStyle($('.paperArt6')).background;let B;if(sb){const r=rect(sb.el);B={clip:r,box:R(r.l+sb.A.x,r.t+sb.A.y,sb.A.w,sb.A.h)}}else{const r=rect($('.blank'));B={clip:r,box:r}}
  const v0=sb?cover(view(sb.d,t.in,t.z||.30)):R(0,0,W(),H());if(sb)set(ib,B.box);else set(ib,B.box);const C=[W()/2,H()/2],q=Math.min(W(),H())*(t.z||.30);
  const shape=t.kind=='circle'?[`circle(${px(q)} at ${px(C[0])} ${px(C[1])})`,`circle(${px(Math.hypot(W(),H())*.52)} at ${px(C[0])} ${px(C[1])})`]:t.kind=='line'?[`inset(0 ${px(C[0]-3)} 0 ${px(C[0]-3)})`,'inset(0 0 0 0)']:[`inset(0 0 100% 0)`,'inset(0 0 0% 0)'];
  y.style.visibility='';ib.style.transform=at(v0,B.box);if(t.kind=='circle')run(y,[{opacity:0},{opacity:1}],{duration:150});if(t.kind=='soft'){/* no hard edge: one surface thins out into the other */for(const p of['mask','webkitMask'])y.style[p]='linear-gradient(#000 42%,#0000 58%) 0 100%/100% 250%';await run(y,[{maskPosition:'0 100%',webkitMaskPosition:'0 100%'},{maskPosition:'0 0%',webkitMaskPosition:'0 0%'}],{duration:290,easing:MOVE});for(const p of['mask','webkitMask'])y.style[p]='none'}else await run(y,[{clipPath:shape[0]},{clipPath:shape[1]}],{duration:t.kind=='circle'?300:260,delay:t.kind=='circle'?35:0,easing:MOVE});if(!T.on)return;
  x.remove();cut.classList.add('out');run(y,[{opacity:1},{opacity:0}],{duration:160,delay:250});run(y,[{clipPath:'inset(0px 0px 0px 0px)'},{clipPath:inset(B.clip)}],{duration:410,easing:EASE});await run(ib,[{transform:at(v0,B.box)},{transform:at(B.box,B.box)}],{duration:410,easing:EASE});if(!T.on)return;
  T.end()}
 cut.addEventListener('pointerdown',()=>cutting&&cutting.end());
 /* ---- the index ---- */
 index.innerHTML=`<div class="top"><p class="tally"></p><button type="button" class="back">Close</button></div><ol>${ALL.map((d,i)=>`<li><a href="?piece=${d.id}" data-go="${d.id}"><em>${i+1}</em><b>${d.verb} <span>${d.object}</span></b><small>${d.name}</small></a></li>`).join('')}</ol><nav class="own" aria-label="Your own invitation"><a href="#studio" data-go="studio">The Studio</a><a href="#rates" data-go="rates">Rates &amp; Details</a><a href="#inquire" data-go="inquire">Inquire</a><a href="#yours" data-go="yours">See your names</a></nav>`;const PLACE={collection:['#wall',0,'#wall'],studio:['#studio',0,'#t-letter'],rates:['#t-fee',.12,'#t-fee'],inquire:['#inquire',.22,'#inquire .cta'],yours:['#yours',0,'#t-end']};
 const plates=[...index.querySelectorAll('li a')];
 plates.forEach((plate,i)=>{
  plate.style.setProperty('--sample','url("'+pic(ALL[i],true)+'")');
  plate.querySelector('em').textContent=two(i+1);
  const choose=()=>plates.forEach(p=>p.classList.toggle('chosen',p===plate));
  plate.onfocus=plate.onpointerenter=choose;
  if(!i)choose();
 });
 const openIndex=()=>{if(index.open)return;cancel();drop();if(here.fly)here.fly.stop();if(look.open)look.close();here.id=null;index.querySelectorAll('li').forEach((l,i)=>l.classList.toggle('done',seen().has(ALL[i].id)));tally();unhint();index.showModal();quiet(true)};const shutIndex=()=>{if(index.open){index.close();if(!look.open)quiet(false)}};
 ways.onclick=()=>{if(index.open)return;push({v:'index'},location.search);openIndex()};
 /* ---- one place that turns history into what is on the screen ---- */
 function show(st,first){st=st||{v:'hub'};drop();cancel();if(st.v!='index')shutIndex();
  if(st.v=='look'&&of(st.id)){const s=of(st.id);if(Math.abs(scrollY-(st.at??sheetTop(s)))>4)jump(st.at??sheetTop(s));open(st.id,{still:first||here.id!=null})}
  else if(st.v=='index')openIndex();
  else{const y=st.id&&st.y==null?sheetTop(of(st.id)):st.y;shut();if(y!=null&&Math.abs(scrollY-y)>4)jump(y)}}
 addEventListener('popstate',e=>{going=0;show(e.state)});
 /* one step back for one request. A second press while the first is on its way does not leave the site */
 let going=0;const back=()=>{if(going)return;if(here.fly&&here.fly.back){here.fly.n.forEach(a=>a.finish());return}const st=history.state||{};if(st.v!='hub'&&st.v&&st.deep!==1){going=setTimeout(()=>going=0,700);history.back()}else if(look.open||index.open||wait){history.replaceState({v:'hub',...(st.id?{id:st.id}:{}),y:scrollY},'',url(st.id?'?piece='+st.id:''));show(history.state)}};
 addEventListener('keydown',e=>{if(e.key!='Escape')return;if(cutting&&!look.open){e.preventDefault();cutting.end()}else if(wait){e.preventDefault();back()}});
 [look,index].forEach(e=>e.addEventListener('cancel',x=>{x.preventDefault();back()}));
 document.addEventListener('click',e=>{const t=c=>e.target.closest(c);let b;
  if(b=t('[data-look]')){by[b.dataset.look]=b;push({v:'look',id:b.dataset.look,at:scrollY},'?piece='+b.dataset.look+'&look');open(b.dataset.look)}
  else if(b=t('#look .back,#index .back'))back();
  else if(b=t('[data-next]')){const n=b.dataset.next,f=b.dataset.from;unhint();push({v:'hub',...(n!='yours'?{id:n}:{})},n!='yours'?'?piece='+n:'');match(f,n)}
  else if(b=t('#tip .x'))unhint();
  else if(b=t('[data-go]')){if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();const id=b.dataset.go,was=index.open;index.close();quiet(false);cancel();unhint();if(PLACE[id]){const[q,up,f]=id=='rates'&&innerWidth>innerHeight?['#rates',0,'#t-fee']:PLACE[id];if(!was)keep();jump(id=='collection'?0:$(q).getBoundingClientRect().top+scrollY-H()*up);history[was?'replaceState':'pushState']({v:'hub',y:scrollY},'',url());focusOn($(f))}else{const s=of(id);history.replaceState({v:'hub',id},'','?piece='+id);jump(sheetTop(s));focusOn(control(s))}}
  else if(b=t('a.go')){/* a genuine invitation is about to open. Only its name is kept, and only in this tab */const id=b.dataset.id;if(id){left.add(id);mem('seven.left',[...left]);keep();mem('seven.back',id);hushed();tally();if(look.open)setTimeout(()=>after(id),300)}}});
 const hushed=()=>{try{$('#opening').contentWindow.eval('hush()')}catch(e){}};
 /* ---- coming back from an invitation ---- */
 function returned(){const id=mem('seven.back');if(!id)return;mem('seven.back',null);tally(true);if(look.open)after(id);else hint(id)}
 addEventListener('pageshow',e=>{if(e.persisted)returned()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)returned()});
 /* ---- links straight to one: ?piece=id shows its sheet, &look its close view, &open the invitation itself ---- */
 function arrive(){const q=new URLSearchParams(location.search),id=q.get('piece'),s=of(id),st=history.state||{};if(s&&q.has('open')){history.replaceState({v:'hub',id},'','?piece='+id);left.add(id);mem('seven.left',[...left]);mem('seven.back',id);location.assign(s.d.url);return}
  if(st.v=='look'||st.v=='hub'&&st.y!=null&&performance.getEntriesByType('navigation')[0]?.type!='navigate')show(st,true);
  else if(s){if(q.has('look')){history.replaceState({v:'look',id,deep:1},'');show(history.state,true)}else{history.replaceState({v:'hub',id},'');jump(sheetTop(s))}}
  returned()}
 addEventListener('pagehide',keep);
 const resize=()=>{if(look.open&&here.id)place(of(here.id))};addEventListener('resize',resize);tally();
 return{arrive,tally,opened:id=>tally(true),state:()=>({look:here.id,cutting:!!cutting,waiting:!!wait,flying:!!here.fly}),match}}
