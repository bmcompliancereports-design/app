"""Compositor for f660-1873 of the Unfold film, plus the shared grain pass. python3 hybrid.py still f1 f2 .. | clip a b out | render out"""
import cv2,numpy as np,json,sys,subprocess,os,functools
from PIL import Image,ImageDraw,ImageFont
cv2.setNumThreads(1);S=os.environ.get('SRC','/tmp/claude-0/s/461851518510/scratchpad/fin')+'/';D=os.environ.get('UP','/root/.claude/uploads/1bf797bc-b11e-5ba6-bce9-10d996f7fd65')+'/'
FONT='/tmp/claude-0/s/461851518510/scratchpad/font/';LOCK='/home/user/app/out/locked/'
W,H=1080,1920;ESP=np.float32([25,29,33]);LIN=(251,249,244);TER=(185,54,32)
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
SUB=[(673,832,['Introducing a more *intelligent* invitation.'],540,260,'top'),(840,1132,['Now, your guests, like Ninang Cora,','receive an exclusive, *personalized* link.'],540,260,'top'),
 (1153,1340,['Her *exact* name. Her *exact* number','of reserved seats.'],540,1600,''),(1349,1428,['Zero *confusion.*'],540,1600,''),
 (1439,1556,['She simply pulls','the digital *thread...*'],775,1600,'low'),(1592,1700,['...and the invitation *unfolds.*'],540,260,'soft'),(1710,1874,['Flawless weddings start with','*flawless* invitations.'],540,1600,'')]
@functools.lru_cache(16)
def subimg(i):
    _,_,L,cx,by,kind=SUB[i];im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im)
    for j,l in enumerate(L):
        parts=[(t,k%2) for k,t in enumerate(l.split('*')) if t];w=sum(G[k].getlength(t) for t,k in parts);x=cx-w/2;y=by-50*(len(L)-1-j)
        for t,k in parts:d.text((x,y),t,font=G[k],fill=(TER if k else LIN)+(255,),anchor='ls');x+=G[k].getlength(t)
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
def wrapped(f,with_card=True):
    """the royal wrap: clasp turns and lifts away, then the two velvet panels part on the exact centre seam"""
    o=.45*site(p(f,982,1034))+.55*sm(p(f,982,1034));base=np.empty((2078,928,3),np.float32);base[:]=ESP
    if o>0:
        if with_card:
            sh=np.zeros((2078,928),np.float32);sh[CTOP+18:CTOP+1326,28:900]=1;base*=1-.6*cv2.GaussianBlur(sh,(0,0),20)[...,None];m=(rr(CW,1308,10)/255.)[...,None];t=base[CTOP:CTOP+1308,28:900];t[:]=over(t,_cd,m)
        off=int(round(o*560));X=np.arange(928);dist=np.minimum(np.abs(X-(464-off)),np.abs(X-(464+off)));base*=1-(.62*np.exp(-dist/70.)*(1-.55*o))[None,:,None]
        L=DCL[:,:464][:, off:] if off<464 else None
        if L is not None and L.shape[1]:base[:,:464-off]=L;base[:,464+off:]=DCL[:,464:928-off]
        return base
    k=p(f,968,984);im=(DCL if k>0 else DATU).astype(np.float32).copy()
    if k>0:
        a=sm(k);sc=_dk*(1+.12*a);an=np.radians(48*a);h,w=CLASP.shape[:2];c,q=np.cos(an)*sc,np.sin(an)*sc;M=np.float32([[c,-q,CX-c*w/2+q*h/2],[q,c,CY-14*a-q*w/2-c*h/2]]);z=cv2.warpAffine(CLASP,M,(928,2078),flags=cv2.INTER_AREA);al=z[...,3:]/255.*(1-sm(p(f,975,984)));sh=cv2.GaussianBlur(al[...,0].astype(np.float32),(0,0),8+14*a);im*=1-.5*np.roll(sh,int(10+16*a),0)[...,None];im=over(im,z[...,:3],al)
    return im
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
def press(f):return p(f,892,905)*(1-sm(p(f,908,924)))+p(f,956,969)*(1-sm(p(f,973,1000)))
def cam2(f):
    s=PS*(1+.03*p(f,840,1122));c=np.float32([540,922]);return A3(s,c[0]*(1-s/PS),c[1]*(1-s/PS))
