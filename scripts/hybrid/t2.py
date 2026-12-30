import cv2,numpy as np
from multiprocessing import Pool
from gs import G
cv2.setNumThreads(1)
def edge(g,a,b,spans,c,R=9):
    d=(b-a)/np.linalg.norm(b-a);nr=np.array([d[1],-d[0]]);nr=nr*np.sign(np.dot((a+b)/2-c,nr));P=[]
    for lo,hi in spans:
        for u in np.linspace(lo,hi,max(8,int((hi-lo)*70))):
            p=a+(b-a)*u;s=np.arange(-R,R+.5,.5);xy=np.float32(p+s[:,None]*nr);v=cv2.remap(g,xy[:,0].reshape(1,-1),xy[:,1].reshape(1,-1),1)[0].astype(float)
            e=v[:-4]-v[4:];k=int(e.argmax())
            if e[k]>45:P.append(xy[k+2])
    P=np.array(P);rng=np.random.default_rng(1);best=None
    for _ in range(300):
        j,k=rng.choice(len(P),2,replace=False);q=P[k]-P[j];ln=np.linalg.norm(q)
        if ln<12:continue
        r=abs((P-P[j])@(np.array([q[1],-q[0]])/ln))<.9
        if best is None or r.sum()>best.sum():best=r
    I=P[best];m=I.mean(0);return m,np.linalg.svd(I-m)[2][0],len(P),int(best.sum())
SP=[[(.12,.28),(.79,.9)],[(.1,.45)],[(.3,.88)],[(.1,.9)]]
q=np.float32([[376,323],[580,366],[458,767],[256,722]])
im=cv2.imread('t2/080.png')
Q=[];ok=[]
for i in range(78,114):
    g=cv2.GaussianBlur(cv2.imread(f't2/{i:03d}.png',0),(0,0),.8)
    for it in range(4 if i==78 else 2):
        c=q.mean(0);L=[edge(g,q[j],q[(j+1)%4],SP[j],c,18 if i==78 and it<2 else 8) for j in range(4)]
        q=np.float32([(lambda A,B:A[0]+np.linalg.solve(np.array([A[1],-B[1]]).T,B[0]-A[0])[0]*A[1])(L[j-1],L[j]) for j in range(4)])
    Q.append(q);ok.append([(l[2],l[3]) for l in L])
Q=np.array(Q);print(Q[::7].round(1).tolist(),ok[0],ok[-1],'jit',np.abs(np.diff(Q,axis=0)).max((0,2)).round(2));Q=G(Q,1.3);np.save('q2.npy',Q.astype(np.float32))
def mask(i):
    cv2.setNumThreads(1);im=cv2.imread(f't2/{i:03d}.png');W,H=464,1040;T=np.float32([[0,0],[W,0],[W,H],[0,H]]);M=cv2.getPerspectiveTransform(np.float32(Q[i-78]),T)
    # work in a padded screen space
    P=60;S=np.array([[1,0,P],[0,1,P],[0,0,1.]])@M;r=cv2.warpPerspective(im,S,(W+2*P,H+2*P),flags=2);R=r[...,2].astype(int);B=r[...,0].astype(int);Gc=r[...,1].astype(int)
    sk=((R-B>32)&(R>95)&(R-Gc>12)&(R-Gc<75)&(Gc>=B-4)&((R-B)<118)).astype(np.uint8);sk=cv2.morphologyEx(sk,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(9,9)))
    n,l=cv2.connectedComponents(sk);seeds=l[int(.75*H)+P:H+P,W+P-14:W+P+20];v=np.bincount(seeds[seeds>0].ravel(),minlength=2);b=(l==v.argmax()).astype(np.uint8)
    b=cv2.morphologyEx(b,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(25,25)))
    gc=np.full(b.shape,2,np.uint8);gc[cv2.dilate(b,np.ones((23,23)))==0]=0;gc[b>0]=3;gc[cv2.erode(b,np.ones((13,13)))>0]=1
    cv2.grabCut(r,gc,None,np.zeros((1,65)),np.zeros((1,65)),3,cv2.GC_INIT_WITH_MASK);f=((gc==1)|(gc==3)).astype(np.uint8);f=cv2.morphologyEx(f,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(17,17)));f=cv2.morphologyEx(f,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(21,21)))
    c,_=cv2.findContours(f,0,1);z=np.zeros_like(f);c=max(c,key=cv2.contourArea);cv2.drawContours(z,[c],-1,255,-1);z=cv2.GaussianBlur(z,(0,0),3);z=((z>140)*255).astype(np.uint8)
    o=cv2.warpPerspective(z,np.linalg.inv(S),(720,1280),flags=1);cv2.imwrite(f'm2/{i:03d}.png',o)
    v=im.copy();v[o<128]=(v[o<128]*.35+np.array([0,110,0])).astype(np.uint8);cv2.polylines(v,[np.int32(Q[i-78]*8)],True,(0,255,255),1,16,3);return v[270:780,230:560]
def dn(i):
    cv2.setNumThreads(1);a=cv2.imread(f't2/{i:03d}.png');b=cv2.fastNlMeansDenoisingColored(a,None,1.8,1.8,5,15);g=cv2.GaussianBlur(b,(0,0),1.1);cv2.imwrite(f'c2/{i:03d}.png',cv2.addWeighted(b,1.4,g,-.4,0))
if __name__=='__main__':
    with Pool(4) as p:
        V=p.map(mask,range(78,114));p.map(dn,list(range(1,60))+list(range(78,114)))
    cv2.imwrite('m2.jpg',np.vstack([np.hstack(V[0:16:2]),np.hstack(V[16:32:2])]))
