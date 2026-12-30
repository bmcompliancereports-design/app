import cv2,numpy as np,json
from scipy.ndimage import gaussian_filter1d as G
q=np.load('q3s.npy');T=[]
for n in range(46,102):
    im=cv2.imread(f'f3/{n:03d}.png').astype(np.float32);k=im[...,1]-np.maximum(im[...,0],im[...,2])
    M=cv2.getPerspectiveTransform(np.float32(q[n-1]),np.float32([[0,0],[390,0],[390,873],[0,873]]));d=cv2.warpPerspective(k,M,(390,873))
    s=(d<45).astype(np.uint8);s[:,:6]=0;s=s[290:480,:385]
    s=cv2.morphologyEx(s,cv2.MORPH_OPEN,np.ones((5,5)));ys,xs=np.where(s)
    if len(xs)<60:T.append((np.nan,np.nan));continue
    x=np.percentile(xs,.6);y=ys[xs<=xs.min()+14].mean();T.append((x+12,y+290))
T=np.array(T);ok=~np.isnan(T[:,0]);N=np.arange(46,102);print(np.c_[N,T].round(0).astype(object)[::4].tolist())
k=np.arange(120);idx=49+k*.4;sx,sy=[np.interp(idx,N[ok],G(T[ok,i],1.3)) for i in(0,1)]
i0=0;u=np.clip((sx-sx.min())/(sx.max()-sx.min()),0,1);u=np.maximum.accumulate(np.where(np.arange(120)>=np.argmin(sx),u,0));pp=.03+.85*u
json.dump(dict(idx=idx.tolist(),px=sx.tolist(),py=sy.tolist(),p=pp.tolist()),open('tmap.json','w'));print(sx[::15].round(),sy[::15].round(),pp[::15].round(2))
