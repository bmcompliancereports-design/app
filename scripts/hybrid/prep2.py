"""clean plate + full hand matte for the tap shot, from the user's still"""
import cv2,numpy as np
cv2.setNumThreads(4)
P=cv2.imread('clean/P2.png');H,W=P.shape[:2];F=P.astype(np.float32)
pts="727,1310 729,1270 745,1245 770,1228 800,1225 830,1235 860,1255 890,1285 920,1320 955,1355 980,1395 1000,1430 1010,1465 1035,1500 1060,1525 1080,1548 1080,1135 1110,1135 1140,1148 1165,1172 1185,1192 1200,1200 1197,1170 1198,1125 1190,1095 1170,1060 1150,1015 1140,985 1132,950 1108,920 1090,885 1081,850 1080,810 1083,780 1092,755 1108,735 1118,725 1135,740 1160,775 1178,805 1205,838 1230,880 1258,920 1280,955 1300,995 1325,1025 1345,1060 1350,1100 1370,1150 1385,1190 1395,1250 1405,1300 1425,1350 1449,1390 1460,2590 1212,2590 1205,2530 1195,2480 1185,2420 1175,2380 1160,2345 1120,2358 1085,2362 1065,2345 1060,2320 1072,2295 1095,2275 1130,2257 1118,2225 1105,2205 1080,2190 1055,2155 1038,2110 1025,2060 1010,2010 998,1975 985,1945 965,1900 950,1860 942,1820 935,1780 933,1740 928,1725 920,1690 905,1640 895,1600 870,1550 835,1510 805,1470 775,1420 750,1370 732,1340"
p=np.float32([list(map(float,q.split(','))) for q in pts.split()])
z=np.zeros((H,W),np.uint8);cv2.fillPoly(z,[np.int32(p*16)],255,16,4)
el=lambda r:cv2.getStructuringElement(2,(2*r+1,2*r+1))
gc=np.where(z>0,3,2).astype(np.uint8);gc[cv2.dilate(z,el(11))==0]=0;zz=cv2.copyMakeBorder(z,20,20,20,20,cv2.BORDER_REPLICATE);gc[cv2.erode(zz,el(11))[20:-20,20:-20]>0]=1
x0,y0=680,680;c=gc[y0:,x0:].copy();cv2.grabCut(P[y0:,x0:],c,None,np.zeros((1,65)),np.zeros((1,65)),3,cv2.GC_INIT_WITH_MASK)
f=np.zeros((H,W),np.float32);f[y0:,x0:]=((c==1)|(c==3));f=cv2.GaussianBlur(.5*f+.5*(z/255.).astype(np.float32),(0,0),2.2);g=(f>.5).astype(np.uint8);n,l,st,_=cv2.connectedComponentsWithStats(g);g=(l==1+st[1:,4].argmax()).astype(np.uint8);g=1-g;n,l,st,_=cv2.connectedComponentsWithStats(g);g=(l!=1+st[1:,4].argmax()).astype(np.float32)
g[:1540,1040:1080]*=(np.arange(1040,1080)<0)|(z[:1540,1040:1080]>0)
hand=np.clip((cv2.GaussianBlur(g,(0,0),1.6)-.5)/.75+.42,0,1);hand[:1540,1070:1080]*=0+ (z[:1540,1070:1080]>0)
# ---- plate
fb=np.float32
rot=lambda cx,cy:cv2.warpAffine(P,fb([[-1,0,2*cx],[0,-1,2*cy]]),(W,H),flags=1,borderMode=cv2.BORDER_REFLECT_101).astype(fb)
A,B=rot(714,1290),rot(714,2288);k=np.clip((np.arange(H)-1920)/60.,0,1)[:,None,None];wood=A*(1-k)+B*k
low=lambda a,s:cv2.resize(cv2.GaussianBlur(cv2.resize(a,(W//8,H//8),interpolation=3),(0,0),s/8),(W,H),interpolation=1)
# light: keep the smooth brightness of the real wood, taken from the strip left of the phone and scaled to the right side
rows=np.median(F[:,20:330],1);rows=cv2.GaussianBlur(rows[:,None].astype(fb),(1,0),120.0) if 0 else np.stack([np.convolve(np.pad(rows[:,j],300,'edge'),np.hanning(601)/np.hanning(601).sum(),'valid') for j in range(3)],1)
rt=np.median(F[150:650,1150:1440],(0,1))/np.median(F[150:650,20:330],(0,1));tgt=(rows*rt)[:,None,:]
wood=wood*np.clip(tgt/np.maximum(low(wood,110),8),.45,1.9)
phone=np.zeros((H,W),np.uint8);X0,X1,Y0,Y1,R=368,1080,487,1990,118
cv2.rectangle(phone,(X0+R,Y0),(X1-R,Y1),255,-1);cv2.rectangle(phone,(X0,Y0+R),(X1,Y1-R),255,-1)
for x in(X0+R,X1-R):
    for y in(Y0+R,Y1-R):cv2.circle(phone,(x,y),R,255,-1,16)
ph=phone.astype(fb)/255
sh=cv2.GaussianBlur(np.roll(np.roll(ph,22,1),26,0),(0,0),20);wood=wood*(1-.62*sh[...,None])
mir=cv2.warpAffine(P,fb([[-1,0,X0+X1],[0,1,0]]),(W,H)).astype(fb)
md=np.zeros((H,W,1),fb);md[505:1965,390:1058]=1;mir=np.where(md>0,np.minimum(mir,56),mir)
need=cv2.dilate((hand>.02).astype(np.uint8),el(13)).astype(bool);need[:700]=0
sha=np.zeros((H,W),np.uint8);cv2.fillPoly(sha,[np.int32([[1080,850],[1080,1200],[1215,1230],[1215,1100],[1100,880]])],1);need|=sha>0          # the deep shadow pocket between the fingers
cv2.fillPoly(sha,[np.int32([[960,1994],[1080,1994],[1150,2230],[1000,2130],[940,2030]])],1);need|=sha>0
inside=ph>.5;big=np.zeros((H,W),fb);big[600:,1080:]=1;big[1990:,900:]=1;big=cv2.GaussianBlur(big,(0,0),34)*(np.arange(H)[:,None]>560);big=np.clip(big*1.9,0,1);w=cv2.GaussianBlur(need.astype(fb),(0,0),7);w=np.maximum(w,need)
yy=np.arange(H)[:,None];xx=np.arange(W)[None]
wOut=w*(xx>1080-0)*1.; wOut=np.maximum(wOut,w*(yy>1540)*(~inside));wOut=np.maximum(wOut,big);wOut[:1540,:1080]=0
wOut=cv2.GaussianBlur(wOut.astype(fb),(0,0),1.0)*(~inside)
plate=F*(1-wOut[...,None])+wood*wOut[...,None]
wIn=w*inside*((xx<1066)|(yy>1530));edge=cv2.GaussianBlur(ph,(0,0),.9)
lowp=((yy>1530)&(xx>900)&(cv2.dilate(phone,el(6))>0)&need).astype(fb);lowp=cv2.GaussianBlur(lowp,(0,0),3)
plate=plate*(1-wIn[...,None])+mir*wIn[...,None]
rimz=lowp*(ph<=.5)*(cv2.dilate(phone,el(2))>0);plate=plate*(1-rimz[...,None])+mir*rimz[...,None]
# the rail loses the skin-coloured bounce
r=((xx>=1066)&(xx<=1080)&(yy>720)&(yy<1545)).astype(fb);r=cv2.GaussianBlur(r,(0,0),1.2)[...,None];gr=plate.mean(2,keepdims=True)*fb([.97,1,1.03]);plate=plate*(1-.85*r)+gr*.85*r
# lower right corner and rail: the phone's own left side, mirrored, cut along the real metal edge
mr=cv2.warpAffine(P,fb([[-1,0,1449],[0,1,0]]),(W,H)).astype(fb);bl=cv2.GaussianBlur(mr,(0,0),.8);me=((bl[...,2]-bl[...,0]<44)|(bl.max(2)<58)).astype(np.uint8);reg_=np.zeros((H,W),np.uint8);reg_[1380:1996,860:1086]=1;me*=reg_
me[1380:1840,860:1070]=1;me[1380:1950,860:960]=1;me=cv2.morphologyEx(me,cv2.MORPH_OPEN,el(3));me=cv2.morphologyEx(me,cv2.MORPH_CLOSE,el(9))*reg_;n,l,st,_=cv2.connectedComponentsWithStats(me);me=(l==1+st[1:,4].argmax()).astype(fb)
clean=wood.copy();cor=np.zeros((H,W),fb);cor[1800:2000,1000:1130]=1;cor[1440:2000,1078:1120]=1;cor=cv2.GaussianBlur(cor,(0,0),5)*(xx>990);plate=plate*(1-cor[...,None])+clean*cor[...,None]
gl=np.minimum(mr,60);gl[:,1052:]=mr[:,1052:];gl[1950:]=mr[1950:];gl[1830:,960:]=mr[1830:,960:];me=np.clip((cv2.GaussianBlur(me,(0,0),1.1)-.5)/.8+.4,0,1);ramp=np.clip((yy-1440)/100.,0,1)*np.clip((xx-880)/40.,0,1);me=me*ramp;me=np.where((xx<1052)&(yy<1740),0,me)
plate=plate*(1-me[...,None])+gl*me[...,None]
cv2.imwrite('plate2.png',np.clip(plate,0,255).astype(np.uint8))
# ---- the two curled fingers were cut straight by the phone edge: round their ends (used only while the hand is off the phone)
Y_,X_=np.mgrid[:H,:W].astype(fb);cut=np.zeros((H,W),fb)
for cy,ry,L in((1256,127,74),(1460,68,58)):
    t=np.clip(1-((Y_-cy)/ry)**2,0,1)**.5;cut=np.maximum(cut,((X_<1079+L*(1-t))&(abs(Y_-cy)<ry)).astype(fb))
cut[1370:1396,1070:1150]=1;cut[:,:1070]=0;cut=cv2.GaussianBlur(cut,(0,0),3.5)
# matte colour bleed: pull edge colours from inside
ins=(hand>.97).astype(fb);nb=cv2.GaussianBlur(F*ins[...,None],(0,0),4)/(cv2.GaussianBlur(ins,(0,0),4)[...,None]+1e-3);hc=np.where((hand>.97)[...,None],F,nb)
np.savez('hand2.npz',rgb=np.clip(hc,0,255).astype(np.uint8),a=(hand*255).astype(np.uint8),cut=(cut*255).astype(np.uint8))
# shadow the hand throws, as a ratio, so it can travel with the hand
rat=np.clip(low(F*(1-hand[...,None])+plate*hand[...,None],16).mean(2)/np.maximum(low(plate,16).mean(2),4),.25,1);rat[inside]=1;rat=rat.copy();u=np.clip((1084-np.arange(980,1084))/75.,0,1);u=u*u*(3-2*u);rat[700:1990,980:1084]=1-(1-rat[700:1990,1086:1087])*(1-u)[None];rat=cv2.GaussianBlur(rat.astype(fb),(0,0),5);cv2.imwrite('phmask.png',cv2.dilate(phone,el(2)));cv2.imwrite('hshadow.png',(rat*255).astype(np.uint8))
t=lambda a:cv2.resize(a,None,fx=.5,fy=.5,interpolation=3)
chk=np.zeros_like(P);chk[:]=(120,200,60);a=(hand*(1-cut))[...,None];col=hc
cv2.imwrite('pl.jpg',np.hstack([t(np.clip(plate,0,255).astype(np.uint8)),t((chk*(1-a)+col*a).astype(np.uint8)),t(cv2.cvtColor((rat*255).astype(np.uint8),8))])[300:])
