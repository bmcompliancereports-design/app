// ---------- contract constants ----------
const W = 1080, H = 1350, SS = 2, D = 1200;
const C = { wall:'#F0EBDF', bright:'#F5F0E6', carbon:'#111110', oxblood:'#4B1512', vermilion:'#D83A1E',
  hot:'#FFD58C', mid:'#C9822E', warm:'#B06A20', espresso:'#635043', body:'#2C2621', hair:'#B5A18F' };
const CONFIG = { END_MODE: 'prelaunch' };           // 'prelaunch' | 'launch'
const CUE = { prelaunch:'Seven pieces. Opening soon.', launch:'Seven pieces. unfold-gstudio.vercel.app' };

// exact cubic-bezier solver (Newton, then bisection)
function bez(x1,y1,x2,y2){
  const f=(a,b,u)=>((1-3*b+3*a)*u+(3*b-6*a))*u*u+3*a*u, g=(a,b,u)=>3*(1-3*b+3*a)*u*u+2*(3*b-6*a)*u+3*a;
  return x=>{ if(x<=0)return 0; if(x>=1)return 1; let u=x;
    for(let i=0;i<8;i++){const e=f(x1,x2,u)-x; if(Math.abs(e)<1e-9)return f(y1,y2,u); const d=g(x1,x2,u); if(Math.abs(d)<1e-6)break; u-=e/d;}
    let a=0,b=1; u=x; for(let i=0;i<60;i++){const e=f(x1,x2,u)-x; if(Math.abs(e)<1e-10)break; e>0?b=u:a=u; u=(a+b)/2;} return f(y1,y2,u); };
}
const E = { BREATH:bez(.25,.1,.25,1), UNFOLD:bez(.16,1,.3,1), GATEFOLD:bez(.22,1,.36,1), SETTLE:bez(.33,0,.2,1),
  WIPE:bez(.4,0,.2,1), TORQUE:bez(.25,.46,.45,.94), DOOR:bez(.16,1,.3,1), SNAP:bez(.55,0,.1,1), LIN:x=>Math.min(1,Math.max(0,x)) };
const ramp=(t,a,b,e=E.LIN)=>e(Math.min(1,Math.max(0,(t-a)/(b-a)))), lerp=(a,b,k)=>a+(b-a)*k, rad=d=>d*Math.PI/180;
const EPS=1e-6;

const VOICES = [ // start, ground, ink, font, contract size
  [0.350,C.carbon,C.bright,'700','Bodoni Moda',104], [0.670,C.carbon,C.bright,'600','Archivo Narrow',110],
  [0.970,C.oxblood,C.bright,'italic 400','Playfair Display',108], [1.250,C.oxblood,C.bright,'500','Space Grotesk',98],
  [1.510,C.bright,C.carbon,'600','Cormorant Garamond',112], [1.800,C.bright,C.carbon,'400','Instrument Serif',114] ];
const RING = [[5.600,'hardin'],[5.960,'escolta'],[6.240,'intramuros'],[6.460,'habi'],[6.640,'amalfi'],[6.840,'piedra'],[7.140,'hamog']];
const PLATES = ['hamog_full','hamog_frost','esc_full','esc_doors','disc_light','disc_detail','int_left','int_right','int_room',
  'pie_full','pie_base','pie_seal','paper_bright','paper_wall','table','noise',...RING.map(r=>'ring_'+r[1])];

const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.c=c;return x;};
const P={}; const main=document.getElementById('c'), g=main.getContext('2d',{willReadFrequently:true,alpha:false}); g.imageSmoothingQuality='high';
const px=(c,f)=>{c.save();c.setTransform(1,0,0,1,0,0);f(c);c.restore();};            // draw in device pixels
const plate=(c,n,a=1)=>px(c,()=>{c.globalAlpha=a;c.drawImage(P[n],0,0);});
const fill=(c,col,a=1)=>px(c,()=>{c.globalAlpha=a;c.fillStyle=col;c.fillRect(0,0,c.canvas.width,c.canvas.height);});

