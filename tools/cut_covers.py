import cv2,numpy as np,json
U='../assets/covers-original/';O='../public/seven/art/'
im={k:cv2.imread(U+k+'.jpg') for k in('habi','hamog','escolta','amalfi','hardin','intramuros','piedra')}
def save(n,a,q=80,w=None):
    cv2.imwrite(O+n+'-s.webp',cv2.resize(a,None,fx=.72,fy=.72,interpolation=cv2.INTER_AREA) if n!='hamog' else a,[cv2.IMWRITE_WEBP_QUALITY,66]);q-=8
    if w and a.shape[1]>w:a=cv2.resize(a,(w,round(a.shape[0]*w/a.shape[1])),interpolation=cv2.INTER_AREA)
    cv2.imwrite(O+n+'.webp',a,[cv2.IMWRITE_WEBP_QUALITY,q])
# --- Habi: the cord is keyed out of the original by its own colour, the cloth behind it is filled from its neighbours
a=im['habi'];h,w=a.shape[:2];hsv=cv2.cvtColor(a,cv2.COLOR_BGR2HSV);H,S,V=cv2.split(hsv)
m=(((H<16)|(H>172))&(S>85)&(V>60)).astype(np.uint8)*255;m[:int(.36*h)]=0;m[int(.70*h):]=0
m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((13,13),np.uint8));n,l,st,_=cv2.connectedComponentsWithStats(m);
for i in range(1,n):
    if st[i,4]<2500:m[l==i]=0
print('cord bbox',cv2.boundingRect(m),w,h)
A=cv2.GaussianBlur(cv2.dilate(m,np.ones((3,3))),(0,0),1.1)
fat=cv2.dilate(m,cv2.getStructuringElement(2,(119,119)));fat=np.maximum.reduce([fat,np.roll(fat,40,0),np.roll(fat,85,0),np.roll(np.roll(fat,120,0),40,1),np.roll(np.roll(fat,120,0),-40,1)]);fat[:int(.345*h)]=0;fat[int(.735*h):]=0
# cloth: borrow real weave from a clean area of the same cover, seamlessly toned
base=cv2.GaussianBlur(a,(0,0),40);
y0,y1=int(.36*h),int(.70*h);hole=fat[y0:y1]
s=a.copy();sm=cv2.resize(a,(w//8,h//8),interpolation=cv2.INTER_AREA);hm=cv2.resize(fat,(w//8,h//8),interpolation=cv2.INTER_NEAREST);lo=cv2.resize(cv2.GaussianBlur(cv2.inpaint(sm,hm,7,cv2.INPAINT_TELEA),(0,0),4),(w,h),interpolation=cv2.INTER_CUBIC).astype(np.float32)
t0=cv2.GaussianBlur(a[int(.30*h):int(.34*h)].astype(np.float32).mean(0,keepdims=True),(0,0),60);t1=cv2.GaussianBlur(a[int(.722*h):int(.732*h)].astype(np.float32).mean(0,keepdims=True),(0,0),60);t1=t1*.35+t0*.65;ky=np.clip((np.arange(h)/h-.34)/.39,0,1)[:,None,None];lo=t0*(1-ky)+t1*ky
src=a[int(.27*h):int(.37*h)].astype(np.float32);hi=src-cv2.GaussianBlur(src,(0,0),30);t=hi.shape[0]
hi=np.concatenate([hi,hi[::-1]]);tile=np.concatenate([hi]*(h//hi.shape[0]+1))[:h]
pl=np.clip(lo+tile,0,255);k=(cv2.GaussianBlur(fat,(0,0),16).astype(np.float32)/255)[...,None];plate=(a*(1-k)+pl*k).astype(np.uint8)
save('habi',plate,82)
bb=(0,int(.38*h),w,int(.69*h));c=np.dstack([a,A])[bb[1]:bb[3]];cv2.imwrite(O+'habi-cord.webp',c,[cv2.IMWRITE_WEBP_QUALITY,86]);J={'habi':{'cord':[bb[1]/h,bb[3]/h]}}
# --- Piedra: seal cut on its real outline
a=im['piedra'];h,w=a.shape[:2];SE=json.load(open('../assets/seal.json'));SE=SE if isinstance(SE,list) else list(SE.values())[0]
P=np.array([[(.08+x*.84)*w,(.10+y*.80)*h] for x,y in SE]);m=np.zeros((h,w),np.uint8);cv2.fillPoly(m,[P.astype(np.int32)],255)
x,y,bw,bh=cv2.boundingRect(m);pad=14;x-=pad;y-=pad;bw+=2*pad;bh+=2*pad;print('seal',x,y,bw,bh)
A=cv2.GaussianBlur(m,(0,0),1.2);cv2.imwrite(O+'piedra-seal.webp',np.dstack([a,A])[y:y+bh,x:x+bw],[cv2.IMWRITE_WEBP_QUALITY,88])
fat=cv2.dilate(m,cv2.getStructuringElement(2,(47,47)));fat=np.maximum(fat,np.roll(fat,16,0));z=3
sm=cv2.resize(a,(w//z,h//z),interpolation=cv2.INTER_AREA);hm=cv2.resize(fat,(w//z,h//z),interpolation=cv2.INTER_NEAREST)
# paper from just left of the seal, mirrored; keeps real fibres and the twine
src=np.roll(a,int(bw*1.02),1);k=(cv2.GaussianBlur(fat,(0,0),7).astype(np.float32)/255)[...,None]
save('piedra',(a*(1-k)+src*k).astype(np.uint8),82);J['piedra']={'seal':[x/w,y/h,bw/w,bh/h]}
for n in('hamog','escolta','amalfi','hardin','intramuros'):save(n,im[n],80)
json.dump(J,open(O+'cut.json','w'));print(J)
