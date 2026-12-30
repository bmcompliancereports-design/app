"""Compositor for f660-1873 of the Unfold film, plus the shared grain pass. python3 hybrid.py still f1 f2 .. | clip a b out | render out"""
import cv2,numpy as np,json,sys,subprocess,os,functools
from PIL import Image,ImageDraw,ImageFont
cv2.setNumThreads(1);S=os.environ.get('SRC','/tmp/claude-0/s/461851518510/scratchpad/fin')+'/';D=os.environ.get('UP','/root/.claude/uploads/1bf797bc-b11e-5ba6-bce9-10d996f7fd65')+'/'
FONT='/tmp/claude-0/s/461851518510/scratchpad/font/';LOCK='/home/user/app/out/locked/'
W,H=1080,1920;ESP=np.float32([25,29,33]);LIN=(251,249,244);TER=(185,54,32);VMARK=(224,62,45);VTEXT=(232,80,63)
cl=lambda v,a=0.,b=1.:min(b,max(a,v));p=lambda f,a,b:cl((f-a)/(b-a));mix=lambda a,b,k:a+(b-a)*k;sm=lambda k:k*k*(3-2*k)
def site(x):  # cubic-bezier(.22,1,.36,1)
    if x<=0:return 0.
    if x>=1:return 1.
    lo,hi=0.,1.
    for _ in range(22):
        t=(lo+hi)/2;v=3*(1-t)**2*t*.22+3*(1-t)*t*t*.36+t**3
        if v<x:lo=t
        else:hi=t
    return 3*(1-t)**2*t+3*(1-t)*t*t+t**3
def spring(t,w=11,z=.8):
    if t<=0:return 0.
    d=w*(1-z*z)**.5;return 1-np.exp(-z*w*t)*(np.cos(d*t)+z*w/d*np.sin(d*t))
def sheen(img,h):
    """the glass's own reflection, sampled without the bright hand so no glow leaks round the fingers"""
    k=(1-np.clip(cv2.dilate(h,np.ones((9,9)))*1.5,0,1))[...,None];return cv2.GaussianBlur(img*k,(0,0),9)/(cv2.GaussianBlur(k,(0,0),9)[...,None]+.02)
def bez(a,b,c,d,x):
    if x<=0:return 0.
    if x>=1:return 1.
    lo,hi=0.,1.
    for _ in range(24):
        t=(lo+hi)/2;v=3*(1-t)**2*t*a+3*(1-t)*t*t*c+t**3
        lo,hi=(t,hi) if v<x else (lo,t)
    return 3*(1-t)**2*t*b+3*(1-t)*t*t*d+t**3
OUTC=lambda x:bez(.16,1,.3,1,x);INOUT=lambda x:bez(.65,0,.35,1,x)
def K(f,a,b,y0,y1,e=OUTC):return y0+(y1-y0)*e(cl((f/60-a)/(b-a)))   # a, b in film seconds
rd=functools.lru_cache(64)(lambda n:cv2.imread(n if n[0]=='/' else S+n,cv2.IMREAD_UNCHANGED))
bgr=lambda n:rd(n)[...,:3]
A3=lambda s,x,y:np.array([[s,0,x],[0,s,y],[0,0,1.]])
persp=lambda a,b:cv2.getPerspectiveTransform(np.float32(a),np.float32(b))
@functools.lru_cache(96)
def _lvl(key,k):
    im=rd(key) if isinstance(key,str) else _reg[key];return cv2.resize(im,None,fx=1/k,fy=1/k,interpolation=cv2.INTER_AREA)
_reg={}
def reg(im):i=len(_reg)+1;_reg[i]=im;return i
def warp(im,M,flag=cv2.INTER_CUBIC,border=cv2.BORDER_CONSTANT,key=None):
    """projective draw into the frame with area prefiltering when it shrinks"""
    M=np.float64(M);h,w=im.shape[:2];c=np.array([w/2,h/2,1.]);q=lambda v:(M@v)[:2]/(M@v)[2];s=(np.linalg.norm(q(c+[1,0,0])-q(c))+np.linalg.norm(q(c+[0,1,0])-q(c)))/2
    k=1/s if s<.8 else 1
    if k>1:
        k=min(k,8);k=round(k*4)/4;im=_lvl(key,k) if key is not None else cv2.resize(im,None,fx=1/k,fy=1/k,interpolation=cv2.INTER_AREA);M=M@np.diag([w/im.shape[1],h/im.shape[0],1.])
    return cv2.warpPerspective(im,M,(W,H),flags=flag,borderMode=border)
def rr(w,h,r):
    m=np.zeros((h,w),np.uint8);r=int(r);cv2.rectangle(m,(r,0),(w-r-1,h-1),255,-1);cv2.rectangle(m,(0,r),(w-1,h-r-1),255,-1)
    for x,y in((r,r),(w-r-1,r),(r,h-r-1),(w-r-1,h-r-1)):cv2.circle(m,(x,y),r,255,-1,cv2.LINE_AA)
    return m
over=lambda a,b,m:a*(1-m)+b*m
GL=np.float32([[0,0],[1000,0],[1000,2150],[0,2150]]);TX=np.array([[1,0,36],[0,1,36],[0,0,1.]]);DM=rr(928,2078,122);DMk=reg(DM)
# ---------------------------------------------------------------- type
G=[ImageFont.truetype(FONT+n,38) for n in('Georgia.TTF','Georgiai.TTF')]
SUB=[(673,832,['Introducing a more *intelligent* invitation.'],540,260,'top'),(840,1122,['Now, your guests, like Ninang Cora,','receive an exclusive, *personalized* link.'],540,260,'top'),
 (1153,1340,['Her *exact* name. Her *exact* number','of reserved seats.'],540,1600,''),(1349,1428,['Zero *confusion.*'],540,1600,''),
 (1441,1556,['She simply pulls','the digital *thread...*'],540,260,'top'),(1601,1706,['...and the invitation *unfolds.*'],540,260,''),(1710,1874,['Flawless weddings start with','*flawless* invitations.'],540,1600,'')]
@functools.lru_cache(16)
def subimg(i):
    _,_,L,cx,by,kind=SUB[i];im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im)
    for j,l in enumerate(L):
        parts=[(t,k%2) for k,t in enumerate(l.split('*')) if t];w=sum(G[k].getlength(t) for t,k in parts);x=cx-w/2;y=by-50*(len(L)-1-j)
        for t,k in parts:d.text((x,y),t,font=G[k],fill=(VTEXT if k else LIN)+(255,),anchor='ls');x+=G[k].getlength(t)
    a=np.asarray(im).astype(np.float32);al=a[...,3:]/255;return a[...,2::-1],al,(cv2.GaussianBlur(al[...,0],(0,0),16)[...,None]*2.2).clip(0,1),(cv2.GaussianBlur(al[...,0],(0,0),3)[...,None]*1.3).clip(0,1)
def subs(img,f):
    for i,s in enumerate(SUB):
        if s[0]<=f<s[1]:
            o=min(p(f,s[0]-1,s[0]+5),1-p(f,s[1]-6,s[1])) if s[1]!=1874 else p(f,s[0]-1,s[0]+4);c,a,h,h2=subimg(i)
            if s[5]:img=img*(1-np.minimum(.8,.74*h+.3*h2)*o)
            return over(img,c,a*o)
    return img
