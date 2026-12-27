"""Acceptance checks, run on the encoded deliverables (not on the render source)."""
import subprocess as sp,json,re,sys,os,numpy as np
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')); N=sys.argv[1] if len(sys.argv)>1 else 'unfold-teaser-4x5'; ok=True
def ck(n,c,d=''):
    global ok; ok&=bool(c); print('PASS' if c else 'FAIL',n,d)
M=f'out/{N}-60fps-master.mp4'
for f,fps,n in((M,60,900),(f'out/{N}-30fps-fb.mp4',30,450)):
    j=json.loads(sp.run(['ffprobe','-v','error','-count_frames','-show_streams','-show_format','-of','json',f],capture_output=True,text=True).stdout); v=[s for s in j['streams'] if s['codec_type']=='video'][0]
    ck(f'{fps} fps file',(v['width'],v['height'],int(v['nb_read_frames']),v['r_frame_rate'])==(1080,1350,n,f'{fps}/1') and abs(float(v['duration'])-15)<1e-3,f"{v['nb_read_frames']} frames, {v['duration']} s, container {j['format']['duration']} s, {v['profile']} {v['pix_fmt']} {v.get('color_space')}/{v.get('color_transfer')}/{v.get('color_primaries')}, {int(j['format']['size'])/1e6:.1f} MB")
def fr(t): 
    b=sp.run(['ffmpeg','-v','error','-ss',f'{t:.4f}','-i',M,'-vf','scale=in_color_matrix=bt709:in_range=tv:out_range=pc:flags=accurate_rnd+full_chroma_int','-frames:v','1','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout; return np.frombuffer(b,np.uint8).reshape(1350,1080,3).astype(int)
r=json.loads(sp.run(['node','src/render.mjs','--quiet','1','--seamtest','1'],capture_output=True,text=True).stdout.split('SEAMTEST')[1]); ck('accordion: no open seam',r['open']==0 and r['columns']>9000,str(r))
# safe zone: ink on the sign-off, voices and gallery frame
def box(t,thr=24):
    a=fr(t); d=np.abs(a-np.median(a[:100].reshape(-1,3),0)).max(2)>thr; y,x=np.where(d); return x.min(),y.min(),x.max(),y.max()
for t in (.5,.8,1.1,1.4,1.65,2.3,5.8,7.4,8.05,13.9):
    b=box(t); ck(f'safe zone {t:5.2f}s',b[0]>=72 and b[2]<=1008 and b[1]>=110 and b[3]<=1170,f'ink box {tuple(map(int,b))}')
b=box(4.35,90); print('NOTE flat accordion letters x-extent',int(b[0]),int(b[2]),'(180 px panel centring puts u/d ~7 px past the 72 px margin)')
bx=[box(t) for t in (.5,.8,1.1,1.4,1.65,1.85)]; print('     voice centres x',[round((b[0]+b[2])/2,1) for b in bx],' ascender..baseline y',[(int(b[1]),int(b[3])) for b in bx])
e=fr(14.975); ck('ends on pure #F0EBDF',np.abs(e-np.array([0xF0,0xEB,0xDF])).max()<=2,f'max deviation {np.abs(e-np.array([0xF0,0xEB,0xDF])).max()}')
v=fr(13.9)[411:419,520:560].mean((0,1)); ck('vermilion survives encode',np.abs(v-[0xD8,0x3A,0x1E]).max()<4,str(v.round(1)))
o=sp.run(['ffmpeg','-hide_banner','-i',M,'-vn','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr.split('Summary')[-1]
I,P=float(re.search(r'I:\s+(-?[\d.]+)',o)[1]),float(re.search(r'Peak:\s+(-?[\d.]+)',o)[1]); ck('loudness (after AAC)',abs(I+14)<=.5 and P<=-1,f'{I} LUFS, {P} dBTP')
print('ALL PASS' if ok else 'SOMETHING FAILED'); sys.exit(not ok)
