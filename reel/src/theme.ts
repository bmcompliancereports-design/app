import {Easing, continueRender, delayRender, interpolate, spring, staticFile} from 'remotion';

export const OBSIDIAN = '#050505';
export const ALABASTER = '#F1EDE5';
export const VERMILION = '#DB2E29';
// Gelasio is metric-compatible with Georgia and is bundled, so every machine renders the same glyphs.
export const SERIF = 'Gelasio, Georgia, serif';

export const primary = Easing.bezier(0.16, 1, 0.3, 1);
export const editorial = Easing.bezier(0.22, 1, 0.36, 1);

/** Tween from a to b over [start, start+dur], clamped. */
export const tw = (f: number, start: number, dur: number, a: number, b: number, easing: (n: number) => number = primary) =>
  interpolate(f, [start, start + dur], [a, b], {easing, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

/** Locked micro-overshoot spring, 0 -> 1. */
export const overshoot = (f: number, start = 0) =>
  spring({frame: f - start, fps: 60, config: {mass: 0.6, damping: 18, stiffness: 180, overshootClamping: false}});

if (typeof document !== 'undefined') {
  const handle = delayRender('Loading Gelasio');
  Promise.all(
    (['normal', 'italic'] as const).flatMap((style) =>
      ['400', '500'].map((weight) => {
        const face = new FontFace('Gelasio', `url(${staticFile(`fonts/gelasio-latin-${weight}-${style}.woff2`)}) format('woff2')`, {weight, style});
        document.fonts.add(face);
        return face.load();
      }),
    ),
  ).then(() => continueRender(handle));
}
