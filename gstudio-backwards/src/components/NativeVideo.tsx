import {AbsoluteFill, Freeze, OffthreadVideo, staticFile, useCurrentFrame} from "remotion";
import media from "../config/media.json";
import {MASTER_V11 as M} from "../config/master";
import ranges from "../config/source-ranges.json";
import type {ShotSpec} from "../config/shots";

type Entry = {file: string | null; frames: number; width: number; height: number; missing?: string};

export const NativeVideo: React.FC<{shot: ShotSpec; draft: boolean}> = ({shot, draft}) => {
  const f = useCurrentFrame();
  const m = (media as Record<string, Entry>)[shot.id];
  const range = ranges[shot.id as keyof typeof ranges] as {start: number | null; crop?: {x: number; width?: number}};
  if (!m?.file || range.start === null) {
    if (!draft) throw new Error(`Missing footage for ${shot.id}: public/assets/${shot.asset}`);
    return (
      <AbsoluteFill style={{justifyContent: "center", alignItems: "center", textAlign: "center", fontFamily: M.fonts.primary, color: M.colors.white, fontSize: 44, lineHeight: 1.35, padding: 90}}>
        <div style={{color: M.colors.accent, fontWeight: 700}}>FOOTAGE NOT SUPPLIED</div>
        <div>{shot.asset}</div>
      </AbsoluteFill>
    );
  }
  // One repeated frame absorbs rounding. Anything longer is a real shortfall and only a draft may hold it.
  const last = m.frames - range.start - 1;
  const short = shot.durationInFrames - 1 - last;
  if (short > 1 && !draft) throw new Error(`${shot.id} is ${short} frames short of its slot`);

  // Low-resolution screen recordings run as a full-width band. Filling the height would enlarge them 3.75x.
  const band = range.crop?.width;
  const scale = band ? M.width / (band * m.width) : Math.max(M.width / m.width, M.height / m.height);
  const w = m.width * scale;
  const h = m.height * scale;
  const video = (
    <OffthreadVideo
      muted
      src={staticFile(m.file)}
      trimBefore={range.start}
      style={{
        position: "absolute", width: w, height: h, maxWidth: "none",
        left: range.crop ? -range.crop.x * w : (M.width - w) / 2,
        top: band ? 900 - h / 2 : (M.height - h) / 2,
      }}
    />
  );
  return f > last ? <Freeze frame={last}>{video}</Freeze> : video;
};
