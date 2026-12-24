"""Asset preparation. usage: prep.py WORK_DIR SCENE   (WORK_DIR holds w/<clip>/%04d.jpg, ref/%04d.jpg = 1080p master, assets/)"""
import sys,os,cv2,numpy as np
PX0,PY0,PW=8,110,700
S,scene=sys.argv[1:3]; OUT=os.path.join(os.path.dirname(__file__),'..','public'); cv2.setNumThreads(1)
rd=lambda p:cv2.imread(f'{S}/{p}'); ref=lambda n:rd(f'ref/{n+1:04d}.jpg')
def wr(p,a,q=95):
    p=f'{OUT}/{p}'; os.makedirs(os.path.dirname(p),exist_ok=True); cv2.imwrite(p,a,[cv2.IMWRITE_JPEG_QUALITY,q])
def up(a,w):
    h=round(a.shape[0]*w/a.shape[1]); s=w/a.shape[1]
    b=cv2.resize(a,(w,h),interpolation=cv2.INTER_LANCZOS4 if s>1 else cv2.INTER_AREA)
    if s>1.2:                                   # honest upscale: Lanczos + light unsharp, nothing invented
        g=cv2.GaussianBlur(b,(0,0),1.4); b=cv2.addWeighted(b,1.45,g,-.45,0)
    return b
def stab(fr,box,ref_i):
    """affine ECC alignment on `box`: for the store, where the camera arcs and no single plane can be pinned"""
    x0,y0,x1,y1=box; g=lambda a:cv2.cvtColor(a[y0:y1,x0:x1],cv2.COLOR_BGR2GRAY).astype(np.float32)
    T=g(fr[ref_i]); W=np.eye(2,3,dtype=np.float32); out=[]
    for a in fr:
        try:_,W=cv2.findTransformECC(T,g(a),W,cv2.MOTION_AFFINE,(3,60,1e-5),None,5)
        except cv2.error:print('ECC kept previous alignment')
        A=W.copy(); A[:,2]+=np.array([x0,y0])-A[:,:2]@np.array([x0,y0])
        out.append(cv2.warpAffine(a,A,(a.shape[1],a.shape[0]),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE))
    return out
