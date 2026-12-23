# Splits the approved BuildQuote cover into its own printed elements. Every lifted pixel is the original's.
# The wall behind the lifted type is filled from its immediate surroundings so the type is not seen twice.
import cv2, numpy as np, os
r=os.path.join(os.path.dirname(__file__),"../../public"); out=r+"/intermediates/layers"; os.makedirs(out,exist_ok=True)
im=cv2.imread(r+"/assets/covers/Cover-BuildQuote.png")[:,:,:3]; h,w=im.shape[:2]; f=im.astype(np.float32)
boxes={"mark":(84,76,206,216),"word":(80,334,684,500),"tag":(84,542,456,576),"rule":(84,806,640,846)}
alpha=np.zeros((h,w),np.float32); fill=np.zeros((h,w),np.uint8)
for n,(x0,y0,x1,y1) in boxes.items():
    p=f[y0:y1,x0:x1]; bg=cv2.medianBlur(im[y0:y1,x0:x1],3).astype(np.float32)
    # wall colour estimated row by row from the box's two ends
    l,rr=p[:,:6].mean(1),p[:,-6:].mean(1); t=np.linspace(0,1,x1-x0)[None,:,None]
    wall=l[:,None]*(1-t)+rr[:,None]*t
    d=np.abs(p-wall).max(2); lo,hi={"mark":(45,130),"word":(40,110),"tag":(30,95),"rule":(40,120)}[n]
    a=np.clip((d-lo)/(hi-lo),0,1); alpha[y0:y1,x0:x1]=a; fill[y0:y1,x0:x1]=(d>lo*.45)*255
fill=cv2.dilate(fill,np.ones((7,7),np.uint8))
wall=cv2.inpaint(im,fill,9,cv2.INPAINT_TELEA)
type_=np.dstack([im,(alpha*255).astype(np.uint8)])
# The house is lifted too, so its place on the wall goes dark instead of showing it twice.
wall[:,690:]=(wall[:,690:]*0.07).astype(np.uint8)
cv2.imwrite(out+"/bq-type.png",type_); cv2.imwrite(out+"/bq-base.png",wall)
cv2.imwrite(out+"/bq-house.png",im[0:h,690:w])
