import cv2,numpy as np,glob,json
from gs import G
F=sorted(glob.glob('src/*.png'));Q=G(np.load('quad.npy'),1.6,axis=0);np.save('quad_s.npy',Q.astype(np.float32))
W,H=1000,2150;T=np.float32([[0,0],[W,0],[W,H],[0,H]]);tips=[];show=[]
for i,f in enumerate(F):
    im=cv2.imread(f);M=cv2.getPerspectiveTransform(np.float32(Q[i]),T);r=cv2.warpPerspective(im,M,(W,H),flags=1)
    s=(r[...,2]>95)&(r[...,2].astype(int)-r[...,0]>25);s=cv2.morphologyEx(s.astype(np.uint8),cv2.MORPH_OPEN,np.ones((9,9)))
    s[:, :60]=0;z=s[700:1200];n,l,st,_=cv2.connectedComponentsWithStats(z);k=1+st[1:,4].argmax();ys,xs=np.where(l==k);x0=xs.min();yy=ys[xs<x0+12].mean()+700;tips.append((x0,yy))
    if i in(2,14,26,38,50,62,69):
        cv2.circle(r,(int(x0),int(yy)),14,(0,255,0),-1);show.append(cv2.resize(r,(300,645)))
tips=np.array(tips);np.save('tips.npy',tips);print(tips[::3].round().tolist());cv2.imwrite('tip.jpg',np.hstack(show))
