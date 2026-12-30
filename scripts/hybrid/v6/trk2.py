from trk import *
from trk1 import A
from scipy.ndimage import gaussian_filter1d as G
K={28:((501,361),(360.5,552),(522,340.5),(631,373.6)),30:((482,384),(391,508),(529.5,340.5),(627,365.5)),32:((501,352),(387,511),(519,339),(628,362)),34:((501,359),(374,561),(522,344),(631,360.5)),
36:((500,363.6),(379.5,568),(523,347.7),(634,362)),38:((478,409),(383,584),(523.6,356),(628,366)),40:((476,395),(378.6,592.7),(508,364.5),(617,371)),42:((482,383.6),(363.6,592.7),(509,364.5),(622.7,383.6))}
R={}
for i,(l1,l2,t1,t2) in K.items():
    Lf=(np.float64(l2),(np.float64(l1)-l2)/np.linalg.norm(np.float64(l1)-l2),0);T=(np.float64(t1),(np.float64(t2)-t1)/np.linalg.norm(np.float64(t2)-t1),0)
    a=A[27];b=A[44];u=(i-27)/17;g=a*(1-u)+b*u;im=cv2.imread(f'f1/{i:03d}.png')
    q=np.array([isect(Lf,T),g[1],g[2],g[3]])
    for it in range(4):
        L,c=quad(im,q);n=[(l[2] if l else 0) for l in L]
        LL=[L[0] if n[0]>45 else T,L[1] if n[1]>18 else ((q[1]+q[2])/2,(q[2]-q[1])/np.linalg.norm(q[2]-q[1]),0),L[2] if n[2]>18 else ((q[2]+q[3])/2,(q[3]-q[2])/np.linalg.norm(q[3]-q[2]),0),L[3] if n[3]>45 else Lf]
        q=np.array([isect(LL[3],LL[0]),isect(LL[0],LL[1]),isect(LL[1],LL[2]),isect(LL[2],LL[3])])
    R[i]=q;print(i,n,q.round(0).astype(int).tolist())
print('27',A[27].round(0).tolist(),'44',A[44].round(0).tolist())
ks=[25,26,27]+sorted(R)+[43,44,45,46];
A[43]=A[43];Y=np.stack([R[k] if k in R else A[k] for k in ks])
from scipy.interpolate import UnivariateSpline
w=[3 if k not in R else 1 for k in ks]
for c in range(4):
    for d in range(2):
        s=UnivariateSpline(ks,Y[:,c,d],w=w,k=3,s=len(ks)*2.0)
        for i in range(28,43):A[i]=A[i].astype(float);A[i][c,d]=s(i)
Z=np.stack([A[i] for i in range(1,111)]);Z=G(Z,.8,axis=0);np.save('q1.npy',Z)
for n,a in(('2',20),('3',1)):
    q=np.load(f'q{n}.npy');np.save(f'q{n}s.npy',G(q,1.0,axis=0));print(n,'jitter px',np.abs(q-G(q,1.0,axis=0)).max().round(2))
v=[]
for i in(28,30,31,33,35,36,37,38,39,40,42,43):
    im=cv2.imread(f'f1/{i:03d}.png');cv2.polylines(im,[np.int32(Z[i-1]*16)],True,(0,0,255),1,16,4);v.append(cv2.putText(im[320:680,335:685],str(i),(5,25),0,.8,(0,255,255),2))
cv2.imwrite('v2.jpg',np.vstack([np.hstack(v[:6]),np.hstack(v[6:])]))