// ---------- type: ink-centred on x, cap-height-centred on y ----------
function type(c,s,font,x,y,col,ls='0px',capRef='H'){
  c.font=font; c.letterSpacing=ls; c.textAlign='left'; c.textBaseline='alphabetic'; c.fillStyle=col;
  const m=c.measureText(s), cap=c.measureText(capRef).actualBoundingBoxAscent;
  const X=x-(m.actualBoundingBoxRight-m.actualBoundingBoxLeft)/2, Y=y+cap/2;
  c.fillText(s,X,Y); return {l:X-m.actualBoundingBoxLeft,r:X+m.actualBoundingBoxRight,t:Y-m.actualBoundingBoxAscent,b:Y+m.actualBoundingBoxDescent,cap};
}
// blind emboss: paired bevel masks, light from the upper left, face refilled with the stock itself
let em1,em2;
function emboss(c,draw,alpha,stock,oy=0){
  if(alpha<=0)return; em1.setTransform(1,0,0,1,0,0); em1.clearRect(0,0,2160,2700);
  const pass=(dx,dy,col)=>{em1.setTransform(SS,0,0,SS,dx*SS,dy*SS);draw(em1,col);};
  pass(-1.5,-1.5,'rgba(120,108,92,0.22)'); pass(1.5,1.5,'rgba(255,253,248,0.65)');
  em2.setTransform(1,0,0,1,0,0); em2.globalCompositeOperation='source-over'; em2.clearRect(0,0,2160,2700);
  em2.setTransform(SS,0,0,SS,0,0); draw(em2,'#000'); em2.setTransform(1,0,0,1,0,0);
  em2.globalCompositeOperation='source-in'; em2.drawImage(P[stock],0,oy);
  em2.globalCompositeOperation='source-atop'; em2.fillStyle='rgba(95,84,70,0.035)'; em2.fillRect(0,0,2160,2700);
  px(em1,()=>em1.drawImage(em2.c,0,0)); px(c,()=>{c.globalAlpha=alpha;c.drawImage(em1.c,0,0);});
}
function creases(c,a=1){
  c.save(); c.globalAlpha=a; const L=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
  for(const x of [180,360,540,720,900]){L(x-.5,0,1,H,'rgba(95,84,70,0.11)');L(x+.5,0,1,H,'rgba(255,253,248,0.35)');}
  for(const y of [225,1125]){L(0,y-.5,W,1,'rgba(95,84,70,0.11)');L(0,y+.5,W,1,'rgba(255,253,248,0.35)');}
  c.restore();
}

const shade=a=>`rgb(${255*(1-a*.93)},${255*(1-a)},${255*(1-a*1.1)})`;   // warm multiply shadow

// ---------- ACT I ----------
let CAP=0; const vsize=[];
function actI(t){
  if(t<0.350-EPS){ fill(g,C.carbon); g.globalAlpha=ramp(t,0,.12); g.fillStyle=C.vermilion; g.fillRect(516,638,48,14); g.globalAlpha=1; return; }
  let i=0; VOICES.forEach((v,k)=>{if(t>=v[0]-EPS)i=k;}); const v=VOICES[i];
  fill(g,v[1]); type(g,'G. Studio',`${v[3]} ${vsize[i]}px "${v[4]}"`,540,645,v[2]);
  if(i===5){ g.globalAlpha=ramp(t,1.88,2.18,E.SETTLE); type(g,'NEW SERIES','600 32px Archivo',540,755,C.espresso,'0.18em'); g.globalAlpha=1; }
}

// ---------- ACT II ----------
const LET=['u','n','f','o','l','d']; let sheet, blur;
const letters=(c,col)=>LET.forEach((l,i)=>{ // shared baseline, x-height optically centred on the panel
  c.font='400 120px "Instrument Serif"';c.letterSpacing='0px';c.textAlign='left';c.fillStyle=col;const m=c.measureText(l);
  c.fillText(l,180*i+90-(m.actualBoundingBoxRight-m.actualBoundingBoxLeft)/2,450+c.measureText('x').actualBoundingBoxAscent/2);});
