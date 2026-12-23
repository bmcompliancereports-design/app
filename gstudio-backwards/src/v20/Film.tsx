import {AbsoluteFill, Sequence, useCurrentFrame} from "remotion";
import {StudioLockup} from "../components/StudioLockup";
import {T} from "../v23/cuts";
import {flat, FLOOR, Montage} from "../v23/Montage";
import {Subtitles} from "../v23/Subtitles";
import {World} from "./World";

/** The travelling camera plays on a stage that ends above the subtitle. The opening, the cut line and the finale keep the whole frame. */
const LIFT = 340;
export const Film: React.FC = () => {
  const f = useCurrentFrame(), rest = flat(f), stage = f >= T.world && f < T.dark;
  return (
    <AbsoluteFill style={{backgroundColor: "#050505"}}>
      <div style={{position: "absolute", top: 0, left: 0, width: 1080, height: stage ? FLOOR : 1920, overflow: "hidden"}}>
        <div style={{position: "absolute", top: stage ? -LIFT : 0, width: 1080, height: 1920}}><World idle={rest} /></div>
      </div>
      {rest ? <Montage f={f} /> : null}
      <Subtitles />
      <Sequence from={4770} durationInFrames={150}><StudioLockup frames={18} /></Sequence>
    </AbsoluteFill>
  );
};
