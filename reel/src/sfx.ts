// Levels are baked into the files by scripts/audio.py (each sits at least 22 dB under the VO).
export const SFX: {at: number; file: string}[] = [
  {at: 120, file: 'tear'},
  {at: 210, file: 'scrape'}, {at: 236, file: 'scrape'}, {at: 262, file: 'scrape'},
  {at: 360, file: 'settle'},
  {at: 894, file: 'tear'},
  ...[0, 1, 2, 3, 4, 5].map((i) => ({at: 1080 + i * 25, file: 'shutter'})),
  {at: 1512, file: 'subdrop'},
  {at: 1590, file: 'wet'},
];
