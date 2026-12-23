import {AbsoluteFill, useCurrentFrame} from "remotion";
import {maskClip, tween, type Transition} from "../config/motion";

const HALVES = [["inset(0 50% 0 0)", -36], ["inset(0 0 0 50%)", 36]] as const;

export const ArchitecturalMask: React.FC<{transition: Transition; frames: number; children: React.ReactNode}> = ({transition, frames, children}) => {
  const f = useCurrentFrame();
  if (transition === "SPLIT" && f < frames) {
    return (
      <>
        {HALVES.map(([clipPath, from]) => (
          <AbsoluteFill key={clipPath} style={{clipPath, transform: `translateX(${tween(f, 0, frames, from, 0, "settle")}px)`}}>{children}</AbsoluteFill>
        ))}
      </>
    );
  }
  return <AbsoluteFill style={{clipPath: maskClip(transition, f, frames)}}>{children}</AbsoluteFill>;
};
