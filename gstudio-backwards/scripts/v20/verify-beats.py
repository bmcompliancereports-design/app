# Measures the finished audio itself, not the plan: where the drums actually hit, ducking, silence, voice integrity.
import json,re,subprocess,numpy as np,sys
SR=48000; A="work/v20/audio/"
def rd(f):
    b=subprocess.run(["ffmpeg","-v","error","-i",f,"-f","f32le","-ac","1","-ar",str(SR),"-"],capture_output=True,check=True).stdout
    return np.frombuffer(b,np.float32)
mus,duck,sfx,vo=rd(A+"music.wav"),rd(A+"ducked.wav"),rd(A+"sfx.wav"),rd("work/voiceover-leveled.wav")
ANCHOR=int(re.search(r"ANCHOR = (\d+)",open("src/v20/grid.ts").read())[1]); beat=22500; anchor=ANCHOR*800
# The attack is the click above 3 kHz: the first 1 ms step at which that band jumps clear of what came before it.
n=len(mus); F=np.fft.rfft(mus); fr=np.fft.rfftfreq(n,1/SR); F[fr<3000]=0; hi=np.fft.irfft(F,n)
kicks=json.load(open(A+"kicks.json")); err=[]; missed=0
for k in kicks:
    if k<2400: continue
    w=(hi[k-1920:k+1920].reshape(-1,48)**2).mean(1); hit=[i for i in range(12,80) if w[i]>4*w[i-10:i].max()+1e-9]
    if hit: err.append(hit[0]-40)
    else: missed+=1
err=np.array(err); med=float(np.median(err))
# phase of every kick against an absolute beat grid
ph=[abs(((k-anchor)/(beat/4)+.5)%1-.5)*beat/4/SR*1000 for k in kicks]
db=lambda x:10*np.log10(np.mean(x**2)+1e-12); cuts=[]
for f in range(24,ANCHOR-184,12):
    s=slice(f*800,(f+12)*800)
    if db(vo[s])>-22 and db(mus[s])>-70: cuts.append(db(mus[s])-db(duck[s]))
q=slice((ANCHOR-166)*800,(ANCHOR-139)*800)
r=dict(kicks=len(kicks),attacksFound=len(err),attacksMasked=missed,worstGridErrorMs=round(max(ph),3),onsetSpreadMs=round(float(np.percentile(abs(err-med),95)),2),onsetLatencyMs=round(med,2),duckingDb=round(float(np.median(cuts)),1),silencePeak=float(max(abs(mus[q]).max(),abs(duck[q]).max(),abs(sfx[q]).max())),voiceInSilenceDb=round(float(db(vo[q])),1))
# Every join in the narration must fall in silence: 10 ms on each side of both ends of all three recordings.
ends={}
for k in "EFD":
    w=rd(f"work/vo{k}.wav"); ends[k]=[round(float(db(w[:480])),1),round(float(db(w[-480:])),1)]
r["voiceEndsDb"]=ends
r["pass"]=bool(all(x<-48 for v in ends.values() for x in v) and r["worstGridErrorMs"]<.05 and r["onsetSpreadMs"]<8 and abs(med)<8 and missed<=len(kicks)*.1 and 9.5<=r["duckingDb"]<=12.5 and r["silencePeak"]<2e-5)
json.dump(r,open("qc/v20/beats.json","w"),indent=1); print(r); sys.exit(0 if r["pass"] else 1)