function theta(i,t){
  if(t<3.3) return lerp(66,59,ramp(t,3.0,3.3,E.BREATH)); if(t<3.6) return lerp(59,66,ramp(t,3.3,3.6,E.BREATH));
  const s=[3.68,3.64,3.60,3.60,3.64,3.68][i]; return 66*(1-ramp(t,s,s+1.12,E.UNFOLD));
}
function actII(t){
  plate(g,'table'); const th=LET.map((_,i)=>theta(i,t)), vx=[0], vz=[0];
  for(let i=0;i<6;i++){ const s=i%2?1:-1; vx.push(vx[i]+180*Math.cos(rad(th[i]))); vz.push(vz[i]+s*180*Math.sin(rad(th[i]))); }
  const off=540-vx[6]/2; for(let i=0;i<7;i++)vx[i]+=off;
  const sc=z=>D/(D-z), sx=vx.map((x,i)=>540+(x-540)*sc(vz[i]));
  const appear=ramp(t,2.6,2.78,E.SETTLE), toWall=ramp(t,4.8,5.6,E.SETTLE), flat=1-Math.sin(rad(th[2]))/Math.sin(rad(66));

  // shadow: ambient pool + silhouette + tight line hugging the zigzag footprint
  const br=(66-Math.max(59,Math.min(66,th[0])))/7, un=t<3.6?1:Math.max(0,th[0]/66), so=lerp(.42,.28,t<3.6?br:0)*un, sy=lerp(18,12,t<3.6?br:0), sb=lerp(24,18,t<3.6?br:0);
  if(so>.002){
    blur.setTransform(SS,0,0,SS,0,0);
    const layer=(f,b,dy,a)=>{blur.clearRect(0,0,W,H);f(blur);px(g,()=>{g.globalAlpha=a*appear;g.filter=`blur(${b*SS/2}px)`;g.drawImage(blur.c,0,dy*SS);g.filter='none';});};
    const poly=c=>{c.fillStyle='#2b2016';c.beginPath();for(let i=0;i<7;i++)c.lineTo(sx[i],675-450*sc(vz[i]));for(let i=6;i>=0;i--)c.lineTo(sx[i],675+450*sc(vz[i]));c.fill();};
    layer(c=>{c.fillStyle='#2b2016';c.beginPath();c.ellipse(540,1118,(sx[6]-sx[0])/2+34,34,0,0,7);c.fill();},sb*1.9,sy,so*.8);
    layer(poly,sb,sy,so); 
    layer(c=>{c.strokeStyle='#1d140c';c.lineWidth=7;c.lineJoin='round';c.beginPath();for(let i=0;i<7;i++)c.lineTo(sx[i],675+450*sc(vz[i]));c.stroke();},7,4,so*1.3);
  }
  // gatefold flaps swing out from behind the sheet (pivot y=225 / y=1125)
  const ph=180*(1-ramp(t,4.7,5.6,E.GATEFOLD));
  if(ph<90) for(const top of [true,false]) flap(rad(ph),top,toWall);

  // printed sheet for this frame
  const ink=1-ramp(t,4.4,4.8), emb=ramp(t,4.45,5.0)*(1-ramp(t,5.12,5.52));
  px(sheet,()=>{sheet.drawImage(P.paper_bright,0,-450);});
  if(toWall>0) px(sheet,()=>{sheet.globalAlpha=toWall;sheet.drawImage(P.paper_wall,0,-450);});
  sheet.setTransform(SS,0,0,SS,0,0);
  emboss(sheet,letters,emb,toWall>.5?'paper_wall':'paper_bright',-450);
  if(ink>0){sheet.globalAlpha=ink;letters(sheet,C.carbon);sheet.globalAlpha=1;}

  // perspective-exact column mapping: every device column belongs to exactly one panel => no seams
  px(g,()=>{ g.globalAlpha=appear;
    const x0=Math.max(0,Math.round(sx[0]*2)), x1=Math.min(2160,Math.round(sx[6]*2)); let i=0;
    for(let X=x0;X<x1;X++){ const x=(X+.5)/2; while(i<5&&x>=sx[i+1])i++;
      const q=x-540, dx=vx[i+1]-vx[i], dz=vz[i+1]-vz[i];             // q(D-z)=(X-540)D on segment i
      let u=(q*(D-vz[i])-(vx[i]-540)*D)/(dx*D+q*dz); u=Math.min(1,Math.max(0,u));
      const k=sc(vz[i]+u*dz), du=180/Math.max(1,(sx[i+1]-sx[i])*2)*2; let s=(i+u)*360-du/2; s=Math.max(i*360,Math.min((i+1)*360-du,s));
      g.drawImage(sheet.c,s,0,du,1800,X,1350-900*k,1,1800*k);
    }
    for(let i=0;i<6;i++){ const sn=Math.sin(rad(th[i])), a=(i%2?.22:.06)*sn; if(a<.001)continue;   // directional studio light
      const gr=g.createLinearGradient(sx[i]*2,0,sx[i+1]*2,0), v=i%2?0:1, amb=.09*sn;              // slight occlusion into each valley
      gr.addColorStop(v?0:1,shade(a)); gr.addColorStop(v?1:0,shade(a+amb)); g.globalCompositeOperation='multiply'; g.fillStyle=gr;
      const a0=Math.round(sx[i]*2),a1=Math.round(sx[i+1]*2),p=(x,z,s)=>[x,1350+s*900*sc(z)];
      g.beginPath();g.moveTo(...p(a0,vz[i],-1));g.lineTo(...p(a1,vz[i+1],-1));g.lineTo(...p(a1,vz[i+1],1));g.lineTo(...p(a0,vz[i],1));g.fill(); g.globalCompositeOperation='source-over'; }
    for(let i=1;i<6;i++){ const f=1-flat; if(f<.004)continue; g.globalAlpha=appear*f; g.strokeStyle=i%2?'rgba(60,46,32,.42)':'rgba(255,253,248,.95)'; g.lineWidth=3;
      g.beginPath();g.moveTo(sx[i]*2,1350-900*sc(vz[i]));g.lineTo(sx[i]*2,1350+900*sc(vz[i]));g.stroke(); }
  });
  if(flat>0){ g.save(); g.beginPath(); const pr=ph<90?1:0; g.rect(sx[0],pr?0:225,sx[6]-sx[0],pr?H:900); g.clip();
    const ff=ramp(flat,.9,1); g.save(); g.beginPath(); g.rect(0,225,W,900); g.clip(); creases(g,ff); g.restore();
    if(pr){ const f2=ramp(t,5.1,5.6); for(const [y,h] of [[0,225],[1125,225]]){g.save();g.beginPath();g.rect(0,y,W,h);g.clip();creases(g,f2);g.restore();} }
    g.restore(); }
}
function flap(ph,top,toWall){
  const s1=Math.sin(ph), c1=Math.cos(ph), tip=675-(450+225*c1)*D/(D+225*s1); if(tip>=225)return;
  px(g,()=>{ const Y0=Math.max(0,Math.floor(tip*2));
    for(let Y=Y0;Y<452;Y++){ const q=(Y+.5)/2-675, s=D*(-450-q)/(q*s1+D*c1); if(s<-1||s>225)continue; const k=D/(D+Math.max(0,s)*s1);
      const src=Math.max(0,Math.min(449,(225-s)*2-.5)), dy=top?Y:2699-Y, sy=top?src:2699-src, w=2160*k;
      const n=['paper_bright','paper_wall']; for(let j=0;j<2;j++){ if(j&&!toWall)continue; g.globalAlpha=j?toWall:1; g.drawImage(P[n[j]],0,sy,2160,1,1080-w/2,dy,w,1); }
      const a=(top?.10:.20)*s1*(.55+.45*s/225); if(a>.001){g.globalAlpha=1;g.globalCompositeOperation='multiply';g.fillStyle=shade(a);g.fillRect(1080-w/2,dy,w,1);g.globalCompositeOperation='source-over';} }
  });
}
function wall(){ plate(g,'paper_wall'); creases(g); }

