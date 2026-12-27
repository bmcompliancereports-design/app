"""Foley sits at its designed absolute level; the bed is solved so the mix integrates to -14.0 LUFS, then a look-ahead true-peak limiter, 24-bit WAV."""
import numpy as np,subprocess,re,os,wave
from scipy.signal import resample_poly
from scipy.ndimage import minimum_filter1d,uniform_filter1d
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','build','audio'); L=lambda n:np.fromfile(f'{R}/{n}.f32',np.float32).reshape(-1,2).astype(float)
foley,bed=L('foley'),L('bed'); OUT=f'{R}/unfold-teaser-audio-48k24.wav'
def write(x):
    q=np.clip(np.rint(x*8388607),-8388608,8388607).astype('<i4'); b=q.reshape(-1).view(np.uint8).reshape(-1,4)[:,:3].tobytes()
    w=wave.open(OUT,'wb'); w.setnchannels(2); w.setsampwidth(3); w.setframerate(48000); w.writeframes(b); w.close()
def meas():
    o=subprocess.run(['ffmpeg','-hide_banner','-i',OUT,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr.split('Summary')[-1]
    return float(re.search(r'I:\s+(-?[\d.]+) LUFS',o)[1]),float(re.search(r'Peak:\s+(-?[\d.]+)',o)[1])
def limit(x,ceil=10**(-1.3/20)):
    pk=np.abs(resample_poly(x,4,1,axis=0)).max(1).reshape(-1,4).max(1); g=np.minimum(1,ceil/np.maximum(pk,1e-9)); n=385
    return x*uniform_filter1d(minimum_filter1d(g,n),n)[:,None],g.min()
bg=1.
for _ in range(12):
    y,red=limit(foley+bed*bg); write(y); I,tp=meas()
    if abs(I+14)<.05: break
    bg*=10**((-14-I)/20)
print(f'I={I} LUFS  TP={tp} dBTP  bed gain={20*np.log10(bg):.2f} dB  max limiting={20*np.log10(red):.2f} dB  samples={len(y)}')
db=lambda v:20*np.log10(v+1e-9)
for n,a,b in [('tick',.35,.362),('breath',3,3.6),('unfold',3.6,4.0),('flap',4.7,5.1),('flick1',5.6,5.66),('flick4',6.46,6.52),('settle',7.6,8.2),('glass',8.3,8.9),('brass',9.21,9.24),('timber',9.52,9.8),('hinge',10.25,10.7),('wax',11.375,11.4)]:
    i,j=int(a*48000),int(b*48000); print(f'{n:7s} foley rms {db(np.sqrt((foley[i:j]**2).mean())):6.1f} pk {db(np.abs(foley[i:j]).max()):6.1f} | bed rms {db(np.sqrt(((bed[i:j]*bg)**2).mean())):6.1f}')
print('silent after 14.85 s:',np.abs(y[int(14.85*48000):]).max()==0)
