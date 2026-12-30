"""Lays the four foley sounds over the untouched master. No generation."""
import wave, os, numpy as np
H=os.path.dirname(os.path.abspath(__file__)); SR=48000
def rd(p):
    w=wave.open(p); assert w.getframerate()==SR
    return np.frombuffer(w.readframes(-1),np.int16).reshape(-1,2)/32768
db=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
m=rd(f'{H}/../audio_master.wav'); out=m.copy()
# name, start frame (60 fps), last frame, target level of the sound in dB RMS
for n,f0,f1,t in [('thread-slack',498,528,-30),('cord-pull',1439,1557,-34),
                  ('knot-release',1560,1588,-23),('loom-weave',1589,1709,-25)]:
    a=rd(f'{H}/{n}.wav'); e=np.abs(a).max(1); on=np.argmax(e>e.max()*10**(-30/20))
    a=a[on:on+(f1-f0)*800].copy(); k=480; r=np.linspace(0,1,k)[:,None]
    e=np.abs(a).max(1); act=a[e>e.max()*.1]; a*=10**((t-db(act))/20); a[:k]*=r; a[-k:]*=r[::-1]
    s=f0*800; out[s:s+len(a)]+=a
    print(f'{n:13s} f{f0}-{f0+len(a)//800} sound {db(a):.1f} dB, master there {db(m[s:s+len(a)]):.1f} dB')
print('peak before/after',round(20*np.log10(abs(m).max()),2),round(20*np.log10(abs(out).max()),2))
w=wave.open(f'{H}/../audio_final.wav','wb'); w.setparams((2,2,SR,0,'NONE',''))
w.writeframes((np.clip(out,-1,1)*32767).round().astype(np.int16).tobytes()); w.close()
