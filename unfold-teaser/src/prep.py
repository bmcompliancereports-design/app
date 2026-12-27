"""Bakes every render plate from the seven original photographs (2x canvas = 2160x2700).
Layers are separated or re-sampled from original pixels only; nothing is redrawn."""
import cv2, numpy as np, os, sys
from scipy import ndimage as nd
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
A=lambda n:os.path.join(ROOT,'assets',n); O=os.path.join(ROOT,'build','plates'); os.makedirs(O,exist_ok=True)
IDS=dict(hardin=(8061,'hardin'),escolta=(8058,'escolta'),intramuros=(8062,'intramuros'),habi=(8059,'habi-whole'),
         amalfi=(8057,'amalfi'),piedra=(8063,'piedra-whole'),hamog=(8060,'hamog'))
def load(k):
    """either filename convention; highest resolution wins"""
    n,w=IDS[k]; c=[]
    for f in os.listdir(os.path.join(ROOT,'assets')):
        if f.rsplit('.',1)[0] in (f'IMG_{n}',w):
            im=cv2.imread(A(f))
            if im is not None: c.append(im)
    if not c: sys.exit(f'missing asset: {k} (IMG_{n}.* or {w}.*)')
    return max(c,key=lambda i:i.shape[0]*i.shape[1])
save=lambda n,i:cv2.imwrite(os.path.join(O,n+'.png'),np.clip(np.rint(i),0,255).astype(np.uint8),[cv2.IMWRITE_PNG_COMPRESSION,2])
def view(im,s,ax,ay,cx=540,cy=675,W=2160,H=2700,border=cv2.BORDER_REFLECT):
    """source px (ax,ay) lands on canvas (cx,cy) at s canvas-px per source-px; baked at 2x"""
    k=2*s; M=np.float32([[k,0,2*cx-k*ax],[0,k,2*cy-k*ay]])
    if k<1: im=cv2.GaussianBlur(im,(0,0),.35/k)
    return cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_LANCZOS4 if k>=1 else cv2.INTER_CUBIC,borderMode=border)
G=lambda i,s:cv2.GaussianBlur(i,(0,0),s)

# ---- Act III ring: 4:5 cover crops, centred on each cover's subject
focal=dict(amalfi=.6725,hamog=.5725)       # landscape originals: crop centre x (parasol + its shadow / Taal + streak)
for k in IDS:
    im=load(k); h,w=im.shape[:2]; cw,ch=(h*.8,h) if w/h>.8 else (w,w/.8)
    x=min(max(focal.get(k,.5)*w-cw/2,0),w-cw); y=(h-ch)/2
    s=816/cw
    save('ring_'+k,view(im,s,x+cw/2,y+ch/2,408,510,1632,2040))

# ---- 4A Hamog
im=load('hamog').astype(np.float32); h,w=im.shape[:2]; u=w/2000
P=np.array([(195,1160),(250,1070),(400,925),(540,845),(640,785),(780,732),(960,692),(1100,657),(1250,607),(1380,542),(1465,455),(1500,385),(1560,345),(1625,355),(1700,405),(1730,470),(1710,545),(1650,640),(1565,722),(1490,777),(1400,832),(1290,877),(1180,905),(1080,932),(1000,947),(880,977),(760,1022),(640,1087),(560,1142),(480,1202),(430,1262),(375,1320),(295,1325),(230,1262)])*u
m=np.zeros((h,w),np.float32); cv2.fillPoly(m,[P.astype(np.int32)],1.); hard=cv2.dilate(m,np.ones((9,9)))
soft=G(cv2.dilate(m,np.ones((25,25))),9*u)[...,None]
inv=1-hard; nc=G(im*inv[...,None],95*u)/(G(inv,95*u)[...,None]+1e-4)   # colour of the surrounding mist
scene=G(im,34*u)                                                    # the view, diffused by the mist
hf=im-G(im,16*u); dy=int(430*u)                                       # droplets from the same column, higher up
drop=np.pad(hf,((dy,0),(0,0),(0,0)),mode='reflect')[:h]
frost=im*(1-soft)+(.55*nc+.45*scene+1.15*drop)*soft
cx=(545+600)*u; s=1350/h
save('hamog_full',view(im,s,cx,h/2)); save('hamog_frost',view(frost,s,cx,h/2))

# ---- 4B Escolta: doors (disc recess emptied) + disc split into static light / turning detail
im=load('escolta').astype(np.float32); k=im.shape[1]/1752; ex,ey,er=874.54*k,1167.4*k,337.1*k; s=.788/k
yy,xx=np.mgrid[:im.shape[0],:im.shape[1]]; rr=np.hypot(xx-ex,yy-ey)
a=np.clip((er+3*k-rr)/2,0,1)[...,None]
ring=im[(rr>er+5*k)&(rr<er+17*k)].mean(0)
grad=.55+.45*np.clip(rr/er,0,1)[...,None]
doors=im*(1-a)+(ring*.8*grad+nd.gaussian_filter(np.random.default_rng(3).normal(0,3,im.shape[:2]),.8)[...,None])*a
save('esc_full',view(im,s,ex,ey)); save('esc_doors',view(doors,s,ex,ey))
S=1088; R=S/2-6; big=cv2.warpAffine(im,np.float32([[R/er,0,S/2-R/er*ex],[0,R/er,S/2-R/er*ey]]),(S,S),flags=cv2.INTER_LANCZOS4)
N=2880; pol=cv2.warpPolar(big,(int(R)+4,N),(S/2,S/2),R+4,cv2.INTER_CUBIC|cv2.WARP_FILL_OUTLIERS)   # rows = angle
med=np.stack([nd.median_filter(pol[...,c],size=(57,1),mode='wrap') for c in range(3)],-1)
L=nd.gaussian_filter1d(med,14,axis=0,mode='wrap')
Lc=cv2.warpPolar(L,(S,S),(S/2,S/2),R+4,cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP|cv2.WARP_FILL_OUTLIERS)
rs=np.hypot(*(np.mgrid[:S,:S]-S/2)); bad=rs>R+2; Lc[bad]=big[bad]
Lc=np.clip(Lc,1,255); D=np.clip(big/Lc,0,1.99)*128
D=np.where((rs<5)[...,None],128,D); Lc=np.where((rs<5)[...,None],big,Lc)
save('disc_light',Lc); save('disc_detail',D)

