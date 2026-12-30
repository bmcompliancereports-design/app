import cv2,numpy as np
from multiprocessing import Pool
cv2.setNumThreads(1)
from gs import G
Lp=lambda s:np.float64([list(map(float,p.split(','))) for p in s.split()])
K={78:("466,790 456,756 450,726 441,700 437,682 425,662 408,643 396,625 392,608 394,600 402,594","402,594 420,597 440,606 455,614 467,624 474,640 484,654 500,669 509,674"),
84:("442,790 431,765 420,737 405,712 390,696 378,684 368,670 358,655 352,643 353,634 360,629","360,629 378,628 396,635 415,645 427,655 434,668 445,676 462,683 474,686"),
88:("441,790 434,765 428,745 417,720 408,702 394,690 380,678 374,662 369,645 367,632 372,621","372,621 384,617 400,618 418,628 433,640 441,656 452,670 470,679 481,682"),
91:("449,790 441,765 434,735 428,712 423,690 414,668 404,648 395,625 390,608 391,595 398,584","398,584 415,584 430,592 445,606 459,622 464,638 474,655 487,668 495,675"),
94:("454,790 447,765 440,722 437,700 435,680 432,658 426,628 418,605 415,585 417,565 424,555","424,555 436,553 450,562 466,578 478,598 483,618 489,642 500,662 507,668"),
97:("456,790 448,765 443,740 443,715 443,690 441,655 434,625 429,598 427,575 428,555 434,542","434,542 448,540 464,546 478,562 489,585 494,612 496,635 505,655 511,662"),
100:("458,790 450,740 450,710 451,680 454,655 452,628 447,595 444,565 446,540 451,524 458,518","458,518 472,518 485,527 497,545 507,570 510,592 511,615 516,640 521,655"),
103:("465,790 457,750 454,725 456,695 460,660 458,635 450,605 446,580 447,550 451,533 458,521","458,521 472,519 485,526 497,545 508,568 513,592 514,618 519,640 525,653"),
107:("468,790 464,765 462,740 463,710 466,680 467,640 463,610 454,590 450,565 453,545 460,532","460,532 475,530 489,537 501,555 512,578 519,603 524,630 531,650 535,656")}
def rs(P,n):
    d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];t=np.linspace(0,d[-1],n);return np.c_[np.interp(t,d,P[:,0]),np.interp(t,d,P[:,1])]
ks=sorted(K);C=np.array([np.r_[rs(Lp(K[k][0]),40),rs(Lp(K[k][1]),30)] for k in ks])
def cur(i):
    # Catmull-Rom through the keys
    j=min(max(np.searchsorted(ks,i,'right')-1,0),len(ks)-2);a,b=ks[j],ks[j+1];u=(i-a)/(b-a);s=lambda j:(C[min(j+1,len(ks)-1)]-C[max(j-1,0)])/(ks[min(j+1,len(ks)-1)]-ks[max(j-1,0)])*(b-a)
    return (2*u**3-3*u*u+1)*C[j]+(u**3-2*u*u+u)*s(j)+(-2*u**3+3*u*u)*C[j+1]+(u**3-u*u)*s(j+1)
Q=np.load('q2.npy')
def mk(i):
    im=cv2.imread(f't2/{i:03d}.png');c=cur(i);w=c[-1];poly=np.r_[c,[[720,w[1]],[720,790]]];k=3
    r=cv2.resize(im[480:800,330:570],None,fx=k,fy=k,interpolation=2);z=np.zeros(r.shape[:2],np.uint8);cv2.fillPoly(z,[np.int32((poly-[330,480])*k*16)],255,16,4)
    B=7*k;E=cv2.getStructuringElement(2,(2*B+1,2*B+1));out=cv2.dilate(z,E)==0;inn=cv2.erode(z,E)>0
    gc=np.where(z>0,3,2).astype(np.uint8);gc[out]=0;gc[inn]=1
    # local colour models: only pixels near the band
    R,Gc,Bl=[r[...,j].astype(int) for j in(2,1,0)];sk=(R-Bl>30)&(R>95)&(Gc>=Bl-6)
    gc[(gc==2)&~sk&(R-Bl<16)]=0
    cv2.grabCut(r,gc,None,np.zeros((1,65)),np.zeros((1,65)),2,cv2.GC_INIT_WITH_MASK);f=((gc==1)|(gc==3)).astype(np.float32)
    # keep the hand drawn shape where the colour test is unsure
    ty=(c[39,1]-480)*k;wz=np.where(np.arange(z.shape[0])<ty+45*k,.6,.4)[:,None].astype(np.float32);f=cv2.GaussianBlur((1-wz)*f+wz*(z/255.).astype(np.float32),(0,0),4);f=np.clip((f-.5)/.12+.35,0,1)
    # drop the thin rim of the old white page (no skin colour in it), but keep the nail
    d=cv2.GaussianBlur(r,(0,0),1.2).astype(np.float32);sat=d[...,2]-d[...,0];T=(c[39]-[330,480])*k;Y,X=np.mgrid[:f.shape[0],:f.shape[1]];w2=(c[39]*.55+c[34]*.45-[330,480])*k
    nail=(np.hypot(X-T[0]-9*k,Y-T[1]-14*k)<25*k)&((X-T[0])<26*k)
    near=cv2.erode((f>.5).astype(np.uint8),cv2.getStructuringElement(2,(6*k+1,6*k+1)))==0
    page=(near&~nail&(sat<34)&(d[...,1]>105)).astype(np.uint8);f=f*(1-cv2.dilate(page,np.ones((3,3))))
    g=(f>.5).astype(np.uint8);g=cv2.morphologyEx(g,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(15,15)));g=np.where(np.hypot(X-T[0],Y-T[1])<48*k,cv2.morphologyEx(g,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(41,41))),g).astype(np.uint8);n,l,st,_=cv2.connectedComponentsWithStats(g);g=(l==1+st[1:,4].argmax()).astype(np.float32);f=np.clip((cv2.GaussianBlur(g,(0,0),4.5)-.5)/.3+.5,0,1)
    o=np.zeros((1280,720),np.float32);o[480:800,330:570]=cv2.resize(f,(240,320),interpolation=3);cv2.imwrite(f'm2/{i:03d}.png',(o*255).astype(np.uint8))
    v=im.astype(np.float32);a=o[...,None];v=v*a+(1-a)*np.float32([20,20,20]);v=v[490:790,340:560];return cv2.resize(v,None,fx=1.5,fy=1.5)
# ---- pickup: glass quad for frames 1..22
if __name__=='__main__':
    k1=np.float64([[488,352.6],[643,385.3],[567,646],[402.7,608.2]]);k21=np.float64([[478,359],[634,379],[579,634],[413,609]])
    R=[]
    for i in range(1,24):
        u=np.clip((i-11)/10,0,1.2);R.append(k1+(k21-k1)*u*u*(3-2*u) if u<=1 else k21)
    np.save('q1a.npy',np.float32(R))
    with Pool(4) as p:V=p.map(mk,range(78,108))
    cv2.imwrite('m3.jpg',np.vstack([np.hstack(V[a:a+8]) for a in(0,8,16)]+[np.hstack(V[22:30])]))
    v=[]
    for i in(1,6,11,14,17,19,21,22):
        im=cv2.resize(cv2.imread(f't2/{i:03d}.png')[330:640,390:660],None,fx=1.2,fy=1.2);cv2.polylines(im,[np.int32((R[i-1]-[390,330])*1.2*8)],True,(0,255,255),1,16,3);v.append(im)
    cv2.imwrite('a3.jpg',np.vstack([np.hstack(v[:4]),np.hstack(v[4:])]))
