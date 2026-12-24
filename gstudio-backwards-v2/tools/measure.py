"""Audit protocol, one file: python3 tools/measure.py VIDEO OUT.json [WORKERS]
0.5x gray, Farneback flow (full-res px/frame), MAD_raw, MAD_gf (median5), still = MAD_gf<0.8 & flow<0.3,
occupancy = % of pixels >28 from the median of the 8 px border."""
import sys, json, subprocess, numpy as np, cv2
from multiprocessing import Pool
V, OUT = sys.argv[1:3]; N = 1920; W, H = 540, 960; NW = int(sys.argv[3]) if len(sys.argv) > 3 else 4
SEG = [(0,114,'eye drawing'),(114,120,'razor'),(120,240,'laptop'),(240,408,'painting'),(408,420,'canvas closes'),(420,432,'paper edge'),(432,516,'A headline hold'),(516,540,'B match cut'),(540,552,'C type reveal'),(552,624,'C hold'),(624,630,'into website'),(630,765,'Pulo Sereno'),(765,900,'BatchCraft'),(900,990,'Saligan / Charter'),(990,1110,'KP Quest'),(1110,1230,'covers'),(1230,1530,'kinetic type'),(1530,1590,'ganache'),(1590,1770,'Mer-Nel\'s'),(1770,1920,'end card')]
def work(r):
    a, b = r; cv2.setNumThreads(1)
    vf = f"trim=start_frame={a}:end_frame={min(N, b + 1)},setpts=PTS-STARTPTS,scale={W}:{H}:flags=area,format=gray"
    p = subprocess.Popen(['ffmpeg','-v','error','-threads','1','-ss',f'{max(0,a-60)/60:.6f}','-copyts','-i',V,'-vf',vf.replace('trim=start_frame='+str(a)+':end_frame='+str(min(N,b+1)), f'trim=start={(a-.5)/60:.6f}:end={(min(N,b+1)-.5)/60:.6f}'),'-fps_mode','passthrough','-f','rawvideo','-'], stdout=subprocess.PIPE)
    out = []; prev = pm = None; k = a
    while True:
        d = p.stdout.read(W * H)
        if len(d) < W * H: break
        g = np.frombuffer(d, np.uint8).reshape(H, W); m = cv2.medianBlur(g, 5)
        if prev is not None:
            f = cv2.calcOpticalFlowFarneback(prev, g, None, .5, 3, 15, 3, 5, 1.2, 0)
            out[-1].update(flow=float(2 * np.hypot(f[...,0], f[...,1]).mean()), raw=float(cv2.absdiff(prev, g).mean()), gf=float(cv2.absdiff(pm, m).mean()))
        if k < b:
            bd = np.concatenate([g[:4].ravel(), g[-4:].ravel(), g[:, :4].ravel(), g[:, -4:].ravel()])
            out.append(dict(f=k, lum=float(g.mean()), occ=float((np.abs(g.astype(int) - np.median(bd)) > 28).mean() * 100)))
        prev, pm = g, m; k += 1
    return out
if __name__ == '__main__':
    c = N // (NW * 4); R = [x for ch in Pool(NW).imap(work, [(i, min(N, i + c)) for i in range(0, N, c)]) for x in ch]
    assert [x['f'] for x in R] == list(range(N)), len(R)
    print(f"{'frames':>10} {'flow':>6} {'body':>6} {'gf':>6} {'still%':>6} {'occ':>5}  id")
    S = []
    for a, b, n in SEG:
        r = R[a:b - 1]; fl = np.array([x['flow'] for x in r]); gf = np.array([x['gf'] for x in r])
        s = dict(a=a, b=b - 1, id=n, flow=fl.mean(), gf=gf.mean(), raw=np.mean([x['raw'] for x in r]), still=((gf < .8) & (fl < .3)).mean() * 100, occ=np.mean([x['occ'] for x in R[a:b]]), settle=fl[:18].mean(), after=fl[18:].mean() if len(fl) > 18 else 0.)
        s = {k: (float(v) if isinstance(v, np.floating) else v) for k, v in s.items()}; S.append(s)
        print(f"{a:>5}-{b-1:<4} {s['flow']:6.3f} {s['after']:6.3f} {s['gf']:6.3f} {s['still']:6.1f} {s['occ']:5.1f}  {n}")
    json.dump(dict(segments=S, frames=R), open(OUT, 'w'))
