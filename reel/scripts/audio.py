"""Re-cuts the music on its beats and synthesises the micro-SFX. Run from reel/."""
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

# --- music: glass_facade.mp3 (120 BPM, downbeats at 2k + 0.059 s) re-cut on its own beats ---
src=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','public/assets/glass_facade.mp3','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2)
# (first frame, source second, gain dB): build, drop on the tear, second drop, breakdown, build, drop, the track's own ending
CUTS=[(0,19.54,6),(150,22.04,0),(1110,40.04,0),(1260,38.04,3),(1350,18.04,6),(1590,50.04,0),(1650,52.04,0),(1920,None,0)]
X=int(.012*SR); PRE=int(.006*SR); m=np.zeros((N+SR,2))
for (a,at,g),(b,_,_) in zip(CUTS,CUTS[1:]):
    i=max(0,a*F-PRE-X); j=b*F-PRE; k=int((at+.019)*SR)+i-a*F; x=src[k:k+j-i]*db(g)
    e=np.ones(len(x)); e[:X]=np.sin(np.linspace(0,np.pi/2,X))**2; e[-X:]=np.cos(np.linspace(0,np.pi/2,X))**2; m[i:i+len(x)]+=x*e[:,None]
m=m[:N]; m[-F*36:]*=np.linspace(1,0,F*36)[:,None]
def under(x): return rms(np.concatenate([x[i*hop:(i+1)*hop].mean(1) for i in np.where(speech)[0]]))
s=np.clip(np.convolve(np.pad(speech.astype(float),30,'edge'),np.hanning(31)/np.hanning(31).sum(),'same')[30:-30]*1.5,0,1)
m*=db(np.interp(np.arange(N)/F,np.arange(1920),4*(1-s)))[:,None]
m*=db(-12)*VO/under(m)
save('music',m)
print('VO rms dBFS %.1f | music under speech %.1f dB rel VO | peak %.2f'%(20*np.log10(VO),20*np.log10(under(m)/VO),np.abs(m).max()))
mo=m.mean(1); print('quarter-second level at section starts', [(a,round(20*np.log10(rms(mo[a*F:a*F+SR//4])/VO),1)) for a,_,_ in CUTS[:-1]])
print('peak VO+music %.2f'%np.abs(vo+mo).max())
