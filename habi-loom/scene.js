/* Draws the loom. One shader, two views: the cloth seen flat, and the weaver's seat. */
window.Loom = (() => {
'use strict';
const FS = `#version 300 es
precision highp float;precision highp sampler2D;out vec4 O;uniform vec2 R;uniform vec2 S;uniform float P,M,U,K,Q;uniform sampler2D D,C;uniform vec2 A;uniform vec4 B;uniform float X,Y;
const vec3 PAL[8]=vec3[8](vec3(.957,.937,.902),vec3(.102,.153,.267),vec3(.549,.204,.169),vec3(.914,.875,.788),vec3(.788,.541,.169),vec3(.36,.42,.22),vec3(.60,.585,.54),vec3(.27,.40,.68));
float h1(float n){return fract(sin(n*127.1)*43758.5453);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
vec4 dr(ivec2 c){return texelFetch(D,ivec2(clamp(c.x,0,int(S.x)-1),clamp(c.y,0,int(S.y)-1)),0);}
vec3 pal(float v){return PAL[int(v*255./28.+.5)];}
// one spun thread: along, across(-.5..5), id
vec4 thr(float al,float ac,float id,vec3 c,float wd){float w=wd*(.46+.05*sin(al*.9+id*4.)+.04*(vn(vec2(al*.5,id*3.))-.5)),d=ac/w;if(abs(d)>1.)return vec4(0);float s=sqrt(1.-d*d);
 float tw=sin(6.2831*(al*1.35+d*.42)),fb=vn(vec2(al*9.+d*6.,id*11.+d*7.-al*3.));c*=.93+.14*h1(id+3.);c+=.05*(1.-dot(c,vec3(.33)));
 vec3 q=c*(.30+.78*s)*(.90+.13*tw*s)*(.84+.30*fb);q+=.07*pow(max(0.,s-abs(d+.35)),3.)*vec3(1.,.95,.85);return vec4(q,1);}
vec3 bgc;
vec4 cloth(vec2 u,float px){ // u in threads; y grows as weaving goes on
 if(u.x<0.||u.x>=S.x)return vec4(0);vec2 f=fract(u)-.5;ivec2 c=ivec2(floor(u));float row=floor(u.y);vec4 t=dr(c);
 float cur=P-row;bool wov=u.y>=0.&&cur>0.;if(cur<1.&&wov){float dir=mod(row,2.);float x=u.x/S.x;wov=(dir<.5?x:1.-x)<cur;}
 vec3 wc=pal(t.b);if(!wov){float k=smoothstep(.55,.12,px);vec4 w=thr(u.y,f.x,float(c.x),wc,.62);w.rgb*=.92+.16*mod(float(c.x),2.);float cov=.56;return vec4(mix(wc*.8,w.rgb,k),mix(cov,w.a,k));}
 bool up=t.r>.5;vec3 fc=pal(t.g);
 vec4 hi,lo;float e=1.;
 if(up){hi=thr(u.x,f.y,row,fc,1.04);lo=thr(u.y,f.x,float(c.x),wc,1.);if(dr(c+ivec2(-1,0)).r<.5)e*=smoothstep(-.62,-.12,f.x);if(dr(c+ivec2(1,0)).r<.5)e*=smoothstep(.62,.12,f.x);}
 else{hi=thr(u.y,f.x,float(c.x),wc,1.04);lo=thr(u.x,f.y,row,fc,1.);if(dr(c+ivec2(0,-1)).r>.5)e*=smoothstep(-.62,-.12,f.y);if(dr(c+ivec2(0,1)).r>.5)e*=smoothstep(.62,.12,f.y);}
 vec3 q=hi.a>.5?hi.rgb*(.55+.45*e):(lo.a>.5?lo.rgb*.42:vec3(.05,.05,.07));
 vec3 m=texture(C,(u)/S).rgb*.86;float k=smoothstep(.62,.2,px);return vec4(mix(m,q,k),1);}
float shut(vec2 p){p=abs(p);return p.y-.5*(1.-pow(min(p.x,1.),2.6));}
void main(){vec2 g=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);vec3 col;float al=0.;
 if(M<.5){ // seen flat: the wrapping cloth and the admit card
  col=PAL[0];vec2 u=vec2((g.x-B.x)/B.z,(g.y-B.y)/B.z+P);float px=1./B.z;vec4 q=cloth(u,px);
  float sx=min(u.x,S.x-u.x)*B.z,sh=(u.y<P&&u.x>S.x)?exp(-(u.x-S.x)*B.z/(9.*K)):0.;col*=1.-.20*sh;if(q.a>0.&&u.y<P+B.w)col=mix(col,q.rgb*(1.02-.10*(g.x-B.x)/(S.x*B.z)),q.a);
 }else{
  col=vec3(.045,.062,.105);vec2 q=(g-R*vec2(.5,B.x))/R.y;q.x*=1.;float F=B.y;vec3 d=normalize(vec3(q.x,-q.y,F));float ti=B.z;d.yz=mat2(cos(ti),sin(ti),-sin(ti),cos(ti))*d.yz;
  float cw=B.w;vec3 o=vec3(0,1.,0);float zf=A.x;
  if(d.y<-.0005){float t=-o.y/d.y;vec3 p=o+d*t;float ce=cw/S.x;vec2 u=vec2(p.x/ce+S.x*.5,P+(p.z-zf)/ce);vec2 dx=dFdx(u),dy=dFdy(u);float px=max(length(dx),length(dy)*.6);float far=exp(-max(0.,p.z-zf)*.55);
   float shd=1.;if(p.z>zf){float od=mod(floor(u.x),2.)*2.-1.;shd=.8+.25*od;}
   vec4 k=cloth(u,min(px,1.));if(X>0.){float n=step(X,u.y)*step(u.y,X+12.);k.rgb*=mix(1.,mix(.64,1.35,n),Y);}float lit=exp(-pow(length(vec2(p.x*.75,(p.z-zf*.93)*1.0)),2.)*.55);vec3 lc=vec3(1.,.93,.81);
   if(p.z<zf+7.)col=mix(col,mix(k.rgb,k.rgb*lc,.8)*(.42+.80*lit)*shd*far,k.a*far);
   // shuttle
   float sx=A.y*cw*.62;vec2 s=(p.xz-vec2(sx,zf+.05+ce*3.))/vec2(cw*.155,cw*.052);float e=shut(s);vec2 s2=(p.xz-vec2(sx+.02,zf+.02))/vec2(cw*.165,cw*.066);if(shut(s2)<0.)col*=.45;
   if(e<0.){float r=vn(vec2(s.x*3.,s.y*26.));col=vec3(.50,.31,.17)*(.55+.55*r)*(.75+.8*smoothstep(0.,-.45,e))*lc;vec2 h=s/vec2(.52,.42);if(shut(h)<0.){col=vec3(.09,.05,.03);if(abs(s.y)<.15&&abs(s.x)<.42)col=PAL[int(Q+.5)]*(.55+.5*sin(s.x*120.)*.25+.3)*lc*(.6+.4*cos(s.y*9.));}}}
  // reed: the comb that beats each row home
  float zr=zf+U;float t2=zr/d.z;vec3 r=o+d*t2;if(d.z>0.&&abs(r.x)<cw*.60&&r.y>0.&&r.y<.31){float fx=fract(r.x/(cw/S.x*2.)),pw=fwidth(r.x/(cw/S.x*2.));float dn=smoothstep(.3+pw,.3-pw,abs(fx-.5));vec3 l=vec3(.42,.30,.19)*(.55+.5*exp(-r.x*r.x*.9));if(r.y>.25||abs(r.x)>cw*.575){float wd=vn(vec2(r.x*4.,r.y*70.));col=l*(.7+.6*wd)*(r.y>.25?(.65+.6*smoothstep(.25,.31,r.y)):1.);}else col=mix(col,l*.55,dn*.62);}
 }
 col+=(h2(g)-.5)*.012;O=vec4(col,1);}`;
const RGB = [[244, 239, 230], [26, 39, 68], [140, 52, 43], [233, 223, 201], [201, 138, 43], [92, 107, 56], [153, 149, 138], [69, 102, 173]];
function open(cv) {
  const g = cv.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); if (!g) return null;
  const p = g.createProgram(), sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS) && !g.isContextLost()) console.error(g.getShaderInfoLog(o)); g.attachShader(p, o); };
  sh(g.VERTEX_SHADER, `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0,1);}`); sh(g.FRAGMENT_SHADER, FS); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return null; g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  const at = {}, u = n => at[n] === undefined ? (at[n] = g.getUniformLocation(p, n)) : at[n], tex = [g.createTexture(), g.createTexture()], an = g.getExtension('EXT_texture_filter_anisotropic');
  const load = (i, d, data, lin) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, tex[i]); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, d.W, d.H, 0, g.RGBA, g.UNSIGNED_BYTE, data); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, lin ? g.LINEAR : g.NEAREST); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, lin ? g.LINEAR_MIPMAP_LINEAR : g.NEAREST); if (lin) { g.generateMipmap(g.TEXTURE_2D); if (an) g.texParameterf(g.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); } };
  return {
    cloth(d) { load(0, d, d.D); load(1, d, flat(d), true); g.uniform1i(u('D'), 0); g.uniform1i(u('C'), 1); g.uniform2f(u('S'), d.W, d.H); },
    draw(o) { g.viewport(0, 0, cv.width, cv.height); g.uniform2f(u('R'), cv.width, cv.height); for (const k in o) { const v = o[k]; v.length ? g['uniform' + v.length + 'f'](u(k), ...v) : g.uniform1f(u(k), v); } g.drawArrays(g.TRIANGLES, 0, 3); },
    lost: () => g.isContextLost(),
    close() { const e = g.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); }
  };
}
function flat(d) { const c = new Uint8Array(d.D.length); for (let i = 0; i < d.W * d.H; i++) { const q = RGB[Math.round((d.D[i * 4] ? d.D[i * 4 + 1] : d.D[i * 4 + 2]) / Draft.STEP)]; c[i * 4] = q[0]; c[i * 4 + 1] = q[1]; c[i * 4 + 2] = q[2]; c[i * 4 + 3] = 255; } return c; }
/* A flat picture of a draft, th device pixels per thread. Falls back to plain squares without WebGL. */
function plate(d, w, h, th) {
  const out = document.createElement('canvas'); out.width = w; out.height = h; const x = out.getContext('2d'), c = document.createElement('canvas'); c.width = w; c.height = h; const L = open(c);
  if (L) { L.cloth(d); L.draw({ M: 0, P: d.H, K: 1, B: [Math.round((w - d.W * th) / 2), h - 1e-3 + 0, th, 9], X: 0 }); x.drawImage(c, 0, 0); L.close(); return out; }
  const s = document.createElement('canvas'); s.width = d.W; s.height = d.H; s.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(flat(d)), d.W, d.H), 0, 0); x.imageSmoothingEnabled = false; x.drawImage(s, (w - d.W * th) / 2, h - d.H * th, d.W * th, d.H * th); return out;
}
return { open, plate, flat, RGB };
})();
