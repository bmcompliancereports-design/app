/* Phase 03. Each cover answers as its own material would.
   One WebGL2 context draws every cover from its original photograph, then copies the frame to the sheet that needs it.
   Every movement is a pure function of its own time, starts and ends on the untouched photograph, and then stops. */
const HEAD=`#version 300 es
precision highp float;precision highp sampler2D;
uniform sampler2D T,M;uniform vec2 R;uniform vec4 A;uniform float t,D,x0;uniform vec2 P;uniform vec4 dr[12];uniform float cover;out vec4 o;
#define PI 3.14159265
float s(float a,float b,float x){return smoothstep(a,b,x);}
float env(float a,float b){return s(0.,a,t)*(1.-s(D-b,D,t));}          // rises, then lets go
vec2 rot(vec2 p,float a){float c=cos(a),n=sin(a);return vec2(c*p.x-n*p.y,n*p.x+c*p.y);}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
void main(){vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);vec2 uv=(px-A.xy)/A.zw;vec2 q=1./A.zw;vec3 c;float al=1.;
`;
const BODY={
/* the cloth: only the fibres under the cord give way, by a pixel or two */
habi:`float e=exp(-2.6*t)*s(0.,.09,t)*(1.-s(D-.35,D,t));float n=exp(-pow((uv.y-.507)/.022,2.));float w=cos(t*13.-abs(uv.x-P.x)*26.)*exp(-abs(uv.x-P.x)*3.2)*e;
 float f=noise(uv*vec2(900.,120.))-.5;vec2 d=vec2(f*.7,w*1.6+f*.5*e)*n*A.z/700.;c=texture(T,uv+d*q*e*1.6).rgb;c*=1.+.10*w*n+.05*f*e*n;`,
/* the cord: plucked where it is touched. The bow draws in, its shadow opens as it lifts, then it settles */
cord:`float e=s(0.,.10,t)*(1.-s(D-.3,D,t));float k=exp(-2.4*t)*e;float L=.4036;float w=cos(t*13.-abs(uv.x-P.x)*26.)*exp(-abs(uv.x-P.x)*2.6)*k;
 float bow=exp(-pow((uv.x-.5)/.25,2.));float pull=e*exp(-1.7*t)*.045*bow;vec2 u=uv;u.y=L+(uv.y-L)*(1.+pull)+w*.013;u.x+=(uv.x-.5)*pull*.35;
 vec4 a=texture(T,u);float lift=.5+1.1*abs(w)+pull*14.;vec2 so=vec2(-.0035,.017)*lift;float sh=textureLod(T,u-so,2.4+lift*.9).a*(.52-.13*(lift-.5));
 sh*=s(0.,.05,uv.y)*(1.-s(.95,1.,uv.y));al=a.a+sh*(1.-a.a);c=a.rgb*a.a/max(al,.001);`,
/* the glass: drops gather, slip, stop and slip again. Each bends what is behind it and leaves a clearer path */
hamog:`c=texture(T,uv).rgb;for(int i=0;i<12;i++){vec4 b=dr[i];if(b.z<.3)continue;float wob=(noise(vec2(px.y*.035,float(i)*7.))-.5)*b.z*.9;float up=b.y-px.y;
 float tr=(1.-s(.34,.62,abs(px.x-b.x-wob)/b.z))*s(-.2*b.z,b.z*.6,up)*(1.-s(b.w*.55,b.w,up));if(tr>.001){vec3 z=texture(T,uv+vec2((px.x-b.x-wob)*.5,0.)*q).rgb;c=mix(c,(z-.5)*1.16+.5-.085,tr*.85*cover);}
 vec2 d=(px-b.xy)/vec2(b.z*.92,b.z*1.12);d.x*=1.+max(0.,-d.y)*.35;float r=length(d);if(r<1.05){float z=sqrt(max(0.,1.-r*r));vec3 k=textureLod(T,(b.xy-d*b.z*3.4-A.xy)/A.zw,1.5).rgb;
  k=k*(.80+.34*(d.y*.5+.5))-.10*s(.72,1.,r)*(1.-d.y);k+=.75*s(.30,.10,length(d-vec2(-.34,-.42)))+.10*s(.6,.95,r)*max(d.y,0.);c=mix(c,k,s(1.05,.92,r)*cover);}}`,
/* the dial: engraved ticks turn, the light on the brass does not turn with them. Then the light itself travels */
escolta:`c=texture(T,uv).rgb;vec2 C=vec2(.5,.5),v=(uv-C)*A.zw/A.z;float r=length(v),th=atan(v.y,v.x);float in_=1.-s(.187,.1895,r);
 if(r<.25){float tick=.022*s(.05,.30,t)*(1.-s(D*.62,D*.62+.42,t));vec2 u=C+rot(v,-(x0+tick))*A.z/A.zw;vec3 lo=textureLod(T,uv,4.6).rgb,l2=textureLod(T,u,4.6).rgb;vec3 tn=texture(T,u).rgb*lo/max(l2,.02);
  float mv=s(.0,.02,abs(x0+tick));c=mix(c,tn,in_*mv);
  float e=env(.35,.55),ph=-2.5+2.3*s(0.,D,t);float sp=pow(abs(cos((th-ph))),46.)+.35*pow(abs(cos(th-ph-.32)),90.);float br=.9+.2*noise(vec2(r*420.,th*3.));
  c+=c*sp*e*.62*br*s(.012,.05,r)*in_;float ring=s(.1895,.194,r)*(1.-s(.233,.239,r));c+=c*ring*pow(max(0.,cos(th-ph)),30.)*e*.75;}`,
/* the sun: it moves, so the shadow moves. The ground under the old edge is lit again with its own colour */
amalfi:`vec4 m=texture(M,uv);float e=env(D*.42,D*.46);vec2 u=uv;float an=atan((uv.y-.355)/.236,(uv.x-.743)/.212),rr=length((uv-vec2(.743,.355))/vec2(.212,.236));
 float w=s(.72,.98,rr)*(1.-s(1.03,1.16,rr));float bre=sin(an*7.-t*1.9+1.3*noise(vec2(an*2.,t*.5)))*e;u+=normalize(uv-vec2(.743,.355))*w*bre*2.1*A.z/900.*q;c=texture(T,u).rgb;
 vec2 dir=vec2(-.0098,.0042)*e*s(.70,.50,uv.x)+vec2(-.0026,.0010)*e*s(.50,.70,uv.x);float old=m.r,now=texture(M,uv-dir).r;vec3 ra=vec3(.20,.19,.23);
 vec3 lit=c/mix(vec3(1),ra,old);vec2 k=vec2(.011,.0147);float gr=min(min(texture(M,uv+vec2(k.x,0.)).g,texture(M,uv-vec2(k.x,0.)).g),min(texture(M,uv+vec2(0.,k.y)).g,texture(M,uv-vec2(0.,k.y)).g));gr=s(.8,1.,min(gr,m.g))*s(1.06,1.16,rr);float near=s(.0,.06,abs(now-old));vec3 rel=lit*mix(vec3(1),ra,now);vec3 g0=vec3(.82,.255,.115);rel=mix(rel,g0*mix(1.,.98,noise(uv*500.)),s(.55,.95,old)*s(.4,.05,now));c=mix(c,rel,gr*near);
 float cl_=noise(uv*vec2(1.6,1.2)+vec2(t*.10,0.));float su=1.+e*(.085*(cl_-.42)+.028)*(1.-.75*now*gr);c*=mix(1.,su,1.);c+=c*m.b*e*.05*sin(an*7.-t*1.9);`,
/* the garden: every stem has its own hinge, weight and moment. Nothing is mirrored and nothing keeps time */
hardin:`vec4 m=texture(M,uv);vec2 a=vec2(1.,A.w/A.z),d=vec2(0);float E=env(.7,1.3);
 #define SW(px_,py_,x1,x2,y2,amp,sp,ph,dl) {float k=clamp((uv.y-py_)/(y2-py_),0.,1.);float wn=s(x1-.03,x1+.012,uv.x)*(1.-s(x2-.012,x2+.03,uv.x))*s(py_,py_+.05,uv.y)*(1.-s(y2,y2+.045,uv.y));float g=s(dl,dl+1.1,t)*(1.-s(D-1.2,D-.1,t));d.x+=wn*amp*pow(k,1.35)*g*(sin((t-dl)*sp+ph-k*.55)-sin(ph-k*.55)*exp(-(t-dl)));}
 #define TN(cx,cy,r_,an_,sp,ph,dl,mk) {vec2 v=(uv-vec2(cx,cy))*a;float r=length(v);float g=s(dl,dl+1.,t)*(1.-s(D-1.1,D-.15,t));float wn=(1.-s(r_*.62,r_*1.12,r))*mk;vec2 z=rot(v,-an_*g*sin((t-dl)*sp+ph))-v;d-=z/a*wn;}
 SW(.385,.29,.32,.465,.545,.0050,1.7,.3,.0) SW(.60,.29,.525,.685,.525,.0042,1.45,2.1,.55) SW(.13,.40,.05,.205,.66,.0040,1.9,4.0,.35) SW(.225,.605,.135,.315,.945,.0105,1.18,1.0,.15) SW(.755,.665,.675,.845,.955,.0088,1.36,3.3,.70) SW(.5,.325,.483,.517,.825,.0072,2.15,5.2,.25)
 float ot=1.-m.r;TN(.735,.14,.085,.020,1.5,1.,.2,ot) TN(.715,.625,.085,-.024,1.25,2.6,.9,ot) TN(.115,.13,.07,.018,1.7,.4,.6,ot) TN(.30,.03,.055,.030,2.1,3.,.4,ot) TN(.87,.075,.06,-.026,1.8,1.6,1.,ot) TN(.06,.255,.06,.028,1.6,5.,.1,ot) TN(.865,.345,.055,.026,2.0,.9,.75,ot) TN(.05,.70,.06,.030,1.45,2.2,.3,ot)
 {vec2 v=(uv-vec2(.222,.178))*a;float r=length(v),th=atan(v.y,v.x);float g=s(.3,D*.55,t)*(1.-s(D*.68,D-.1,t));float pt=.55+.45*sin(th*3.+.8);float wn=s(.028,.075,r)*(1.-s(.095,.135,r));d+=v/a*wn*g*pt*.055;}      // one magnolia opens a little, petal by petal. The other stays as it is
 c=texture(T,uv-d).rgb;float sh=textureLod(M,uv-d*1.9-vec2(.004,-.006),3.).b-textureLod(M,uv-vec2(.004,-.006),3.).b;c*=1.-clamp(sh*1.3+length(d)*7.,-.12,.22)*(1.-m.g*.6);
 float li=noise(uv*vec2(2.2,3.)+vec2(-t*.22,t*.05));c*=1.+E*.16*(li-.5);`,
/* the house: the wood keeps still. Only the light behind it changes, because someone walks past */
intramuros:`c=texture(T,uv).rgb;vec4 m=texture(M,uv);float e=env(.5,.8);float x=mix(1.14,-.14,s(.0,1.,t/D));float bob=.006*sin(t*5.2);float hd=length((uv-vec2(x,.20+bob))*vec2(1.,1.15)/vec2(.055,.055));float bd=abs(uv.x-x)/(.070+.05*s(.24,.36,uv.y));
 float fig=max(1.-s(.55,1.7,hd),(1.-s(.45,1.65,bd))*s(.225,.29,uv.y+bob));float pn=noise(floor(uv*vec2(13.4,17.2))+floor(t*.9))*.5+noise(uv*3.+t*.35)*.5;
 vec3 gl=c*vec3(1.05,.93,.78);c=mix(c,gl*(1.+.20*e*(pn-.35)),m.r*e);c*=mix(vec3(1),vec3(.60,.52,.43),m.r*fig*e);
 float seam=.5063+.004*(uv.y-.5),pass=1.-s(.02,.16,abs(x-.506));float le=e*(.75+.35*noise(vec2(t*.8,uv.y*2.)))*(1.-.8*pass);float ds=abs(uv.x-seam);float wood=(1.-m.r)*(1.-m.g);
 c+=c*vec3(.95,.78,.52)*exp(-ds/.045)*le*.62*wood+vec3(.062,.040,.018)*exp(-ds/.026)*le*wood*.8;c+=m.g*vec3(.10,.07,.03)*le-m.g*c*pass*.5*e;`,
/* the folio: the free edge breathes, its shadow follows, and low sun crosses the fibres */
piedra:`vec4 m0=texture(M,uv);float e=env(D*.38,D*.45);vec2 pc=vec2(.5,.505),h=vec2(.325,.345);vec2 z=(uv-pc)/h;float ex=s(.80,1.02,z.x)*(1.-s(1.06,1.26,z.x))*s(-.4,.7,z.y)*(1.-s(1.0,1.2,z.y)),ey=s(.84,1.02,z.y)*(1.-s(1.05,1.22,z.y))*s(-.5,.6,z.x)*(1.-s(1.,1.2,z.x));
 vec2 d=vec2(ex,ey*.8)*e*3.2*A.z/900.*q;float tw=s(.622,.632,uv.y)*(1.-s(.668,.678,uv.y))*s(.09,.14,abs(uv.x-.5))*(1.-s(.27,.32,abs(uv.x-.5)));d.y+=tw*e*1.5*A.z/900.*q.y;c=texture(T,uv+d).rgb;float pa=texture(M,uv+d).r;
 float far=texture(M,uv-vec2(.0135,.0125)*(1.+.9*e)).g,wasf=texture(M,uv-vec2(.0135,.0125)).g;c*=1.-(1.-pa)*clamp((far-wasf)*2.1+far*.16*e,-.2,.45);
 vec3 fine=c-textureLod(T,uv+d,2.6).rgb;float bn=(uv.x*.85+uv.y*.5);float sw=exp(-pow((bn-mix(.05,1.25,t/D))/.20,2.));c+=pa*e*sw*(fine*1.1+.022*vec3(1.,.95,.82));
 vec2 sc=vec2(.4994,.6644),sv=(uv-sc-vec2(.0062,.0066)*(1.+.55*e))/vec2(.0905,.0700);float ss=1.-s(.84,1.16+.10*e,length(sv));c*=1.-ss*(.46-.09*e)*x0*pa;`,
/* the wax: relief is read from the photograph, then a small light crosses it */
seal:`vec4 a=texture(T,uv);c=a.rgb;al=a.a;float g=2.2;float hx=lum(textureLod(T,uv+vec2(g,0.)*q,1.6).rgb)-lum(textureLod(T,uv-vec2(g,0.)*q,1.6).rgb),hy=lum(textureLod(T,uv+vec2(0.,g)*q,1.6).rgb)-lum(textureLod(T,uv-vec2(0.,g)*q,1.6).rgb);
 vec2 v=uv-.5;vec3 n=normalize(vec3(-hx*5.+v.x*.55,-hy*5.+v.y*.55,1.));float e=env(D*.3,D*.35);vec2 l=mix(vec2(-1.1,-.75),vec2(.9,-.15),s(0.,1.,t/D));vec3 hv=normalize(vec3(l*.62,1.));float sp=pow(max(dot(n,hv),0.),70.);c+=vec3(1.,.80,.68)*sp*e*.42;c*=1.+.05*e;`};

