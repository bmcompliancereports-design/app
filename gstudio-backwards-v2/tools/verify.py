"""Pixel checks on the delivered MP4: python3 tools/verify.py MASTER.mp4 MEASURE.json WORKDIR"""
import sys, os, json, subprocess, numpy as np, cv2
from concurrent.futures import ThreadPoolExecutor
V, MJ, WD = sys.argv[1:4]; os.makedirs(WD, exist_ok=True)
CUES = [(9,138),(163,226),(261,361),(369,478),(736,820),(829,899),(929,1012),(1021,1085),(1118,1222),(1254,1332),(1362,1476),(1784,1867),(1876,1988)]
KIN = [(1556,1036,'One creative'),(1600,1036,'perspective.'),(1600,924,'One creative (fed)'),(1655,1036,'What should'),(1695,1036,'your next project'),(1740,1036,'make possible?'),(1740,924,'your next project (fed)'),(1740,812,'What should (fed)')]
ART = [(690,1344,84,'FIRST PLACE'),(690,1400,32,'UP Painters’ Club'),(690,1484,44,'‘No Matter What I Wear’')]
END = [(2110,812,'G. STUDIO'),(2110,952,'COMMENT PREVIEW'),(2110,1008,'for a free…'),(2110,1092,'OR TAP THE LINK')]
need = sorted({(a+b)//2 for a,b in CUES} | {k[0] for k in KIN+END+ART} | set(range(1174,1182)) | {168,202,230} | set(range(290,478,4)) | {1250,1335,1900,1985} )
def get(ch): subprocess.run(['ffmpeg','-v','error','-y','-threads','1','-i',V,'-vf',"select='"+'+'.join(f'eq(n,{n})' for n in ch)+"'",'-fps_mode','passthrough',f'{WD}/{ch[0]:04d}_%03d.png'],check=True); return [(n,f'{WD}/{ch[0]:04d}_{i+1:03d}.png') for i,n in enumerate(ch)]
chunks = [need[i::4] for i in range(4)]
F = {n:p for r in ThreadPoolExecutor(4).map(get, [sorted(c) for c in chunks]) for n,p in r}
rd = lambda n: cv2.imread(F[n]); G = lambda n: cv2.cvtColor(rd(n),cv2.COLOR_BGR2GRAY).astype(float)
def Y(c): c=np.asarray(c,float)[::-1]/255; c=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4); return float(c@[.2126,.7152,.0722])
cr = lambda a,b: (max(Y(a),Y(b))+.05)/(min(Y(a),Y(b))+.05)
def line(n, base, size, x0=66, x1=1006):
    im = rd(n)[base-size:base+size//2, x0:x1].astype(float); bg = np.median(im.reshape(-1,3),0); d = np.abs(im-bg).max(2); sat = im[...,2]-im[...,0]
    red = (sat-(bg[2]-bg[0]) > 90); ink = (d > .55*d.max()) | red; plain = ink & ~cv2.dilate(red.astype(np.uint8),np.ones((9,9))).astype(bool)
    row = ink.sum(1).astype(float); drop = row[:-1]-row[1:]; k = int(drop[size-6:size+6].argmax())+size-6; xs = np.where(ink.any(0))[0]
    paper = np.median(im[d < .1*d.max()],0); c = lambda m: cr(np.median(im[m & (cv2.erode(m.astype(np.uint8),np.ones((3,3)))>0)],0), paper) if (cv2.erode(m.astype(np.uint8),np.ones((3,3)))>0).sum()>8 else None
    return base-size+k+1, c(plain), c(red), (xs.min()+xs.max())/2+x0
out = {}
print('TYPE  frame  expected  measured  mod28  contrast, centre (540 = middle)')
T=[]
for (n,b,s,t) in [((a+c)//2,1568,44,f'caption {a}-{c}') for a,c in CUES]+[(n,b,96,t) for n,b,t in KIN]+ART+[(n,b,s,t) for (n,b,t),s in zip(END,(96,60,44,30))]:
    y,c,v,mid = line(n,b,s); T.append(dict(f=n,id=t,exp=b,got=y,cr=c,stress=v,mid=mid)); print(f'{t:28} f{n:<5} {b:5} {y:5} {y%28:3}  ink {c or 0:5.2f}  vermilion {v or 0:5.2f}  centre x {mid:.1f}')
out['type']=T
print('WIPE 2 edge x (columns that differ from the outgoing page)'); W=[]; a=rd(1174).astype(float)
for n in range(1175,1181):
    d=np.abs(rd(n).astype(float)-a).mean(2); e=[]
    for y0,y1 in ((312,612),(1112,1502)):
        c=np.where((d[y0:y1,70:1010]>25).mean(0)>.3)[0]; e.append(int(c.min())+70 if len(c) else 1016)
    W.append(e); print('  f',n,e)
out['wipe2']=W
sob=lambda g: cv2.magnitude(cv2.Sobel(g,cv2.CV_64F,1,0),cv2.Sobel(g,cv2.CV_64F,0,1))
def shift(a,b,r,edge=True):
    x0,y0,x1,y1=r; p,q=G(a)[y0:y1,x0:x1],G(b)[y0:y1,x0:x1]; f=(lambda z:sob(z)/(sob(z).std()+1e-6)) if edge else (lambda z:z)
    p,q=f(p),f(q); (dx,dy),resp=cv2.phaseCorrelate(p,q,cv2.createHanningWindow(p.shape[::-1],cv2.CV_64F)); return round(dx,3),round(dy,3),round(resp,3)
out['bezel']=[shift(168,n,(80,1162,1000,1402)) for n in (202,230)]; print('BEZEL LOCK F168→F202, F168→F230 keyboard/deck dx,dy,resp',out['bezel'])
def track(a,b,r):
    A,B=[np.clip(G(n),0,255).astype(np.uint8) for n in (a,b)]; x0,y0,x1,y1=r; m=np.zeros(A.shape,np.uint8); m[y0:y1,x0:x1]=255; k=dict(winSize=(31,31),maxLevel=4)
    p=cv2.goodFeaturesToTrack(A,300,.01,8,mask=m); q,s,_=cv2.calcOpticalFlowPyrLK(A,B,p,None,**k); c,t,_=cv2.calcOpticalFlowPyrLK(B,A,q,None,**k)
    ok=(s.ravel()==1)&(t.ravel()==1)&(np.linalg.norm((c-p).reshape(-1,2),axis=1)<1); d=np.median((q-p).reshape(-1,2)[ok],0); return round(float(d[0]),2),round(float(d[1]),2),int(ok.sum())
out['kp']=track(1250,1335,(80,302,700,452)); print('KP wall drift 1250→1335 (dx,dy,points)',out['kp'])
out['store']=track(1900,1985,(80,372,1000,542)); out['store_window']=track(1900,1985,(110,752,640,1112)); print('STORE sign / window drift 1900→1985',out['store'],out['store_window'])
P=list(range(290,478,4)); cv=[G(n)[483:732,245:324] for n in P]; hl=[int((c>235).sum()) for c in cv]; lum=[c.mean() for c in cv]
out['paint']=dict(lum_slope=float(np.polyfit(P,lum,1)[0]),lum=[float(lum[0]),float(lum[-1])],hl=[min(hl),max(hl)]); print('PAINTING canvas luminance slope/frame',out['paint'])
sh=[track(P[0],n,(222,324,540,732)) for n in P[1:]]; out['paint']['edge_max']=[max(abs(s[i]) for s in sh) for i in (0,1)]; print('  canvas displacement max |dx|,|dy|',out['paint']['edge_max'],'min points',min(s[2] for s in sh))
br=[]
for p,q in zip(P,P[1:]):
    f=cv2.calcOpticalFlowFarneback(cv2.GaussianBlur(G(p)[869:1232,415:790],(0,0),1).astype(np.uint8),cv2.GaussianBlur(G(q)[869:1232,415:790],(0,0),1).astype(np.uint8),None,.5,3,21,3,5,1.2,0); br.append(float(np.hypot(f[...,0],f[...,1]).mean()))
out['brush']=dict(per_step=br,per_frame=float(np.mean(br)/4),steps_ge_2px=int(sum(b>=2 for b in br)),n=len(br)); print('BRUSH ROI px/step mean %.2f (= %.2f px/frame); steps ≥2 px (0.5/frame): %d/%d'%(np.mean(br),np.mean(br)/4,out['brush']['steps_ge_2px'],len(br)))
M=json.load(open(MJ))['frames']; gf={x['f']+1:x.get('gf',0) for x in M}
for n,a,b in (('drawing',20,102),('painting',264,400)):
    on=[gf[k] for k in range(a,b) if k%4==0]; off=[gf[k] for k in range(a,b) if k%4]; out['cad_'+n]=(float(np.mean(on)),float(np.mean(off))); print(f'CADENCE {n}: MAD_gf on 4-frame steps {np.mean(on):.3f}, between {np.mean(off):.3f}')
json.dump(out,open(f'{WD}/verify.json','w'),indent=1)