// ---------- ACT III ----------
function actIII(t){
  wall(); const k=ramp(t,7.6,7.95,E.SETTLE), s=lerp(1.02,1,k), so=.22*(1-k), oy=4*(1-k);
  let i=0; RING.forEach((r,n)=>{if(t>=r[0]-EPS)i=n;});
  // 45 ms optical blend; +1 frame so the swap is already visible on its cue
  const a=Math.min(1,(t-RING[i][0]+1/60)/.045), w=816*s,h=1020*s,x=540-w/2,y=640-h/2, base=i?1:a;
  if(so>.001){ g.save(); g.globalAlpha=base; g.shadowColor=`rgba(20,16,12,${so})`; g.shadowBlur=6*SS*2; g.shadowOffsetY=oy*SS; g.fillStyle='#111'; g.fillRect(x+.5,y+.5,w-1,h-1); g.restore(); }
  if(i&&a<1) g.drawImage(P['ring_'+RING[i-1][1]],x,y,w,h);
  g.globalAlpha=a; g.drawImage(P['ring_'+RING[i][1]],x,y,w,h); g.globalAlpha=1;
}

// ---------- ACT IV ----------
let gl,glc,progs={},tex={};
function glInit(){
  glc=document.createElement('canvas'); glc.width=2160; glc.height=2700; gl=glc.getContext('webgl2',{preserveDrawingBuffer:true,premultipliedAlpha:true,antialias:false});
  const VS='#version 300 es\nin vec2 p;out vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0,1);}';
  const sh=(ty,s)=>{const o=gl.createShader(ty);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o;};
  const mk=(n,fs)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,'#version 300 es\nprecision highp float;in vec2 v;out vec4 o;uniform sampler2D A,B,N;uniform float u,w;'+fs));gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);progs[n]=p;};
  // damp-glass wipe: front travels along the streak at -0.5 rad, 48 px feather, organic edge
  mk('wipe',`void main(){vec2 q=v*vec2(1080.,1350.);vec2 d=vec2(cos(.5),-sin(.5));float s=dot(q-vec2(540.,675.),d);
    vec3 n=texture(N,v).rgb-.5; float f=mix(-821.,821.,u)+n.g*58.+n.r*20.; float m=1.-smoothstep(f-24.,f+24.,s);
    o=vec4(mix(texture(A,v).rgb,texture(B,v).rgb,m),1.);}`);
  // brass: engraved detail turns, room light stays (drifts back a few degrees)
  mk('disc',`vec2 r(vec2 p,float a){float c=cos(a),s=sin(a);p-=.5;return vec2(c*p.x+s*p.y,-s*p.x+c*p.y)+.5;}
    void main(){vec3 L=texture(A,r(v,w)).rgb,T=texture(B,r(v,u)).rgb*1.9921875;float R=length(v-.5)*1088.;
    float a=1.-smoothstep(537.,539.5,R); o=vec4(L*T*a,a);}`);
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
}
function glDraw(n,ts,w,h,u,ww=0){
  gl.viewport(0,2700-h,w,h); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT); const p=progs[n]; gl.useProgram(p);
  ts.forEach((k,i)=>{gl.activeTexture(gl.TEXTURE0+i); if(!tex[k]){tex[k]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex[k]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,P[k]);
    for(const [a,b] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);}
    gl.bindTexture(gl.TEXTURE_2D,tex[k]); gl.uniform1i(gl.getUniformLocation(p,'ABN'[i]),i);});
  gl.uniform1f(gl.getUniformLocation(p,'u'),u); gl.uniform1f(gl.getUniformLocation(p,'w'),ww); gl.drawArrays(gl.TRIANGLE_STRIP,0,4); gl.finish();
}
function cutHamog(t){ glDraw('wipe',['hamog_frost','hamog_full','noise'],2160,2700,.55*ramp(t,8.2,9.2,E.WIPE)); px(g,()=>g.drawImage(glc,0,0)); }

