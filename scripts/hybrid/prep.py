import cv2,numpy as np
D='/root/.claude/uploads/1bf797bc-b11e-5ba6-bce9-10d996f7fd65/'
ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def hand(im,poly,lo,hi,seed):
    R=im[...,2].astype(np.float32);sat=R-im[...,0];m=ss(R,lo,hi)*ss(sat,14,34)
    reg=np.zeros(R.shape,np.uint8);cv2.fillPoly(reg,[np.int32(poly)],1);m*=reg
    b=(m>.5).astype(np.uint8);b=cv2.morphologyEx(b,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(25,25)));n,l=cv2.connectedComponents(b);b=(l==l[seed[1],seed[0]]).astype(np.uint8)
    c,_=cv2.findContours(b,0,1);f=np.zeros_like(b);cv2.drawContours(f,c,-1,1,-1)
    core=cv2.erode(f,np.ones((7,7)));out=np.maximum(m*cv2.dilate(f,np.ones((5,5))),core);return cv2.GaussianBlur(out,(0,0),.9)
a=cv2.imread(D+'4fa6cf72-image.jpg');b=cv2.imread(D+'595bd8e4-image.jpg')
h1=hand(a,[(890,1290),(1000,1060),(1125,1040),(1140,1120),(1260,1300),(1260,1500),(880,1500)],80,130,(1080,1130))
h2=hand(b,[(715,1215),(1100,1190),(1449,1300),(1449,2100),(900,2100),(900,1700)],72,118,(830,1290))
np.savez_compressed('hands.npz',h1=(h1*255).astype(np.uint8),h2=(h2*255).astype(np.uint8))
g=np.array([0,200,0]);v=[(i*(1-h[...,None]*0)*(h[...,None])+g*(1-h[...,None])).astype(np.uint8) for i,h in((a,h1),(b,h2))]
# clasp cut-out and clean velvet underneath
d=cv2.imread(D+'aa134f07-image.jpg');k=1449/1125;cx,cy=int(562*k),int(1004*k)
x0,x1,y0,y1=[int(t*k) for t in(362,765,797,1210)];roi=d[y0:y1,x0:x1]
gc=np.full(roi.shape[:2],2,np.uint8);H,W=gc.shape;yy,xx=np.mgrid[:H,:W];dx,dy=abs(xx-W/2)/(W/2),abs(yy-H/2)/(H/2)
gc[(dx**1.1+dy**1.1)<.93]=3;gc[(dx**2+dy**2)<.42]=1;gc[(dx+dy)>1.25]=0
cv2.grabCut(roi,gc,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK)
m=((gc==1)|(gc==3)).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9)));c,_=cv2.findContours(m,0,1);c=max(c,key=cv2.contourArea);m[:]=0;cv2.drawContours(m,[c],-1,1,-1);s_=519/666
half=[(0,-344),(20,-316),(30,-276),(60,-290),(95,-284),(122,-254),(150,-226),(182,-224),(212,-200),(216,-172),(230,-148),(256,-128),(270,-92),(288,-52),(332,-14),(336,0)]
q=[(x,y) for x,y in half]+[(x,-y) for x,y in half[::-1]]+[(-x,-y) for x,y in half]+[(-x,y) for x,y in half[::-1]]
pm=np.zeros_like(m);cv2.fillPoly(pm,[np.int32([(W/2+x*s_*.99,H/2+y*s_) for x,y in q])],1);m&=pm;cl=np.dstack([roi,cv2.GaussianBlur(m*255,(0,0),1.0)]);cv2.imwrite('clasp.png',cl)
clean=d.copy();big=np.ones_like(m)*0;big[4:-2,6:-6]=1;bx0,bx1=int(415*k),int(712*k)
# trim bands continue vertically: find the vertical offset whose pattern lines up best just above and below the clasp
G=cv2.cvtColor(d,6).astype(np.float32);best=min(range(int(395*k),int(440*k)),key=lambda o:abs(G[y0-60:y0,bx0:bx1]-G[y0-60-o:y0-o,bx0:bx1]).mean() if y0-60-o>480 else 1e9)
print('offset',best);src=d[y0-best:y1-best,bx0:bx1] if y0-best>470 else None
def paste(dst,s,mask,x,y):
    a=cv2.GaussianBlur(mask.astype(np.float32),(0,0),4)[...,None];t=dst[y:y+s.shape[0],x:x+s.shape[1]];t[:]=(s*a+t*(1-a)).astype(np.uint8)
full=np.zeros(G.shape,np.uint8);full[y0:y1,x0:x1]=big
# velvet left and right of the trim: borrow the velvet just above
for X0,X1 in((int(325*k),bx0),(bx1,int(800*k))):
    s=d[y0:y1].copy();mm=np.zeros((y1-y0,X1-X0),np.uint8);mm[70:-70]=1;src2=cv2.GaussianBlur(d[int(745*k):int(800*k),X0:X1],(0,0),1);sb=cv2.resize(src2,(X1-X0,y1-y0),interpolation=3);rng=np.random.default_rng(3);sb=np.clip(sb+cv2.GaussianBlur(rng.normal(0,9,(y1-y0,X1-X0,1)).astype(np.float32),(0,0),1.1)[...,None]*1.0,0,255).astype(np.uint8);paste(clean,sb,mm,X0,y0)
if src is not None: paste(clean,src,full[y0:y1,bx0:bx1],bx0,y0)
yb=y1-60;sg=clean[yb-508:yb-508+110,int(540*k):int(584*k)];paste(clean,sg,np.pad(np.ones((90,sg.shape[1]-16)),((10,10),(8,8))),int(540*k),yb)
cv2.imwrite('datu_clean.png',clean)
r=lambda i,h=900:cv2.resize(i,(int(i.shape[1]*h/i.shape[0]),h),interpolation=3)
cc=(cl[...,:3]*(cl[...,3:]/255.)+np.array([0,200,0])*(1-cl[...,3:]/255.)).astype(np.uint8)
cv2.imwrite('prep.jpg',np.hstack([r(v[0][950:1600,800:1300]),r(v[1][1150:2150,650:]),r(cc),r(clean[850:1750,250:1200])]))
