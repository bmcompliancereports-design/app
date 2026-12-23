# Frame-to-frame check of a rendered file: decode errors, near-black runs, and jumps outside the listed hard cuts.
import subprocess,sys,json,numpy as np
f,off=sys.argv[1],int(sys.argv[2]); W,H=90,160
p=subprocess.run(["ffmpeg","-v","error","-i",f,"-an","-vf",f"scale={W}:{H}:flags=area","-f","rawvideo","-pix_fmt","gray","-"],capture_output=True)
a=np.frombuffer(p.stdout,np.uint8).reshape(-1,H,W).astype(float); d=np.abs(np.diff(a,axis=0)).mean((1,2)); hard={c["frame"] for c in json.load(open("TRANSITION_CONFIG_V20.json"))["hardCuts"]}
j=[]
for i in range(1,len(d)-1):
    n=np.median(d[max(0,i-6):i+7])
    if d[i]>6 and d[i]>4*n+1: j.append((i+1+off,round(float(d[i]),1)))
dark=[i+off for i in range(len(a)) if a[i].max()<30]; runs=[]
for x in dark:
    if runs and x==runs[-1][1]+1: runs[-1][1]=x
    else: runs.append([x,x])
frozen=[]; s=None
for i,x in enumerate(d):
    if x<0.01: s=i if s is None else s
    elif s is not None:
        if i-s>30: frozen.append((s+off,i+off))
        s=None
r=dict(file=f,frames=len(a),decodeErrors=p.stderr.decode()[:200],jumps=j,jumpsNotListed=[x for x in j if x[0] not in hard],nearBlack=runs,still=frozen); print(r)
if len(sys.argv)>3: json.dump(r,open(sys.argv[3],"w"),indent=1)
