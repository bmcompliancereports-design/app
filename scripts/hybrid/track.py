import cv2,numpy as np
from fit import fit
D='/root/.claude/uploads/1bf797bc-b11e-5ba6-bce9-10d996f7fd65/'
a=cv2.imread(D+'4fa6cf72-image.jpg');o=np.float32([680,620])
q=np.float32([[345,42],[625,140],[275,640],[40,505]])+o
for _ in range(3): q,r=fit(cv2.cvtColor(a,6),q,R=16,skip=[(.2,.8),(.15,.45),(.65,.92),(.15,.85)])
print('s1',q.round(1).tolist(),r);v=a.copy();cv2.polylines(v,[np.int32(q*8)],True,(0,255,0),1,16,3);v1=v[620:1380,680:1380]
b=cv2.imread(D+'595bd8e4-image.jpg');q2=np.float32([[404,518],[1050,518],[1050,1956],[404,1956]])
q2,r=fit(cv2.cvtColor(b,6),np.float32([[380,494],[1076,494],[1076,1980],[380,1980]]),R=18,skip=[(.2,.8),(.1,.4),(.5,.8),(.2,.8)]);print('s2 rim',q2.round(1).tolist(),r)
v=b.copy();cv2.polylines(v,[np.int32(q2*8)],True,(0,255,0),1,16,3);cv2.rectangle(v,(404,518),(1050,1956),(255,255,0),1);v2=v[440:2020,340:1240]
# video
g=np.float32([[80,272],[355,222],[588,828],[285,893]])
import glob;F=sorted(glob.glob('src/*.png'));Q=[]
for f in F:
    im=cv2.imread(f);q,r=fit(cv2.cvtColor(im,6),g,R=10,skip=[(.2,.8),(.1,.36),(.55,.9),(.15,.75)]);Q.append(q);g=q
Q=np.array(Q);np.save('quad.npy',Q);print(len(F),'range',(Q.max(0)-Q.min(0)).round(1).tolist(),'jitter',np.abs(np.diff(Q,axis=0)).max(0).round(2).tolist());print(Q[::12].round(1).tolist())
t=[]
for i in (4,20,40,60):
    v=cv2.imread(F[i]);cv2.polylines(v,[np.int32(Q[i]*8)],True,(0,255,0),1,16,3);t.append(v[180:930])
cv2.imwrite('t_v.jpg',np.hstack(t));h=760
cv2.imwrite('t_s.jpg',np.hstack([v1,cv2.resize(v2,(int(900*760/1580),760),interpolation=3)]))