yy,xx=np.mgrid[:H,:W].astype(np.float32)
def scrim(img,f,kind,o=1.):
    if kind=='top2':
        t=np.clip((410-yy[:,:1])/200,0,1);t=t*t*(3-2*t);return img*(1-.86*t[...,None]*o)
    if kind=='top':t=np.clip((470-yy[:,:1])/330,0,1);m=.74*t*t*(3-2*t)
    else:t=np.clip((yy[:,:1]-1330)/330,0,1);m=.46*t*t*(3-2*t)
    return img*(1-m[...,None]*o)
# ---------------------------------------------------------------- stage
_g=np.exp(-(((xx-540)/620)**2+((yy-760)/820)**2));STAGE=ESP*(0.95+.2*_g[...,None])
_th={}
def thread(img,y,o=1.,sag=0.,x0=-20,x1=1100,w=7):
    m=np.zeros((H,W),np.uint8);xs=np.linspace(x0,x1,120);ys=y+sag*np.sin(np.pi*(xs+20)/1120);cv2.polylines(m,[np.int32(np.c_[xs,ys]*16)],False,255,w,cv2.LINE_AA,4)
    a=(m/255.)[...,None]*o;sh=cv2.GaussianBlur(np.roll(m,9,0),(0,0),7)[...,None]/255.;return over(img*(1-.45*sh*o),np.float32(TER[::-1]),a)
@functools.lru_cache(12)
def shadow(w,h,s):
    P=int(s*3);m=np.zeros((h+2*P,w+2*P),np.float32);m[P:-P,P:-P]=1;return cv2.GaussianBlur(m,(0,0),s),P
def card(img,tex,cx,cy,w,rot=0.,sx=0.,o=1.,key=None,rad=8,mb=None):
    """uncropped card, one soft shadow, w = drawn width; mb = list of (w,cx,cy,rot) sub-samples for motion blur"""
    h0,w0=tex.shape[:2];samp=mb or [(w,cx,cy,rot)];acc=0;am=0;mk=_mask(w0,h0,round(rad*w0/w))
    for (ww,x,y,r) in samp:
        s=ww/w0;c,q=np.cos(np.radians(r))*s,np.sin(np.radians(r))*s;M=np.array([[c,-q,x-c*w0/2+q*h0/2],[q,c,y-q*w0/2-c*h0/2],[0,0,1.]])
        a=warp(mk,M,cv2.INTER_LINEAR)[...,None]/255.;acc=acc+warp(tex,M,key=key).astype(np.float32)*a;am=am+a
    acc/=len(samp);am/=len(samp);sh=cv2.resize(cv2.GaussianBlur(cv2.resize(am[...,0].astype(np.float32),(270,480),interpolation=3),(0,0),11),(W,H));sh=np.roll(sh,34,0)[...,None]
    return (img*(1-.62*sh*o))*(1-am*o)+acc*o
_mask=functools.lru_cache(16)(lambda w,h,r:rr(w,h,r))
# ---------------------------------------------------------------- phone screens
hz=np.load(S+'hands.npz');P1=cv2.imread(S+'clean/P1.png');P2=cv2.imread(S+'clean/P2.png');P1k,P2k=reg(P1),reg(P2)
Q1=np.float32([[1029.7,663.1],[1307.6,769.4],[1001.9,1270.2],[710.5,1139.6]]);Q2=np.float32([[377.3,493],[1069,493],[1069,1980.5],[377.3,1980.5]])
UI0,UI1=bgr('ui0.png'),bgr('ui1.png');CARD=bgr('card.png');CARDk=reg(CARD)
R_M,R_L=(40,446,760,248),(40,712,760,846)
def pop(base,r,t,o):
    if o<=0:return
    x,y,w,h=r;s=.86+.14*t;ww,hh=int(w*s),int(h*s);b=cv2.resize(UI1[y:y+h,x:x+w],(ww,hh),interpolation=3);y0=y+h-hh;m=(rr(ww,hh,56*s)/255.*o)[...,None];t0=base[y0:y0+hh,x:x+ww];hh=t0.shape[0];ww=t0.shape[1];t0[:]=over(t0,b[:hh,:ww],m[:hh,:ww])
def chat(f):
    b=UI0.astype(np.float32).copy();pop(b,R_M,spring((f-686)/60),p(f,686,691));pop(b,R_L,spring((f-736)/60),p(f,736,741))
    k=p(f,900,906)*(1-p(f,908,916))
    if k>0:  # the card answers the press
        x,y,w,h=R_L;s=1-.035*k;ww,hh=int(w*s),int(h*s);b[y:y+h,x:x+w]=UI0[y:y+h,x:x+w];q=cv2.resize(UI1[y:y+h,x:x+w],(ww,hh),interpolation=3)*(1-.16*k);X,Y=x+(w-ww)//2,y+(h-hh)//2;b[Y:Y+hh,X:X+ww]=over(b[Y:Y+hh,X:X+ww],q,(rr(ww,hh,56)/255.)[...,None])
    return b
_dk=928/1177.;_dM=np.float32([[_dk,0,464-724.*_dk],[0,_dk,1039-1293*_dk]])
DATU,DCL=[cv2.warpAffine(cv2.resize(x,None,fx=1,fy=1),_dM,(928,2078),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REFLECT) for x in(cv2.imread(D+'aa134f07-image.jpg'),bgr('datu_clean.png'))]
CLASP=rd('clasp.png');CX,CY=464,1039+(int(1004*1.288)-1293)*_dk+0
CW=872;CTOP=360;_cd=cv2.resize(CARD,(CW,1308),interpolation=cv2.INTER_AREA).astype(np.float32)
ENV=(470+16,2132-18);_es=2078/(ENV[1]-ENV[0]);_eM=np.float32([[_es,0,464-724.*_es],[0,_es,-ENV[0]*_es]])
DT=cv2.warpAffine(bgr('datu_clean.png'),_eM,(928,2078),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)   # envelope only, no table
V=os.environ.get('V6','/tmp/claude-0/s/461851518510/scratchpad/v6')+'/'
HABI=cv2.resize(bgr(V+'rope/000.jpg'),(928,2078),interpolation=cv2.INTER_AREA).astype(np.float32)               # the same full-bleed screen as the pull shot
def clasp(im,o,s=1.):
    if o<=0:return im
    h,w=CLASP.shape[:2];c=_es*s;M=np.float32([[c,0,464-c*w/2],[0,c,(1293-ENV[0])*_es-c*h/2]]);z=cv2.warpAffine(CLASP,M,(928,2078),flags=cv2.INTER_CUBIC);al=z[...,3:]/255.*o
    sh=cv2.GaussianBlur(al[...,0].astype(np.float32),(0,0),12);im=im*(1-.5*np.roll(sh,14,0)[...,None]);return over(im,z[...,:3],al)
DATU=np.clip(clasp(DT.astype(np.float32),1.),0,255).astype(np.uint8)
def wrapped(f):
    """clasp lifts off, then two velvet doors clear a Habi screen that never moves"""
    o=K(f,16.33,16.75,0,1)
    if o<=0:
        k=K(f,16.20,16.33,1,0,INOUT);return clasp(DT.astype(np.float32),k,1+.06*(1-k))
    base=HABI.copy();off=o*.52*928;n=int(off);u=off-n
    if n<464:
        L=DT[:,n:464].astype(np.float32);base[:,:464-n]=L;base[:,464+n:]=DT[:,464:928-n]
    return base
