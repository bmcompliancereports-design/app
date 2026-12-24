"""Synthesises the bed and micro-SFX. No samples, no licences. Run from reel/."""
import subprocess, wave, numpy as np
SR=48000; F=SR//60; N=1920*F
r=np.random.default_rng(7)
def db(x): return 10**(x/20)
def rms(x): return np.sqrt(np.mean(x**2))
def save(name,x):
    x=np.asarray(x); x=np.stack([x,x],1) if x.ndim==1 else x
    with wave.open(f'public/sfx/{name}.wav','wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes())
def band(n,lo,hi):
    s=np.fft.rfft(r.normal(size=n)); f=np.fft.rfftfreq(n,1/SR)
    s*=1/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4); x=np.fft.irfft(s,n); return x/np.abs(x).max()
def t(sec): return np.arange(int(sec*SR))/SR
def fade(x,a=.003,b=.02):
    e=np.ones(len(x)); A=int(a*SR);B=int(b*SR); e[:A]=np.linspace(0,1,A); e[-B:]*=np.linspace(1,0,B); return x*e

vo=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','public/assets/vo_backwards_30s.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
vo=np.pad(vo,(0,max(0,N-len(vo))))[:N]
hop=F; env=np.array([rms(vo[i*hop:(i+1)*hop]) for i in range(1920)])
speech=env>env.max()*.06; VO=rms(np.concatenate([vo[i*hop:(i+1)*hop] for i in np.where(speech)[0]]))

# --- micro SFX, each normalised so its loudest 100 ms sits 22 dB (or more) under the VO ---
def level(x,under):
    w=int(.1*SR); y=np.pad(x,(0,max(0,w-len(x))))
    m=np.sqrt(np.convolve(y**2,np.ones(w)/w,'valid').max()); return x*(VO*db(-under)/m)
