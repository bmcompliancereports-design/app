"""Pixel checks on the delivered MP4: python3 tools/verify.py MASTER.mp4 MEASURE.json WORKDIR"""
import sys, os, json, subprocess, numpy as np, cv2
from concurrent.futures import ThreadPoolExecutor
V, MJ, WD = sys.argv[1:4]; os.makedirs(WD, exist_ok=True)
CUES = [(9,151),(169,249),(259,361),(371,487),(497,580),(590,668),(678,772),(782,863),(879,994),(1004,1103),(1121,1253),(1541,1627),(1636,1763)]
KIN = [(1318,924,'One creative'),(1346,924,'perspective.'),(1346,812,'One creative (fed)'),(1411,924,'What should'),(1451,924,'your next project'),(1490,924,'make possible?'),(1490,812,'your next project (fed)'),(1490,700,'What should (fed)')]
END = [(1870,700,'G. STUDIO'),(1870,840,'COMMENT PREVIEW'),(1870,896,'for a free…'),(1870,980,'OR TAP THE LINK')]
need = sorted({(a+b)//2 for a,b in CUES} | {k[0] for k in KIN+END} | set(range(157,166)) | set(range(922,930)) | {209,210} | set(range(378,510,4)) | {985,1100,1660,1765,300,330} | set(range(1500,1522,2)) | set(range(1878,1900,2)) | set(range(1270,1300)) )
def get(ch): subprocess.run(['ffmpeg','-v','error','-y','-threads','1','-i',V,'-vf',"select='"+'+'.join(f'eq(n,{n})' for n in ch)+"'",'-fps_mode','passthrough',f'{WD}/{ch[0]:04d}_%03d.png'],check=True); return [(n,f'{WD}/{ch[0]:04d}_{i+1:03d}.png') for i,n in enumerate(ch)]
chunks = [need[i::4] for i in range(4)]
F = {n:p for r in ThreadPoolExecutor(4).map(get, [sorted(c) for c in chunks]) for n,p in r}
rd = lambda n: cv2.imread(F[n]); G = lambda n: cv2.cvtColor(rd(n),cv2.COLOR_BGR2GRAY).astype(float)
def Y(c): c=np.asarray(c,float)[::-1]/255; c=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4); return float(c@[.2126,.7152,.0722])
cr = lambda a,b: (max(Y(a),Y(b))+.05)/(min(Y(a),Y(b))+.05)
def line(n, base, size, x0=60, x1=1014):
    im = rd(n)[base-size:base+size//2, x0:x1].astype(float); g = im.mean(2); bg = np.median(g); d = np.abs(g-bg)
    top = d.max(); row = (d > top*.5).sum(1).astype(float); drop = row[:-1]-row[1:]; k = int(drop[size-6:size+6].argmax())+size-6   # last inked row of the line
    ink = np.median(im[d > top*.92],axis=0); paper = np.median(im[d < top*.1],axis=0); q = im[d < top*.1]; worst = q[q.mean(1).argsort()[len(q)//100 if ink.mean()<bg else -len(q)//100]]
    return base-size+k+1, ink, paper, cr(ink,paper), cr(ink,worst)
out = {}
print('TYPE  frame  expected  measured  mod28  CR(median paper)  CR(worst 1% paper)')
T=[]
for (n,b,s,t) in [((a+c)//2,1456,40,f'caption {a}-{c}') for a,c in CUES]+[(n,b,96,t) for n,b,t in KIN]+[(n,b,s,t) for (n,b,t),s in zip(END,(96,56,40,28))]:
    y,ink,p,c,w = line(n,b,s); T.append(dict(f=n,id=t,exp=b,got=y,cr=c,worst=w,ink=ink[::-1].tolist(),paper=p[::-1].tolist())); print(f'{t:28} f{n:<5} {b:5} {y:5} {y%28:3}  {c:6.2f} {w:6.2f}  ink{ink[::-1].astype(int)} paper{p[::-1].astype(int)}')
out['type']=T
print('WIPE 1 edge x at y=1500/1850')
W=[]
for n in range(158,164):
    g=G(n); e=[int(np.where(g[y-3:y+3].mean(0)>60)[0].max())+1 if (g[y-3:y+3].mean(0)>60).any() else 0 for y in (1560,1850)]; W.append(e); print('  f',n,e)
out['wipe1']=W
print('WIPE 2 edge x (columns that differ from the outgoing page)'); W=[]; a=rd(922).astype(float)
for n in range(923,929):
    d=np.abs(rd(n).astype(float)-a).mean(2); e=[]
    for y0,y1 in ((200,500),(1000,1390)):
        c=np.where((d[y0:y1,70:1010]>25).mean(0)>.3)[0]; e.append(int(c.min())+70 if len(c) else 1016)
    W.append(e); print('  f',n,e)
out['wipe2']=W
sob=lambda g: cv2.magnitude(cv2.Sobel(g,cv2.CV_64F,1,0),cv2.Sobel(g,cv2.CV_64F,0,1))
def shift(a,b,r,edge=True):
    x0,y0,x1,y1=r; p,q=G(a)[y0:y1,x0:x1],G(b)[y0:y1,x0:x1]; f=(lambda z:sob(z)/(sob(z).std()+1e-6)) if edge else (lambda z:z)
    p,q=f(p),f(q); (dx,dy),resp=cv2.phaseCorrelate(p,q,cv2.createHanningWindow(p.shape[::-1],cv2.CV_64F)); return round(dx,3),round(dy,3),round(resp,3)
out['bezel']=shift(209,210,(80,1050,1000,1290)); print('BEZEL LOCK 209→210 keyboard/deck dx,dy,resp',out['bezel'])
def track(a,b,r):
    A,B=[np.clip(G(n),0,255).astype(np.uint8) for n in (a,b)]; x0,y0,x1,y1=r; m=np.zeros(A.shape,np.uint8); m[y0:y1,x0:x1]=255; k=dict(winSize=(31,31),maxLevel=4)
    p=cv2.goodFeaturesToTrack(A,300,.01,8,mask=m); q,s,_=cv2.calcOpticalFlowPyrLK(A,B,p,None,**k); c,t,_=cv2.calcOpticalFlowPyrLK(B,A,q,None,**k)
    ok=(s.ravel()==1)&(t.ravel()==1)&(np.linalg.norm((c-p).reshape(-1,2),axis=1)<1); d=np.median((q-p).reshape(-1,2)[ok],0); return round(float(d[0]),2),round(float(d[1]),2),int(ok.sum())
out['kp']=track(985,1100,(80,190,700,340)); print('KP wall drift 985→1100 (dx,dy,points)',out['kp'])
out['store']=track(1660,1765,(80,260,1000,430)); out['store_window']=track(1660,1765,(110,640,640,1000)); print('STORE sign / window drift 1660→1765',out['store'],out['store_window'])
P=list(range(378,510,4)); cv=[G(n)[420:640,280:350] for n in P]; hl=[int((c>235).sum()) for c in cv]; lum=[c.mean() for c in cv]
out['paint']=dict(lum_slope=float(np.polyfit(P,lum,1)[0]),lum=[float(lum[0]),float(lum[-1])],hl=[min(hl),max(hl)]); print('PAINTING canvas luminance slope/frame',out['paint'])
sh=[track(P[0],n,(260,280,540,640)) for n in P[1:]]; out['paint']['edge_max']=[max(abs(s[i]) for s in sh) for i in (0,1)]; print('  canvas displacement max |dx|,|dy|',out['paint']['edge_max'],'min points',min(s[2] for s in sh))
br=[]
for p,q in zip(P,P[1:]):
    f=cv2.calcOpticalFlowFarneback(cv2.GaussianBlur(G(p)[760:1080,430:760],(0,0),1).astype(np.uint8),cv2.GaussianBlur(G(q)[760:1080,430:760],(0,0),1).astype(np.uint8),None,.5,3,21,3,5,1.2,0); br.append(float(np.hypot(f[...,0],f[...,1]).mean()))
out['brush']=dict(per_step=br,per_frame=float(np.mean(br)/4),steps_ge_2px=int(sum(b>=2 for b in br)),n=len(br)); print('BRUSH ROI px/step mean %.2f (= %.2f px/frame); steps ≥2 px (0.5/frame): %d/%d'%(np.mean(br),np.mean(br)/4,out['brush']['steps_ge_2px'],len(br)))
M=json.load(open(MJ))['frames']; gf={x['f']+1:x.get('gf',0) for x in M}
for n,a,b in (('drawing',20,157),('painting',380,509),('Pulo UI',560,670),('Batch UI',740,812)):
    on=[gf[k] for k in range(a,b) if k%4==0]; off=[gf[k] for k in range(a,b) if k%4]; out['cad_'+n]=(float(np.mean(on)),float(np.mean(off))); print(f'CADENCE {n}: MAD_gf on 4-frame steps {np.mean(on):.3f}, between {np.mean(off):.3f}')
lm={x['f']:x['lum'] for x in M}; out['turns']={n:[round(lm[n-2],1),round(lm[n-1],1),round(lm[n],1),round(lm[n+1],1)] for n in (210,270,360,510,540,675,720,870,960,1110,1530,1590,1770)}
print('PAGE TURNS lum n-2,n-1 | n,n+1'); [print('  ',k,v) for k,v in out['turns'].items()]
def top(n,y0,y1): d=np.abs(G(n)[y0:y1,70:900]-np.median(G(n)[y0:y1,70:900])); return float((np.arange(d.shape[0])[:,None]*d*(d>60)).sum()/(d*(d>60)).sum())
out['breath']=[[round(top(n,600,945)-top(ns[0],600,945),2) for n in ns] for ns in (range(1500,1522,2),range(1878,1900,2))]; print('HOLD BREATH centroid Δy',out['breath'])
# structural occupancy: area the layout assigns to plates, from the composition's own geometry
pl=952*1232/(1080*1920)*100; out['structural']=pl; print('STRUCTURAL plate %.1f%% / margin %.1f%%'%(pl,100-pl))
json.dump(out,open(f'{WD}/verify.json','w'),indent=1)
