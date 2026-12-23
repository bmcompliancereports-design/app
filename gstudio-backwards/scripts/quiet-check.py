# Compares the new film with the approved one and looks for faults: late frames, blank frames, jumps away from cuts, changes in the kept parts.
import json,subprocess,sys,threading,numpy as np
new,first,old=sys.argv[1:4]; W,H=135,240; EDL=json.load(open("out/quiet/EDL_V23_QUIET.json")); cuts={s["from"] for s in EDL}
o={}
def rd(k,f): o[k]=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-threads","1","-i",f,"-an","-vf",f"scale={W}:{H}:flags=area","-f","rawvideo","-pix_fmt","gray","-"],capture_output=True).stdout,np.uint8).reshape(-1,H,W).astype(np.int16)
t=[threading.Thread(target=rd,args=x) for x in (("n",new),("f",first),("o",old))]; [x.start() for x in t]; [x.join() for x in t]
a,b,c=o["n"],o["f"],o["o"]; d=np.abs(np.diff(a,axis=0)).mean((1,2))
jumps=[(i+1,round(float(d[i]),1)) for i in range(1,len(d)-1) if d[i]>5 and d[i]>4*np.median(d[max(0,i-6):i+7])+1 and i+1 not in cuts and i+1<3534]
m=lambda x,y:float(np.abs(x-y).mean())
late=[f for f in range(1,min(len(a),len(b))) if f not in cuts and m(a[f],b[f])>.3 and m(a[f],b[f-1])<.3*m(a[f],b[f])]
top=slice(0,130)  # above the subtitle and the darkened floor
kept={k:round(max(m(a[f][top],c[f][top]) for f in range(*r)),2) for k,r in (("0-595",(0,595)),("595-834, top only, darker floor",(595,834)),("3582-4020",(3582,4020)),("3534-3582",(3534,3582)))}
blank=[f for f in range(len(a)) if a[f].max()<24]
print(json.dumps({"frames":len(a),"jumpsAwayFromCuts":jumps,"late":late,"blank":[blank[0],blank[-1],len(blank)] if blank else [],"largestMeanDifferenceFromV22":kept}))
