"""Music without the voice, then the sound for the client's cut: python3 tools/music.py VOICE.wav MUSIC.wav VOICE_IN_MIX.wav OUT.wav
The tune is programmed: bars return exactly. Wherever the voice left a shadow, that spot of the sound is taken from a return of the same bar in which nobody speaks at that pitch.
The first two seconds, and the same two seconds before the last part, had only the shadow and a faint hum: there the voice stands alone and the music comes in with its beat.
The voice goes in as recorded: no filter, no reverb, no compressor, no limiter."""
import sys, numpy as np, soundfile as sf, scipy.signal as ss
from scipy.ndimage import uniform_filter as uf, maximum_filter as mf
vf, mu, vm, out = sys.argv[1:5]; SR = 48000; N, HOP = 2048, 480; BEAT = SR // 2
v, _ = sf.read(vf); m, _ = sf.read(mu); w, _ = sf.read(vm); n = len(m); w = w[:n]
st = lambda x: ss.stft(x, SR, nperseg=N, noverlap=N - HOP)[2]; it = lambda Z: ss.istft(Z, SR, nperseg=N, noverlap=N - HOP)[1][:n]
W = uf(mf(np.abs(st(w)), (7, 11)), (3, 3)); Z = np.stack([st(m[:, c]) for c in (0, 1)]); T = Z.shape[2]; fr = np.arange(Z.shape[1]) * SR / N; bh = BEAT // HOP
free = (fr < 100) | (fr > 9000); X = Z[:, free].sum(0); X = X / (np.abs(X).mean(1, keepdims=True) + 1e-9); num = np.zeros_like(Z); den = np.zeros(Z.shape[1:]); L = 2 * bh
for a in range(-bh, T, bh):                                          # one second at a time, half overlapped; likeness is judged only where the voice does not reach
    i = np.arange(max(0, a), min(T, a + L)); ham = np.sin(np.pi * (i - a + .5) / L) ** 2; c = []
    for k in range(-66, 67):
        j = i + k * bh
        if j[0] < 0 or j[-1] >= T: continue
        s = np.abs((X[:, i] * X[:, j].conj()).sum()) / np.sqrt((np.abs(X[:, i]) ** 2).sum() * (np.abs(X[:, j]) ** 2).sum() + 1e-12)
        c.append((1.0 if k == 0 else s, k))
    for s, k in sorted(c, reverse=True)[:7]:
        if s < .45: continue
        j = i + k * bh; g = ham * s ** 6 / (W[:, j] ** 2 + 1e-7) ** 1.5; num[:, :, i] += g * Z[:, :, j]; den[:, i] += g
R = num / (den + 1e-30); need = np.clip(W / 2e-4 - .3, 0, 1); need[fr < 100] = 0; Y = Z * (1 - need) + R * need
# what is still louder than the quiet returns of the same place in the bar goes down to their level
A = np.abs(Y).sum(0); P = 4 * 2 * bh; ref = np.full_like(A, np.inf)
for k in (-3, -2, -1, 1, 2, 3):
    B = np.full_like(A, np.inf); d = k * P // 2
    if d > 0: B[:, :T - d] = A[:, d:]
    else: B[:, -d:] = A[:, :T + d]
    ref = np.minimum(ref, np.where(np.isfinite(B), uf(np.where(np.isfinite(B), B, 0), (5, 5)), np.inf))
g = np.where(np.isfinite(ref), np.clip(1.2 * ref / (uf(A, (5, 5)) + 1e-9), .1, 1), 1); mid = (fr > 180) & (fr < 7000); g[~mid] = 1; Y = Y * uf(1 - need * (1 - g), (3, 3))
clean = np.stack([it(y) for y in Y], 1); t = np.arange(n) / SR; clean *= (np.clip((t - 1.9) / .12, 0, 1) ** 2 * (1 - np.clip((t - 27.7) / .3, 0, 1) * np.clip((29.98 - t) / .06, 0, 1)))[:, None]; sf.write(out.replace('.wav', '_music36.wav'), clean, SR, subtype='FLOAT')
# the client's cut: 34.6 s. The music skips exactly two beats, on the beat; the voice lies where the client's cut has it
LEN = int(34.6 * SR); j = int(11.25 * SR); X = 960; f = np.linspace(0, 1, X)[:, None]; M = np.zeros((LEN, 2)); M[:j + X] = clean[:j + X]; M[j:j + X] *= np.sqrt(1 - f); t = clean[j + 2 * BEAT:LEN + 2 * BEAT].copy(); t[:X] *= np.sqrt(f); M[j:j + len(t)] += t
c = int(8.181 * SR); V = np.zeros(LEN); assert np.abs(v[c - 240:c + 240]).max() < .01; V[96:96 + c] = v[:c]; d = int(round(2.989 * SR)); q = v[c:c + LEN - c - d]; V[c + d:c + d + len(q)] = q
e = np.ones(LEN); e[-3840:] = np.linspace(1, 0, 3840) ** 2; M *= e[:, None]; k0 = w.std() / v.std() * np.sqrt(n / len(v))
y = M + k0 * V[:, None]; k = .89 / np.abs(y).max(); print(f'voice x{k0 * k:.3f}, music x{k:.3f}, peak {20 * np.log10(np.abs(y * k).max()):.2f} dBFS')
sf.write(out, y * k, SR, subtype='PCM_24'); sf.write(out.replace('.wav', '_voice.wav'), k0 * k * V, SR, subtype='FLOAT'); sf.write(out.replace('.wav', '_music.wav'), M * k, SR, subtype='FLOAT')
