"""Masks that tell the shader which original pixels are what. Made only from the covers' own colours."""
import cv2,numpy as np
U='../assets/covers-original/';O='../public/seven/art/'
def rd(n,w=876):
    a=cv2.imread(U+n+'.jpg');return cv2.resize(a,(w,round(a.shape[0]*w/a.shape[1])),interpolation=cv2.INTER_AREA)
def out(n,r,g,b):cv2.imwrite(O+'mask-'+n+'.webp',np.dstack([b,g,r]).clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,92])
def big(m,k=1):
    n,l,s,_=cv2.connectedComponentsWithStats(m);o=np.zeros_like(m)
    for i in np.argsort(-s[1:,4])[:k]+1:o[l==i]=255
    return o
K=lambda n:cv2.getStructuringElement(2,(n,n));B=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s)
# Hardin: R jade vine and beads, G white petals, B leaves and other flowers
a=rd('hardin');H,S,V=[c.astype(int) for c in cv2.split(cv2.cvtColor(a,cv2.COLOR_BGR2HSV))]
jade=((H>78)&(H<115)&(S>45)&(V>45)).astype(np.uint8)*255;white=((S<75)&(V>140)).astype(np.uint8)*255;rest=((V>28)).astype(np.uint8)*255
jade=cv2.dilate(cv2.morphologyEx(jade,cv2.MORPH_CLOSE,K(9)),K(9));white=cv2.dilate(cv2.morphologyEx(white,cv2.MORPH_CLOSE,K(15)),K(7))
out('hardin',B(jade,5),B(white,6),B(rest,5))
# Amalfi: R how much shadow lies on the ground, G ground, B parasol cloth
a=rd('amalfi',1168);h,w=a.shape[:2];H,S,V=[c.astype(int) for c in cv2.split(cv2.cvtColor(a,cv2.COLOR_BGR2HSV))]
g=(((H<14)|(H>174))&(S>150)).astype(np.uint8)*255;g=cv2.morphologyEx(g,cv2.MORPH_OPEN,K(5))
par=np.zeros((h,w),np.uint8);cv2.ellipse(par,(int(.743*w),int(.355*h)),(int(.212*w),int(.236*h)),0,0,360,255,-1);cloth=cv2.bitwise_and(par,255-g);cloth=cv2.morphologyEx(cv2.morphologyEx(cloth,cv2.MORPH_CLOSE,K(9)),cv2.MORPH_OPEN,K(9));cloth=big(cloth)
g=cv2.bitwise_and(g,255-cv2.dilate(cloth,K(5)));R=a[...,2].astype(np.float32);lit=np.median(R[(g>0)&(R>170)]);dk=np.percentile(R[(g>0)&(R<90)],30);print('lit',lit,'shadow',dk,'BGR lit',np.median(a[(g>0)&(R>170)],0),'BGR shadow',np.median(a[(g>0)&(R<70)],0))
sh=np.clip((lit*.93-R)/(lit*.93-dk),0,1)*255;sh=cv2.inpaint(cv2.GaussianBlur(sh,(0,0),.7).astype(np.uint8),255-cv2.erode(g,K(5)),5,cv2.INPAINT_TELEA)
out('amalfi',sh,B(cv2.erode(g,K(3)),1),B(cloth,2))
# Casa Intramuros: R capiz, G the gap between the doors
a=rd('intramuros');h,w=a.shape[:2];L=cv2.cvtColor(a,cv2.COLOR_BGR2GRAY);p=(L>120).astype(np.uint8)*255;gap=p.copy();gap[:,:int(.49*w)]=0;gap[:,int(.525*w):]=0;p[:,int(.44*w):int(.56*w)]=0;p[int(.5*h):]=0;p[:int(.12*h)]=0
p=cv2.morphologyEx(p,cv2.MORPH_CLOSE,K(5));out('intramuros',B(p,1.6),B(gap,1.2),0*L)
# Casa de Piedra: R paper with everything on it, G its soft outline
a=rd('piedra');h,w=a.shape[:2];lab=cv2.cvtColor(a,cv2.COLOR_BGR2LAB);p=((lab[...,0]>150)|(lab[...,2]>142)).astype(np.uint8)*255;p=big(cv2.morphologyEx(p,cv2.MORPH_OPEN,K(5)));p=cv2.morphologyEx(p,cv2.MORPH_CLOSE,K(41));c,_=cv2.findContours(p,0,1);p[:]=0;cv2.drawContours(p,c,-1,255,-1)
out('piedra',B(p,1),B(p,16),0*L[:h,:w] if L.shape==(h,w) else 0*p)
