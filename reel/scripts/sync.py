# Measures every hard cut in the finished picture against the nearest drum onset in the music, in ms.
import numpy as np
v=np.fromfile('out/v.raw',np.uint8).reshape(-1,96*54).astype(float);d=np.r_[0,np.abs(np.diff(v,axis=0)).mean(1)]
x=np.fromfile('out/m.raw','<f4');h=48;fr=np.lib.stride_tricks.sliding_window_view(np.pad(x,(512,0)),512)[::h]*np.hanning(512)
L=np.log1p(200*np.abs(np.fft.rfft(fr,axis=1)));o=np.maximum(L[3:]-L[:-3],0).sum(1);t=(np.arange(len(o))+3)*h/24000-.004
for c in (210,270,330,360,510,540,675,720,960,1035,1110,1132,1155,1170,1200,1230,1260,1395,1530,1590,1770):
    w=np.abs(t-c/60)<.06;i=np.where(w)[0][o[w].argmax()];print(c,'picture diff %.1f'%d[c],'| drum %+.0f ms'%((t[i]-c/60)*1000),'| strength %.1fx'%(o[i]/np.median(o)))
