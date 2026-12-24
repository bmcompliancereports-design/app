// Levels are baked into the files by scripts/audio.py (each sits at least 22 dB under the VO).
export const SFX: {at: number; file: string}[] = [
  {at: 105, file: 'tear'},
  {at: 158, file: 'shutter'},
  ...[210, 221, 232, 244, 249, 254].map((at) => ({at, file: 'type'})),
  {at: 420, file: 'settle'},
  {at: 894, file: 'tear'},
  ...[0, 1, 2, 3, 4, 5].map((i) => ({at: 1080 + i * 25, file: 'shutter'})),
  {at: 1512, file: 'subdrop'},
  {at: 1590, file: 'shutter'},
];
