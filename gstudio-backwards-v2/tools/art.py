"""Arts sequence assets: python3 tools/art.py WORK_DIR   (WORK_DIR/assets holds newspaper.png and upc.png)
Every letter and photograph comes from the two supplied images. Only blank paper is synthesised, to fill a 9:16 page."""
import sys, os, json, cv2, numpy as np
S = sys.argv[1]; OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'art'); os.makedirs(OUT, exist_ok=True)
N = cv2.imread(f'{S}/assets/newspaper.png').astype(np.float32); A = cv2.imread(f'{S}/assets/upc.png')
IVORY = np.array([229, 237, 241], np.float32); K = .875                       # page is shown at 0.875, so the bitmap keeps the asset's native pixels
paper = np.median(N[8:58, 560:1090].reshape(-1, 3), 0); G = np.ones_like(N) * IVORY / paper; G[385:926, 27:1097] = (IVORY / paper).mean()
N = np.clip(N * G, 0, 255)                                                    # sheet tone → film ivory, texture kept; the photograph gets a neutral gain, so its greys stay grey
W, H = round(1080 / K), round(2300 / K); ox = 72 / K - 27
# blank paper: random-phase noise with the measured spectrum of the sheet's own clean margin
r = np.random.default_rng(1947); m = 36; P = [N[y:y+m, x:x+m] - N[y:y+m, x:x+m].mean((0, 1)) for y in (344, 347) for x in range(500, 1050, 18)]
win = np.outer(np.hanning(m), np.hanning(m))[..., None]; psd = np.mean([np.abs(np.fft.fft2(p * win, axes=(0, 1))) ** 2 for p in P], 0) / (win ** 2).mean()
ker = np.fft.fftshift(np.real(np.fft.ifft2(np.sqrt(psd.mean(2)))), (0, 1)); g = cv2.filter2D(r.normal(0, 1, (H, W)).astype(np.float32), -1, ker.astype(np.float32), borderType=cv2.BORDER_REFLECT)
sd = np.std(np.stack(P), (0, 1, 2)); g -= cv2.GaussianBlur(g, (0, 0), 7); page = IVORY + (g / g.std())[..., None] * sd * .62
def paste(x0, y0, x1, y1, X, Y, f=10):
    """feathered patch of the real sheet; X, Y in page pixels"""
    a = N[y0:y1, x0:x1]; h, w = a.shape[:2]; e = lambda n, lo, hi: np.minimum(np.clip(np.arange(n) / f, 0, 1) if lo else 1, np.clip((n - 1 - np.arange(n)) / f, 0, 1) if hi else 1) * np.ones(n)
    k = np.outer(e(h, 1, 1), e(w, 1, 1))[..., None]; X, Y = round(X), round(Y); s = page[Y:Y+h, X:X+w]; s[:] = s * (1 - k) + a * k
def ink(x0, y0, x1, y1, keep=None):
    """printed ink as a multiply layer (1 = bare paper)"""
    a = np.clip(cv2.GaussianBlur(N[y0:y1, x0:x1], (0, 0), .01) / IVORY, 0, 1); d = 1 - a.min(2); m = (d > .30).astype(np.uint8)
    n, lab, st, c = cv2.connectedComponentsWithStats(m); ok = np.zeros(n, bool)
    for i in range(1, n): ok[i] = st[i, 4] > 12 and (keep is None or keep(st[i][0] + x0, st[i][1] + y0, st[i][2], st[i][3]))
    M = cv2.GaussianBlur(cv2.dilate(ok[lab].astype(np.uint8), np.ones((5, 5))).astype(np.float32), (0, 0), .8)[..., None]; return 1 - (1 - a) * M
def stamp(q, X, Y, k=1):
    """X, Y: page position of the layer's top-left corner, sub-pixel"""
    h, w = q.shape[:2]; T = np.float32([[k, 0, X], [0, k, Y]]); L = cv2.warpAffine(q.astype(np.float32), T, (W, H), flags=cv2.INTER_CUBIC, borderValue=(1, 1, 1)); page[:] = page * np.clip(L, 0, 1)
