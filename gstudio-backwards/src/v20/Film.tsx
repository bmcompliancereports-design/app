import {AbsoluteFill, Sequence} from "remotion";
import {StudioLockup} from "../components/StudioLockup";
import {World} from "./World";

export const Film: React.FC = () => (
  <AbsoluteFill>
    <World />
    <Sequence from={4770} durationInFrames={150}><StudioLockup frames={18} /></Sequence>
  </AbsoluteFill>
);