function cutEscolta(t){
  const gap=18.4*ramp(t,9.52,10.2,E.DOOR), li=.65*ramp(t,9.55,10.2,E.DOOR), tq=ramp(t,9.2,9.95,E.TORQUE), rot=rad(41)*tq;
  if(gap<=0) plate(g,'esc_doors'); else {
    fill(g,'#160b04'); g.fillStyle='#8a4a14'; g.globalAlpha=li/.65; g.fillRect(480,0,120,H);
    const lg=g.createRadialGradient(540,675,250,540,675,820); lg.addColorStop(0,C.hot); lg.addColorStop(.55,C.hot); lg.addColorStop(1,C.mid);
    g.globalCompositeOperation='screen'; g.globalAlpha=li; g.fillStyle=lg; g.fillRect(480,0,120,H); g.fillRect(480,0,120,H); g.globalAlpha=1; g.globalCompositeOperation='source-over';
    px(g,()=>{const d=gap*2; g.drawImage(P.esc_doors,0,0,1080,2700,-d,0,1080,2700); g.drawImage(P.esc_doors,1080,0,1080,2700,1080+d,0,1080,2700);});
    // light leaves the opening: flat and hot inside, amber falloff across both leaves
    const R=150, w=gap+R, sp=g.createLinearGradient(540-w,0,540+w,0);
    for(let i=0;i<=24;i++){const u=i/24*R, a=.95*Math.exp(-u/26)*(1-u/R)*li/.65; sp.addColorStop((R-u)/(2*w),`rgba(201,130,46,${a})`); sp.addColorStop(1-(R-u)/(2*w),`rgba(201,130,46,${a})`);}
    g.globalCompositeOperation='screen'; g.fillStyle=sp; g.fillRect(540-w,0,2*w,H); g.globalCompositeOperation='source-over';
  }
  glDraw('disc',['disc_light','disc_detail'],1088,1088,rot,-rad(9)*tq);
  const S=1088/2*(337.1*.788*2/538), o=S; g.save(); if(gap>0){g.shadowColor=`rgba(0,0,0,${Math.min(.7,gap/12)})`;g.shadowBlur=14;g.shadowOffsetX=4;g.shadowOffsetY=6;}
  g.drawImage(glc,0,0,1088,1088,540-o/2,675-o/2,o,o); g.restore();
}