T=t(.42); tear=band(len(T),900,9000)*np.exp(-T*7)*(.45+.55*(r.random(len(T)//160+1).repeat(160)[:len(T)]))+.5*band(len(T),250,1400)*np.exp(-((T-.16)/.1)**2)
T=t(.26); scrape=band(len(T),500,3800)*np.sin(np.pi*T/T[-1])**1.5*(.6+.4*np.sin(2*np.pi*38*T))
T=t(.3); settle=band(len(T),180,2600)*np.exp(-T*22)+.6*np.sin(2*np.pi*92*T)*np.exp(-T*30)
T=t(.09); sh=band(len(T),1800,11000); shutter=sh*np.exp(-T*160)+.7*sh*np.where(T>.032,np.exp(-(T-.032)*190),0)
T=t(1.1); ph=2*np.pi*np.cumsum(38+46*np.exp(-T*5))/SR; subdrop=np.tanh(1.6*np.sin(ph))*np.exp(-T*2.6)
T=t(.34); wet=band(len(T),260,1900)*np.exp(-T*16)
for k in range(5):
    a=int((.02+.05*k+.01*r.random())*SR); q=t(.05); f0=420+260*r.random(); b=np.sin(2*np.pi*np.cumsum(f0*(1+6*q))/SR)*np.exp(-q*70); wet[a:a+len(q)]+=.5*b[:len(wet)-a]
T=t(.045); typ=band(len(T),1200,7000)*np.exp(-T*190)+.5*np.sin(2*np.pi*210*T)*np.exp(-T*120)
for n,x,u in [('type',typ,24),('tear',tear,22),('scrape',scrape,24),('settle',settle,22),('shutter',shutter,22),('subdrop',subdrop,22),('wet',wet,23)]: save(n,fade(level(x,u)))

# --- bed: felt pulses, brushed ticks and a low chord ---
L=np.zeros(N+SR*3); R=np.zeros_like(L); perc=[]
def put(fr,x,g=1,pan=0):
    i=int(fr*F); L[i:i+len(x)]+=x*g*(1-max(0,pan)); R[i:i+len(x)]+=x*g*(1+min(0,pan)); 
def felt(f0,d=1.1):
    q=t(d); return fade((np.sin(2*np.pi*f0*q)+.35*np.sin(4*np.pi*f0*q)*np.exp(-q*5)+.12*np.sin(6*np.pi*f0*q)*np.exp(-q*9))*np.exp(-q*3.4),.004,.05)
def thump(f0=54):
    q=t(.38); return np.sin(2*np.pi*np.cumsum(f0+58*np.exp(-q*34))/SR)*np.exp(-q*10)
def tick(d=.05): q=t(d); return band(len(q),3500,12000)*np.exp(-q*95)
def wood(): q=t(.12); return (np.sin(2*np.pi*640*q)+.5*np.sin(2*np.pi*1130*q))*np.exp(-q*55)
hz=lambda m:440*2**((m-69)/12)
# 60-frame bar grid at 0/30/60... keeps most cuts on a pulse
prog={0:[45,52,57,60],105:[41,48,57,64],240:[48,55,60,64],360:[43,50,59,62],480:[45,52,57,64],600:[41,48,57,60],720:[48,55,64,67],840:[43,50,59,62],960:[41,48,57,64],1080:[45,52,60,64],1230:[41,48,55,60],1350:[43,50,55,62],1512:[41,48,57,60,64],1640:[48,55,60,64],1770:[45,52,57,60,64]}
ks=sorted(prog)
def chord(fr): return prog[[k for k in ks if k<=fr][-1]]
for fr in range(0,1080,30):
    c=chord(fr)
    if fr%60==0: put(fr,thump(),.62)
    put(fr+15,tick(),.10,.3)
    if fr%60==30: put(fr,wood(),.13,-.3)
    if fr>=120: put(fr,felt(hz(c[(fr//30)%len(c)]+12)),.17,.25*(-1)**(fr//30))
for h in (105,158): put(h,thump(48),.7)
for i in range(6):
    put(1080+25*i,thump(60+3*i),.75); put(1080+25*i,wood(),.26,.4*(-1)**i); put(1080+25*i+12.5,tick(),.13); put(1080+25*i,felt(hz(prog[1080][i%4]+12)),.2)
for fr in (1230,1290,1350,1410,1470): put(fr,felt(hz(chord(fr)[0]+12),2),.2)
for k,m in enumerate([60,64,67,72,76]): put(1512+4*k,felt(hz(m),2.4),.2)
for fr in range(1572,1770,30):
    c=chord(fr); put(fr,felt(hz(c[(fr//30)%len(c)]+12)),.17); 
    if (fr-1512)%60==0: put(fr,thump(),.5)
for k,m in enumerate([57,60,64,69,72]): put(1770+6*k,felt(hz(m),2.4),.2)
put(1770,thump(48),.7)
tt=np.arange(len(L))/SR
for i,k in enumerate(ks):
    e=ks[i+1] if i+1<len(ks) else 1920
    a,b=int(k*F),int(e*F); x=min(int(.35*SR),(b-a)//3); g=np.zeros(len(L)); b2=min(len(L),b+x)
    g[a:b2]=1; g[a:a+x]=np.sin(np.linspace(0,np.pi/2,x))**2; g[b2-x:b2]=np.cos(np.linspace(0,np.pi/2,x))**2
    for m in prog[k]:
        f0=hz(m); L+=g*.035*np.sin(2*np.pi*f0*1.0015*tt); R+=g*.035*np.sin(2*np.pi*f0*.9985*tt)
bed=np.stack([L,R],1)[:N]
# air under the obsidian reset, swell into 1512, resolve at 1920
fr=np.arange(N)/F
auto=np.interp(fr,[0,20,1229,1231,1420,1505,1514,1600,1769,1771,1850,1919],[0,1,1,.55,.6,1.35,1.8,1.1,1.1,1.25,.8,0])
bed*=auto[:,None]
def under(x): # speech-weighted level of the bed
    return rms(np.concatenate([x[i*hop:(i+1)*hop].mean(1) for i in np.where(speech)[0]]))
bed*=VO/under(bed)
s=np.convolve(np.pad(speech.astype(float),30,'edge'),np.hanning(31)/np.hanning(31).sum(),'same')[30:-30]
duck=np.interp(fr,np.arange(1920),-18*np.clip(s*1.5,0,1)-9*(1-np.clip(s*1.5,0,1)))
bed*=db(duck)[:,None]
bed*=db(-18)*VO/under(bed)
save('bed',bed)
print('VO rms dBFS %.1f | bed under speech %.1f dB rel VO | peak %.2f'%(20*np.log10(VO),20*np.log10(under(bed)/VO),np.abs(bed).max()))
