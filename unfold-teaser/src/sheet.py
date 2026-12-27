import cv2,sys,os,numpy as np
# sheet.py out cols width stills...
o,c,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); I=[]
for f in sys.argv[4:]:
    i=cv2.resize(cv2.imread(f),(w,w*5//4),interpolation=cv2.INTER_AREA); b=np.full((w*5//4+44,w,3),255,np.uint8); b[:w*5//4]=i
    cv2.putText(b,os.path.basename(f)[1:-4]+' s',(8,w*5//4+31),0,.8,(17,17,17),2,cv2.LINE_AA); I.append(b)
while len(I)%c: I.append(np.full_like(I[0],255))
g=16; r=[np.hstack([np.pad(x,((g,0),(g,0),(0,0)),constant_values=255) for x in I[k:k+c]]) for k in range(0,len(I),c)]; cv2.imwrite(o,np.vstack(r))
