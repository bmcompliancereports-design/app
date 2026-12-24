"""The wall and the moving website: python3 tools/wall.py WORK_DIR
WORK_DIR/w/arts/1..4.png: stills of the painter's own works (screen recording). WORK_DIR/assets/hd_batch.mp4: screen recording of the BatchCraft site, 1080p60."""
import sys, os, subprocess, cv2, numpy as np
S = sys.argv[1]; P = os.path.join(os.path.dirname(__file__), '..', 'public'); A = [cv2.imread(f'{S}/w/arts/{i}.png') for i in (1, 2, 3, 4)]
def place(a, s, ox, oy): return cv2.warpAffine(a, np.float32([[s, 0, -ox], [0, s, -oy]]), (1080, 1920), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
def neutral(a, keep, lift=None):
    """takes the paper's own tint out evenly, so what the pencil and the flush of colour add on top stays"""
    L, x, y = cv2.split(cv2.cvtColor(a.astype(np.float32) / 255, cv2.COLOR_BGR2LAB)); x -= np.median(x) * (1 - keep); y -= np.median(y) * (1 - keep)
    if lift: L = 100 * np.power(np.clip(L / 100, 0, 1), np.log(lift / 100) / np.log(np.median(L) / 100)).astype(np.float32)
    return np.clip(cv2.cvtColor(cv2.merge([L, x, y]), cv2.COLOR_LAB2BGR) * 255, 0, 255).round().astype(np.uint8)
def unlabel(a, x0, y0, x1, y1, sign, t, up):
    """the title typed over the picture on screen: it would be cut off by the sheet, so it goes. Only the letters are filled in: tone from the paper around them, grain from the same sheet `up` pixels higher"""
    b = a[y0:y1, x0:x1]; g = cv2.cvtColor(b, cv2.COLOR_BGR2GRAY); d = sign * (cv2.GaussianBlur(g, (0, 0), .8).astype(np.float32) - cv2.medianBlur(g, 81)); core = (d > t).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(core); core = np.isin(lab, [i for i in range(1, n) if st[i, 4] > 14]).astype(np.uint8); m = cv2.dilate(core, np.ones((9, 9)))
    tone = cv2.GaussianBlur(cv2.inpaint(b, m, 5, cv2.INPAINT_TELEA), (0, 0), 5).astype(np.float32); c = a[y0 - up:y1 - up, x0:x1].astype(np.float32); grain = np.clip(c - cv2.GaussianBlur(c, (0, 0), 5), -14, 14)
    w = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.2)[..., None]; a = a.copy(); a[y0:y1, x0:x1] = np.clip(b * (1 - w) + (tone + grain) * w, 0, 255); return a
anx = place(neutral(unlabel(A[0], 690, 1425, 1160, 1610, 1, 9, 1400), .3, 73), 1.56, 500, 658)
girl = place(unlabel(A[1], 130, 1085, 860, 1520, -1, 38, 460), 1.35, 230, 300)
water = place(A[2], 1.25, 60, 100)
s = 1.06; q = cv2.resize(A[3][392:1266], None, fx=s, fy=s, interpolation=cv2.INTER_CUBIC)[:, 60:1140]; h = len(q); tail = np.full((1, 1080, 3), (227, 227, 229), np.float32)
skull = np.repeat(tail, 1920, 0); w = np.clip((h - np.arange(h)) / 180, 0, 1)[:, None, None]; skull[:h] = q * w + skull[:h] * (1 - w); skull = np.clip(skull + np.random.default_rng(5).normal(0, 1.2, (1920, 1080, 1)), 0, 255).astype(np.uint8)
os.makedirs(f'{P}/wall', exist_ok=True)
for n, a in (('anxiety', anx), ('water', water), ('poet', skull), ('girl', girl)): cv2.imwrite(f'{P}/wall/{n}.jpg', a, [cv2.IMWRITE_JPEG_QUALITY, 95])
for d, t, vf in (('siteA', 2.35, 'scale=952:536:flags=lanczos'), ('siteB', 20.0, 'crop=1536:1080:140:0,scale=952:669:flags=lanczos')):          # real time, one picture a frame, F906 to F1117
    os.makedirs(f'{P}/{d}', exist_ok=True); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t), '-i', f'{S}/assets/hd_batch.mp4', '-frames:v', '212', '-vf', vf, '-q:v', '2', '-start_number', '0', f'{P}/{d}/%03d.jpg'], check=True)
