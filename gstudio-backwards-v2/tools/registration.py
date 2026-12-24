"""Match cut and hold checks on the rendered film: python3 tools/registration.py VIDEO FIRST_FRAME WORKDIR
FIRST_FRAME is the film frame the file starts on (420 for the motion test, 0 for the master)."""
import sys, os, subprocess, cv2, numpy as np
V, F0, WD = sys.argv[1], int(sys.argv[2]), sys.argv[3]; os.makedirs(WD, exist_ok=True); need = [419, 420, 432, 470, 515, 516, 520, 524, 526, 527, 528, 529, 531, 535, 539, 552, 585, 623]; need = [n for n in need if n >= F0]
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', V, '-vf', "select='" + '+'.join(f'eq(n,{n - F0})' for n in need) + "'", '-fps_mode', 'passthrough', '-frames:v', str(len(need)), f'{WD}/r%02d.png'], check=True)
I = {n: cv2.imread(f'{WD}/r{i + 1:02d}.png') for i, n in enumerate(need)}
assert cv2.absdiff(I[527], I[528]).mean() > 5, 'F527 and F528 are the same picture: wrong clip or wrong FIRST_FRAME'
eq = cv2.createCLAHE(3, (8, 8)); g = lambda n: cv2.GaussianBlur(eq.apply(cv2.cvtColor(I[n], cv2.COLOR_BGR2GRAY)), (0, 0), 1)
def reg(a, b, box):
    s = cv2.SIFT_create(8000, contrastThreshold=.01); m = np.zeros((1920, 1080), np.uint8); x0, y0, x1, y1 = box; m[y0:y1, x0:x1] = 255
    ka, da = s.detectAndCompute(g(a), m); kb, db = s.detectAndCompute(g(b), m); q = [u for u, v in cv2.BFMatcher().knnMatch(da, db, k=2) if u.distance < .8 * v.distance]
    P, Q = np.float32([ka[u.queryIdx].pt for u in q]), np.float32([kb[u.trainIdx].pt for u in q]); M, i = cv2.estimateAffinePartial2D(P, Q, ransacReprojThreshold=5); i = i.ravel() > 0; return M, P[i], Q[i]
hub, box = np.array([470, 650.]), (60, 400, 860, 900); M, P, Q = reg(527, 528, box); d = M[:, :2] @ hub + M[:, 2] - hub; s = float(np.hypot(*M[:, 0])); r = Q - P
print(f'MATCH CUT 527→528  points {len(P)}  wheel centre jump {d.round(2)} px  diameter ratio {s:.4f}  rotation {np.degrees(np.arctan2(M[1,0], M[0,0])):.2f}°  median feature offset {np.median(r, 0).round(2)}  median |offset| {np.median(np.linalg.norm(r, axis=1)):.2f} px')
near = np.linalg.norm(P - hub, axis=1) < 130; print(f'  features within 130 px of the centre: n {near.sum()}  median offset {np.median(r[near], 0).round(2)}')
for a, b, t in ((432, 515, 'headline hold'), (552, 623, 'recognition hold')): print(f'{t} F{a}→F{b}: max pixel change {int(cv2.absdiff(I[a], I[b]).max())}, mean {cv2.absdiff(I[a], I[b]).mean():.4f}')
