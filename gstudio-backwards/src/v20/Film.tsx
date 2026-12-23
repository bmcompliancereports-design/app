import {AbsoluteFill, Sequence} from "remotion";
import {StudioLockup} from "../components/StudioLockup";
import {LOCKUP} from "./grid";
import {World} from "./World";

export const Film: React.FC = () => (
  <AbsoluteFill>
    <World />
    <Sequence from={LOCKUP} durationInFrames={150}><StudioLockup frames={18} /></Sequence>
  </AbsoluteFill>
);