def lock(fr,box,ref_i=0,smooth=0):
    """register every frame to fr[ref_i] on the object inside `box` (SIFT + RANSAC similarity). Returns frames and the common valid rectangle."""
    x0,y0,x1,y1=box; sf=cv2.SIFT_create(3000,contrastThreshold=.015); g=lambda a:cv2.cvtColor(a,cv2.COLOR_BGR2GRAY)
    m=np.zeros(fr[0].shape[:2],np.uint8); m[y0:y1,x0:x1]=255; k0,d0=sf.detectAndCompute(g(fr[ref_i]),m)
    wide=np.zeros_like(m); wide[max(0,y0-60):y1+60,max(0,x0-60):x1+60]=255; P=[]
    for a in fr:
        k,d=sf.detectAndCompute(g(a),wide); q=[u for u,v in cv2.BFMatcher().knnMatch(d,d0,k=2) if u.distance<.75*v.distance]
        M,inl=cv2.estimateAffinePartial2D(np.float32([k[u.queryIdx].pt for u in q]),np.float32([k0[u.trainIdx].pt for u in q]),ransacReprojThreshold=1.5,maxIters=5000,confidence=.999)
        assert inl.sum()>25,(len(q),inl.sum()); P.append(M)
    P=np.stack(P)
    if smooth:                                 # sub-pixel match noise out, real drift stays corrected
        r=smooth; Q=np.pad(P,((r,r),(0,0),(0,0)),mode='edge'); 
        P=np.stack([np.median(Q[i:i+2*r+1],0) for i in range(len(P))])
    h,w=fr[0].shape[:2]; ok=np.ones((h,w),np.uint8); out=[]
    for a,M in zip(fr,P):
        out.append(cv2.warpAffine(a,M,(w,h),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)); ok&=cv2.warpAffine(np.ones((h,w),np.uint8),M,(w,h))
    ys=np.where(ok[:,w//2])[0]; xs=np.where(ok[h//2])[0]; print(scene,'valid x',xs.min(),xs.max(),'y',ys.min(),ys.max(),'of',w,h)
    return out
if scene=='graphite':
    for k in range(42): wr(f'graphite/{k:03d}.jpg',up(rd(f'w/graphite/{min(168,k*3+1+int(os.environ.get("G0","43"))):04d}.jpg'),1080))
elif scene=='laptop':
    for k in range(40): wr(f'red/{k:03d}.jpg',rd(f'w/laptop_red/{38+k:04d}.jpg'))
    wr('perspective.jpg',rd('w/laptop_red/0180.jpg')); wr('vision.jpg',rd('w/laptop_vision/0020.jpg')); wr('reflection.jpg',rd('w/laptop_vision/0145.jpg'))
    for k in range(30): wr(f'ww/{k:03d}.jpg',up(rd(f'w/written_word_laptop/{600+k:04d}.jpg'),1080))
elif scene=='painting':
    import paint
    P0=int(os.environ.get("P0","15")); idx=[round(P0+k*24/15) for k in range(79)]                       # 15 fps, real time: palette → canvas → stroke
    F=[rd(f'w/bons_painting/{n:04d}.jpg') for n in idx]
    E=[rd(f'w/bons_painting/{n:04d}.jpg') for n in range(1,17,2)]      # before the brush arrives: gives a clean plate of the coat
    G=lock(E+F,(140,300,440,870),len(E)+10)                                    # the canvas is the fixed point
    cv=lambda a:float(np.median(a[400:640,165:215]))                  # blank canvas patch
    base=np.median([cv(a) for a in G]); G=[np.clip(a*(base/cv(a)),0,255).astype(np.float32) for a in G]
    E,G=G[:8],G[8:]; med=np.median(np.stack(G),0).astype(np.float32); early=np.median(np.stack(E),0).astype(np.float32)
    warm=lambda p:cv2.GaussianBlur(p[...,2]-p[...,0],(0,0),2); q=np.zeros(med.shape[:2],np.uint8); cv2.fillPoly(q,[(np.int32(paint.CANVAS)*PW/1080+[PX0,PY0]).astype(np.int32)],1)
    use=(q>0)&(warm(early)+4<warm(med)); x0,y0,x1,y1=[int(v*PW/1080+o) for v,o in zip(paint.BOX,(PX0,PY0)*2)]; use[y0:y1,x0:x1]=True
    use=cv2.GaussianBlur(use.astype(np.float32),(0,0),2)[...,None]; med=med*(1-use)+early*use
    lock1=lambda a:(lambda m:(med*(1-m)+a*m).astype(np.uint8))(np.clip((cv2.GaussianBlur(np.abs(a-med).max(2),(0,0),3)-7)/9,0,1)[...,None])   # temporal lock: only what truly moves is updated
    U=[up(lock1(a)[PY0:PY0+round(PW*1232/952),PX0:PX0+PW],1080) for a in G]
    if os.environ.get('CACHE'): np.savez(os.environ['CACHE'],U=np.stack(U),plate=up(med.astype(np.uint8)[PY0:PY0+round(PW*1232/952),PX0:PX0+PW],1080))
    U2,M=(U,[np.ones(U[0].shape[:2],np.float32)]*len(U)) if os.environ.get("RAW") else paint.render(U,up(med.astype(np.uint8)[PY0:PY0+round(PW*1232/952),PX0:PX0+PW],1080))                              # canvas texture and wet paint, behind the hand and brush
    for k,a in enumerate(U2):
        off=M[k]==0; assert (a[off]==U[k][off]).all()                # painter, brush, palette: bit-identical to the footage
        cv2.imwrite(f'{OUT}/painting/{k:03d}.jpg',a,[cv2.IMWRITE_JPEG_QUALITY,97,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444])
        if os.environ.get('MATTE'): cv2.imwrite(f"{os.environ['MATTE']}/{k:03d}.png",(M[k]*255).astype(np.uint8))
elif scene=='store':
    F=stab([rd(f'w/mernels_store/{n:04d}.jpg') for n in range(1,47)],(170,50,420,230),20)
    for k,a in enumerate(F): wr(f'store/{k:03d}.jpg',up(a[2:446,177:520],1100))
elif scene=='ganache':
    for k in range(30): wr(f'ganache/{k:03d}.jpg',rd(f'w/ganache_macro/{k+1:04d}.jpg'))
elif scene=='kp':
    A=lock([rd(f'w/kp_quest_new/{30+round(k*1.6):04d}.jpg') for k in range(38)],(0,0,1280,330),19,2)
    for k,a in enumerate(A): wr(f'kpA/{k:03d}.jpg',up(a[8:712,11:1269],1080))
    for k in range(30): wr(f'kpB/{k:03d}.jpg',up(rd(f'w/kp_quest_new/{124+round(k*1.6):04d}.jpg')[34:514,50:730],1080))
    for k in range(14): wr(f'kpC/{k:03d}.jpg',up(rd(f'w/kp_quest_new/{212+round(k*1.6):04d}.jpg')[240:720,300:980],1080))
elif scene=='pulo':
    X0,X1=72,1008; g=lambda a:cv2.cvtColor(a,cv2.COLOR_BGR2GRAY)
    hd0=ref(540); H=g(hd0)[270:360,110:900]
    def hy(a):
        r=cv2.matchTemplate(g(a)[240:400,100:910],H,cv2.TM_CCOEFF_NORMED); _,_,_,l=cv2.minMaxLoc(r); return l[1]+240-270,l[0]+100-110
    keys=list(range(541,675,4)); dy0=[hy(ref(k)) for k in keys]; print('card drift',dy0[0],dy0[len(dy0)//2],dy0[-1])
    T,B=392,1180; rows=[]
    for k,(dy,dx) in zip(keys,dy0): rows.append(ref(k)[T+dy:B+dy,X0+dx:X1+dx])
    off=[0]
    for a,b in zip(rows,rows[1:]):
        t=g(b)[:260]; r=cv2.matchTemplate(g(a),t,cv2.TM_CCOEFF_NORMED); _,v,_,l=cv2.minMaxLoc(r); off.append(off[-1]+l[1]); 
        if v<.9: print('weak match',v,l)
    L=off[-1]+B-T; acc=np.zeros((L,936,3),np.float32)
    acc[:]=0; done=0
    for o,a in zip(off,rows):
        if o+a.shape[0]>done: acc[done:o+a.shape[0]]=a[done-o:]; done=o+a.shape[0]
    print('offsets',off); wr('pulo_page.jpg',acc.astype(np.uint8)); wr('pulo_head.jpg',hd0[264:392,X0:X1])
    p=rd('assets/pulo.png'); wr('pulo_poster.jpg',up(p[:,0:740],1080))
elif scene=='batch':
    c=rd('assets/batchcraft.jpg'); wr('batch_title.jpg',up(c[:,90:1352],1080))
    for k,n in enumerate(range(721,870,4)): wr(f'batch/{k:03d}.jpg',ref(n)[262:1300,68:1012])
elif scene=='stills':
    c=rd('assets/saligan.jpg'); print(c.shape); wr('saligan.jpg',up(c[0:1620,1620:2872],1080))
    c=rd('assets/gabay.jpg'); wr('charter.jpg',up(c[170:1410,1480:2438+300],1080))
    for n,e in (('laundry','jpg'),('atelier','jpg'),('buildquote','png'),('jukebox','jpg'),('bantay','jpg')): wr(f'cov_{n}.jpg',cv2.resize(rd(f'assets/{n}.{e}'),(1920,1080),interpolation=cv2.INTER_AREA))
    for n,b in (('1',(74,68,290,412)),('2',(72,80,378,384)),('3',(624,97,930,401))):
        x0,y0,x1,y1=b; wr(f'essay{n}.jpg',up(rd(f'assets/essay_0{n}.jpg')[y0:y1,x0:x1],440))
