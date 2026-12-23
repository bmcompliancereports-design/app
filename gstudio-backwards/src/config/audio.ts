export type MusicSection = readonly [from: number, to: number, section: string, gainDb: number | null];
export const MUSIC_MAP: readonly MusicSection[] = [
  [0, 120, "sparse_intro", -24],
  [120, 676, "editorial_pulse", -23],
  [676, 1118, "organic_texture", -27],
  [1118, 1718, "minimal_percussion", -25],
  [1718, 2009, "editorial_acceleration", -22],
  [2009, 2936, "restrained_public_service", -28],
  [2936, 3035, "breath", -34],
  [3035, 3427, "portfolio_pulse", -23],
  [3427, 3684, "hospitality_open", -25],
  [3684, 3941, "precision_percussion", -22],
  [3941, 4220, "controlled_build", -23],
  [4220, 4268, "backwards_accent", -29],
  [4268, 4295, "music_silence", null],
  [4295, 4434, "anticipation", null],
  [4434, 4467, "reveal_under_final_words", -22],
  [4467, 4602, "commercial_payoff", -14],
  [4602, 4770, "warm_resolve", -17],
  [4770, 4920, "final_chord_tail", -20],
];
export const MUSIC_RAMP_FRAMES = 6;

export type SfxCue = readonly [frame: number, file: string, gainDb: number, maxFrames: number];
/** Sole authority for SFX placement. */
export const SFX_MAP: readonly SfxCue[] = [
  // Directive gave 29 as provisional. The hand enters, finger already down, on frame 38 of the supplied clip.
  [38, "mechanical-click", -26, 10],
  [676, "brush-drag", -28, 90],
  [1718, "paper-rustle", -24, 20],
  [1854, "paper-rustle", -29, 16],
  [2462, "paper-rustle", -30, 20],
  [3035, "paper-rustle", -27, 16],
  [3179, "ui-click", -29, 8],
  [3684, "sub-thud", -24, 24],
  [3749, "ui-click", -28, 8],
  [3894, "paper-rustle", -30, 12],
  [3941, "sub-thud", -26, 24],
  [4220, "sub-thud", -23, 24],
  [4434, "sub-thud", -16, 30],
  [4434, "ganache-pour", -23, 96],
  [4770, "resolve-chord", -18, 150],
  [4788, "mechanical-click", -31, 8],
];
