"""Takes the yellow out: python3 tools/grade.py UNGRADED_DIR [name ...]     reads UNGRADED_DIR/<name>, writes public/<name>. Always from the ungraded files, never twice.
Works on surfaces (paper, plaster, canvas). Skin, wood and foliage are recognised by their red-green value in Lab and keep nearly all their colour."""
import sys, os, glob, cv2, numpy as np
from concurrent.futures import ThreadPoolExecutor
P = os.path.join(os.path.dirname(__file__), '..', 'public')
#        yellow kept on surfaces, on everything else, surface lightness curve (from, to), yellow that is really gold, darkness that is not paper
LOOK = {'graphite': (.17, .86, (75, 87), (98, 99), (38, 52)), 'painting': (.30, .86, None, (98, 99), (0, 1)), 'kpA': (.45, .9, None, (17, 27), (0, 1)), 'kpB': (.45, .9, None, (17, 27), (0, 1)), 'kpC': (.45, .9, None, (17, 27), (0, 1)), 'store': (.6, .82, None, (98, 99), (0, 1)), 'cov_atelier.jpg': (.35, 1, None, (98, 99), (0, 1))}
s = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def grade(a, look):
    ks, kc, up, gold, dark = look; L, A, B = cv2.split(cv2.cvtColor(a.astype(np.float32) / 255, cv2.COLOR_BGR2LAB)); b = lambda x: cv2.GaussianBlur(x, (0, 0), 3)
    A0, B0 = b(A), b(B); w = (1 - s(A0, 7.5, 13)) * s(A0, -9, -4) * (B0 > -40); w = w * (1 - s(B0, *gold)) * s(b(L), *dark); w = b(w.astype(np.float32)); warm = s(B, -1, 3)       # blues are left alone
    k = 1 - warm * (1 - (ks * w + kc * (1 - w))); B = B * k; A = A * (1 - .97 * (1 - ks) * w * warm)
    if up: x, y = up; g = np.log(y / 100) / np.log(x / 100); L = L + w * (100 * np.power(np.clip(L / 100, 0, 1), g) - L) * s(L, 8, 45)
    return np.clip(cv2.cvtColor(cv2.merge([x.astype(np.float32) for x in (L, A, B)]), cv2.COLOR_LAB2BGR) * 255, 0, 255).round().astype(np.uint8)
def one(j): src, dst, look = j; cv2.imwrite(dst, grade(cv2.imread(src), look), [cv2.IMWRITE_JPEG_QUALITY, 97, cv2.IMWRITE_JPEG_SAMPLING_FACTOR, cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444])
if __name__ == '__main__':
    src = sys.argv[1]; J = []; cv2.setNumThreads(1)
    for n in sys.argv[2:] or LOOK:
        for f in sorted(glob.glob(f'{src}/{n}/*.jpg')) or [f'{src}/{n}']: J.append((f, f'{P}/{os.path.relpath(f, src)}', LOOK[n]))
    with ThreadPoolExecutor(4) as e: list(e.map(one, J)); print(len(J), 'pictures')
