"""Match cut and hold checks on the rendered film: python3 tools/registration.py VIDEO FIRST_FRAME WORKDIR
FIRST_FRAME is the film frame the file starts on (420 for the motion test, 0 for the master)."""
import sys, os, subprocess, cv2, numpy as np
V, F0, WD = sys.argv[1], int(sys.argv[2]), sys.argv[3]; os.makedirs(WD, exist_ok=True); HOLDS = [(512, 617, 'headline'), (654, 723, 'recognition'), (842, 898, 'Pulo Sereno'), (1034, 1084, 'BatchCraft'), (1732, 1758, 'question'), (2068, 2159, 'end card')]
need = sorted({628, 629, 630, 631} | {n for h in HOLDS for n in h[:2]}); need = [n for n in need if n >= F0]
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', V, '-vf', "select='" + '+'.join(f'eq(n,{n - F0})' for n in need) + "'", '-fps_mode', 'passthrough', '-frames:v', str(len(need)), f'{WD}/r%02d.png'], check=True)
I = {n: cv2.imread(f'{WD}/r{i + 1:02d}.png') for i, n in enumerate(need)}
assert cv2.absdiff(I[629], I[630]).mean() > 5, 'F629 and F630 are the same picture: wrong clip or wrong FIRST_FRAME'
eq = cv2.createCLAHE(3, (8, 8)); g = lambda n: cv2.GaussianBlur(eq.apply(cv2.cvtColor(I[n], cv2.COLOR_BGR2GRAY)), (0, 0), 1)
def reg(a, b, box):
    s = cv2.SIFT_create(8000, contrastThreshold=.01); m = np.zeros((1920, 1080), np.uint8); x0, y0, x1, y1 = box; m[y0:y1, x0:x1] = 255
    ka, da = s.detectAndCompute(g(a), m); kb, db = s.detectAndCompute(g(b), m); q = [u for u, v in cv2.BFMatcher().knnMatch(da, db, k=2) if u.distance < .8 * v.distance]
    P, Q = np.float32([ka[u.queryIdx].pt for u in q]), np.float32([kb[u.trainIdx].pt for u in q]); M, i = cv2.estimateAffinePartial2D(P, Q, ransacReprojThreshold=5); i = i.ravel() > 0; return M, P[i], Q[i]
def bez(t, a=.7, b=0., c=.3, d=1.):
    lo, hi = 0., 1.
    for _ in range(60): u = (lo + hi) / 2; lo, hi = (u, hi) if 3*(1-u)**2*u*a + 3*(1-u)*u*u*c + u**3 < t else (lo, u)
    return 3*(1-u)**2*u*b + 3*(1-u)*u*u*d + u**3
K, NK, FK = 1.2166641, .875, 952 / 1102; A0 = np.array([72 - 27 * NK + 405 * NK, 756 - 385 * NK + 575 * NK]); HA = np.array([405 * K + 4.501 - 39, 575 * K - 190.898 - 158]); A1 = np.array([64, 280]) + HA * FK      # same numbers as src/arts/registration.ts
path = lambda f: (lambda p: (NK / K * (FK / (NK / K)) ** p, A0 + (A1 - A0) * p))(bez(np.clip((f - 618) / 24, 0, 1)))
print('PATH  wheel centre y', [round(float(path(f)[1][1]), 1) for f in range(626, 636)])
for a, b in ((628, 629), (629, 630), (630, 631)):
    (ka, ha), (kb, hb) = path(a), path(b); M, P, Q = reg(a, b, (20, 480, 860, 1130)); got = M[:, :2] @ ha + M[:, 2]; s = float(np.hypot(*M[:, 0]))
    print(f'F{a}→F{b}{"  MATCH CUT" if b == 630 else ""}: points {len(P)}, wheel centre moves {np.round(got - ha, 2)} px (path {np.round(hb - ha, 2)}), off the path by {np.linalg.norm(got - hb):.2f} px; size x{s:.4f} (path x{kb / ka:.4f}); rotation {np.degrees(np.arctan2(M[1,0], M[0,0])):.2f}°')
for a, b, t in HOLDS: d = cv2.absdiff(I[a], I[b]); print(f'HOLD {t} F{a}→F{b}: max pixel change {int(d.max())}, mean {d.mean():.4f}')
