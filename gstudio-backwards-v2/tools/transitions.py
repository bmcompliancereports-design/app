"""Transition review: python3 tools/transitions.py MASTER OUT_SHEET.jpg OUT_PREVIEW.mp4
Sheet: five consecutive frames around each boundary. Preview: every transition window with 14 frames of handle, at normal speed. Printed: motion inside each window."""
import sys, subprocess, numpy as np
from PIL import Image, ImageDraw
V, SHEET, PREV = sys.argv[1:4]
T = [('drawing > laptop', 112, 128, 118), ('laptop > painting', 226, 250, 240), ('painting > newspaper', 406, 430, 420), ('newspaper > award', 517, 540, 528), ('award > Pulo Sereno', 614, 639, 625), ('Pulo > BatchCraft', 758, 778, 765), ('BatchCraft > Saligan', 894, 912, 902), ('Saligan > Charter', 945, 951, 947), ('Charter > barangay', 983, 998, 990), ('barangay > covers', 1100, 1117, 1107), ('covers > type', 1215, 1240, 1228), ('type > ganache', 1520, 1540, 1530), ('ganache > storefront', 1584, 1600, 1591), ('storefront > end card', 1757, 1775, 1766)]
W, H = 270, 480; p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', V, '-vf', f'scale={W}:{H}:flags=area,format=rgb24', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE, bufsize=1 << 24)
keep = {n for _, a, b, m in T for n in range(a - 2, b + 3)}; F = {}
for n in range(1920):
    d = p.stdout.read(W * H * 3)
    if n in keep: F[n] = np.frombuffer(d, np.uint8).reshape(H, W, 3)
C = 2; R = (len(T) + 1) // 2; L = 22; im = Image.new('RGB', (C * (5 * W + 24), R * (H + L + 8)), (70, 70, 70)); dr = ImageDraw.Draw(im)
print(f"{'transition':24} {'frames':>10}  mean change per frame, first → last; stalls = frames inside the window with almost no change")
for i, (t, a, b, m) in enumerate(T):
    x, y = (i % 2) * (5 * W + 24), (i // 2) * (H + L + 8); dr.text((x + 4, y + 5), f'{t}   F{m - 2} to F{m + 2}', fill=(255, 255, 255))
    for j in range(5): im.paste(Image.fromarray(F[m - 2 + j]), (x + j * W, y + L))
    d = [float(np.abs(F[n].astype(int) - F[n - 1]).mean()) for n in range(a, b + 1)]; print(f'{t:24} {a:>5}-{b:<5} ' + ' '.join(f'{v:.0f}' if v >= 1 else f'{v:.1f}' for v in d) + f'   stalls {sum(v < .02 for v in d[1:-1])}')
im.save(SHEET, quality=90)
sel = '+'.join(f'between(n,{a - 14},{b + 14})' for _, a, b, _ in T)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', V, '-vf', f"select='{sel}',setpts=N/60/TB", '-r', '60', '-an', '-c:v', 'libx264', '-crf', '15', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', PREV], check=True)