CY0,CW0=790,886
def card_cam(f):return CW0*(1+.06*sm(p(f,1150,1345))*.6+.06*.4*p(f,1150,1345))
def shot2(f):
    M0=cam2(min(f,1122)) if f<1122 else cam2(1122)@np.eye(3)
    k=p(f,1118,1160);z=k*k*k*(k*(6*k-15)+10);M=M0
    if z>0:
        H0=M0@persp(GL,Q2)@TX;a=H0@np.array([28,CTOP,1.]);b=H0@np.array([900,CTOP+1308,1.]);a,b=a[:2]/a[2],b[:2]/b[2];w0=b[0]-a[0];c0=(a+b)/2;w=w0*(card_cam(f)/w0)**z;s=w/w0;c1=c0+(np.array([540,CY0])-c0)*(1-(1-z)**1.0);M=A3(s,c1[0]-s*c0[0],c1[1]-s*c0[1])@M0
    img=warp(P2,M,cv2.INTER_LINEAR,cv2.BORDER_REPLICATE,key=P2k);h=warp(hz['h2'],M,cv2.INTER_LINEAR);d=press(f)
    if d>0:
        r=np.exp(-((xx-TIP[0]-70)**2+(yy-TIP[1]-110)**2)/(2*150.**2))*d;mx,my=xx+3.5*r,yy-7*r;img=cv2.remap(img,mx,my,1);h=cv2.remap(h,mx,my,1)
    img=img.astype(np.float32);h=h.astype(np.float32)/255;fd=sm(p(f,1122,1146))
    ui=screen2(f) if f<1040 else _late()
    img=phone(img,ui,M@persp(GL,Q2),h,.4,(-9,6,12-3*d))
    img=scrim(img,f,'top',1-fd)
    if fd>0:
        q=M@persp(GL,Q2)@TX;a=q@np.array([28,CTOP,1.]);b=q@np.array([900,CTOP+1308,1.]);a,b=a[:2]/a[2],b[:2]/b[2]
        st=card(STAGE,CARD,(a[0]+b[0])/2,(a[1]+b[1])/2,b[0]-a[0],key=CARDk);img=over(img,st,fd)
    return img
_late=functools.lru_cache(1)(lambda:wrapped(1040))
def spot(f):
    w=card_cam(f);img=card(STAGE,CARD,540,CY0,w,key=CARDk);s=w/1600;Y=lambda v:CY0+(v-1200)*s;a=sm(p(f,1160,1180));m=sm(p(f,1228,1252))
    y=mix(Y(1683),Y(1822),m);rx,ry=mix(330,190,m)*s*2.0,mix(105,62,m)*s*1.7
    d=((xx-540)/rx)**2+((yy-y)/ry)**2;g=1/(1+d**2);inside=1-np.clip(1-g,0,1)*.52*a;img=img*inside[...,None]
    # the thread: under her name, then under her seats
    n=site(p(f,1176,1204))
    if n>0:
        hw=mix(285,110,m)*s;yy0=mix(Y(1768),Y(1862),m);x0=540-hw;m_=np.zeros((H,W),np.uint8);cv2.line(m_,(int(x0*16),int(yy0*16)),(int((x0+2*hw*n)*16),int(yy0*16)),255,6,cv2.LINE_AA,4);img=over(img,np.float32([44,72,205]),(m_/255.)[...,None])
    return img
CF,CF0=bgr('conf.png'),bgr('conf0.png');CFk,CF0k=reg(CF),reg(CF0)
def confirmed(f):
    k=p(f,1349,1439);w=886*(1+.03*k);t=CF0.copy() if False else CF0.copy();c=sm(p(f,1366,1384));x=546-10;n=int(112*c)
    if n:t[720:840,x:x+n]=CF[720:840,x:x+n]
    return card(thread(STAGE,CY0,1,14*np.sin(k*2.2)),t,540,CY0,w)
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
def loom(f):
    i=int(cl(f-1560,0,149));im=bgr(f'loom/{i:03d}.jpg');s=1080/1170*(1+.045*site(p(f,1560,1610))*(1-sm(p(f,1610,1709))));return warp(im,A3(s,540-585*s,830*(1-s*1170/1080)-OFF*s*1170/1080),border=1).astype(np.float32)
# ---------------------------------------------------------------- the message arrives: moving footage, two pieces around the clip's own cut
CUT=718;QA=np.load(S+'q1a.npy');QB=np.load(S+'q2.npy')
f2=functools.lru_cache(8)(lambda i:cv2.imread(S+f'c2/{i:03d}.png'));h2m=functools.lru_cache(8)(lambda i:cv2.imread(S+f'm2/{i:03d}.png',0).astype(np.float32)/255)
@functools.lru_cache(6)
def flow2(i):
    a,b=[cv2.cvtColor(f2(j),6) for j in(i,i+1)];d=cv2.DISOpticalFlow_create(1);return d.calc(a,b,None),d.calc(b,a,None)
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
    if f<CUT:
        o=sm(p(f,682,692))
        if o>0:
            R=img[...,2];ss=lambda x,a,b:np.clip((x-a)/(b-a),0,1);h=ss(R,58,96)*ss(R-img[...,0],16,34);h=h*h*(3-2*h);b=cv2.erode(cv2.morphologyEx((h>.5).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((21,21))),np.ones((7,7)));h=cv2.GaussianBlur(np.maximum(h,b).astype(np.float32),(0,0),.8)
            img=over(img,phone(img,chat(f),persp(GL,q),h,.4,(-6,-5,9)),o)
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
    return card(thread(STAGE,CY0,1,12*np.sin((f-1710)/19)),t,x,y,ww,r,key=CVk[i],mb=mb)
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
            im=next(frames(f,f+1))[1];cv2.imwrite(S+f'still/{f:04d}.png',grain(im,f))
    elif c=='clip':enc(int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],*(('540:960',30,2,'20') if len(sys.argv)>5 else ()))
