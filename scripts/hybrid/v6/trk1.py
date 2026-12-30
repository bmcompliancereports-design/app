from trk import *
import numpy as np,cv2
def run(order):
    Q={};C={};q=seed(cv2.imread(f'f1/{order[0]:03d}.png'));v=0
    for i in order:
        im=cv2.imread(f'f1/{i:03d}.png');p0=q.copy();q=q+v
        for it in range(4):
            L,c=quad(im,q)
            for j in range(4):
                if L[j] is None:a,b=q[j],q[(j+1)%4];L[j]=((a+b)/2,(b-a)/np.linalg.norm(b-a),0)
            q=np.array([isect(L[3],L[0]),isect(L[0],L[1]),isect(L[1],L[2]),isect(L[2],L[3])])
        v=np.clip(q-p0,-8,8) if i!=order[0] else 0
        Q[i]=q;C[i]=c
    return Q,C
F,cf=run(list(range(1,60)));B,cb=run(list(range(110,20,-1)))
A={}
for i in range(1,111):
    if i in F and i in B:
        d=abs(F[i]-B[i]).max();print(i,cf[i],cb[i],round(d,1),B[i].round(0).astype(int).tolist())
for i in range(1,111):A[i]=F[i] if i<=28 else B[i]
np.save('q1.npy',np.stack([A[i] for i in range(1,111)]))
v=[]
for i in(5,20,27,30,32,35,38,41,44,48,54,70):
    im=cv2.imread(f'f1/{i:03d}.png');cv2.polylines(im,[np.int32(A[i]*16)],True,(0,0,255),1,16,4);v.append(cv2.putText(im[290:720,330:680],str(i),(5,25),0,.8,(0,255,255),2))
cv2.imwrite('v1.jpg',np.vstack([np.hstack(v[:6]),np.hstack(v[6:])]))
