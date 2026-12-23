# Compares two renders of the film. A frame painted late in one of them equals its neighbour in the other. Usage: late-frames.py A B
import subprocess,sys,numpy as np
W,H=135,240
P=[subprocess.Popen(["ffmpeg","-v","error","-i",f,"-an","-vf",f"scale={W}:{H}:flags=area","-f","rawvideo","-pix_fmt","gray","-"],stdout=subprocess.PIPE) for f in sys.argv[1:3]]
import threading
o=[None,None]
def rd(i): o[i]=np.frombuffer(P[i].stdout.read(),np.uint8).reshape(-1,H,W).astype(np.int16)
t=[threading.Thread(target=rd,args=(i,)) for i in (0,1)]; [x.start() for x in t]; [x.join() for x in t]
a,b=o; n=min(len(a),len(b)); d=lambda x,y:float(np.abs(x-y).mean()); diff=[(f,round(d(a[f],b[f]),2)) for f in range(n) if d(a[f],b[f])>0.12]
late=[f for f,_ in diff if f and (d(a[f],b[f-1])<0.4*d(a[f],b[f]) or d(b[f],a[f-1])<0.4*d(a[f],b[f]))]
runs=[]
for f,_ in diff:
    if runs and f<=runs[-1][1]+2: runs[-1][1]=f
    else: runs.append([f,f])
print({"frames":[len(a),len(b)],"differentRuns":runs,"late":late})