let door;
function cutIntramuros(t){
  const k=ramp(t,10.25,11.2,E.DOOR), th=rad(18)*k, sn=Math.sin(th), cs=Math.cos(th);
  px(g,()=>g.drawImage(P.int_room,0,-190));
  if(k>0){ // sala light: amber core over the photographed room
    const xi=540+(540-535*cs)*D/(D+535*sn)-0, m=(535+xi)/2, w=60; const a=g.createLinearGradient(m-w,0,m+w,0); a.addColorStop(0,'rgba(176,106,32,0)');a.addColorStop(.5,C.warm);a.addColorStop(1,'rgba(176,106,32,0)');
    g.globalCompositeOperation='soft-light'; g.globalAlpha=.55*k; g.fillStyle=a; g.fillRect(m-w,0,2*w,H); g.globalCompositeOperation='source-over'; g.globalAlpha=1; }
  // right leaf, hinged on x=1080, swinging inward (exact per-column projection)
  px(door,()=>{ door.clearRect(0,0,2160,2700);
    if(k<=0) door.drawImage(P.int_right,0,-190);
    else for(let X=1060;X<2160;X++){ const q=(X+.5)/2-540, s=D*(540-q)/(q*sn+D*cs); if(s>556)continue; const z=D/(D+s*sn), ds=Math.min(3,Math.abs(D*(540-q-.5)/((q+.5)*sn+D*cs)-s)*2);
      door.drawImage(P.int_right,(1080-s)*2-ds/2,0,ds,3080,X,1350-1540*z,1,3080*z); }
    if(k>0){ door.globalCompositeOperation='source-atop'; const xi=(540+(540-535*cs)*D/(D+535*sn))*2;
      const oc=door.createLinearGradient(xi,0,2160,0); oc.addColorStop(0,`rgba(10,5,2,${.46*k})`); oc.addColorStop(.35,`rgba(10,5,2,${.22*k})`); oc.addColorStop(1,'rgba(10,5,2,0)'); door.fillStyle=oc; door.fillRect(0,0,2160,2700);
      const ed=door.createLinearGradient(xi-2,0,xi+46,0); ed.addColorStop(0,`rgba(255,196,110,${.42*k})`); ed.addColorStop(1,'rgba(176,106,32,0)'); door.globalCompositeOperation='source-atop'; door.fillStyle=ed; door.fillRect(0,0,xi+60,2700); door.globalCompositeOperation='source-over'; } });
  px(g,()=>{g.drawImage(door.c,0,0); g.drawImage(P.int_left,0,-190);});
  if(k>0){ const xi=540+(540-535*cs)*D/(D+535*sn), m=(535+xi)/2;
    const glow=(mode,r,a)=>{const q=g.createRadialGradient(m,620,8,m,620,r); q.addColorStop(0,`rgba(176,106,32,${a})`); q.addColorStop(.35,`rgba(176,106,32,${a*.42})`); q.addColorStop(1,'rgba(176,106,32,0)'); g.globalCompositeOperation=mode; g.save(); g.translate(m,620); g.scale(.55,1.5); g.translate(-m,-620); g.fillStyle=q; g.fillRect(m-r,620-r,2*r,2*r); g.restore();};
    glow('soft-light',620,.55*k); glow('screen',420,.55*k*.55); g.globalCompositeOperation='source-over'; }
}

