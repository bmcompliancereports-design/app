# Prepares the opening (REF_01's edit, applied to the G. Studio site) and the layers for the artwork, award and portrait scenes. Deterministic; nothing is generated.
import cv2, numpy as np, os, sys, subprocess, json
from concurrent.futures import ThreadPoolExecutor
from scipy.interpolate import PchipInterpolator as P
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),"../../public/"); A=R+"assets/v20b/"; O=R+"intermediates/v20b/"; Q=R+"intermediates/seq/"
part=sys.argv[1:] or ["layers","open"]
def grab(f,t):
    r=subprocess.run(["ffmpeg","-v","error","-ss",str(t),"-i",f,"-frames:v","1","-f","image2pipe","-vcodec","png","-"],capture_output=True).stdout
    return cv2.imdecode(np.frombuffer(r,np.uint8),1)
if "layers" in part:
    # 1180x1654 stills. One of the five works is left out.
    for name,s_ in [("art0",.7),("art1",1.9),("art2",3.1),("art3",5.3)]: cv2.imwrite(O+name+".jpg",grab(A+"ARTWORKS.mov",s_),[1,95])
    cv2.imwrite(O+"award.jpg",cv2.imread(A+"AWARD.png"),[1,95]); cv2.imwrite(O+"icymi.jpg",cv2.imread(A+"ICYMI.jpg"),[1,95])
    s=cv2.imread(R+"assets/covers/Cover-Ang-Saligan.jpg"); k=2880/747; M=cv2.getPerspectiveTransform(np.float32([[463,10],[736,43],[690,416],[417,383]])*k,np.float32([[0,0],[900,0],[900,1236],[0,1236]])); cv2.imwrite(O+"saligan.jpg",cv2.warpPerspective(s,M,(900,1236),flags=cv2.INTER_AREA),[1,95])
    f=lambda n:[x for x in os.listdir(A) if x.startswith(n)][0]
    p1=cv2.imread(A+f("p1-verm")); al=cv2.imread(A+f("p1-cut"),-1)[:,:,3]; al=cv2.GaussianBlur(cv2.erode(al,np.ones((3,3),np.uint8)),(0,0),1.0)
    cv2.imwrite(O+"man.png",np.dstack([p1,al]))
    # The red wall behind him, rebuilt from its own colour.
    H,W=al.shape; w=(cv2.dilate(al,np.ones((41,41),np.uint8))<5).astype(np.float32); sm=cv2.resize(p1,(W//8,H//8),interpolation=3).astype(np.float32); ws=cv2.resize(w,(W//8,H//8),interpolation=3)
    acc=np.zeros_like(sm); ww=np.zeros_like(ws)
    for sg in (6,14,30,70):
        k=10.0**(-sg/8); acc+=k*cv2.GaussianBlur(sm*ws[:,:,None],(0,0),sg); ww+=k*cv2.GaussianBlur(ws,(0,0),sg)
    b=cv2.GaussianBlur(cv2.resize(acc/ww[:,:,None],(W,H),interpolation=cv2.INTER_CUBIC),(0,0),24); b+=np.random.default_rng(1).normal(0,1.2,b.shape); cv2.imwrite(O+"redwall.jpg",np.clip(b,0,255).astype(np.uint8),[1,96])
    # Portrait backgrounds for the second wall: the site's portraits, graded to its red.
    for n,src,cx,z in [("bg0","p1-verm",.74,1.4),("bg1","p4",.68,1.12),("bg2","p5",.66,1.2)]:
        i=cv2.imread(A+f(src)); h=int(H/z); wd=int(h*9/16); x=int(np.clip(cx*W-wd/2,0,W-wd)); y=0 if z<1.5 else 20; c=cv2.resize(i[y:y+h,x:x+wd],(1080,1920),interpolation=cv2.INTER_CUBIC).astype(np.float32)
        if n!="bg0":
            L=c.mean(2)/255; L=np.clip((L-.05)/.62,0,1); xs=[0,.35,.7,1]; c=np.dstack([np.interp(L,xs,v) for v in ([5,8,22,120],[5,8,20,130],[6,120,205,255])])
        cv2.imwrite(O+n+".jpg",np.clip(c,0,255).astype(np.uint8),[1,94])
if "open" in part:
    v=cv2.VideoCapture(A+"GSTUDIO_v3.mp4"); V=[]
    while len(V)<70:
        ok,i=v.read(); 
        if not ok: break
        V.append(i)
    def shot(i,z=1.0):
        # The clip carries an on-screen label in its top 230 px: crop below it.
        i=i[232:]; h,w=i.shape[:2]; cw=h*9/16; k=1080/cw*z; M=np.float32([[k,0,540-k*w/2],[0,k,960-k*h/2]]); return cv2.warpAffine(i,M,(1080,1920),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    plate=V[62].copy(); m=np.zeros(plate.shape[:2],np.uint8); m[180:235,30:240]=255; m[180:235,940:1065]=255; plate=cv2.inpaint(plate,m,9,cv2.INPAINT_TELEA); 
    T,B=518,1082; e=np.linspace(0,1,B-T)[:,None,None]; soft=lambda s:cv2.GaussianBlur(s.astype(np.float32).mean(0)[None],(0,0),sigmaX=5,sigmaY=.1); plate[T:B]=np.clip(soft(plate[T-40:T])*(1-e)+soft(plate[B:B+6])*e+cv2.GaussianBlur(np.random.default_rng(2).normal(0,9,(B-T,1080,1)).astype(np.float32),(0,0),1.6)[:,:,None],0,255).astype(np.uint8) # the old window goes; the new one covers this area
    plate=cv2.GaussianBlur(plate,(0,0),1.6)
    s=P([30,150,300,397,500,700,850,914],[.9387,.9458,.9736,1,1.0328,1.0993,1.1362,1.1444])
    idx=P([74,130,196,250,292,330,352,440,462,536,556,600],[26,100,205,296,372,428,466,585,622,764,796,900]) # legible lines run near real time, holds are shortened
    WW,WH=1016,604; X,Y=32,560
    yy,xx=np.mgrid[0:WH,0:WW]; r=16; dx=np.maximum(np.maximum(r-xx,xx-(WW-1-r)),0); dy=np.maximum(np.maximum(r-yy,yy-(WH-1-r)),0); mask=np.clip(r+.5-np.hypot(dx,dy),0,1)[:,:,None].astype(np.float32)
    sh=np.zeros((1920,1080),np.float32); sh[Y+14:Y+WH+26,X:X+WW]=1; sh=1-.55*cv2.GaussianBlur(sh,(0,0),26)[:,:,None]
    def window(f):
        i=int(round(float(idx(f)))); k=float(s(i)); q=np.float32([[101,647],[980,647],[980,1168],[101,1168]])*k+np.float32([538.5,801.6])*(1-k)
        c=cv2.imread(Q+"c4/%04d.jpg"%(i+1)); return cv2.warpPerspective(c,cv2.getPerspectiveTransform(q,np.float32([[0,0],[WW,0],[WW,WH],[0,WH]])),(WW,WH),flags=cv2.INTER_CUBIC).astype(np.float32)
    def zoomblur(i,amt,n=14):
        acc=np.zeros(i.shape,np.float32)
        for t in np.linspace(0,amt,n): k=1+t; acc+=cv2.warpAffine(i,np.float32([[k,0,540*(1-k)],[0,k,860*(1-k)]]),(1080,1920),borderMode=cv2.BORDER_REPLICATE)
        return acc/n
    def one(f):
        if f<18: o=shot(V[min(7,f*8//18)],1.0+.05*f/18)
        elif f<46: o=shot(V[8+min(10,(f-18)*11//28)],1.04+.04*(f-18)/28)
        elif f<74:
            o=shot(V[20+min(11,(f-46)*12//24)],1.0+.03*(f-46)/28+(max(0,f-66)/8)**2*.9)
            if f>66: o=zoomblur(o,.05*(f-66))
        else:
            z=1.0+.05*(f-74)/520; p=cv2.warpAffine(plate,np.float32([[z,0,540*(1-z)],[0,z,1100*(1-z)]]),(1080,1920),flags=cv2.INTER_CUBIC).astype(np.float32)*sh
            w=window(f); p[Y:Y+WH,X:X+WW]=p[Y:Y+WH,X:X+WW]*(1-mask)+w*mask; o=p
            if f<90: o=zoomblur(np.clip(o,0,255).astype(np.uint8),.34*(1-(f-74)/16)**2.2,16)
        cv2.imwrite(Q+"open/%04d.jpg"%(f+1),np.clip(o,0,255).astype(np.uint8),[1,95])
    with ThreadPoolExecutor(4) as e: list(e.map(one,range(600)))
    print("opening 600 frames")
