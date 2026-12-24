"""Lift the supplied SB + SK group photo off its white background. No pixel of a person is altered.
usage: cut-group.py SOURCE.png   (needs: pip install opencv-python-headless pillow numpy)"""
import sys, cv2, numpy as np
from PIL import Image
im = np.array(Image.open(sys.argv[1]).convert("RGB")); H, W = im.shape[:2]
top = int(H * .625); im = im[top:]; h = H - top
f = im.astype(np.float32); mn, mx = f.min(2), f.max(2)
# seed: skin, hair and coloured cloth are surely people; bright neutral pixels reachable from the top are not
sure = ((mx - mn) > 34) | (mx < 120)
flat = ((mn > 222) & (mx - mn < 14)).astype(np.uint8)
n, lab = cv2.connectedComponents(flat, connectivity=4)
bg = np.isin(lab, np.unique(lab[0][flat[0] > 0]))
mask = np.full((h, W), cv2.GC_PR_FGD, np.uint8)
mask[cv2.dilate(bg.astype(np.uint8), np.ones((9, 9))) > 0] = cv2.GC_PR_BGD
mask[bg] = cv2.GC_BGD
mask[cv2.morphologyEx(sure.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5))) > 0] = cv2.GC_FGD
cv2.grabCut(cv2.cvtColor(im, cv2.COLOR_RGB2BGR), mask, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
solid = np.isin(mask, (cv2.GC_FGD, cv2.GC_PR_FGD)).astype(np.uint8)
solid = cv2.morphologyEx(solid, cv2.MORPH_OPEN, np.ones((5, 5)))
c, _ = cv2.findContours(solid, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
solid = cv2.drawContours(np.zeros_like(solid), [k for k in c if cv2.contourArea(k) > 9000], -1, 1, -1)
# a white collar and a white cuff blend into the white backdrop; traced by hand from the original
for poly in ([(1742, 330), (1756, 303), (1764, 334), (1790, 368), (1792, 380), (1768, 398), (1750, 372)],
             [(2400, 528), (2482, 528), (2490, 562), (2470, 574), (2402, 582)]):
    cv2.fillPoly(solid, [np.array(poly)], 1)
a = cv2.GaussianBlur(cv2.erode(solid, np.ones((3, 3))).astype(np.float32), (0, 0), 1.1)
out = np.dstack([im, (np.clip(a, 0, 1) * 255).astype(np.uint8)])
Image.fromarray(out).save("public/art/group.webp", quality=86, method=6)
Image.fromarray(out).resize((1000, h // 2), Image.LANCZOS).save("public/art/group-sm.webp", quality=84, method=6)
print(W, h)
for bgc, n in (((16, 27, 53), "d"), ((181, 30, 54), "r")):
    b = Image.new("RGB", (W, h), bgc); b.paste(Image.fromarray(out), (0, 0), Image.fromarray(out)); b.save(f"{sys.argv[2]}/cut-{n}.png")
