import cv2,numpy as np,sys
cv2.setNumThreads(1)
def lines(im,prev=None):
    """display quad: sub-pixel green/bezel edge points on each side, robust line per side"""
    f=im.astype(np.float32);k=f[...,1]-np.maximum(f[...,0],f[...,2]);wh=(f.min(2)>150)
    m=(k>45).astype(np.uint8)
    return f,k,m
def fit(P):
    P=np.float32(P);best=None;rng=np.random.default_rng(1)
    for _ in range(300):
        a,b=P[rng.choice(len(P),2,False)];d=b-a;L=np.hypot(*d)
        if L<25:continue
        n=np.array([-d[1],d[0]])/L;r=abs((P-a)@n);c=(r<1.1).sum()
        if best is None or c>best[0]:best=(c,r<1.1)
    if best is None or best[0]<10:return None
    Q=P[best[1]];c=Q.mean(0);_,_,v=np.linalg.svd(Q-c);return c,v[0],best[0]
def isect(a,b):
    A=np.array([a[1],-b[1]]).T;s=np.linalg.solve(A,b[0]-a[0]);return a[0]+a[1]*s[0]
def quad(im,q):
    """refine quad q (tl,tr,br,bl): walk along normals, keep points where green (or glare) gives way to the dark bezel"""
    g=cv2.GaussianBlur(im,(0,0),.7).astype(np.float32);L=[];cnt=[]
    for i in range(4):
        a,b=q[i],q[(i+1)%4];d=(b-a)/np.linalg.norm(b-a);n=np.array([d[1],-d[0]]);P=[]
        for u in np.linspace(.13,.87,90):
            c=a+(b-a)*u;t=np.arange(-11,12,.5);xy=c+t[:,None]*n;v=cv2.remap(g,np.float32(xy[:,0])[None],np.float32(xy[:,1])[None],1)[0]
            G=v[:,1];ins=G>105;dark=(v.max(1)<78)
            idx=[j for j in range(4,len(t)-5) if G[j]>=95>G[j+1] and v[min(j+7,len(t)-1)].max()<92 and G[j-3]>115]
            if idx:
                j=min(idx,key=lambda j:abs(t[j]));P.append(c+(t[j]+.5*(G[j]-95)/(G[j]-G[j+1]+1e-6))*n)
        cnt.append(len(P))
        if len(P)<14:L.append(None)
        else:L.append(fit(P))
    return L,cnt
def seed(im):
    f=im.astype(np.float32);k=f[...,1]-np.maximum(f[...,0],f[...,2]);m=((k>45)*255).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5)))
    c=max(cv2.findContours(m,0,2)[0],key=cv2.contourArea);h=cv2.convexHull(c);r=cv2.boxPoints(cv2.minAreaRect(h))
    s=r.sum(1);o=r[np.argsort(r[:,1])];tl,tr=o[:2][np.argsort(o[:2,0])];bl,br=o[2:][np.argsort(o[2:,0])];return np.float64([tl,tr,br,bl])
if __name__=='__main__':
    n=sys.argv[1];rngs={'1':(1,110),'2':(20,160),'3':(1,125)}[n];Q={};q=None
    for i in range(rngs[0],rngs[1]+1):
        im=cv2.imread(f'f{n}/{i:03d}.png')
        if q is None:q=seed(im)
        for it in range(3):
            L,c=quad(im,q)
            if any(l is None for l in L):
                # keep the missing side parallel to where it was, carried by the corners we do know
                for j in range(4):
                    if L[j] is None:a,b=q[j],q[(j+1)%4];L[j]=((a+b)/2,(b-a)/np.linalg.norm(b-a),0)
            q2=np.array([isect(L[3],L[0]),isect(L[0],L[1]),isect(L[1],L[2]),isect(L[2],L[3])])
            q=q2
        Q[i]=q.copy();print(i,c,[l[2] for l in L],q.round(1).tolist()) if i%6==0 or min(c)<14 else 0
    np.save(f'q{n}.npy',np.stack([Q[i] for i in sorted(Q)]))
