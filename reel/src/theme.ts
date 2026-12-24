import {Easing, continueRender, delayRender, interpolate, spring, staticFile} from 'remotion';

export const OBSIDIAN = '#050505';
export const ALABASTER = '#F1EDE5';
/** Accents, both at least 7:1 on their ground. */
export const ACCENT_ON_DARK = '#FF7076';
export const ACCENT_ON_LIGHT = '#91101C';
// The bundled face comes first: baselines are placed from its metrics, so it must be the one that renders.
export const SERIF = 'Gelasio, Georgia, serif';
/** The face G. Studio's own essay pages use. */
export const SANS = 'Archivo, sans-serif';

/** Every baseline snap, card snap and dolly. */
export const SNAP = Easing.bezier(0.85, 0, 0.15, 1);
/** Wipe leading edge. */
export const WHIP = Easing.bezier(0.7, 0, 0.3, 1);

/** Tween from a to b over [start, start+dur], clamped. */
export const tw = (f: number, start: number, dur: number, a: number, b: number, easing: (n: number) => number = SNAP) =>
  interpolate(f, [start, start + dur], [a, b], {easing, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

/** Kerning lock, clamped. */
export const micro = (f: number, start = 0) =>
  spring({frame: f - start, fps: 60, config: {mass: 0.25, damping: 32, stiffness: 220, overshootClamping: true}});

if (typeof document !== 'undefined') {
  const handle = delayRender('Loading Gelasio');
  Promise.all(
    (['normal', 'italic'] as const).flatMap((style) =>
      ['400', '500'].map((weight) => {
        const face = new FontFace('Gelasio', `url(${staticFile(`fonts/gelasio-latin-${weight}-${style}.woff2`)}) format('woff2')`, {weight, style});
        document.fonts.add(face);
        return face.load();
      }),
    ).concat([
      (() => {
        const face = new FontFace('Archivo', `url(${staticFile('fonts/archivo-latin-400-normal.woff2')}) format('woff2')`, {weight: '400'});
        document.fonts.add(face);
        return face.load();
      })(),
    ]),
  ).then(() => continueRender(handle));
}