# ---- 4C Intramuros: left leaf / right leaf cut at the real crack; interior from the crack's own light
im=load('intramuros').astype(np.float32); h,w=im.shape[:2]; k=w/1752; g=G(im.mean(2),.7)
seam=886*k; s=1540/h
e=[]
for y in range(h):
    lv=np.median(g[y,int(881*k):int(889*k)]); r=g[y,int(889*k):int(902*k)]; b=np.where(r<lv*.72)[0]; e.append(int(889*k)+(b[0] if len(b) else 6))
e=nd.gaussian_filter1d(nd.median_filter(np.array(e,float),151,mode='nearest'),30,mode='nearest'); print('right-leaf edge',e.min(),e.max())
X=np.arange(w)[None]; la=np.repeat(np.clip(877.6*k-X+.5,0,1),h,0); ra=np.clip(X-(e[:,None]+1.2*k)+.5,0,1)
bleed=lambda i,m:np.where(m[...,None]>.99,i,G(i*(m>.99)[...,None],2.5)/(G((m>.99).astype(np.float32),2.5)[...,None]+1e-3))
for n,al in(('left',la),('right',ra)):
    al=al.astype(np.float32); c=view(bleed(im,al).astype(np.float32),s,seam,h/2,540,770,2224,3080); av=view(al,s,seam,h/2,540,770,2224,3080)
    save('int_'+n,np.dstack([c,np.clip(av,0,1)*255]))
prof=nd.gaussian_filter1d(im[:,int(881*k):int(889*k)].mean(1),17,axis=0); room=np.repeat(prof[:,None],w,1)
room=G(room.astype(np.float32),3); save('int_room',view(room,s,seam,h/2,540,770,2224,3080))

# ---- 4D Piedra: seal lifted off; paper + twine beneath come from directly beside it
im=load('piedra').astype(np.float32); h,w=im.shape[:2]; k=w/1752
hsv=cv2.cvtColor(im.astype(np.uint8),cv2.COLOR_BGR2HSV); H=hsv[...,0]
m=(((H<14)|(H>172))&(hsv[...,1]>120)&(hsv[...,2]>45)).astype(np.uint8); z=np.zeros_like(m); z[int(1390*k):int(1720*k),int(715*k):int(1040*k)]=1; m*=z
e_=lambda q:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(q,q)); m=cv2.morphologyEx(np.pad(m,60),cv2.MORPH_CLOSE,e_(int(61*k)|1))[60:-60,60:-60]   # specular glints belong to the wax
c=max(cv2.findContours(m,0,2)[0],key=cv2.contourArea); mk=np.zeros((h,w),np.float32); cv2.drawContours(mk,[c],-1,1.,-1)
mk=(G(mk,3*k)>.5).astype(np.float32); al=G(cv2.dilate(mk,np.ones((3,3))),.8)
sh=int(312*k); src=np.roll(im,sh,1); hole=G(cv2.dilate(mk,np.ones((3,3))),1.6)[...,None]
base=im*(1-hole)+src*np.float32([.76,.79,.81])*hole
s=1.455/k; c0=(875*k,1551*k)
save('pie_full',view(im,s,*c0)); save('pie_base',view(base,s,*c0)); save('pie_seal',np.dstack([view(im,s,*c0),np.clip(view(al,s,*c0),0,1)*255]))

# ---- cotton paper stock (zero-mean fibre tooth on the exact brand hexes)
r=np.random.default_rng(7); n=lambda s,a,sz=(2700,2160):(lambda q:q/q.std()*a)(nd.gaussian_filter(r.normal(size=sz),s,mode='wrap'))
t=n(.8,.9)+n(3,.9)+n((1.2,7),.5)+n((7,1.2),.4)+n(60,.7)
f=np.zeros((2700,2160),np.float32)
for _ in range(420):
    x,y=r.uniform(0,2160),r.uniform(0,2700); a0=r.uniform(0,6.28); L0=r.uniform(14,46); b=r.normal(0,.5); q=[(x+np.cos(a0+b*i/8)*L0*i/8,y+np.sin(a0+b*i/8)*L0*i/8) for i in range(9)]
    cv2.polylines(f,[np.int32(np.array(q)*8)],False,float(r.choice([-3.2,2.6])),1,cv2.LINE_AA,3)
t=t+G(f,.7); t-=t.mean()
for n_,hx in(('paper_bright',(0xF5,0xF0,0xE6)),('paper_wall',(0xF0,0xEB,0xDF)),('table',(0xE6,0xE0,0xD3))):
    save(n_,np.array(hx[::-1],float)+t[...,None]*(1 if n_!='table' else .7))
save('noise',128+np.dstack([n(9,30),n(26,34),n(3,30)]))
