import {Sequence} from "remotion";
import {Frame, glide, mix} from "../components/Frame";
import {StudioLockup} from "../components/StudioLockup";
import {AT} from "../config/revisedEDL";
import type {Shot} from "../config/revisedEDL";
import {ANCHOR} from "../v20/grid";
import {World} from "../v20/World";
/** The cake, the storefront and the closing are the approved scenes, drawn by the same code from the same originals. */
export const Resolution: React.FC<{shot: Shot; f: number}> = ({shot, f}) => {
  if (shot.id === "dark") { const p = glide((f - shot.from) / (shot.to - shot.from)), k = mix(1, 1.1, p), o = Math.min(1, (f - shot.from + 1) / 24); return <Frame shot={shot} f={f} cx={540} cy={mix(1150, 1105, p)} k={k} style={{opacity: o}} />; }
  return <World offset={ANCHOR - AT.cake} />;
};
export const Closing: React.FC = () => <Sequence from={AT.lockup} durationInFrames={AT.end - AT.lockup}><StudioLockup frames={18} /></Sequence>;