export function living({S,wide,calm,current,isOpen}){
 const gc=document.createElement('canvas');let gl=null;try{gl=!calm&&gc.getContext('webgl2',{alpha:true,premultipliedAlpha:false,antialias:false,powerPreference:'low-power'})}catch(e){}
 const memory=()=>{const c=[...document.querySelectorAll('canvas')].filter(c=>c.width*c.height),w=S.filter(s=>s.wiped).map(s=>s.wiped),all=[...c,...w,gc];return{canvases:c.length+w.length,sizes:c.map(c=>c.width+'x'+c.height),MB:+(all.reduce((a,c)=>a+c.width*c.height*4,0)/1048576).toFixed(1)}};
 const api={on:!!gl,active:[],stats:[],spare(){},measure:()=>({on:false,textures:0,waiting:0,loops:0,active:0,samples:0,...memory()}),start(){},look(){},refresh(){},at(){},spawn(){},turn(){},fogged(){return null}};if(!gl)return api;
 let dead=false;const still=()=>{if(dead)return;/* the graphics context is gone: every cover goes back to its photograph, and stays there */
  dead=true;api.on=false;cancelAnimationFrame(raf);raf=0;tm.forEach(clearTimeout);api.active.length=0;tex.clear();S.forEach(s=>{if(s.lv){clearTimeout(s.lv.tm);s.lv.pl.concat(s.lv.pt).forEach(c=>c.width=c.height=0)}s.el.classList.remove('live');s.over=null;s.compose&&s.compose()});gc.width=gc.height=1};gc.addEventListener('webglcontextlost',e=>{e.preventDefault();still()});
 /* some browsers hand back an empty frame without saying so. A still frame is looked at before it may cover the photograph */
 const eye=document.createElement('canvas');eye.width=eye.height=1;const ec=eye.getContext('2d',{willReadFrequently:true});let blanks=0;
 const drawn=(W,H)=>{ec.globalCompositeOperation='copy';ec.drawImage(gc,W>>1,H>>1,1,1,0,0,1,1);if(ec.getImageData(0,0,1,1).data[3]>200)return true;if(gl.isContextLost()||++blanks>3)still();return false};
 const DUR={habi:1.4,hamog:4,escolta:1.6,amalfi:5.6,hardin:6.4,intramuros:4.4,piedra:2.6},progs={},tex=new Map,MASK={hardin:1,amalfi:1,intramuros:1,piedra:1};
 const sh=(k,src)=>{const o=gl.createShader(k);gl.shaderSource(o,src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
 const prog=n=>{if(progs[n])return progs[n];const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 v=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(v,0,1);}'));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,HEAD+BODY[n]+'o=vec4(clamp(c,0.,1.),al);}'));gl.linkProgram(p);const u={};for(const k of['T','M','R','A','t','D','x0','P','dr','cover'])u[k]=gl.getUniformLocation(p,k);return progs[n]={p,u}};
 gl.bindVertexArray(gl.createVertexArray());const an=gl.getExtension('EXT_texture_filter_anisotropic');
 /* textures: at most eight in memory, oldest leaves first */
 const get=url=>{let e=tex.get(url);if(e&&!e.bad){tex.delete(url);tex.set(url,e);return e.ok?e:null}
  e={ok:0,x:gl.createTexture()};tex.set(url,e);const i=new Image;i.decoding='async';i.src=url;e.wait=i.decode().then(()=>{if(dead||tex.get(url)!=e){/* let go while it was still loading: upload nothing */if(!dead)gl.deleteTexture(e.x);return}gl.bindTexture(gl.TEXTURE_2D,e.x);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);e.ok=1;
   while(tex.size>8){const old=[...tex].find(([,v])=>v.ok&&v!=e);if(!old)break;gl.deleteTexture(old[1].x);tex.delete(old[0])}}).catch(()=>{e.bad=1;if(!dead)gl.deleteTexture(e.x);if(tex.get(url)==e)tex.delete(url)});return null};
 const art=s=>`art/${s.d.id}${wide()?'':'-s'}.webp`,need=s=>[art(s),...(MASK[s.d.id]?[`art/mask-${s.d.id}.webp`]:[]),...(s.d.cord?['art/habi-cord.webp']:[]),...(s.d.seal?['art/piedra-seal.webp']:[])];
 const warm=s=>Promise.all(need(s).map(u=>{get(u);const e=tex.get(u);return e&&e.wait})).then(()=>need(s).every(u=>tex.get(u)&&tex.get(u).ok));
 let K=null;const scale=()=>K||(K=Math.min(devicePixelRatio||1,wide()?1.5:2));
 function pass(n,w,h,box,t,D,o){const k=scale(),W=Math.max(1,Math.round(w*k)),H=Math.max(1,Math.round(h*k));if(gc.width<W||gc.height<H){gc.width=Math.max(gc.width,W);gc.height=Math.max(gc.height,H)}
  const{p,u}=prog(n);gl.viewport(0,gc.height-H,W,H);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,gc.height-H,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(p);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,o.T.x);gl.uniform1i(u.T,0);if(o.M){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,o.M.x);gl.uniform1i(u.M,1)}
  gl.uniform2f(u.R,W,gc.height);/* y is measured from the top of the canvas */gl.uniform4f(u.A,box[0]*k,box[1]*k,box[2]*k,box[3]*k);gl.uniform1f(u.t,t);gl.uniform1f(u.D,D);gl.uniform1f(u.x0,o.x0||0);gl.uniform2f(u.P,o.P?o.P[0]:.5,o.P?o.P[1]:.5);gl.uniform1f(u.cover,1);
  if(u.dr){const b=new Float32Array(48);(o.drops||[]).forEach((d,i)=>b.set(d.map(v=>v*k),i*4));gl.uniform4fv(u.dr,b)}gl.drawArrays(gl.TRIANGLES,0,3);return[W,H]}
 const put=(c,W,H)=>{if(c.width!=W||c.height!=H){c.width=W;c.height=H}const g=c.getContext('2d');g.globalCompositeOperation='copy';g.drawImage(gc,0,0,W,H,0,0,W,H);g.globalCompositeOperation='source-over'};
 const layer=(host,after)=>{const c=document.createElement('canvas');c.className='alive';after?after.after(c):host.append(c);return c};
 function dress(s){if(s.lv)return;s.lv={pl:s.qa('.plate').filter(()=>s.d.how!='wipe').map(p=>layer(p,p.querySelector('.disc')||p.querySelector('.art'))),pt:s.qa('.part').map(p=>layer(p)),runs:0,P:[.5,.5],seed:1}}
 /* drops are worked out from the time alone, so any moment can be drawn again */
 const rnd=(a,b)=>{const x=Math.sin(a*91.7+b*47.3)*43758.5;return x-Math.floor(x)},sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
 function drops(s,t,D){const o=[],n=s.lv.at?5:7,L=Math.min(s.w,s.h);for(let i=0;i<n;i++){const r=k=>rnd(i+s.lv.seed*13,k),st=r(1)*D*.34,x=s.lv.at?s.lv.at[0]+(r(2)-.5)*L*.42:s.w*(.07+.86*(i+r(2)*.8)/n),y=s.lv.at?s.lv.at[1]+r(3)*L*.08:s.h*(.10+r(3)*.34),R=L*(.0085+.0095*r(4)),go=t-st,f=s.h*(.16+.30*r(5));
   let k=0;for(let j=0;j<3;j++){const a=.45+j*(.75+.35*r(6+j));k+=(.25+.75*r(10+j))*sm(a,a+.42+.35*r(14+j),go)}k/=1.9;const grow=sm(0,.6,go)*(1-sm(D-.7,D-.05,t));o.push([x,y+f*k,R*grow*(1+.15*k),grow>.01?f*k+R:0])}return o}
 const can=s=>!dead&&!!BODY[s.d.id]&&!!DUR[s.d.id]&&!s.flat;   // no movement written for it: the photograph is shown, still
 function render(s,t){if(!can(s))return false;try{return paint(s,t)}catch(e){s.flat=1;s.el.classList.remove('live');s.over=null;s.compose&&s.compose();console.warn('Unfold: still picture for '+s.d.id,e);return false}}
 function paint(s,t){const D=DUR[s.d.id],id=s.d.id,T=get(art(s)),M=MASK[id]?get(`art/mask-${id}.webp`):null;if(!T||(MASK[id]&&!M))return false;const b=[s.A.x,s.A.y,s.A.w,s.A.h],l=s.lv;
  if(id=='hamog'){const[W,H]=pass(id,s.w,s.h,b,t,D,{T,drops:drops(s,t,D)});if((!s.over||t==0||t==D)&&!drawn(W,H)){s.over=null;s.compose&&s.compose();return false}s.over={W,H,gc};s.compose&&s.compose();return true}
  const[W,H]=pass(id,s.w,s.h,b,t,D,{T,M,P:l.P,x0:id=='escolta'?(s.ang||0):id=='piedra'?1-Math.min(1,Math.max(0,s.p)/.4):0});if((t==0||t==D||!s.el.classList.contains('live'))&&!drawn(W,H)){s.el.classList.remove('live');return false}l.pl.forEach(c=>put(c,W,H));
  if(s.d.cord){const X=get('art/habi-cord.webp');if(!X)return false;const[a,z]=s.d.cord,h=(z-a)*s.A.h,[w2,h2]=pass('cord',s.A.w,h,[0,0,s.A.w,h],t,D,{T:X,P:l.P});l.pt.forEach(c=>put(c,w2,h2))}
  if(s.d.seal){const X=get('art/piedra-seal.webp');if(!X)return false;const[,,a,z]=s.d.seal,w=a*s.A.w,h=z*s.A.h,[w2,h2]=pass('seal',w,h,[0,0,w,h],t,D,{T:X});l.pt.forEach(c=>put(c,w2,h2))}
  s.el.classList.add('live');return true}
 /* one clock, never more than two at once */
 let raf=0,ms=0,cnt=0;function loop(n){raf=0;if(dead)return;const t0=performance.now();for(const a of[...api.active]){const t=(n-a.t0)/1000,D=DUR[a.s.d.id];if(t>=D||document.hidden||(current()!=a.s.sh&&t>.05)){render(a.s,D);api.active.splice(api.active.indexOf(a),1);a.s.lv.at=null;again(a.s)}else render(a.s,Math.max(0,t))}
  if(api.active.length){ms=ms?ms*.9+(performance.now()-t0)*.1:performance.now()-t0;if(++cnt==24&&api.last){const f=(n-api.last)/24;api.stats.push(+f.toFixed(1));if(api.stats.length>60)api.stats.shift();if(f>30&&K>1){K=Math.max(1,K*.72)}else if(f>55){api.tired=1}cnt=0;api.last=n}if(!api.last){api.last=n;cnt=0}raf=requestAnimationFrame(loop)}else{api.last=0;cnt=0}}
 function again(s){clearTimeout(s.lv.tm);if(s.lv.runs<3&&!api.tired)s.lv.tm=setTimeout(()=>current()==s.sh&&api.start(s),5200+Math.random()*4600)}
 api.start=(s,P,at)=>{if(!can(s)||api.tired||isOpen(s)||s.p>.03||document.hidden||api.active.length>=2||api.active.some(a=>a.s==s))return false;dress(s);warm(s).then(ok=>{if(!ok||!can(s)||current()!=s.sh||isOpen(s)||s.p>.03||api.active.length>=2||api.active.some(a=>a.s==s))return;s.lv.P=P||[.36+.28*Math.random(),.5];s.lv.at=at||null;s.lv.seed=1+Math.floor(Math.random()*99);if(!P&&!at)s.lv.runs++;api.active.push({s,t0:performance.now()});if(!raf)raf=requestAnimationFrame(loop)});return true};
 /* a sheet that has come to rest: its first work wakes, then its second */
 let was=null,tm=[];api.look=()=>{const c=current();if(c==was)return;was=c;tm.forEach(clearTimeout);tm=[];if(!c)return;S.filter(s=>s.sh==c&&can(s)).forEach((s,i)=>{dress(s);warm(s).then(ok=>ok&&!isOpen(s)&&render(s,0));s.lv.runs=0;tm.push(setTimeout(()=>api.start(s),1750+i*1500))})};
 api.refresh=s=>{if(!dead&&s.lv&&(s.el.classList.contains('live')||s.d.how=='wipe'))render(s,0)};
 /* two sheets away or more: the drawn copy is let go. Its photograph is underneath, and it is drawn again on the way back */
 api.spare=near=>S.forEach(s=>{if(!s.lv||near(s)||api.active.some(a=>a.s==s))return;clearTimeout(s.lv.tm);s.el.classList.remove('live');s.lv.pl.concat(s.lv.pt).forEach(c=>{if(c.width)c.width=c.height=0})});
 api.measure=()=>({on:!dead,textures:[...tex.values()].filter(e=>e.ok).length,waiting:[...tex.values()].filter(e=>!e.ok).length,loops:raf?1:0,active:api.active.length,samples:api.stats.length,...memory()});api.lose=()=>{const x=gl.getExtension('WEBGL_lose_context');x&&x.loseContext()};
 api.at=async(id,t)=>{const s=S.find(s=>s.d.id==id);dress(s);await warm(s);return render(s,t)};api.dur=DUR;
 return api}
