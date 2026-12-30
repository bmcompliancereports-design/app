import cv2,numpy as np
def fit(gray,q,span=(.18,.82),R=14,skip=None,n=60,sgn=1):
    """q: 4 corners TL,TR,BR,BL. For each side search along the outward normal for the strongest dark->bright step; robust line; intersect."""
    g=cv2.GaussianBlur(gray,(0,0),1.2).astype(np.float32);L=[];q=np.float32(q);c=q.mean(0);res=[]
    for i in range(4):
        a,b=q[i],q[(i+1)%4];d=(b-a)/np.linalg.norm(b-a);nr=np.array([d[1],-d[0]]);nr=nr*np.sign(np.dot((a+b)/2-c,nr));P=[]
        lo,hi=span if skip is None or skip[i] is None else skip[i]
        for u in np.linspace(lo,hi,n):
            p=a+(b-a)*u;s=np.arange(-R,R+.5,.5);xy=p+s[:,None]*nr
            v=cv2.remap(g,xy[:,0].astype(np.float32).reshape(1,-1),xy[:,1].astype(np.float32).reshape(1,-1),1)[0]
            e=(v[4:]-v[:-4])*sgn;k=int(e.argmax())
            if e[k]>12:P.append(xy[k+2])
        P=np.array(P);best=None
        rng=np.random.default_rng(1)
        for _ in range(200):
            j,k=rng.choice(len(P),2,replace=False);dd=P[k]-P[j];ln=np.linalg.norm(dd)
            if ln<20:continue
            m=np.array([dd[1],-dd[0]])/ln;r=abs((P-P[j])@m)<1.2
            if best is None or r.sum()>best.sum():best=r
        I=P[best];m=I.mean(0);_,_,vt=np.linalg.svd(I-m);L.append((m,vt[0]));res.append((len(P),int(best.sum())))
    out=[]
    for i in range(4):
        (p,d),(r,e)=L[i-1],L[i];t=np.linalg.solve(np.array([d,-e]).T,r-p);out.append(p+t[0]*d)
    return np.float32(out),res
