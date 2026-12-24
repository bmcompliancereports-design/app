# measure.py <video>: optical flow (px/frame at 1080x1920), frame difference, painter ROIs, cut geometry, contrast of grounds.
import cv2,numpy as np,sys
from concurrent.futures import ThreadPoolExecutor
cv2.setNumThreads(1);V=sys.argv[1]
def frames(a,b):
    c=cv2.VideoCapture(V);c.set(1,a);o=[]
    for _ in range(a,b+1):
        k,f=c.read();o.append(cv2.cvtColor(f,6))
    return o
R=dict(graphite=(0,149),vision=(211,231),batch=(689,739),kitchen=(772,869),civic=(887,959),kp=(960,1109),grid=(1231,1259),scroll=(540,674))
BOX=np.s_[252:1288,72:1008]
def flow(n):
    a,b=R[n];fr=frames(a,b);d=cv2.DISOpticalFlow_create(1);v=[];m=[]
    for p,q in zip(fr,fr[1:]):
        s=np.s_[0:1200,:] if n in('graphite','vision') else BOX
        p,q=p[s].copy(),q[s].copy();w=np.linalg.norm(d.calc(p,q,None),axis=2)
        g=cv2.GaussianBlur(p,(0,0),2).astype(float);t=np.hypot(cv2.Sobel(g,6,1,0),cv2.Sobel(g,6,0,1));k=t>np.percentile(t,70)
        v.append(np.median(w[k]));m.append(np.abs(p.astype(float)-q).mean())
    v=np.array(v);m=np.array(m);return f'{n:9} F{a}-F{b} flow median {np.median(v):.2f} p10 {np.percentile(v,10):.2f} p90 {np.percentile(v,90):.2f} | in 0.45-0.80: {100*((v>=.45)&(v<=.8)).mean():.0f}% | below 0.45: {(v<.45).sum()} | MAD median {np.median(m):.2f} min {m.min():.2f}'
def painter(_):
    fr=frames(360,509);d=cv2.DISOpticalFlow_create(2);r=np.s_[710:820,420:530]
    v=np.array([np.linalg.norm(d.calc(p,q,None)[r],axis=2).mean() for p,q in zip(fr,fr[1:])]);o=[f'brush ROI flow mean {v.mean():.2f} min {v.min():.2f} max {v.max():.2f} var {v.var():.3f} | F385-F415 min {v[25:55].min():.2f}']
    o.append('viewport laplacian var min %.0f mean %.0f'%((lambda x:(min(x),np.mean(x)))([cv2.Laplacian(f[300:1319,130:956],6).var() for f in fr[::10]])))
    def ku(x):x=x.astype(float);x=x-x.mean();return (x**4).mean()/(x**2).mean()**2
    for n,(x,y,w,h) in(('skin',(690,560,50,70)),('fabric',(740,800,150,150))):   # windows follow the subject by median flow
        K=[];P=[];X,Y=float(x),float(y)
        for k,q in enumerate(fr):
            if k:
                a=(slice(int(Y),int(Y)+h),slice(int(X),int(X)+w));fl=d.calc(fr[k-1][a].copy(),q[a].copy(),None);X+=float(np.median(fl[...,0]));Y+=float(np.median(fl[...,1]))
            z=q[int(Y):int(Y)+h,int(X):int(X)+w];K.append(ku(z));P.append(np.percentile(cv2.GaussianBlur(z,(0,0),1.5),98))
        c=lambda v:np.convolve(v,np.ones(30)/30,'valid');K=c(K);P=c(P)
        o.append(f'{n} tracked, 30-frame rolling: kurtosis {K.min():.2f}-{K.max():.2f} | p98 luma {P.min():.1f}-{P.max():.1f}, drift {100*(P.min()/np.median(P)-1):+.1f}/{100*(P.max()/np.median(P)-1):+.1f}%')
    return '\n'.join(o)
def cuts(_):
    o=[]
    for f in(330,360,510,540,675,870,924,960,1110,1230,1590):
        r=[]
        for g in frames(f,f)+frames(min(f+18,f+18),f+18):
            g=g.astype(int);bg=np.median(g[1330:1350]);e=np.abs(g-bg)>14
            cols=np.where(e[300:1240].mean(0)>.25)[0];rows=np.where(e[200:1330,300:800].mean(1)>.25)[0]+200
            r.append((int(cols.min()),int(cols.max())+1,int(rows.min()),int(rows.max())+1) if len(cols) and len(rows) else None)
        o.append(f'F{f} L,R,T,B {r[0]} | +18f {r[1]}')
    return '\n'.join(o)
def inv(_):
    o=[]
    for f in(510,675,1770):
        a=[int(np.median(g[1800:1900])) for g in frames(f-1,f)];o.append(f'F{f}: ground luma {a[0]} -> {a[1]}')
    return '\n'.join(o)
with ThreadPoolExecutor(4) as x:
    for r in [x.submit(flow,n) for n in R]+[x.submit(painter,0),x.submit(cuts,0),x.submit(inv,0)]:print(r.result(),flush=True)
