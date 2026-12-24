"""Bakes the F360-F509 painter plate at final size (936x1036, 60 fps, 150 frames).
Optical-flow interpolation from the 24 fps source, retimed to constant brush speed, luminance-levelled, then sharpened."""
import cv2, numpy as np, subprocess
S,X0,Y0=1.3,0,311                       # source scale and crop: keeps the brush inside canvas ROI x420-530 y710-820
W,H,N,TARGET=936,1036,150,.65
c=cv2.VideoCapture('public/assets/bons_painting.mov');src=[]
while 1:
    k,f=c.read()
    if not k:break
    src.append(f)
g=[cv2.cvtColor(f,cv2.COLOR_BGR2GRAY) for f in src];dis=cv2.DISOpticalFlow_create(2)
roi=np.s_[int((710-252+Y0)/S):int((820-252+Y0)/S),int((420-72)/S):int((530-72)/S)]
A,B=14,107
fw={i:dis.calc(g[i],g[i+1],None) for i in range(A,B)};bw={i:dis.calc(g[i+1],g[i],None) for i in range(A,B)}
sp=np.array([np.linalg.norm(fw[i][roi],axis=2).mean()*S for i in range(A,B)])
yy,xx=np.mgrid[0:1280,0:720].astype(np.float32)
def at(s):
    i=min(int(s),B-1);t=float(s-i)
    if t<1e-3:return src[i].astype(np.float32)
    a=cv2.remap(src[i],xx-t*fw[i][...,0],yy-t*fw[i][...,1],cv2.INTER_CUBIC,borderMode=1).astype(np.float32)
    b=cv2.remap(src[i+1],xx-(1-t)*bw[i][...,0],yy-(1-t)*bw[i][...,1],cv2.INTER_CUBIC,borderMode=1).astype(np.float32)
    return a*(1-t)+b*t
def plate(s):
    M=np.float32([[S,0,-X0+(S-1)/2],[0,S,-Y0+(S-1)/2]]);return cv2.warpAffine(at(s),M,(W,H),flags=cv2.INTER_LANCZOS4)
R=np.s_[710-252:820-252,420-72:530-72]
def flow(a,b):return float(np.linalg.norm(dis.calc(*[cv2.cvtColor(np.clip(v,0,255).astype(np.uint8),6) for v in(a,b)],None)[R],axis=2).mean())
# schedule: start from the arc-length solution, then correct each step against the flow actually measured
cum=np.r_[0,np.cumsum(sp)];end=len(sp);need=TARGET*(N-1);s0=np.interp(max(0,cum[-1]-need*1.13),cum,np.arange(A,B+1))
print('arc available %.1f needed %.1f start src frame %.2f'%(cum[-1],need,s0))
s=s0;out=[plate(s)];fl=[];ss=[s]
for n in range(1,N):
    i=min(int(s),B-1);step=np.clip(TARGET/max(sp[i-A],.1),.12,1.6)
    for _ in range(5):
        q=plate(min(s+step,B-.01));v=flow(out[-1],q)
        if abs(v-TARGET)<.03:break
        step=np.clip(step*np.clip(TARGET/max(v,.05),.6,1.6),.08,1.8)
    s=min(s+step,B-.01);out.append(q);fl.append(v);ss.append(s)
fl=np.array(fl);print('brush ROI flow mean %.2f min %.2f max %.2f var %.3f | src %.1f-%.1f'%(fl.mean(),fl.min(),fl.max(),fl.var(),ss[0],ss[-1]))
# hold the picture's overall level to its median, so exposure does not wander
m=np.array([o.mean() for o in out]);out=[np.clip(o*(np.median(m)/k),0,255) for o,k in zip(out,m)]
# hold the shirt's p98 level: a tracked window, 30-frame smoothing, gain applied to shadows only
def lum(o):return cv2.cvtColor(np.clip(o,0,255).astype(np.uint8),6)
X,Y,P=740-72.,800-252.,[];prev=None
for o in out:
    q=lum(o)
    if prev is not None:
        a=(slice(int(Y),int(Y)+150),slice(int(X),int(X)+150));v=dis.calc(prev[a].copy(),q[a].copy(),None);X+=float(np.median(v[...,0]));Y+=float(np.median(v[...,1]))
    prev=q;P.append(np.percentile(cv2.GaussianBlur(q[int(Y):int(Y)+150,int(X):int(X)+150],(0,0),1.5),98))
P=np.convolve(np.pad(P,15,'edge'),np.ones(31)/31,'valid');G=np.median(P)/P
out=[o*(1+(g-1)*np.exp(-(cv2.GaussianBlur(lum(o).astype(np.float32),(0,0),3)/70)**4))[...,None] for o,g in zip(out,G)]
print('shirt gain %.3f-%.3f'%(G.min(),G.max()))
def lap(o):return cv2.Laplacian(cv2.cvtColor(np.clip(o,0,255).astype(np.uint8),6),cv2.CV_64F).var()
def sharp(o,k,sg=1.2):return np.clip(o+k*(o-cv2.GaussianBlur(o,(0,0),sg)),0,255)
k=.2
while np.mean([lap(sharp(out[i],k)) for i in range(0,N,30)])<470 and k<3:k+=.1
print('laplacian var before %.0f after %.0f amount %.1f sigma 1.2'%(np.mean([lap(o) for o in out[::30]]),np.mean([lap(sharp(o,k)) for o in out[::30]]),k))
p=subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r 60 -i - -vf scale=out_color_matrix=bt709:out_range=tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -crf 10 -g 10 -pix_fmt yuv420p public/assets/bons_painting.v26.mp4'.split(),stdin=subprocess.PIPE)
for o in out:p.stdin.write(sharp(o,k).astype(np.uint8).tobytes())
p.stdin.close();p.wait()
