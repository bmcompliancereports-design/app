import {AbsoluteFill, Sequence} from "remotion";
import {Shot} from "./components/Shot";
import {MASTER_V11 as M} from "./config/master";
import {SHOTS} from "./config/shots";

export const Master: React.FC<{draft: boolean}> = ({draft}) => (
  <AbsoluteFill style={{backgroundColor: M.colors.background}}>
    {SHOTS.map((s) => (
      <Sequence key={s.id} name={s.id} from={s.fromFrame} durationInFrames={s.durationInFrames} layout="none">
        <Shot shot={s} draft={draft} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
