"""Sound for the film: python3 tools/audio.py VOICE.mp3 ORIGINAL_MIX.wav OUT.wav
The voice is the recording as it is: own speed, no equaliser, no effect, no compressor or limiter. Only its place in the film and its level are set.
The music is the original mix with that same voice taken out. Two bars are added where nobody speaks (newspaper and award)."""
import sys, subprocess, numpy as np, soundfile as sf, scipy.signal as ss
from scipy.ndimage import uniform_filter as uf
vo, mix, out = sys.argv[1:4]; SR = 48000; FR = 800; CUT = 491; ADD = 240              # frames: the pause after "tools", and two bars at 120 bpm
v = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', vo, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
o, _ = sf.read(mix); n = len(o); V = np.zeros(n); V[96:96 + min(n - 96, len(v))] = v[:n - 96]          # the mix carries the voice 2 ms late
st = lambda x: ss.stft(x, SR, nperseg=2048)[2]; it = lambda Z, m: ss.istft(Z, SR, nperseg=2048)[1][:m]; Zv = st(V); M = []
for c in (0, 1):
    Z = st(o[:, c]); x = Z * Zv.conj(); g = (uf(x.real, (9, 9)) + 1j * uf(x.imag, (9, 9))) / (uf(np.abs(Zv) ** 2, (9, 9)) + 1e-9); M.append(it(Z - g * Zv, n))
music = np.stack(M, 1); c, a = CUT * FR, ADD * FR; X = 960
part = lambda s: music[c + s:c + s + a + X]; ins = []
for ch in (0, 1):                                                                        # the added bars repeat with other words underneath: keep only what the repeats share
    P = [st(part(s)[:, ch]) for s in (0, -a, a)]; q = np.median([np.abs(p) for p in P], 0); k = np.minimum(1, q / (np.abs(P[0]) + 1e-9)); k[:11] = 1; ins.append(it(P[0] * k, a + X))
ins = np.stack(ins, 1); w = np.linspace(0, 1, X)[:, None]; F = np.zeros((n + a, 2)); F[:c] = music[:c]; F[c:c + a + X] += ins * np.r_[np.ones((a, 1)), np.sqrt(1 - w)]; tail = music[c:].copy(); tail[:X] *= np.sqrt(w); F[c + a:] += tail
F[c:c + X] = music[c:c + X] * (1 - w) + ins[:X] * w
voice = np.zeros(n + a); voice[:c] = V[:c]; voice[c + a:] = V[c:]; assert np.abs(V[c - 240:c + 240]).max() < .01, 'the cut is not in a pause'
y = F + 1.14 * voice[:, None]; k = min(1.0, .87 / np.abs(y).max()); print(f'level x{k:.3f}, peak {20 * np.log10(np.abs(y).max() * k):.1f} dBFS, {len(y) / SR:.3f} s')
sf.write(out, y * k, SR, subtype='PCM_24'); sf.write(out.replace('.wav', '_voice.wav'), 1.14 * k * voice, SR, subtype='FLOAT'); sf.write(out.replace('.wav', '_music.wav'), F * k, SR, subtype='FLOAT')
