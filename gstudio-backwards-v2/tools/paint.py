"""Paint that belongs to the brush in the painting shot.

The footage shows the painter loading the brush and working the coat, but no paint ever lands. This lays it down where the
bristles really are, on the canvas only. Hands, brush, palette and body are matted out and come through untouched.

  deposit()  bristle by bristle along the tracked tip: load, pressure, dry-brush gaps, canvas tooth, pigment variation
  settle()   wet paint creeps along the weave, then dries at its own uneven pace
  light()    paint has thickness: ridges catch the window light, wet paint shines and dulls
"""
import cv2, numpy as np
SEED = 1947
SS = 3                                           # paint is simulated at 3x, then area-averaged
BOX = (380, 700, 540, 880)                       # x0,y0,x1,y1 in the 1080 px plate: every place the bristles touch
# bristle tip (x, y) per 15 fps step, read off the stabilised footage; the paint follows this, nothing else moves
_T = {10:(168,133),11:(145,118),12:(135,116),13:(120,113),14:(114,110),15:(107,105),16:(103,103),17:(102,100),18:(99,98),19:(97,97),20:(92,95),21:(88,93),22:(86,97),23:(85,112),
      24:(83,130),25:(93,173),26:(116,182),27:(120,145),28:(109,104),29:(103,105),30:(94,123),31:(105,172),32:(111,187),33:(126,138),34:(123,124),35:(104,134),36:(111,171),37:(118,160),
      38:(122,112),39:(113,118),40:(104,155),41:(126,180),42:(128,162),43:(117,128),44:(106,128),
      45:(93,154),46:(110,203),47:(119,189),48:(121,151),49:(103,154),50:(96,210),51:(119,189),52:(119,159),53:(98,196),54:(103,240),73:(119,324),74:(96,314),75:(79,305),76:(65,305),77:(61,314),78:(114,370)}
TIP = {k: (380 + x / 2.1875, 680 + y / 2.1875) for k, (x, y) in _T.items()}
# the gestures he actually makes: (first step, last step, paint on the brush, pressure in / middle / out, bristle spread, offset from tip)
STROKES = [(10, 22, .80, (.30, .85, .60), (4, 20), (4, 0)),      # drags left along the coat
           (22, 26, 1.00, (.75, 1.0, .10), (19, 5), (10, 1)),    # first pull down
           (28, 32, .78, (.55, .95, .12), (18, 5), (10, 1)),     # second, drier
           (34, 36, .50, (.40, .70, .20), (17, 5), (10, 1)),     # third, almost empty
           (39, 41, .30, (.30, .55, .15), (16, 5), (10, 1)),     # last pull, only what is left in the bristles
           (52, 54, .22, (.25, .45, .10), (15, 5), (10, 1)),
           (73, 77, .80, (.35, .85, .45), (5, 18), (5, 0))]      # back from the palette with a loaded brush, dragged left lower on the coat
PIGMENT = np.array([[158, 159, 154], [134, 136, 133], [186, 184, 175], [112, 116, 115]], float)   # BGR: greys mixed on his palette, cool to warm
CANVAS = np.array([[182, 250], [686, 318], [700, 1000], [560, 1010], [236, 1010]], np.int32)       # visible canvas above the palette

def noise(rng, h, w, s):
    """soft noise, sd 1, feature size s"""
    n = cv2.GaussianBlur(rng.normal(0, 1, (h, w)).astype(np.float32), (0, 0), s); return n / n.std()

def weave(rng, h, w, pitch=3.1):
    """linen: threads that wander, swell and break, buried under primer. No regular grid. mean 0, sd 1"""
    k = pitch / 3.1; f = lambda sx, sy: (lambda n: n / n.std())(cv2.GaussianBlur(rng.normal(0, 1, (h, w)).astype(np.float32), (0, 0), sigmaX=sx * k, sigmaY=sy * k))
    fine = lambda sx, sy: f(sx, sy) - .5 * f(sx * 1.8, sy)
    threads = fine(.75, 7) + fine(7, .75); primer = f(1.0, 1.0) + .8 * f(2.6, 2.6); show = np.clip(.75 + .35 * f(26, 26), .2, 1.4)
    t = threads * show + .7 * primer; return ((t - t.mean()) / t.std()).astype(np.float32)

