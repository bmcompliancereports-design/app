"""Sound for the film: python3 tools/audio.py VOICE.wav ORIGINAL_MIX.wav OUT.wav   (both 48 kHz)
The voice is the clean recording, cut only in its pauses and laid on the picture. The music is the original mix with that same voice taken out; it stays where it was."""
import sys, subprocess, tempfile, os, numpy as np, soundfile as sf, scipy.signal as ss
from scipy.ndimage import uniform_filter as uf
vo, mix, out = sys.argv[1:4]; SR = 48000; FR = 800
v, _ = sf.read(vo); o, _ = sf.read(mix); n = len(o); V = np.zeros(n); V[:min(n, len(v))] = v[:n]; V = np.roll(V, 96)                    # the mix carries the voice 2 ms late
Zv = ss.stft(V, SR, nperseg=2048)[2]; M = []
for c in (0, 1):
    Z = ss.stft(o[:, c], SR, nperseg=2048)[2]; x = Z * Zv.conj(); g = (uf(x.real, (9, 9)) + 1j * uf(x.imag, (9, 9))) / (uf(np.abs(Zv) ** 2, (9, 9)) + 1e-9)
    M.append(ss.istft(Z - g * Zv, SR, nperseg=2048)[1][:n])
music = np.stack(M, 1)
# source frames in the recording, frame in the film, tempo (pitch kept)
CUTS = [(6, 148, 8, 1.08), (150, 230, 135, 1.08), (255, 306, 203, 1.08), (308, 488, 246, 1.08), (494, 674, 584, 1.08), (675, 868, 749, 1.08), (874, 1080, 920, 1.08), (1115, 1278, 1115, 1), (1280, 1388, 1280, 1), (1392, 1522, 1392, 1), (1538, 1622, 1538, 1), (1634, 1763, 1634, 1)]
voice = np.zeros(n + SR); tmp = tempfile.mkdtemp(); fade = np.linspace(0, 1, 240)
for i, (a, b, at, k) in enumerate(CUTS):
    x = V[a * FR:b * FR].copy()
    if k != 1: sf.write(f'{tmp}/a.wav', x, SR, subtype='FLOAT'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{tmp}/a.wav', '-af', f'rubberband=tempo={k}:formant=preserved:pitchq=quality', '-c:a', 'pcm_f32le', f'{tmp}/b.wav'], check=True); x = sf.read(f'{tmp}/b.wav')[0]
    x[:240] *= fade; x[-240:] *= fade[::-1]; end = at + len(x) / FR; voice[at * FR:at * FR + len(x)] += x
    print(f'recording F{a}-{b} -> film F{at}-{end:.0f}' + ('' if i + 1 == len(CUTS) or end <= CUTS[i + 1][2] + 1 else '  OVERLAP'))
voice = voice[:n]; t = np.arange(n) / FR
music *= 10 ** (np.interp(t, [404, 424, 566, 584], [0, 3, 3, 0]) / 20)[:, None]                                                        # a little more music where nobody speaks
sf.write(f'{tmp}/m.wav', music + 1.14 * voice[:, None], SR, subtype='FLOAT'); sf.write(out.replace('.wav', '_voice.wav'), voice, SR, subtype='FLOAT')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{tmp}/m.wav', '-af', 'volume=1.1dB,alimiter=limit=0.82:attack=3:release=60:level=0:latency=1,aresample=48000', '-c:a', 'pcm_s24le', out], check=True)
