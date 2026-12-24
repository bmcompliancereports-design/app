"""Music without the voice, then the sound for the client's cut: python3 tools/music.py VOICE.wav MUSIC.wav VOICE_IN_MIX.wav OUT.wav
MUSIC still held a faint shadow of the voice. The tune repeats in bars, with other words under each repeat, so what only one of the repeats has is not music.
The voice goes in as recorded: no filter, no reverb, no compressor, no limiter."""
import sys, numpy as np, soundfile as sf, scipy.signal as ss
from scipy.ndimage import uniform_filter as uf, maximum_filter as mf
vf, mu, vm, out = sys.argv[1:5]; SR = 48000; N, HOP = 2048, 480; BEAT = SR // 2; BAR = 4 * BEAT
v, _ = sf.read(vf); m, _ = sf.read(mu); w, _ = sf.read(vm); n = len(m); w = w[:n]
st = lambda x: ss.stft(x, SR, nperseg=N, noverlap=N - HOP)[2]; it = lambda Z: ss.istft(Z, SR, nperseg=N, noverlap=N - HOP)[1][:n]
W = mf(np.abs(st(w)), (5, 9)); bar = BAR // HOP; Z = [st(m[:, c]) for c in (0, 1)]; A = np.abs(Z[0]) + np.abs(Z[1]); T = A.shape[1]; fr = np.arange(A.shape[0]) * SR / N
free = np.r_[np.flatnonzero((fr > 30) & (fr < 100)), np.flatnonzero((fr > 9000) & (fr < 15000))]; L = np.log(A + 1e-5); ref = A.copy()
half = bar // 2
for a in range(0, T, half):                                          # each half bar is compared with every repeat, where the voice cannot reach
    b = min(T, a + half); c = []
    for k in range(-34, 35):
        d = k * half
        if k and a + d >= 0 and b + d <= T: c.append((np.abs(L[free, a:b] - L[free, a + d:b + d]).mean(), d))
    c.sort(); P = [A[:, a + d:b + d] for _, d in c[:5]]; ref[:, a:b] = np.quantile(P, .4, 0)
g = np.clip(uf(ref, (3, 3)) / (uf(A, (3, 3)) + 1e-9), .05, 1); on = np.clip(W / (.25 * A + 1e-6), 0, 1); on[fr < 110] = 0; G = uf(1 - on * (1 - g), (3, 3))
clean = np.stack([it(z * G) for z in Z], 1); sf.write(out.replace('.wav', '_music36.wav'), clean, SR, subtype='FLOAT')
# the client's cut: 34.6 s. The music skips exactly two beats, on the beat; the voice lies where the client's cut has it
LEN = int(34.6 * SR); j = int(11.25 * SR); X = 960; f = np.linspace(0, 1, X)[:, None]; M = np.zeros((LEN, 2)); M[:j + X] = clean[:j + X]; M[j:j + X] *= np.sqrt(1 - f); t = clean[j + 2 * BEAT:LEN + 2 * BEAT].copy(); t[:X] *= np.sqrt(f); M[j:j + len(t)] += t
c = int(8.181 * SR); V = np.zeros(LEN); assert np.abs(v[c - 240:c + 240]).max() < .01; V[96:96 + c] = v[:c]; d = int(round(2.989 * SR)); q = v[c:c + LEN - c - d]; V[c + d:c + d + len(q)] = q
e = np.ones(LEN); e[-3840:] = np.linspace(1, 0, 3840) ** 2; M *= e[:, None]; k0 = w.std() / v.std() * np.sqrt(n / len(v))
y = M + k0 * V[:, None]; k = .89 / np.abs(y).max(); print(f'voice x{k0 * k:.3f}, music x{k:.3f}, peak {20 * np.log10(np.abs(y * k).max()):.2f} dBFS')
sf.write(out, y * k, SR, subtype='PCM_24'); sf.write(out.replace('.wav', '_voice.wav'), k0 * k * V, SR, subtype='FLOAT'); sf.write(out.replace('.wav', '_music.wav'), M * k, SR, subtype='FLOAT')
