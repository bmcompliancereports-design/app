import numpy as np,json
from gs import G
from gs import G
sp=np.r_[np.full(30,1.32/28),np.full(130,1.5/92)];sp=G(sp,5)[:120];t=np.r_[0,np.cumsum(sp)][:120];t=2.0+t/t[-1]*2.85
idx=(t-1.9167)*24;tp=np.load('tips.npy').astype(float);tp=G(tp,1.2);k=np.arange(len(tp))
tx=np.interp(idx,k,tp[:,0]);ty=np.interp(idx,k,tp[:,1])
# glass (1000x2150) -> page (390x873): display rect 36..964, 36..2114
S=390/928;px=(tx+42-36)*S;py=(ty+6-36)*S
i0=int(np.argmin(px));u=np.clip((px-px[i0])/(px[-1]-px[i0]),0,1);u[:i0]=0
p=.04+.84*u**1.05
json.dump(dict(idx=idx.tolist(),px=px.tolist(),py=py.tolist(),p=p.tolist()),open('tmap.json','w'));print(i0,idx[[0,28,60,119]],px[::15].round(),py[::15].round(),p[::15].round(2))
