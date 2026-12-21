# Reels

This repo makes short vertical videos (reels, shorts, TikToks) with Remotion.

## Rules
- Every reel, short or vertical video request: build it with Remotion in this repo. Do not use HyperFrames or other video tools unless asked.
- Load the `remotion-best-practices` skill before writing any Remotion code.
- Format: 1080x1920, 30fps, H.264 MP4.
- Safe zone: keep key text 96px from the sides, 150px from the top and 300px from the bottom (Reels/TikTok UI covers those).
- Text sizes: headline 84px or more, supporting text 44px or more.
- One reel per file: `src/reels/<PascalName>.tsx`. Register it in `src/Root.tsx` inside `<Folder name="Reels">` with its own `<Composition>` node. Reuse `src/reels/Scene.tsx` for text scenes.
- Animate only with `useCurrentFrame()` + `interpolate()`. No CSS transitions or keyframes.
- Run `npx tsc --noEmit` before rendering.

## Render
- Local: `npm run render -- <CompositionId> out/<slug>.mp4`
- Claude cloud sessions cannot download Remotion's Chrome. Use the preinstalled one:
  `npm run render:cloud -- <CompositionId> out/<slug>.mp4`
- After rendering, pull 3 frames with ffmpeg and look at them before delivering.
- `out/` is gitignored. Do not commit rendered MP4s.
