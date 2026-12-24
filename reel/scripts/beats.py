# Beat grid of the music: onset envelope, tempo + phase fit, per-beat strength.
import numpy as np
sr=22050;x=np.fromfile('out/gf.raw','<f4');H=110;N=1024
fr=np.lib.stride_tricks.sliding_window_view(np.pad(x,N//2),N)[::H]*np.hanning(N)
M=np.abs(np.fft.rfft(fr,axis=1));fq=np.fft.rfftfreq(N,1/sr)
def flux(lo,hi):
    L=np.log1p(30*M[:,(fq>=lo)&(fq<hi)]);d=np.maximum(np.diff(L,axis=0,prepend=L[:1]),0).sum(1);return d/d.max()
full=flux(30,9000);low=flux(30,160);T=H/sr;t=np.arange(len(full))*T
o=full+low;o=np.maximum(o-np.convolve(o,np.ones(81)/81,'same'),0)
best=[]
for b in np.arange(60,180,.05):
    p=60/b;k=np.exp(-2j*np.pi*t/p);best.append((abs((o*k).sum()),b,(-np.angle((o*k).sum())/(2*np.pi)*p)%p))
best.sort(reverse=True);seen=[]
for s,b,ph in best:
    if all(abs(b-q)>1 for q,*_ in seen): seen.append((b,ph,s))
    if len(seen)>5:break
for q in seen:print('bpm %.2f phase %.3f score %.1f'%q)
r=np.sqrt(np.convolve(x**2,np.ones(sr//2)/(sr//2),'same'))[::sr//2];print('rms/0.5s dB',np.round(20*np.log10(r+1e-6)).astype(int).tolist())
pk=[i for i in range(3,len(o)-3) if o[i]==o[i-3:i+4].max() and o[i]>.25*np.percentile(o,99.5)]
print('onsets',[(round(float(t[i]),2),round(float(o[i]),2),round(float(low[i]),2)) for i in pk][-70:])
