"""Puts the motion blur in: python3 tools/blur.py CUT.mp4 SUB.mp4 OUT.mp4     every blurred frame is the mean, in linear light, of its N moments (src/Cut.tsx).
In a dive each moment is also carried along the camera's own zoom (src/camera.ts) to the moments between, so letters smear instead of repeating."""
import re, subprocess, sys, json, os, cv2, numpy as np
from concurrent.futures import ThreadPoolExecutor
cut, sub, out = sys.argv[1:4]; src = open(__file__.replace('tools/blur.py', 'src/Cut.tsx') if '/' in __file__ else '../src/Cut.tsx').read()
N = int(re.search(r'N = (\d+)', src)[1]); mv = re.search(r'MOVES: .*? = \[(.*?)\];', src)[1]; F = [t for a, b in re.findall(r'\[(\d+), (\d+)\]', mv) for t in range(int(a), int(b))]
W, H = 1080, 1920; B = W * H * 3; rd = lambda p: subprocess.Popen(['ffmpeg', '-v', 'error', '-i', p, '-vf', 'scale=in_color_matrix=bt709:flags=lanczos+accurate_rnd', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE).stdout
K = 7; SH = .6; root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); cv2.setNumThreads(1)
js = subprocess.run(['npx', 'esbuild', 'src/camera.ts', '--bundle', '--format=iife', '--global-name=C'], cwd=root, capture_output=True, text=True, check=True).stdout
T = lambda t, j, k: t + ((j + (k + .5) / K) / N - .5) * SH
ask = [[t, j, [T(t, j, k) for k in range(K)], T(t, j, (K - 1) / 2)] for t in F for j in range(N)]
cam = {(t, j): (c, m) for t, j, c, m in json.loads(subprocess.run(['node', '-e', js + ';const q=JSON.parse(require("fs").readFileSync(0));console.log(JSON.stringify(q.map(([t,j,c,m])=>[t,j,c.map(C.camera),C.camera(m)])))'], input=json.dumps(ask), capture_output=True, text=True, check=True).stdout)}
def moment(q):
    t, j, x = q; P, m = cam[t, j]; x = np.frombuffer(x, np.uint8).reshape(H, W, 3); y = lin[x].astype(np.float32)
    if not m: return y
    s = np.zeros((H, W, 3), np.float32); n = 0
    for p in P:
        if not p or abs(p[0] - m[0]) + abs(p[1] - m[1]) > 1: continue            # the other side of the cut between two worlds
        r = p[2] / m[2]; s += cv2.warpAffine(y, np.float32([[r, 0, p[0] * (1 - r)], [0, r, p[1] * (1 - r)]]), (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); n += 1
    return s / n if n else y
pool = ThreadPoolExecutor(4); a, b = rd(cut), rd(sub); lin = ((np.arange(256) / 255) ** 2.2 * 65535 / N).astype(np.uint32); inv = (255 * (np.arange(65536) / 65535) ** (1 / 2.2) + .5).astype(np.uint8)
o = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '60', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv:flags=lanczos+accurate_rnd', '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
n = 0; S = set(F)
while len(x := a.read(B)) == B:
    if n in S:
        s = sum(pool.map(moment, [(n, j, b.read(B)) for j in range(N)])); x = inv[np.clip(s, 0, 65535).astype(np.uint16)].tobytes()
    o.stdin.write(x); n += 1
o.stdin.close(); o.wait(); print(n, 'frames,', len(F), 'blurred, left over in SUB:', len(b.read(B)))
