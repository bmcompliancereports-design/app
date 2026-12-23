// The approved 67-second master. Its picture is reconstructed here; its sound is copied, never touched.
export const MASTER = {
  file: "GSTUDIO_BACKWARDS_MASTER_V22_9x16_60FPS.mp4", width: 1080, height: 1920, fps: 60, frames: 4020, seconds: 67,
  audio: {codec: "aac", rate: 48000, channels: 2, start: 0, md5: "bebec2daa3d4e1e186fb89e41da9aa1c"},
  output: "GSTUDIO_BACKWARDS_MASTER_V23_QUIET_PRECISION.mp4",
  /** Parts kept with their original picture and timing: [from, to). */
  kept: [[0, 834], [3534, 4020]],
} as const;
