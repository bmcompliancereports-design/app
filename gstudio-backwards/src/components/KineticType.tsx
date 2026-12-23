import {AbsoluteFill, useCurrentFrame} from "remotion";
import {MASTER_V11 as M} from "../config/master";
import {tween} from "../config/motion";

export const KineticType: React.FC<{text: string; frames: number}> = ({text, frames}) => {
  const f = useCurrentFrame();
  const word = text.replace(/\.$/, "");
  return (
    <AbsoluteFill>
      <div style={{position: "absolute", left: 504, top: 900, transform: "translate(-50%, -50%)", overflow: "hidden", padding: "12px 6px"}}>
        <div
          style={{
            fontFamily: M.fonts.primary, fontWeight: 700, fontSize: 168, lineHeight: 0.9, letterSpacing: "-0.035em",
            whiteSpace: "nowrap", color: M.colors.white, transform: `translateY(${tween(f, 0, frames, 110, 0, "snap")}%)`,
          }}
        >
          {word}
          <span style={{color: M.colors.accent}}>.</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
