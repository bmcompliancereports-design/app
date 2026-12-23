# Splits the approved infographic into its dark marble panel and everything printed on it. Original pixels only; the panel behind is filled from its surroundings.
import cv2, numpy as np, os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),"../../public"); im=cv2.imread(R+"/assets/editorial/infographic-approved.png")[:,:,:3]
H,W=im.shape[:2]; im=im[int(.06*H):int(.89*H),int(.04*W):int(.96*W)]; h,w=im.shape[:2]; f=im.astype(np.float32)
mx,mn=f.max(2),f.min(2); on=(((mx>150)|((mx-mn)>55))*255).astype(np.uint8)
on=cv2.morphologyEx(on,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8)); cs,hi=cv2.findContours(on,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE); m=np.zeros((h,w),np.uint8)
for i,c in enumerate(cs):
    if hi[0][i][3]<0 and cv2.contourArea(c)>=6:
        x,y,a,b=cv2.boundingRect(c); big=a>90 and b>70
        cv2.drawContours(m,cs if not big else [c],i if not big else 0,255,-1,hierarchy=None if big else hi,maxLevel=0 if big else 1)
soft=np.clip((mx-95)/75,0,1); al=np.maximum(cv2.GaussianBlur(cv2.erode(m,np.ones((3,3),np.uint8)),(0,0),1.1).astype(np.float32)/255,soft*(cv2.dilate(m,np.ones((5,5),np.uint8))>0))
e=int(.03*w); m[:,:e]=0; m[:,-e:]=0; al[:,:e]=0; al[:,-e:]=0
d=cv2.dilate(m,np.ones((17,17),np.uint8)); s=.25; q=lambda i,k:cv2.resize(i,None,fx=k,fy=k,interpolation=cv2.INTER_AREA)
b=cv2.inpaint(q(im,s),((q(d,s)>0)*255).astype(np.uint8),9,cv2.INPAINT_TELEA); b=cv2.GaussianBlur(cv2.resize(b,(w,h),interpolation=cv2.INTER_CUBIC),(0,0),6)
k=cv2.GaussianBlur(d,(0,0),5).astype(np.float32)[:,:,None]/255; k=np.maximum(k,(d>0)[:,:,None]); base=f*(1-k)+b*k
o=R+"/intermediates/layers/"; cv2.imwrite(o+"info-base.jpg",base.astype(np.uint8),[1,95]); cv2.imwrite(o+"info-type.png",np.dstack([f,al*255]).astype(np.uint8))
A=al[:,:,None]; g=q((f*A+128*(1-A)).astype(np.uint8),.6); cv2.imwrite("/tmp/claude-0/s/382949325847/scratchpad/sheets/info.jpg",np.hstack([g,q(base.astype(np.uint8),.6)])); print(np.abs(base*(1-A)+f*A-f).mean())