let halves, crack;
function buildSeal(){
  let s=11; const r=()=>(s=(s*16807)%2147483647)/2147483647-.5; crack=[]; let drift=0;
  for(let y=-300;y<=300;y+=9+r()*7){ drift=drift*.78+r()*15; crack.push([540+(Math.abs(y)<6?0:drift+r()*4.5),675+y]); }
  halves=[0,1].map(side=>{ const mk=edge=>{const c=cv(2160,2700); c.scale(2,2); c.beginPath(); crack.forEach(p=>c.lineTo(...p)); c.lineTo(side?1080:0,975); c.lineTo(side?1080:0,375); c.closePath(); c.save(); c.clip(); px(c,()=>c.drawImage(P.pie_seal,0,0)); c.restore();
      if(edge){ c.globalCompositeOperation='source-atop'; c.lineJoin='round'; const st=(w,col,dx)=>{c.lineWidth=w;c.strokeStyle=col;c.beginPath();crack.forEach(p=>c.lineTo(p[0]+dx,p[1]));c.stroke();};
        side?(st(9,'rgba(206,92,58,.45)',0),st(3.4,'rgba(236,150,116,.6)',0)):(st(9,'rgba(74,18,8,.5)',0),st(3.4,'rgba(46,10,4,.75)',0)); }
      return c.c;}; return [mk(false),mk(true)]; });
}
function cutPiedra(t){
  const k=ramp(t,11.3,12.1,E.SNAP); if(k<=0){plate(g,'pie_full');return;} plate(g,'pie_base');
  for(const side of [0,1]){ const s=side?1:-1; const place=c=>{c.translate(540+3.5*s*k,675);c.rotate(.055*s*k);c.translate(-540,-675);};
    g.save(); place(g); g.shadowColor=`rgba(38,20,10,${.35*k})`; g.shadowBlur=4*SS*2; g.shadowOffsetY=2*SS; g.drawImage(halves[side][0],0,0,W,H); g.shadowColor='transparent';
    g.globalAlpha=Math.min(1,k*4); g.drawImage(halves[side][1],0,0,W,H); g.restore(); }
}

// ---------- ACT V ----------
function actV(t){
  wall(); const T=(c,col)=>type(c,'Unfold','400 158px "Instrument Serif"',540,635,col,'-0.025em');
  g.globalAlpha=ramp(t,12.35,12.7,E.SETTLE); g.fillStyle=C.vermilion; g.fillRect(516,408,48,14); type(g,'G. STUDIO — SERIES','600 32px Archivo',540,472,C.carbon,'0.16em'); g.globalAlpha=1;
  emboss(g,T,ramp(t,12.25,12.45)*(1-ramp(t,12.6,13.05)),'paper_wall');
  g.globalAlpha=ramp(t,12.45,12.95,E.SETTLE); T(g,C.carbon);
  g.globalAlpha=ramp(t,12.8,13.2,E.SETTLE); type(g,'Wedding invitations that open.','400 38px Archivo',540,755,C.body);
  g.globalAlpha=ramp(t,13.05,13.45,E.SETTLE); g.fillStyle=C.hair; g.fillRect(512,834,56,2); type(g,CUE[CONFIG.END_MODE],'500 34px Archivo',540,895,C.espresso);
  g.globalAlpha=1; const out=ramp(t,14.7,15-1/60,E.BREATH); if(out>0)fill(g,C.wall,out);
}

