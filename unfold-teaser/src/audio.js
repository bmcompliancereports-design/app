// OfflineAudioContext, 48 kHz stereo, seeded noise: identical bytes every run. stem: 'foley' | 'bed'
async function renderAudio(stem){
  const SR=48000, ac=new OfflineAudioContext(2,SR*15,SR); let s=20260; const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
  const db=d=>Math.pow(10,d/20);
  const mk=(pink)=>{const b=ac.createBuffer(1,SR*4,SR),d=b.getChannelData(0);let p=[0,0,0];for(let i=0;i<d.length;i++){const w=rnd()*2-1;if(pink){p[0]=.99765*p[0]+w*.099;p[1]=.963*p[1]+w*.2965;p[2]=.57*p[2]+w*1.0527;d[i]=(p[0]+p[1]+p[2]+w*.1848)*.22;}else d[i]=w;}return b;};
  const white=[mk(),mk()], pink=[mk(1),mk(1)];
  // grain: sparse fibre crackle used to modulate paper noise
  const fibre=ac.createBuffer(2,SR*2,SR); for(let c=0;c<2;c++){const d=fibre.getChannelData(c);let e=0,k=.999;for(let i=0;i<d.length;i++){if(rnd()<420/SR){e+=.25+rnd()*rnd()*1.6;k=1-1/(SR*(.0012+rnd()*.006));}e*=k;d[i]=.16+Math.min(1.8,e);}}
  const curve=(par,t0,t1,f,n=128)=>{const a=new Float32Array(n);for(let i=0;i<n;i++)a[i]=f(i/(n-1));par.setValueCurveAtTime(a,t0,t1-t0);};
  function noise(t0,t1,{src=white,type='bandpass',f=[1000,1000],Q=1,env,lvl,width=()=>.3,am=null,off=0}){
    for(const ch of [0,1]){ const n=ac.createBufferSource();n.buffer=src[ch];n.loop=true; const q=ac.createBiquadFilter();q.type=type;q.Q.value=Q; const g=ac.createGain();g.gain.value=0; const p=ac.createStereoPanner();
      curve(q.frequency,t0,t1,u=>f[0]*Math.pow(f[1]/f[0],u)); curve(g.gain,t0,t1,u=>Math.max(0,env(u))*db(lvl)); curve(p.pan,t0,t1,u=>(ch?1:-1)*width(u));
      let o=n.connect(q); if(am){const m=ac.createGain();m.gain.value=0;const a=ac.createBufferSource();a.buffer=am;const sp=ac.createChannelSplitter(2);a.connect(sp);sp.connect(m.gain,ch);a.loop=true;a.start(t0,off);o=o.connect(m);}
      o.connect(g).connect(p).connect(ac.destination); n.start(t0,(t0*1.7+ch)%2); n.stop(t1); } }
  const ping=(t,f,dec,lvl,pan=0,type='sine')=>{const o=ac.createOscillator(),g=ac.createGain(),p=ac.createStereoPanner();o.type=type;o.frequency.value=f;p.pan.value=pan;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(db(lvl),t+.0006);g.gain.exponentialRampToValueAtTime(1e-5,t+dec);o.connect(g).connect(p).connect(ac.destination);o.start(t);o.stop(t+dec+.01);};
  const bell=u=>Math.pow(Math.sin(Math.PI*u),2), hit=(a,k)=>u=>(u<a?u/a:Math.exp(-(u-a)*k));
  if(stem==='foley'){
    for(const t of [.35,.67,.97,1.25,1.51,1.8]) noise(t,t+.012,{type:'highpass',f:[2200,2200],Q:.7,env:hit(.04,3.2),lvl:-9.3,width:()=>.15});
    noise(3,3.6,{src:pink,type:'lowpass',f:[800,800],Q:.5,env:bell,lvl:-9,width:()=>.5});
    noise(3.6,4.8,{f:[900,3200],Q:1.4,am:fibre,env:u=>Math.min(1,u/.035)*(Math.exp(-u*3.4)+.10*(1-u))*(1-Math.pow(u,6)),lvl:-3,width:u=>.05+.85*u});
    noise(4.7,5.6,{f:[2600,700],Q:.9,env:u=>Math.min(1,u/.10)*Math.exp(-Math.max(0,u-.1)*4.2)*(1-u),lvl:-7,width:()=>.6});
    noise(4.72,5.5,{f:[2200,1200],Q:1.2,am:fibre,off:.7,env:u=>Math.min(1,u/.08)*Math.exp(-u*5)*(1-u),lvl:-9,width:()=>.7});
    [5.6,5.96,6.24,6.46,6.64,6.84,7.14].forEach((t,i)=>{const v=[1,.96,1.05,1.14,1.1,1,.9][i], L=[0,-1,-1.5,-2,-1.5,-1,-.5][i];
      noise(t,t+.06,{f:[3100*v,1300*v],Q:.8,env:hit(.03,6.5),lvl:-5+L,width:()=>.35});
      noise(t+.004,t+.06,{src:pink,type:'lowpass',f:[420*v,190],Q:.7,env:hit(.06,5),lvl:-3+L,width:()=>.1}); });
    noise(7.6,8.2,{src:pink,f:[420,900],Q:.8,env:u=>bell(Math.pow(u,.7)),lvl:-4,width:()=>.7});
    // damp glass: soft friction with irregular stick-slip
    const slip=ac.createBuffer(2,SR,SR);for(let c=0;c<2;c++){const d=slip.getChannelData(c);let ph=0;for(let i=0;i<SR;i++){ph+=(17+9*Math.sin(i/SR*5.1)+5*Math.sin(i/SR*13))/SR;d[i]=.62+.38*Math.sin(6.283*ph+c*.3);}}
    noise(8.2,9.2,{f:[820,1450],Q:1.6,am:slip,env:u=>Math.min(1,u/.12)*Math.sin(Math.PI*Math.pow(u,.62))*.95+.04*(1-u),lvl:-1.5,width:u=>-.35+.7*u+.25});
    noise(8.2,9.2,{src:pink,type:'lowpass',f:[500,650],Q:.5,env:u=>bell(Math.pow(u,.6)),lvl:-12,width:()=>.3});
    // brass
    [[2130,.07,-12],[3420,.05,-14],[5280,.03,-16],[940,.05,-14]].forEach(([f,d,l])=>ping(9.215,f,d,l,.06)); noise(9.214,9.222,{type:'highpass',f:[3000,3000],Q:.7,env:hit(.05,5),lvl:-6,width:()=>.1});
    noise(9.22,9.95,{f:[1500,1100],Q:3,env:u=>.9*(1-u)*Math.min(1,u*8),lvl:-17,width:()=>.2});
    noise(9.52,10.2,{src:pink,type:'lowpass',f:[210,120],Q:1.1,env:u=>Math.min(1,u/.05)*Math.exp(-u*4.2)*(1-u),lvl:0,width:()=>.15}); ping(9.52,92,.22,-13); ping(9.523,147,.12,-18);
    // dry antique hinge: irregular friction pulses through wooden formants, then air
    {const b=ac.createBuffer(1,SR,SR),d=b.getChannelData(0);let x=0;while(x<.8){const f=lerpHz(x/.8);const i=Math.floor(x*SR),a=(.55+rnd()*.45);for(let k=0;k<60&&i+k<SR;k++)d[i+k]+=a*Math.exp(-k/9)*(k%2?-1:1)*.8+a*Math.exp(-k/16)*.4;x+=1/f*(.86+rnd()*.28);}
     for(const [f,q,l] of [[430,6,8],[870,8,8],[1580,9,5]]){const n=ac.createBufferSource();n.buffer=b;const bq=ac.createBiquadFilter();bq.type='bandpass';bq.frequency.value=f;curve(bq.frequency,10.25,11.05,u=>f*(1+.22*Math.sin(u*2.4)));bq.Q.value=q;const g=ac.createGain();g.gain.value=0;curve(g.gain,10.25,11.05,u=>Math.min(1,u/.04)*Math.exp(-u*2.6)*(1-u)*db(l));const p=ac.createStereoPanner();p.pan.value=.28;n.connect(bq).connect(g).connect(p).connect(ac.destination);n.start(10.25);} }
    noise(10.25,11.2,{src:pink,f:[340,620],Q:.7,env:u=>Math.min(1,u/.15)*Math.pow(1-u,1.4),lvl:-6,width:()=>.6});
    // wax: one brittle click, no tail
    const w=11.375; noise(w,w+.018,{type:'highpass',f:[1700,2600],Q:.8,env:hit(.02,7),lvl:-3,width:()=>.12}); noise(w,w+.03,{src:pink,f:[900,520],Q:1.2,env:hit(.03,7),lvl:2,width:()=>.05}); ping(w,1240,.014,-10); 
  } else {
    const f1=ac.createBiquadFilter(),f2=ac.createBiquadFilter(); for(const [f,q] of [[f1,-5.3],[f2,2.32]]){f.type='lowpass';f.Q.value=q;f.frequency.setValueAtTime(420,7.8);f.frequency.exponentialRampToValueAtTime(1100,11.5);f.frequency.exponentialRampToValueAtTime(380,14.2);} // 24 dB/oct Butterworth pair
    const g=ac.createGain();g.gain.value=0;curve(g.gain,7.8,9.6,u=>.5-.5*Math.cos(Math.PI*u));curve(g.gain,13.3,14.8,u=>Math.pow(.5+.5*Math.cos(Math.PI*u),1.3));
    const lv={146.83:.24,220:.22,293.66:.2,369.99:.17,493.88:.12}; for(const f of [146.83,220,293.66,369.99,493.88]) for(const c of [-1,1]){const o=ac.createOscillator();o.type='triangle';o.frequency.value=f;o.detune.value=3*c;const a=ac.createGain();a.gain.value=lv[f]||.2;const p=ac.createStereoPanner();p.pan.value=.7*c;o.connect(a).connect(p).connect(f1);o.start(7.8);o.stop(14.85);}
    const dk=ac.createGain();dk.gain.value=1;curve(dk.gain,8.2,12.8,u=>{const t=8.2+4.6*u,sm=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};return 1-.36*(1-sm((t-11.6)/1.2));}); dk.gain.setValueAtTime(.64,7.8);
    f1.connect(f2).connect(g).connect(dk).connect(ac.destination);
  }
  const b=await ac.startRendering(), o=new Float32Array(b.length*2),l=b.getChannelData(0),r=b.getChannelData(1);for(let i=0;i<b.length;i++){o[2*i]=l[i];o[2*i+1]=r[i];} return o;
}
function lerpHz(u){return 34+46*Math.sin(Math.PI*Math.min(1,u*1.1))+8*u;}