D = lambda v: v / K                                                            # film pixels → page pixels
# 1 lower block, untouched: byline, photograph with the blade above it, caption, both columns
Ytop = D(756) - 385; N0 = N.copy(); lum = N.min(2)
g_ = N[318:348, 1020:1122]; g_[:] = page[318:348, 1020:1122]                   # tail of the headline's last g, printed again on the new line 3
low = N[322:1396].copy(); m_ = (low.min(2) > 205).astype(np.float32); m_[62:606, 24:1100] = 0; m_ = cv2.erode(m_, np.ones((3, 3)))[..., None]     # bare paper only
tone = cv2.GaussianBlur(low * m_, (0, 0), 30) / np.maximum(cv2.GaussianBlur(m_[..., 0], (0, 0), 30)[..., None], 1e-3); keep = np.ones(low.shape[:2], np.float32); keep[62:605, 26:1098] = 0
N[322:1396] = np.clip(low * np.where(keep[..., None] > 0, IVORY / np.clip(tone, 200, 255), 1), 0, 255)                                                    # levels the sheet's uneven tone, so no patch shows
paste(0, 322, 1122, 1396, ox, Ytop + 322, 22)
# 2 label and rule
N = N0; stamp(ink(20, 15, 460, 58), ox + 20, D(308) - 49 + 15); stamp(ink(20, 60, 1110, 76), ox + 20, D(336) - 67 + 60)
# 3 headline, the paper's own letters re-broken into three lines
k = .92 / K
def base(y0, y1, x0, x1): s = (N[y0:y1, x0:x1].min(2) < 90).sum(1).astype(float); return y0 + int((s[:-1] - s[1:]).argmax()) + 1
b1, b2 = base(150, 205, 390, 740), base(280, 325, 30, 540); first = lambda x, y, w, h: y < 160 ; second = lambda x, y, w, h: 205 <= y < 328
def gaps(y0, y1, g=14):
    c = (N[y0:y1].min(2) < 90).any(0); xs = np.where(c)[0]; j = np.where(np.diff(xs) > g)[0]; return [(int(xs[a]), int(xs[b])) for a, b in zip(np.r_[0, j + 1], np.r_[j, len(xs) - 1])]
w1, w2 = gaps(95, b1), gaps(b2 - 60, b2, 9); fr = w1[-1]; cut3 = min(w[0] for w in w2 if w[0] > 545); print('baselines', b1, b2, 'words', w1, w2)
def word(x0, x1, b, X, B, keep): y0, y1 = 84, 372; stamp(ink(max(0, x0 - 6), y0, x1 + 8, y1, keep), X - 6 * k, B - (b - y0) * k, k)
L = ox + 27; e1 = w1[-2][1]
word(w1[0][0], e1, b1, L, D(448), first)
word(fr[0], fr[1], b1, L, D(560), first); word(w2[0][0], max(w[1] for w in w2 if w[1] < cut3), b2, L + (fr[1] - fr[0] + 15) * k, D(560), second)
word(cut3, w2[-1][1], b2, L, D(672), second)
cv2.imwrite(f'{OUT}/newspaper_page.png', np.clip(page, 0, 255).round().astype(np.uint8))
def clean(a):
    """takes the yellow 1ST PLACE off the poster, since the film sets it below. Only those letters and their dark edge are refilled, from the purple around them."""
    x0, y0, x1, y1 = 715, 30, 1095, 236; q = a[y0:y1, x0:x1].astype(np.float32); b, g, r_ = q[..., 0], q[..., 1], q[..., 2]
    m = ((r_ - b > -12) | (b < 105)).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3))); n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(m, np.ones((5, 5))))
    m = np.isin(lab, 1 + np.where(st[1:, 4] > 900)[0]).astype(np.uint8); m = cv2.dilate(cv2.morphologyEx(m, cv2.MORPH_CLOSE, cv2.getStructuringElement(2, (41, 41))), cv2.getStructuringElement(2, (17, 17)))
    fill = q.copy(); fill[m > 0] = np.median(q[m == 0], 0); w = (m == 0)[..., None]                                      # smooth surface through the hole
    for s_ in (40, 24, 14, 8, 5, 3):
        for _ in range(60): fill = np.where(w, q, cv2.GaussianBlur(fill, (0, 0), s_ / 2))
    src = a[y0 + 250:y0 + 250 + (y1 - y0), x1 - 170:x1].astype(np.float32); hi = src - cv2.GaussianBlur(src, (0, 0), 9); hi = np.concatenate([hi, hi[:, ::-1], hi], 1)[:, :x1 - x0]   # real marbling grain from the same poster
    k = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.5)[..., None]; k = np.where(m[..., None] > 0, np.maximum(k, .0), k * 0); full = np.clip(fill + hi * .8, 0, 255); core = cv2.erode(m, np.ones((5, 5)))[..., None]
    out = a.copy(); out[y0:y1, x0:x1] = np.where(core > 0, full, q * (1 - k) + full * k).round().astype(np.uint8); return out
a = A[158:1263, 39:1141]; a = clean(a); cv2.imwrite(f'{OUT}/announcement.png', a); print('page', W, H, 'announcement', a.shape, 'ox', ox)
# website heroes, from the sites' own 1080p captures
p = cv2.imread(f'{S}/ex/p_07.png'); cv2.imwrite(f'{OUT}/pulo_island.png', p[440:944]); 
b = cv2.imread(f'{S}/ex/b_10.5.png'); cv2.imwrite(f'{OUT}/batch_salmon.png', b[62:982, 900:1820])
cv2.imwrite(f'{OUT}/batch_mark.png', cv2.imread(f'{OUT}/../batch_title.jpg')[500:784])
