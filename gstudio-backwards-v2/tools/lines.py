"""A new reading laid on the clock of the first recording: python3 tools/lines.py READING.wav OUT.wav
Each line keeps its own speed; only the silence between lines changes. START is where the line begins in the first recording."""
import sys, numpy as np, soundfile as sf
SR = 48000; x, _ = sf.read(sys.argv[1]); y = np.zeros(int(29.388 * SR))
#        start   in     out   of the reading, in seconds
LINES = [(.16, .04, 2.18), (2.54, 3.06, 4.11), (4.10, 4.60, 5.29), (4.97, 5.57, 6.72), (6.24, 6.98, 8.77), (8.29, 9.22, 12.14), (11.43, 12.63, 15.51), (14.65, 15.97, 19.35),
         (18.79, 19.87, 22.26), (21.43, 22.61, 23.99), (23.32, 24.59, 26.58), (25.72, 27.21, 30.54)]
PRE, POST = .03, .11                                                 # room for the first consonant and the end of the last one
for n, (at, a, b) in enumerate(LINES):
    a2, b2 = max(0, a - PRE), min(len(x) / SR, b + POST); s = x[int(a2 * SR):int(b2 * SR)].copy(); f = int(.012 * SR); g = int(.05 * SR)
    s[:f] *= np.linspace(0, 1, f); s[-g:] *= np.linspace(1, 0, g) ** 2; i = int((at - (a - a2)) * SR); s = s[:len(y) - i]; y[i:i + len(s)] += s
    if n + 1 < len(LINES): assert at + b - a + .02 < LINES[n + 1][0], f'line {n + 1} runs into the next'
sf.write(sys.argv[2], y, SR, subtype='FLOAT')
