from pathlib import Path
import cv2, numpy as np
from PIL import Image
src=Path('/home/user/mernels-cakehouse/assets/reference/user-video.mov')
out=Path('/home/user/mernels-cakehouse/src/assets/video/mernels-box-unboxing-alpha.webp')
cap=cv2.VideoCapture(str(src))
if not cap.isOpened(): raise SystemExit('Cannot open source MOV')
fps=cap.get(cv2.CAP_PROP_FPS) or 24
count=int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
scale=640/1080
frames=[]
for i in range(count):
    ok,frame=cap.read()
    if not ok: break
    frame=cv2.resize(frame,(640,round(frame.shape[0]*scale)),interpolation=cv2.INTER_AREA)
    h,w=frame.shape[:2]; sec=i/fps
    if sec < 1.55: rect=(int(w*.12),int(h*.36),int(w*.88),int(h*.90))
    elif sec < 3.55: rect=(int(w*.08),int(h*.26),int(w*.93),int(h*.97))
    elif sec < 5.75: rect=(int(w*.02),int(h*.035),int(w*.98),int(h*.98))
    elif sec < 7.35: rect=(int(w*.08),int(h*.29),int(w*.93),int(h*.97))
    else: rect=(int(w*.12),int(h*.36),int(w*.88),int(h*.90))
    x1,y1,x2,y2=rect
    mask=np.full((h,w),cv2.GC_BGD,np.uint8)
    mask[y1:y2,x1:x2]=cv2.GC_PR_FGD
    if sec < 1.55 or sec >= 7.35:
        mask[int(h*.49):int(h*.81),int(w*.28):int(w*.72)]=cv2.GC_FGD
    elif sec < 3.55 or sec >= 5.75:
        mask[int(h*.44):int(h*.83),int(w*.30):int(w*.70)]=cv2.GC_FGD
    else:
        mask[int(h*.47):int(h*.84),int(w*.29):int(w*.72)]=cv2.GC_FGD
    bg=np.zeros((1,65),np.float64); fg=np.zeros((1,65),np.float64)
    cv2.grabCut(frame,mask,None,bg,fg,2,cv2.GC_INIT_WITH_MASK)
    alpha=np.where((mask==cv2.GC_FGD)|(mask==cv2.GC_PR_FGD),255,0).astype(np.uint8)
    # soften the matte edge so the cut-out sits naturally over the site surface
    alpha=cv2.medianBlur(alpha,3)
    alpha=cv2.GaussianBlur(alpha,(0,0),0.8)
    rgba=cv2.cvtColor(frame,cv2.COLOR_BGR2RGBA)
    rgba[:,:,3]=alpha
    # Remove the unused top/bottom margins while retaining a consistent frame for the opening lid.
    rgba=rgba[22:h-18, :, :]
    frames.append(Image.fromarray(rgba))
    if i % 40 == 0: print(f'processed {i}/{count}',flush=True)
cap.release()
if not frames: raise SystemExit('No decoded frames')
# source is 24 fps; preserve its original pacing and the full 10-second choreography.
frames[0].save(out,save_all=True,append_images=frames[1:],duration=round(1000/fps),loop=0,quality=83,method=6,lossless=False,alpha_quality=100)
print('saved',out, 'frames',len(frames),'bytes',out.stat().st_size)
