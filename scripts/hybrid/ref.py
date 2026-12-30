import sys;sys.argv=['x','none']
import cv2,numpy as np,hybrid as h
R='/home/user/app/assets/live/refs/';import os;os.makedirs(R,exist_ok=True)
G=np.float32([64,177,0])   # chroma green, BGR
g=np.zeros((2078,928,3),np.uint8);g[:]=G
h.chat=lambda f:g.astype(np.float32);h.scrim=lambda i,f,k,o=1.:i
for f in(745,770,800,830):cv2.imwrite(f'au/r{f}.png',np.clip(h.shot1(f),0,255).astype(np.uint8))
g3=G[None,None]
def skin(img):
    R=img[...,2].astype(np.float32);B=img[...,0].astype(np.float32);Gg=img[...,1].astype(np.float32);return R,Gg,B
# A: phone lying on the table
M=h.persp(h.GL,h.Q1)@h.TX;H_,W_=h.P1.shape[:2]
m=cv2.warpPerspective(h.DM,M,(W_,H_),flags=1)[...,None]/255.;hd=h.hz['h1'];hd=cv2.resize(hd,(W_,H_)).astype(np.float32)[...,None]/255.
hs=np.roll(np.roll(cv2.GaussianBlur(hd[...,0],(0,0),14),-8,1),10,0)[...,None]
ui=g3*(1-.35*hs);A=h.P1*(1-m*(1-hd))+ui*m*(1-hd);A=np.clip(A,0,255).astype(np.uint8);cv2.imwrite(R+'scene1_start.png',cv2.resize(A[:, :],(1080,1920),interpolation=cv2.INTER_AREA))
# B: held in two hands; the translucent case rim becomes the bare silver phone edge
B=cv2.imread('au/r745.png');f=B.astype(np.float32);gm=((f[...,1]>120)&(f[...,2]<90)&(f[...,0]<110)).astype(np.uint8);cv2.imwrite('au/gm.png',gm*255)
cv2.imwrite('au/bz.png',np.hstack([cv2.resize(B[y:y+260,x:x+260],(640,640),interpolation=3) for x,y in((490,440),(700,440),(360,960),(640,560))]))
import inspect
s=inspect.getsource(h.shot1).replace("return scrim(over(img,ui,m*(1-h[...,None])),f,'top')","return over(img,ui,m*(1-h[...,None])),h,m[...,0]")
ns=h.__dict__;exec(s.replace('def shot1','def shot1x'),ns)
im,hd,m=ns['shot1x'](745);el=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n));mb=(m>.5).astype(np.uint8)
d=cv2.distanceTransform(1-mb,cv2.DIST_L2,5)     # px outside the display
bez=np.clip(7.2-d,0,1)*(d>0);rim=np.clip(d-6.4,0,1)*np.clip(18.5-d,0,1);prof=np.exp(-((d-10.5)/3.)**2)*115+92*np.exp(-((d-14.5)/4.5)**2)+28
gy,gx=np.mgrid[:1920,:1080];lit=np.clip(1.18-.55*((gx-380)/520.)-.12*((gy-450)/700.),.5,1.2)
col=(prof*lit)[...,None]*np.float32([.93,.97,1.]);w=(rim*(1-np.clip(hd*1.0,0,1)))[...,None];w*=(gm[...,None]*0+1)
im=im*(1-w)+col*w;bw=(bez*(1-hd))[...,None];im=im*(1-bw)+np.float32([13,13,13])*bw
im=np.clip(im,0,255).astype(np.uint8);cv2.imwrite(R+'scene2_and_3_start.png',im)
cv2.imwrite('au/bz.png',np.hstack([cv2.resize(im[y:y+260,x:x+260],(640,640),interpolation=3) for x,y in((490,440),(700,440),(360,960),(640,560),(620,980))]))