function render(t){
  g.setTransform(SS,0,0,SS,0,0); g.globalAlpha=1; g.globalCompositeOperation='source-over'; g.shadowColor='transparent';
  const s=t+EPS;
  s<2.6?actI(t): s<5.6?actII(t): s<8.2?actIII(t): s<9.2?cutHamog(t): s<10.2?cutEscolta(t): s<11.2?cutIntramuros(t): s<12.2?cutPiedra(t): actV(t);
}
async function init(cfg={}){
  Object.assign(CONFIG,cfg);
  const F=[['Instrument Serif','InstrumentSerif-400'],['Instrument Serif','InstrumentSerif-400i',400,'italic'],['Archivo','Archivo-400'],['Archivo','Archivo-500',500],['Archivo','Archivo-600',600],['Bodoni Moda','BodoniModa-700',700],
    ['Archivo Narrow','ArchivoNarrow-600',600],['Playfair Display','PlayfairDisplay-400i',400,'italic'],['Space Grotesk','SpaceGrotesk-500',500],['Cormorant Garamond','CormorantGaramond-600',600]];
  await Promise.all(F.map(async([n,f,w=400,s='normal'])=>{const ff=new FontFace(n,`url(/fonts/${f}.ttf)`,{weight:String(w),style:s});document.fonts.add(await ff.load());}));
  await Promise.all(PLATES.map(async n=>{const b=await(await fetch(`/build/plates/${n}.png`)).blob();P[n]=await createImageBitmap(b,{premultiplyAlpha:'default',colorSpaceConversion:'none'});}));
  // one cap-height for all six voices, so only the handwriting changes
  const caps=VOICES.map(v=>{g.font=`${v[3]} 1000px "${v[4]}"`;return g.measureText('H').actualBoundingBoxAscent/1000;});
  CAP=caps.reduce((s,c,i)=>s+c*VOICES[i][5],0)/6; CAP=Math.min(Math.max(CAP,...caps.map(c=>c*96)),...caps.map(c=>c*114)); caps.forEach((c,i)=>vsize.push(Math.min(114,Math.max(96,CAP/c))));
  em1=cv(2160,2700);em2=cv(2160,2700);sheet=cv(2160,1800);blur=cv(2160,2700);door=cv(2160,2700); glInit(); buildSeal();
  return {caps,CAP,vsize,contract:caps.map((c,i)=>c*VOICES[i][5])};
}
async function push(f,fps,url){ render(f/fps); const d=g.getImageData(0,0,2160,2700).data; await fetch(url,{method:'POST',body:d}); }
// names the stretches where nothing moves, so the renderer can repeat the frame it already has
function holdKey(t){ t+=EPS;
  if(t>=.12+1/60&&t<.35)return 'bar'; if(t>=.35&&t<1.8)return 'v'+VOICES.filter(v=>t>=v[0]).length; if(t>=1.8&&t<1.88)return 'v6'; if(t>=2.2&&t<2.6)return 'v6s'; if(t>=2.8&&t<3)return 'rest';
  if(t>=5.6&&t<7.6){const n=RING.filter(r=>t>=r[0]);return t-n[n.length-1][0]>.045?'r'+n.length:null;} if(t>=7.95+1/60&&t<8.2)return 'land'; if(t>=11.2&&t<11.3)return 'seal'; if(t>=12.1+1/60&&t<12.2)return 'broken'; if(t>=13.45+1/60&&t<14.7)return 'hold'; return null; }