def screen2(f):
    if f<914:return chat(f)
    e=site(p(f,914,944))
    if e>=1:return wrapped(f)
    b=chat(913);x,y,w,h=[mix(a,c,e) for a,c in zip(R_L,(0,0,928,2078))];x,y,w,h=map(int,map(round,(x,y,w,h)));s=w/928;full=cv2.resize(DATU,(w,int(round(2078*s))),interpolation=cv2.INTER_AREA);t=max(0,(full.shape[0]-h)//2);c=full[t:t+h].astype(np.float32)
    if c.shape[0]<h:c=cv2.resize(full,(w,h)).astype(np.float32)
    k=p(f,914,921)
    if k<1:c=over(cv2.resize(UI1[R_L[1]:R_L[1]+R_L[3],R_L[0]:R_L[0]+R_L[2]],(w,h)).astype(np.float32),c,k)
    b*=1-.6*e;m=(rr(w,h,min(mix(56,122,e),h//2-1,w//2-1))/255.)[...,None];b[y:y+h,x:x+w]=over(b[y:y+h,x:x+w],c,m);return b
def phone(img,ui,Hg,handm,spec,shade,on=1.):
    """put ui inside the glass: display mask, hand on top, contact shadow under the hand, a little of the real reflection screened back"""
    M=Hg@TX;m=warp(DM,M,cv2.INTER_LINEAR,key=DMk)[...,None]/255.;u=np.clip(warp(np.clip(ui,0,255).astype(np.uint8),M),0,255).astype(np.float32)
    hs=cv2.GaussianBlur(cv2.resize(handm,(W//2,H//2)),(0,0),shade[2]/2);hs=cv2.warpAffine(cv2.resize(hs,(W,H)),np.float32([[1,0,shade[0]],[0,1,shade[1]]]),(W,H))[...,None]
    u=u*on*np.float32([.955,.985,1.0])*(1-.55*hs);g=sheen(img,handm)*spec*(1-handm[...,None]);u=255-(255-u)*(255-np.clip(g,0,255))/255
    return over(img,u,m*(1-handm[...,None]))
PS=1080/1449.
def shot1_still(f):
    s=PS*(1.0+.04*p(f,660,840)*1.0);c=np.float32([600,980]) ;s0=PS;M=A3(s,c[0]*(1-s/s0),c[1]*(1-s/s0)) 
    img=warp(P1,M,key=P1k).astype(np.float32);h=warp(hz['h1'],M,cv2.INTER_LINEAR).astype(np.float32)/255
    img=phone(img,chat(f),M@persp(GL,Q1),h,.32,(-4,-3,7),mix(.1,1,sm(p(f,664,680))))
    return scrim(img,f,'top')
TIP=np.float32([775,1265])*PS
def press(f):return p(f,892,905)*(1-sm(p(f,908,924)))
def cam2(f):
    s=PS*(1+.03*p(f,840,1122));c=np.float32([540,922]);return A3(s,c[0]*(1-s/PS),c[1]*(1-s/PS))
CY0,CW0=790,886
_h2=np.load(S+'hand2.npz');PL2=cv2.imread(S+'plate2.png');HS2=cv2.imread(S+'hshadow.png',0);PHM=cv2.imread(S+'phmask.png',0);HRGB,HA,HC=_h2['rgb'],_h2['a'],_h2['cut'];HAC=(HA*(1-HC/255.)).astype(np.uint8);PL2k,HRk=reg(PL2),reg(HRGB)
T3=lambda x,y:A3(1,x,y)
def hand_at(f):
    t=f/60
    if t<15.9:x,y=K(f,15.10,15.40,0,140),K(f,15.10,15.40,0,120)
    elif t<16.30:x,y=K(f,15.95,16.18,140,0,INOUT),K(f,15.95,16.18,120,0,INOUT)
    else:x,y=K(f,16.30,16.95,0,640,INOUT),K(f,16.30,16.95,0,700,INOUT)
    return x,y,K(f,16.30,16.95,0,8,INOUT)
def rig(f):
    s=K(f,16.30,17.30,1,1.30);y=K(f,16.30,17.30,0,165);return T3(540,922+y)@np.diag([s,s,1.])@T3(-540,-922)
def wm(im,x0,x1,y0,y1):
    """rectangle of the woven HABI wordmark"""
    a=im[y0:y1,x0:x1].astype(np.float32);m=cv2.GaussianBlur((a.min(2)>120).astype(np.float32),(0,0),3)>.35;ys,xs=np.where(m);return x0+np.percentile(xs,.5),y0+np.percentile(ys,.5),x0+np.percentile(xs,99.5),y0+np.percentile(ys,99.5)
WC=wm(CARD,240,1360,300,780);WH=wm(HABI,60,880,235,560)
def notext(im,x0,x1,y0,y1):
    """the same weave without the guest lines: each half is filled from its own side, on the weave's own repeat"""
    a=im.astype(np.float32);o=a.copy();c=(x0+x1)//2;w=c-x0;m=np.zeros(a.shape[:2],np.float32);m[y0:y1,x0:x1]=1;m=cv2.GaussianBlur(m,(0,0),4)[...,None]
    for dst,sg in((x0-8,-1),(c,1)):
        e=[(np.abs(a[y0-26:y0-6,dst:dst+w]-a[y0-26:y0-6,dst+sg*k:dst+sg*k+w]).mean(),k) for k in range(w+10,w+60) if 0<=dst+sg*k and dst+sg*k+w+8<=a.shape[1]];k=min(e)[1] if e else w;o[y0-12:y1+12,dst:dst+w+8]=a[y0-12:y1+12,dst+sg*k:dst+sg*k+w+8]
    return a*(1-m)+o*m
def text_box(im,y0,y1):
    m=im[y0:y1,int(im.shape[1]*.2):int(im.shape[1]*.8)].min(2)>175;ys,xs=np.where(m);return int(im.shape[1]*.2)+xs.min()-14,int(im.shape[1]*.2)+xs.max()+14,y0+ys.min()-12,y0+ys.max()+14
HABI0=notext(HABI,*text_box(HABI,1180,1450));CARD0=notext(CARD,*text_box(CARD,1550,1890))
def card_pose(f):
    """floating card, anchored at its bottom edge for the macro push"""
    m=K(f,19.40,22.25,1,1.18,INOUT);return CW0*m,CY0+CW0*.75-CW0*.75*m
def shot2(f):
    Mc=rig(f)@cam2(min(f,1122));k=p(f,1118,1160);z=k*k*k*(k*(6*k-15)+10);M=Mc;cw=None
    if f>=1118:
        H0=Mc@persp(GL,Q2)@TX;q=lambda x,y:(lambda v:v[:2]/v[2])(H0@np.array([x,y,1.]));a,b=q(WH[0],WH[1]),q(WH[2],WH[3])
        w0=(b[0]-a[0])/(WC[2]-WC[0])*1600;mid=np.array([(WC[0]+WC[2])/2-800,(WC[1]+WC[3])/2-1200]);c0=(a+b)/2-mid*w0/1600;cw=w0*(CW0/w0)**z;cc=c0+(np.array([540,CY0])-c0)*z
        s=cw/w0;w1=cc+mid*cw/1600;w_=(a+b)/2;M=A3(s,w1[0]-s*w_[0],w1[1]-s*w_[1])@Mc
    ui=screen2(f) if f<1006 else HABI if f<=1125 else over(HABI,HABI0,p(f,1125,1130));H2=M@persp(GL,Q2);fd=sm(p(f,1122,1146));live=p(f,900,906)
    if fd>=1:img=np.zeros((H,W,3),np.float32)
    else:
        img=0
        if live<1:   # the untouched still, up to the moment the thumb lifts
            im=warp(P2,M,cv2.INTER_LINEAR,cv2.BORDER_REPLICATE,key=P2k);h=warp(hz['h2'],M,cv2.INTER_LINEAR);d=press(f)
            if d>0:r=np.exp(-((xx-TIP[0]-70)**2+(yy-TIP[1]-110)**2)/(2*150.**2))*d;mx,my=xx+3.5*r,yy-7*r;im=cv2.remap(im,mx,my,1);h=cv2.remap(h,mx,my,1)
            img=phone(im.astype(np.float32),ui,H2,h.astype(np.float32)/255,.4,(-9,6,12-3*d))
        if live>0:
            pl=warp(PL2,M,cv2.INTER_LINEAR,cv2.BORDER_REPLICATE,key=PL2k).astype(np.float32);x,y,r=hand_at(f)
            if f>=1017:im=phone(pl,ui,H2,np.zeros((H,W),np.float32),.4,(-9,6,12))
            else:
                a=np.radians(r);R_=T3(1080+x,1920+y)@np.array([[np.cos(a),-np.sin(a),0],[np.sin(a),np.cos(a),0],[0,0,1.]])@T3(-1080,-1920);B=Mc@np.linalg.inv(cam2(f));C=cam2(f)
                N=B@R_@C;c=cl(x/30);A_=HA if c<=0 else HAC if c>=1 else (HA*(1-c)+HAC*c).astype(np.uint8)
                ha=warp(A_,N,cv2.INTER_LINEAR);hc=warp(HRGB,N,cv2.INTER_LINEAR,cv2.BORDER_REPLICATE,key=HRk);sh=255-warp(255-HS2,N,cv2.INTER_LINEAR);d=press(f)
                if d>0:g=np.exp(-((xx-TIP[0]-70-x)**2+(yy-TIP[1]-110-y)**2)/(2*150.**2))*d;mx,my=xx+3.5*g,yy-7*g;ha=cv2.remap(ha,mx,my,1);hc=cv2.remap(hc,mx,my,1)
                ha=ha.astype(np.float32)/255;lift=cl((x+y)/260);sf=sh.astype(np.float32)/255
                if lift>0:sf=cv2.GaussianBlur(sf,(0,0),.1+10*lift);sf=1-(1-sf)*(1-.35*lift);sf*=1-.30*lift*cv2.resize(cv2.GaussianBlur(cv2.resize(np.roll(np.roll(ha,16,1),26,0),(270,480),interpolation=3),(0,0),7),(W,H))
                sf=1-(1-sf)*(1-warp(PHM,M,cv2.INTER_LINEAR).astype(np.float32)/255);im=phone(pl*sf[...,None],ui,H2,ha,.4,(-9+8*lift,6+10*lift,12+10*lift-3*d));im=over(im,hc.astype(np.float32),ha[...,None])
            img=im if live>=1 else img*(1-live)+im*live
        img=scrim(img,f,'top2',1-fd)
    if fd>0:img=over(img,STAGE,fd)
    if f>=1125:k=p(f,1131,1138);img=card(img,CARD if k>=1 else np.clip(over(CARD0,CARD,k),0,255).astype(np.uint8),cc[0],cc[1],cw,key=CARDk if k>=1 else None,o=p(f,1125,1137))
    return img
# baselines measured on the 1600 px card
BASE=((1748,524,1080),(1840,706,894))
def spot(f):
    w,cy=card_pose(f);img=card(STAGE,CARD,540,cy,w,key=CARDk);s=w/1600
    for (by,x0,x1),u,o in((BASE[0],K(f,19.60,19.95,0,1),K(f,20.40,20.60,1,0,INOUT)),(BASE[1],K(f,20.60,20.95,0,1),1.)):
        if u<=0 or o<=0:continue
        k=w/CW0;X0=540+(x0-800)*s;X1=X0+(x1-x0)*s*u;Y0=cy+(by-1200)*s+8*k;m_=np.zeros((H,W),np.uint8);cv2.rectangle(m_,(int(X0*16),int(Y0*16)),(int(X1*16),int((Y0+3*k)*16)),255,-1,cv2.LINE_AA,4);img=over(img,np.float32(VMARK[::-1]),(m_/255.)[...,None]*o)
    return img
CF=bgr(V+'seats.png');CFk=reg(CF)
def confirmed(f):
    return card(STAGE,CF,540,CY0,886*(1+.03*p(f,1349,1439)),key=CFk)
# ---------------------------------------------------------------- the pull
TM=json.load(open(S+'tmap.json'));QV=np.load(S+'quad_s.npy')
fr=functools.lru_cache(8)(lambda i:cv2.imread(S+f'clean/{i+1:03d}.png'))
@functools.lru_cache(6)
def flow(i):
    a,b=[cv2.cvtColor(fr(j),6) for j in(i,i+1)];d=cv2.DISOpticalFlow_create(1);return d.calc(a,b,None),d.calc(b,a,None)
gy,gx=np.mgrid[:1280,:720].astype(np.float32)
def between(t):
    i=int(t);u=t-i
    if u<.02:return fr(i)
    F,B=flow(i);a=cv2.remap(fr(i),np.float32(gx-F[...,0]*u),np.float32(gy-F[...,1]*u),1,borderMode=1);b=cv2.remap(fr(i+1),np.float32(gx-B[...,0]*(1-u)),np.float32(gy-B[...,1]*(1-u)),1,borderMode=1);return cv2.addWeighted(a,1-u,b,u,0)
FS=1080/390.;OFF=110.
def full_quad():
    e=36*390/928*FS;return np.float32([[-e,-OFF-e],[1080+e,-OFF-e],[1080+e,873*FS-OFF+e],[-e,873*FS-OFF+e]])
def pull1(f):
    k=cl(f-1440,0,119);i=int(k);u=k-i;ix=np.interp(k,range(120),TM['idx']);src=between(ix);q=(1-(ix%1))*QV[int(ix)]+(ix%1)*QV[min(74,int(ix)+1)]
    z=1.5*1.065*(1+.02*k/119);A=A3(z,540-360*z,960-640*z);q0=cv2.perspectiveTransform(np.float32(q)[None],A)[0];w=p(f,1540,1560)**2.6;Hs=A if w==0 else persp(q,q0+(full_quad()-q0)*w)
    img=cv2.warpPerspective(src,Hs,(W,H),flags=cv2.INTER_CUBIC,borderMode=1).astype(np.float32)
    # hand: warm and bright against black glass
    R=img[...,2];sat=R-img[...,0];ss=lambda x,a,b:np.clip((x-a)/(b-a),0,1);h=ss(R,58,96)*ss(sat,16,34);h=h*h*(3-2*h);b=cv2.morphologyEx((h>.5).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((13,13)));b=cv2.erode(b,np.ones((7,7)));h=cv2.GaussianBlur(np.maximum(h,b).astype(np.float32),(0,0),.8)
    img=np.clip(img+(img-cv2.GaussianBlur(img,(0,0),1.6))*.35,0,255)
    h=h*(1-sm(p(f,1551,1559)));ui=bgr(f'rope/{int(round(k)):03d}.jpg');M=persp([[0,0],[1170,0],[1170,2619],[0,2619]],[[36,36],[964,36],[964,2114],[36,2114]])
    ui=cv2.warpPerspective(ui,np.linalg.inv(TX)@M,(928,2078),flags=cv2.INTER_AREA) if w==0 else ui
    if w==0:img=phone(img,ui,Hs@persp(GL,q),h,.42,(-10,14,11))
    else:
        T=Hs@persp(GL,q)@M;m=warp(DM,Hs@persp(GL,q)@TX,1)[...,None]/255.;m=np.maximum(m,sm(p(f,1556,1560)));u_=warp(ui,T,border=1).astype(np.float32);sh=cv2.GaussianBlur(h,(0,0),12)[...,None];u_*=1-.5*sh;g=sheen(img,h)*.42*(1-w)*(1-h[...,None]);u_=255-(255-u_)*(255-np.clip(g,0,255))/255;img=over(img,u_,m*(1-h[...,None]))
    return scrim(img,f,'low',1-p(f,1546,1558))
def pull(f):
    if f<1549:return pull1(f)
    return sum(pull1(cl(f+d,1440,1559.9)) for d in np.linspace(-.24,.24,9))/9
KL,SEAM=46,1020;CLOTH=bgr('cloth.png')
def beam_top(im):
    """row where the wooden beam starts"""
    r=im[300:1700].mean(1).astype(np.float32);b=r[:,2]-r[:,0];i=int(np.argmax(b>18));return 300+i
def warp_ext(im,o):
    """the loom's own warp threads carried up from the beam to the top of the frame"""
    if o<=0:return im
    y=beam_top(im);bh=int(np.argmax((im[y+10:y+200].mean(1)[:,2]-im[y+10:y+200].mean(1)[:,0])<14))+10;y1=y+bh+22;prof=np.median(im[y1:y1+90].astype(np.float32),0)
    t=np.linspace(0,1,y)[:,None,None];tex=np.repeat(prof[None],y,0)*(.82+.18*t)*(1-.35*np.clip((np.arange(y)-(y-26))/26.,0,1)[:,None,None]);im=im.astype(np.float32).copy();im[:y]=im[:y]*(1-o)+tex*o;return np.clip(im,0,255).astype(np.uint8)
def loom(f):
    i=int(cl(f-1560,0,149));s=1080/1170*(1+.045*site(p(f,1560,1610))*(1-sm(p(f,1610,1709))));M=A3(s,540-585*s,830*(1-s*1170/1080)-OFF*s*1170/1080)
    bot,top=K(f,26.36,26.66,0,1150,INOUT),K(f,26.42,26.72,0,-900,INOUT)
    if f<1582:im=CLOTH
    else:
        im=warp_ext(bgr(f'loom/{max(i,KL):03d}.jpg'),1. if f<1605 else K(f,26.75,27.10,1,.35,INOUT)).copy();k=1080/1170
        b,t=int(round(bot/k)),int(round(-top/k));h0=im.shape[0]
        for edge,sg in((SEAM+b,-1),(SEAM-t,1)):   # soft shadow each cloth edge drops on the loom
            if 0<edge<h0 and (b or t):
                n=46;a,c=(max(0,edge-n),edge) if sg<0 else (edge,min(h0,edge+n))
                if c>a:d=(edge-np.arange(a,c)) if sg<0 else (np.arange(a,c)-edge);im[a:c]=(im[a:c]*(1-.45*np.exp(-d/16.)*min(1,(b+t)/90.))[:,None,None]).astype(np.uint8)
        if SEAM+b<h0:im[SEAM+b:]=CLOTH[SEAM:h0-b]
        if t<SEAM:im[:SEAM-t]=CLOTH[t:SEAM]
    if i<KL:
        r=rd(f'rope2/{i:03d}.png');a=r[...,3:]/255.;im=np.clip(im*(1-a)+r[...,:3]*a,0,255).astype(np.uint8)
    return warp(im,M,border=1).astype(np.float32)
# ---------------------------------------------------------------- the message arrives: moving footage, two pieces around the clip's own cut
CUT=718;QA=np.load(S+'q1a.npy');QB=np.load(S+'q2.npy')
f2=functools.lru_cache(8)(lambda i:cv2.imread(S+f'c2/{i:03d}.png'));h2m=functools.lru_cache(8)(lambda i:cv2.imread(S+f'm2/{i:03d}.png',0).astype(np.float32)/255)
@functools.lru_cache(6)
def flow2(i):
    a,b=[cv2.cvtColor(f2(j),6) for j in(i,i+1)];d=cv2.DISOpticalFlow_create(1);return d.calc(a,b,None),d.calc(b,a,None)
_gy,_gx=np.mgrid[:2078,:928].astype(np.float32);GLOW=(np.clip(1-np.hypot((_gx-464)/(464*2**.5),(_gy-727)/(1351*2**.5))/.7,0,1)[...,None]*np.float32([168,217,255])).astype(np.uint8)
def tween(get,i,u):
    if u<.02:return get(i)
    F,B=flow2(i);a=cv2.remap(get(i),np.float32(gx-F[...,0]*u),np.float32(gy-F[...,1]*u),1,borderMode=1);b=cv2.remap(get(i+1),np.float32(gx-B[...,0]*(1-u)),np.float32(gy-B[...,1]*(1-u)),1,borderMode=1);return cv2.addWeighted(a,1-u,b,u,0)
def shot1(f):
    if f<CUT:
        t=1+(f-660)*20/57.;i=int(t);u=t-i;src=tween(f2,i,u);q=(1-u)*QA[i-1]+u*QA[i];z=1.5*(1+.012*(f-660)/57)
    else:
        t=float(np.interp(f,[718,766,778,808,822,839],[78,87,89.4,98.6,102,105.6]));t=float(np.mean([np.interp(f+d,[700,718,766,778,808,822,839,860],[74.6,78,87,89.4,98.6,102,105.6,110]) for d in range(-6,7,2)])) if f>724 else t
        t=max(78.,min(105.9,t));i=int(t);u=t-i;src=tween(f2,i,u);q=(1-u)*QB[i-78]+u*QB[i-77];z=1.5*(1+.03*sm(p(f,CUT-20,860)))
    A=A3(z,540-360*z,960-640*z);img=cv2.warpPerspective(src,A,(W,H),flags=cv2.INTER_CUBIC,borderMode=1).astype(np.float32);q=cv2.perspectiveTransform(np.float32(q)[None],A)[0]
    img=np.clip(img+(img-cv2.GaussianBlur(img,(0,0),1.6))*.35,0,255)
    if f<CUT:   # flat phone: a notification glow only, no chat
        g=K(f,11.10,11.35,0,.22) if f<681 else K(f,11.35,11.95,.22,.12,INOUT)
        if g>0:
            R=img[...,2];ss=lambda x,a,b:np.clip((x-a)/(b-a),0,1);h=ss(R,58,96)*ss(R-img[...,0],16,34);h=h*h*(3-2*h);b=cv2.erode(cv2.morphologyEx((h>.5).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((21,21))),np.ones((7,7)));h=cv2.GaussianBlur(np.maximum(h,b).astype(np.float32),(0,0),.8)
            M=persp(GL,q)@TX;m=warp(DM,M,1,key=DMk)[...,None]/255.*(1-h[...,None]);gl=warp(GLOW,M,1).astype(np.float32);img=255-(255-img)*(1-gl/255*g*m)
        return scrim(img,f,'top')
    h=cv2.warpPerspective(tween(h2m,i,u),A,(W,H),flags=1);h=np.clip((cv2.GaussianBlur(h,(0,0),1.2)-.32)/.6,0,1).astype(np.float32)
    # the generated page is replaced whole; q is the lit display itself, so the chat fills it edge to edge
    e=6.;c=q.mean(0);n=q+np.float32([(v-c)/np.linalg.norm(v-c)*e for v in q]);M=persp([[0,0],[928,0],[928,2078],[0,2078]],n)
    m=warp(DM,M,1,key=DMk)[...,None]/255.;ui=warp(np.clip(chat(f),0,255).astype(np.uint8),M).astype(np.float32)
    hs=cv2.resize(cv2.GaussianBlur(cv2.resize(h,(W//2,H//2)),(0,0),6),(W,H));hs=np.roll(np.roll(hs,-9,1),8,0)[...,None]
    ui=ui*np.float32([.955,.985,1.])*(1-.5*hs)+np.float32([5,6,7])
    # light from the old white page no longer falls on the thumb: ease its rim down
    rim=np.clip(1-cv2.GaussianBlur(h,(0,0),7),0,.6)[...,None]*h[...,None]*m;img=img*(1-.55*rim)
    return scrim(over(img,ui,m*(1-h[...,None])),f,'top')
# ---------------------------------------------------------------- seven
LEN=[('habi-whole-s',28,864),('hamog-s',27,880),('escolta-s',25,864),('amalfi-s',23,880),('hardin-s',22,864),('intramuros-s',20,864),('piedra-whole-s',19,864)]
CV=[(cv2.cvtColor(np.asarray(Image.open(S+f'cov/{n}.webp').convert('RGB')),4),l,w) for n,l,w in LEN];CVk=[reg(c[0]) for c in CV]
def seven(f):
    a=1710
    for i,(t,l,w) in enumerate(CV):
        if f<a+l:break
        a+=l
    d=1 if i%2 else -1
    def pose(k):
        k=max(0,k);u=k/l;s=1.01+.09*np.exp(-k/1.7)+.03*u+.045*cl((k-(l-5))/5)**2;return w*s,540+d*(7-14*u)*1.2,CY0+10-20*u,d*(1.5-1.1*u)
    k=f-a;mb=[pose(k+j) for j in(-.4,-.13,.13,.4)] if k<3 or k>l-4 else None;ww,x,y,r=pose(k)
    return card(STAGE,t,x,y,ww,r,key=CVk[i],mb=mb)
# ---------------------------------------------------------------- v6: three real takes on green
BOX={1:(0,0,720,1280),2:(105,30,690,1095),3:(150,100,670,1010)};QS={1:(np.load(V+'q1.npy'),1),2:(np.load(V+'q2s.npy'),20),3:(np.load(V+'q3s.npy'),1)};GREF={1:168.,2:172.,3:178.}
@functools.lru_cache(8)
def lo(n,i):return cv2.imread(V+f'f{n}/{i:03d}.png')
@functools.lru_cache(8)
def hi(n,i):
    a=cv2.imread(V+f'u{n}/{i:03d}.png')
    if a is None:x0,y0,x1,y1=BOX[n];a=cv2.resize(lo(n,i)[y0:y1,x0:x1],None,fx=2,fy=2,interpolation=cv2.INTER_LANCZOS4)
    return a
@functools.lru_cache(6)
def flow6(n,i):
    x0,y0,x1,y1=BOX[n];a,b=[cv2.cvtColor(lo(n,j)[y0:y1,x0:x1],6) for j in(i,i+1)];d=cv2.DISOpticalFlow_create(2);o=[]
    for u,v in((a,b),(b,a)):F=d.calc(u,v,None);o.append(cv2.resize(F,None,fx=2,fy=2,interpolation=1)*2)
    if n==1 and 25<=i<=46:   # the window's glare fools optical flow: inside the phone, move with the tracked phone itself
        qa,qb=[(quad6(1,float(j))-np.float32([x0,y0]))*2 for j in(i,i+1)];Y,X=np.mgrid[:o[0].shape[0],:o[0].shape[1]].astype(np.float32)
        for h,(u,v) in enumerate(((qa,qb),(qb,qa))):
            Hm=persp(u,v);d=Hm[2,0]*X+Hm[2,1]*Y+Hm[2,2];G2=np.dstack([(Hm[0,0]*X+Hm[0,1]*Y+Hm[0,2])/d-X,(Hm[1,0]*X+Hm[1,1]*Y+Hm[1,2])/d-Y]).astype(np.float32);c=u.mean(0);m=np.zeros(X.shape,np.uint8);cv2.fillConvexPoly(m,np.int32(c+(u-c)*np.float32([1.09,1.07])),255);m=cv2.GaussianBlur(m,(0,0),5)[...,None].astype(np.float32)/255
            c2=lo(1,i if h==0 else i+1)[y0:y1,x0:x1].astype(np.float32);sk=((c2[...,2]-c2[...,0]>28)&(c2[...,2]-c2[...,1]>12)).astype(np.uint8);sk=cv2.morphologyEx(cv2.morphologyEx(sk,cv2.MORPH_OPEN,np.ones((5,5))),cv2.MORPH_CLOSE,np.ones((15,15)));sk=cv2.dilate(sk,np.ones((15,15)));sk[:int((u[2,1]*.55+u[1,1]*.45)/2)]=0
            sk=cv2.GaussianBlur(cv2.resize(sk.astype(np.float32),(X.shape[1],X.shape[0])),(0,0),4)[...,None];m=m*(1-sk);o[h]=(o[h]*(1-m)+G2*m).astype(np.float32)
    return o
@functools.lru_cache(4)
def _mg(h,w):y,x=np.mgrid[:h,:w].astype(np.float32);return x,y
@functools.lru_cache(4)
def take(n,t):
    i=int(t);u=t-i
    if u<.02:return hi(n,i)
    F,B=flow6(n,i);X,Y=_mg(*F.shape[:2]);a=cv2.remap(hi(n,i),X-F[...,0]*u,Y-F[...,1]*u,1,borderMode=1);b=cv2.remap(hi(n,i+1),X-B[...,0]*(1-u),Y-B[...,1]*(1-u),1,borderMode=1);return cv2.addWeighted(a,1-u,b,u,0)
def quad6(n,t):
    q,o=QS[n];i=int(t);u=t-i;return np.float32((1-u)*q[i-o]+u*q[min(len(q)-1,i-o+1)])
ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
UIQ=np.float32([[0,0],[928,0],[928,2078],[0,2078]])
def live(n,t,A,ui,glare=False):
    """film plate through A (720x1280 px -> frame), interface laid into the green: soft key, spill removed, the hand's own shadow and the window's reflection kept"""
    x0,y0,_,_=BOX[n];img=cv2.warpPerspective(take(n,round(t,3)),A@np.array([[.5,0,x0-.25],[0,.5,y0-.25],[0,0,1.]]),(W,H),flags=cv2.INTER_CUBIC,borderMode=1).astype(np.float32)
    q=cv2.perspectiveTransform(quad6(n,t)[None],A)[0];B_,G_,R_=img[...,0],img[...,1],img[...,2];c=q.mean(0);out=np.float32([v+(v-c)/np.linalg.norm(v-c)*(20 if glare else 7) for v in q])
    reg_=np.zeros((H,W),np.uint8);cv2.fillConvexPoly(reg_,np.int32(np.round(out*16)),255,cv2.LINE_AA,4);reg_=reg_/255.
    k=G_-np.maximum(R_,B_);a=np.clip((k-6)/60,0,1)
    if glare:
        in_=warp(DM,persp(UIQ,q),1,key=DMk)/255.;b=cv2.GaussianBlur(img,(0,0),1.6);sk=((b[...,2]-b[...,0]>20)&(b[...,2]-b[...,1]>9)).astype(np.uint8);
        sk=cv2.morphologyEx(sk*(in_>.5).astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5)));nb,lb,st,_c=cv2.connectedComponentsWithStats(sk,connectivity=4);keep=st[:,4]>4000;keep[0]=False;sk=cv2.morphologyEx(keep[lb].astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(41,41)))
        nb,lb,st,_c=cv2.connectedComponentsWithStats(1-sk,connectivity=4);sk[(st[:,4]<3000)[lb]]=1;ow=cv2.dilate(sk,np.ones((9,9)))*(in_<=.5);sk=np.maximum(sk,ow).astype(np.uint8);sk=np.clip((cv2.GaussianBlur(sk.astype(np.float32),(0,0),2.4)-.40)/.3,0,1);a=np.maximum(a*(1-sk),in_*(1-sk))
    a=(a*reg_).astype(np.float32);full=(a>.97).astype(np.float32);w=cv2.GaussianBlur(cv2.resize(full,(W//2,H//2),interpolation=3),(0,0),4);g=cv2.GaussianBlur(cv2.resize(G_*full,(W//2,H//2),interpolation=3),(0,0),4)
    g=cv2.resize(np.where(w>.02,g/(w+1e-4),GREF[n]*.7).astype(np.float32),(W,H));sh=np.clip(g/GREF[n],.35,1.04)[...,None]
    u=cv2.warpPerspective(np.clip(ui,0,255).astype(np.uint8),persp(UIQ,q),(W,H),flags=cv2.INTER_AREA if 0 else 1,borderMode=1) if 0 else warp(ui8(ui),persp(UIQ,q),1,1).astype(np.float32)
    u=(u*np.float32([.955,.985,1.])*.97+np.float32([6,7,8]))*sh
    if glare:
        r=np.clip(np.minimum(R_,B_)/235.,0,1)*full;r=cv2.resize(cv2.GaussianBlur(cv2.resize(r,(W//2,H//2),interpolation=3),(0,0),3.5),(W,H));r=ss(r,.12,1.)[...,None]*np.float32([.60,.63,.65]);u=255-(255-u)*(1-r)
    near=cv2.dilate((a>.05).astype(np.uint8),np.ones((13,13)))[...,None].astype(np.float32);near=cv2.GaussianBlur(near,(0,0),3)[...,None]
    lim=np.minimum(G_,np.where(R_>B_+14,(R_*.52+B_*.48)+3,np.maximum(R_,B_)))
    fg=img.copy();rest=1-a[...,None];gp=np.dstack([g*.4,g,g*.05]) 
    fg=np.clip((img-gp*a[...,None])/np.maximum(rest,.12),0,255);lg=np.minimum(fg[...,1],np.where(fg[...,2]>fg[...,0]+14,fg[...,2]*.52+fg[...,0]*.48+3,np.maximum(fg[...,2],fg[...,0])));fg[...,1]=lg
    nb_=np.dstack([img[...,0],lim,img[...,2]]);tl=np.clip((k-4)/14,0,1)[...,None]*(R_<B_+10)[...,None];nb_=nb_*(1-tl)+np.repeat(np.minimum(R_,150.)[...,None],3,2)*tl;ds=over(img,nb_,near);fg=np.where(a[...,None]>.02,fg,ds)
    if glare:fg=ds
    else:
        mg=np.minimum(fg[...,0],fg[...,2]);fg[...,1]=np.where((near[...,0]>.5)&(fg[...,1]<mg)&(mg<90),mg,fg[...,1])
        hu=np.clip((fg[...,0]-fg[...,2]-6)/16,0,1)[...,None]*(near>.5);fg=fg*(1-hu)+fg[...,2:3]*hu
    return fg*rest+u*a[...,None],q,a
def ui8(x):return x if x.dtype==np.uint8 else np.clip(x,0,255).astype(np.uint8)
def cam(z,cx,cy,X=540,Y=960):return A3(z,X-cx*z,Y-cy*z)
LOCK_=bgr(V+'lock.png').astype(np.float32);CHAT=UI1.astype(np.float32)
def unlock(f):
    k=sm(p(f,738,758))
    if k<=0:return LOCK_
    if k>=1:return CHAT
    n=int(k*2078);o=CHAT*(.35+.65*k);o[:2078-n]=LOCK_[n:];return o
def shot1(f):
    k=p(f,660,840);t=1+(f-660)*.4;z=1.5*mix(1.2,1.56,sm(k));A=cam(z,mix(418,452,sm(k)),mix(540,500,sm(k)),540,mix(960,1000,sm(k)))
    on=sm(p(f,674,684));ui=unlock(f)*on+np.float32([9,8,8])*(1-on)
    return scrim(live(1,t,A,ui,27<t<45)[0],f,'top')
def press6(f):return sm(p(f,894,901))*(1-sm(p(f,904,912)))
def screen6(f):
    if f<908:
        k=press6(f);b=CHAT.copy()
        if k>0:
            x,y,w,h=R_L;s=1-.04*k;ww,hh=int(w*s),int(h*s);b[y:y+h,x:x+w]=UI0[y:y+h,x:x+w];q=cv2.resize(UI1[y:y+h,x:x+w],(ww,hh),interpolation=3)*(1-.2*k);X,Y=x+(w-ww)//2,y+(h-hh)//2;b[Y:Y+hh,X:X+ww]=over(b[Y:Y+hh,X:X+ww],q,(rr(ww,hh,56)/255.)[...,None])
        return b
    e=site(p(f,908,944))
    if e>=1:return HABI
    b=CHAT.copy();x,y,w,h=[int(round(mix(a,c,e))) for a,c in zip(R_L,(0,0,928,2078))];s=w/928;fl=cv2.resize(HABI,(w,int(round(2078*s))),interpolation=3);top=int(mix(.38*fl.shape[0]-300*s,0,e));top=max(0,min(top,fl.shape[0]-h)) if fl.shape[0]>h else 0;c=fl[top:top+h]
    if c.shape[0]<h:c=cv2.resize(fl,(w,h))
    k=sm(p(f,908,917));old=cv2.resize(UI1[R_L[1]:R_L[1]+R_L[3],R_L[0]:R_L[0]+R_L[2]],(w,h)).astype(np.float32);c=over(old,c,k);b*=1-.6*e;m=(rr(w,h,min(mix(56,122,e),h//2-1,w//2-1))/255.)[...,None];b[y:y+h,x:x+w]=over(b[y:y+h,x:x+w],c,m);return b
_s=(WC[2]-WC[0])*CW0/1600/(WH[2]-WH[0]);_ox=540+((WC[0]+WC[2])/2-800)*CW0/1600-(WH[0]+WH[2])/2*_s;_oy=CY0+((WC[1]+WC[3])/2-1200)*CW0/1600-(WH[1]+WH[3])/2*_s
TQ=UIQ*np.float32(_s)+np.float32([_ox,_oy])
def shot2(f):
    t=53+(f-900)*.4;t=min(t,150+2*np.tanh((t-150)/2)) if t>148 else t;k=sm(p(f,840,1100));A=cam(1.5*mix(1.5,1.52,k),mix(413,383,k),mix(542,510,k),540,1060)
    z=(lambda x:x*x*x*(x*(6*x-15)+10))(p(f,1108,1148))
    if z>0:q=cv2.perspectiveTransform(quad6(2,t)[None],A)[0];A=persp(q,q*(1-z)+TQ*z)@A
    fd=sm(p(f,1118,1138));ui=screen6(f)
    if fd<1:img=scrim(live(2,t,A,ui)[0],f,'top',1-fd)
    if fd>0:
        base=STAGE if fd>=1 else over(img,STAGE,fd);q=cv2.perspectiveTransform(quad6(2,t)[None],A)[0];M=persp(UIQ,q);d=over(HABI,HABI0,sm(p(f,1133,1143)));m=warp(DM,M,1,key=DMk)[...,None]/255.*min(1,fd*1.6)*(1-sm(p(f,1150,1159)));img=over(base,warp(ui8(d),M,1,1).astype(np.float32),m)
        o=sm(p(f,1142,1151))
        if o>0:g=sm(p(f,1149,1158));img=card(img,CARD if g>=1 else ui8(over(CARD0,CARD,g)),540,CY0,CW0,key=CARDk if g>=1 else None,o=o)
    return img
T6=json.load(open(V+'tmap.json'))
def pull1(f):
    k=cl(f-1440,0,119);t=float(np.interp(k,range(120),T6['idx']));ui=bgr(V+f'rope/{int(round(k)):03d}.jpg');ui=cv2.resize(ui,(928,2078),interpolation=3);A=cam(1.5*mix(1.5,1.58,sm(k/119)),412,540,540,1060);w=p(f,1541,1560)**2.8
    if w>0:q=cv2.perspectiveTransform(quad6(3,t)[None],A)[0];fq=np.float32([[0,-OFF],[1080,-OFF],[1080,873*FS-OFF],[0,873*FS-OFF]]);A=persp(q,q*(1-w)+fq*w)@A
    return scrim(live(3,t,A,ui)[0],f,'top',1-p(f,1544,1556))
def pull(f):
    if f<1549:return pull1(f)
    return sum(pull1(cl(f+d,1440,1559.9)) for d in np.linspace(-.3,.3,15))/15
ROPE=rd(V+'rope2/000.png');CLOTH=bgr(V+'cloth.png');KL=0
def cordout(im,f):
    """the whole cord, knot and all, follows the pull out of the cloth to the right"""
    a=im.astype(np.float32);acc=0;n=9
    pos=lambda g:(cl((g-1559)/19.))**2.2*1.28*1170
    if pos(f-.4)>=1170*1.2:return im
    r=ROPE.astype(np.float32);pre=np.dstack([r[...,:3]*r[...,3:]/255.,r[...,3]])
    for d in np.linspace(-.35,.35,n):
        x=pos(f+d);acc=acc+cv2.warpAffine(pre,np.float32([[1,0,x],[0,1,-x*.03]]),(pre.shape[1],pre.shape[0]),flags=1)
    acc=acc/n;return np.clip(a*(1-acc[...,3:]/255.)+acc[...,:3],0,255).astype(np.uint8)
_yl=np.linspace(0,1,2619)[:,None,None].astype(np.float32)
def loomlight(im):
    x=im.astype(np.float32)/255;y=x**.76;y=y*(1.0+.16*np.exp(-((_yl-.70)/.22)**2));y=y*(1-.35*np.clip((.36-_yl)/.1,0,1));return np.clip(y*255,0,255).astype(np.uint8)
def loom(f):
    k=1080/1170;pan=K(f,26.38,27.0,0,1,INOUT);s=k*(1+.03*site(p(f,1560,1590))*(1-pan)+.06*pan+.03*p(f,1610,1709));bot,top=K(f,26.36,26.70,0,1250,INOUT),K(f,26.38,26.68,0,-1000,INOUT)
    if f<1582:im=cordout(CLOTH,f)
    else:
        im=loomlight(bgr(V+f'loom/{int(cl(f-1582,0,127)):03d}.jpg'));b,t=int(round(bot/k)),int(round(-top/k));h0=im.shape[0]
        for edge,sg in((SEAM+b,-1),(SEAM-t,1)):
            if 0<edge<h0 and (b or t):
                n=46;a,c=(max(0,edge-n),edge) if sg<0 else (edge,min(h0,edge+n))
                if c>a:d=(edge-np.arange(a,c)) if sg<0 else (np.arange(a,c)-edge);im[a:c]=(im[a:c]*(1-.45*np.exp(-d/16.)*min(1,(b+t)/90.))[:,None,None]).astype(np.uint8)
        if SEAM+b<h0:im[SEAM+b:]=CLOTH[SEAM:h0-b]
        if t<SEAM:im[:SEAM-t]=CLOTH[t:SEAM]
    cyy=(830+OFF)/k;y0=mix(830,960,pan);c=mix(cyy,2619-(1920-960)/s-6-125/s,pan);return warp(im,A3(s,540-585*s,y0-c*s),border=1).astype(np.float32)
# ---------------------------------------------------------------- film
def frame(f):
    if f<840:im=shot1(f)
    elif f<1160:im=shot2(f)
    elif f<1349:im=spot(f)
    elif f<1440:im=confirmed(f)
    elif f<1560:im=pull(f)
    elif f<1710:im=loom(f)
    else:im=seven(f)
    return subs(im,f)
DITHER=np.random.default_rng(7).random((H,W,1)).astype(np.float32)-.5
def grain(im,f):
    """no film grain: only sub-level rounding dither, so dark gradients do not band"""
    return np.clip(np.rint(im+DITHER*.9),0,255).astype(np.uint8)
def locked(a,b):
    """decode locked Remotion frames a..b-1"""
    for lo,hi in((0,335),(336,671),(1874,2099)):
        s,e=max(a,lo),min(b,hi+1)
        if s>=e:continue
        c=subprocess.Popen(['ffmpeg','-v','error','-i',f'{LOCK}{lo}-{hi}.mp4','-vf',f'select=between(n\\,{s-lo}\\,{e-1-lo}),scale=in_color_matrix=bt709:out_color_matrix=bt709,format=bgr24','-vsync','0','-f','rawvideo','-'],stdout=subprocess.PIPE)
        for f in range(s,e):yield f,np.frombuffer(c.stdout.read(W*H*3),np.uint8).reshape(H,W,3).astype(np.float32)
        c.wait()
def frames(a,b):
    if a<666:
        for f,im in locked(a,min(b,666)):yield f,(im if f<660 else over(im,shot1(f),sm((f-659)/7)))
    for f in range(max(a,666),min(b,1874)):yield f,frame(f)
    if b>1874:yield from locked(max(a,1874),b)
def enc(a,b,out,scale=None,fps=60,step=1,crf='12'):
    v=['-vf',('scale=%s:flags=area,'%scale if scale else '')+'scale=out_color_matrix=bt709,format=yuv420p']
    e=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(fps),'-i','-',*v,'-c:v','libx264','-preset','fast','-crf',crf,'-threads','1','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv',out],stdin=subprocess.PIPE)
    for f,im in frames(a,b):
        if (f-a)%step==0:e.stdin.write(grain(im,f).tobytes())
    e.stdin.close();assert e.wait()==0
if __name__=='__main__':
    c=sys.argv[1]
    if c=='still':
        for f in map(int,sys.argv[2:]):
            im=next(frames(f,f+1))[1];cv2.imwrite(V+f'still/{f:04d}.png',grain(im,f))
    elif c=='clip':enc(int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],*(('540:960',30,2,'20') if len(sys.argv)>5 else ()))