def path(a, b, rng):
    """tip path a→b: the tracked points joined unevenly. Speed inside each step varies, and the hand has a small tremor."""
    out = []
    for k in range(a, b):
        p, q = np.array(TIP[k], float), np.array(TIP[k + 1], float); n = max(3, int(np.hypot(*(q - p)) * SS / 1.4))
        w = rng.gamma(2.2, 1, n); u = np.r_[0, np.cumsum(w)[:-1]] / w.sum()          # irregular progress, never an even lerp
        for i in range(n): out.append((k + u[i], *(p + (q - p) * u[i])))
    P = np.array(out); tremor = np.stack([np.convolve(rng.normal(0, 1, len(P) + 10), np.hanning(11) / 3.3, 'valid') for _ in (0, 1)], 1)
    P[:, 1:] += tremor * .42; return P

class Paint:
    def __init__(s):
        s.r = np.random.default_rng(SEED); x0, y0, x1, y1 = BOX; s.h, s.w = (y1 - y0) * SS, (x1 - x0) * SS
        s.tooth = .45 * weave(s.r, s.h, s.w, 3.1 * SS) + .55 * noise(s.r, s.h, s.w, 1.5) + .5 * noise(s.r, s.h, s.w, 4); s.a = np.zeros((s.h, s.w), np.float32); s.c = np.zeros((s.h, s.w, 3), np.float32)
        s.z = np.zeros_like(s.a); s.wet = np.zeros_like(s.a); s.dry = np.clip(.80 + .07 * noise(s.r, s.h, s.w, 9), .6, .93); s.creep = np.clip(.5 + .5 * noise(s.r, s.h, s.w, 5), 0, 1)
        s.dabs = sorted((d for st in STROKES for d in s.plan(*st)), key=lambda d: d[0]); s.i = 0

    def plan(s, a, b, load, press, spread, off):
        r = s.r; P = path(a, b, r); L = np.r_[0, np.cumsum(np.hypot(*np.diff(P[:, 1:], axis=0).T))]; L /= L[-1]; n = 46; out = []
        for j in range(n):
            e = 2 * (j + r.uniform(-.4, .4)) / (n - 1) - 1                           # place across the brush, −1..1
            ox, oy = e * spread[0] / 2 + r.normal(0, .5) + off[0], e * spread[1] / 2 + r.normal(0, .3) + off[1]
            q = load * r.beta(5, 2) * (1 - .55 * abs(e) ** 3); col = PIGMENT[r.choice(4, p=[.42, .28, .16, .14])] + r.normal(0, 5, 3) + r.normal(0, 11)
            life = r.uniform(.6, 1.3); late = r.exponential(.22); start = r.uniform(0, .10); gap = np.convolve(r.normal(0, 1, len(P) + 24), np.hanning(25) / 3, 'valid'); q *= r.choice([1, .35], p=[.8, .2])
            for i, (t, x, y) in enumerate(P):
                u = L[i]
                if u < start or u > life: continue
                pr = np.interp(u, (0, .22, .7, 1), (press[0], press[1], press[1] * .9, press[2]))
                left = q * np.exp(-.9 * u / life) * np.clip((life - u) / .22, 0, 1)   # opacity falls away as this bristle empties
                if gap[i] < -1.7 + 1.5 * u: continue                                  # dry-brush skips, more of them later on
                out.append((t + late, x + ox, y + oy, pr * left, pr, col))
        return out

    def deposit(s, t):
        while s.i < len(s.dabs) and s.dabs[s.i][0] <= t:
            _, x, y, q, pr, col = s.dabs[s.i]; s.i += 1; X, Y = (x - BOX[0]) * SS, (y - BOX[1]) * SS; R = 1.25 + .75 * pr
            x0, y0 = int(X) - 4, int(Y) - 4
            if x0 < 0 or y0 < 0 or x0 + 9 > s.w or y0 + 9 > s.h: continue
            yy, xx = np.mgrid[y0:y0 + 9, x0:x0 + 9]; k = np.exp(-((xx - X) ** 2 + (yy - Y) ** 2) / (2 * R * R)); sl = np.s_[y0:y0 + 9, x0:x0 + 9]
            catch = np.clip(.55 + .62 * q + (.22 - .18 * q) * s.tooth[sl], 0, 1.2)          # a full brush floods the weave, an empty one only touches raised threads
            d = np.clip(k * q * catch * .62, 0, .9); na = s.a[sl] + d * (1 - s.a[sl])
            m = (d / np.maximum(na, 1e-4))[..., None] * .8; s.c[sl] = np.where(s.a[sl][..., None] < .01, col, s.c[sl] * (1 - m) + col * m)   # wet into wet
            s.a[sl] = na; s.z[sl] += d * .5; s.wet[sl] = np.maximum(s.wet[sl], np.clip(d * 3, 0, 1))

    def settle(s):
        g = cv2.GaussianBlur(s.a, (0, 0), 2.6); gc = cv2.GaussianBlur(s.c * s.a[..., None], (0, 0), 2.6) / np.maximum(g, 1e-3)[..., None]
        w = cv2.GaussianBlur(s.wet, (0, 0), 3) * s.creep * .34                          # bleeds only where wet, and unevenly
        s.c = np.where((s.a < .02)[..., None], gc, s.c * (1 - w[..., None] * .5) + gc * w[..., None] * .5); s.a += (g - s.a) * w
        s.z = s.z * (1 - .25 * w) + cv2.GaussianBlur(s.z, (0, 0), 1.6) * .25 * w; s.wet *= s.dry   # every patch dries at its own rate

    def over(s, img, shade):
        """composite on an image crop (float BGR)"""
        z = np.tanh(cv2.GaussianBlur(s.z, (0, 0), 1.5) * .5) + .03 * s.tooth * s.a; gx, gy = cv2.Sobel(z, cv2.CV_32F, 1, 0), cv2.Sobel(z, cv2.CV_32F, 0, 1)
        ridge = np.clip(-(gx * .8 + gy * .6) * .55, -.5, .5); shine = np.clip(ridge, 0, 1) ** 1.2 * s.wet
        c = s.c * (1 - .10 * (1 - s.wet[..., None])) + (ridge * 34 + shine * 70)[..., None]  # dries slightly darker
        A = s.a[..., None]; sm = lambda q: cv2.resize(q, (s.w // SS, s.h // SS), interpolation=cv2.INTER_AREA)
        a = sm(s.a)[..., None]; pre = sm((c * A).astype(np.float32)); return img * (1 - a) + np.clip(pre, 0, 255 * a) * shade[..., None]

def mattes(F, plate):
    """per step: where bare canvas is visible (1) or something stands in front of it (0), and how dark the brush's shadow falls"""
    plate = cv2.GaussianBlur(plate, (0, 0), .8).astype(np.float32); area = np.zeros(plate.shape[:2], np.uint8); cv2.fillPoly(area, [CANVAS], 255); area = cv2.erode(area, np.ones((3, 3))); rim = np.clip(cv2.distanceTransform(area, cv2.DIST_L2, 5) / 14, 0, 1)
    x0, y0, x1, y1 = BOX; near = np.zeros(area.shape, bool); near[y0:y1, x0:x1] = True; out = []; shade = []
    for f in F:
        q = cv2.GaussianBlur(f, (0, 0), .8).astype(np.float32); D = q - plate; sh = np.clip((q.mean(2) + 6) / (plate.mean(2) + 6), .45, 1)
        d = np.where(near, np.maximum(D.max(2) - 3, 0) * 1.4, np.abs(D).max(2))          # beside the brush, darker means its shadow, not an object
        m = cv2.morphologyEx((d > 13).astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2))); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, cv2.getStructuringElement(2, (9, 9)))
        n, lab, st, _ = cv2.connectedComponentsWithStats(m); m = np.isin(lab, 1 + np.where(st[1:, 4] > 90)[0]).astype(np.uint8)
        free = (1 - cv2.dilate(m, cv2.getStructuringElement(2, (3, 3)))) * (area > 0); out.append(cv2.GaussianBlur(free.astype(np.float32), (0, 0), .8) * (free > 0) * rim); shade.append(cv2.GaussianBlur(sh, (0, 0), 1.5))
    return out, shade

def render(F, plate):
    M, SH = mattes(F, plate); r = np.random.default_rng(SEED + 1); h, w = F[0].shape[:2]; linen = weave(r, h, w); mott = noise(r, h, w, 34); P = Paint(); out = []
    x0, y0, x1, y1 = BOX; sub = 3
    for k, f in enumerate(F):
        for j in range(sub): P.deposit(k + (j + 1) / sub - 1 + .02); P.settle()
        g = f.astype(np.float32); lum = g.mean(2, keepdims=True) / 255
        g = g * (1 + linen[..., None] * (.008 + .030 * (1 - lum))) + linen[..., None] * .25      # threads show more through thin dark paint
        g = g * (1 + mott[..., None] * np.array([.006, .002, -.005], np.float32) * (1.8 - lum))    # slow warm / cool drift in the ground
        b = g[y0:y1, x0:x1].copy(); g[y0:y1, x0:x1] = b + (P.over(b, SH[k][y0:y1, x0:x1]) - b) * .38; m = M[k][..., None]
        out.append(np.where(m > 0, np.clip(g, 0, 255) * m + f * (1 - m), f).round().astype(np.uint8))
    return out, M
