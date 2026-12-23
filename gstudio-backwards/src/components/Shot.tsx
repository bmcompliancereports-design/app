import {AbsoluteFill, useCurrentFrame} from "remotion";
import {MASTER_V11 as M} from "../config/master";
import {tween} from "../config/motion";
import type {ShotSpec} from "../config/shots";
import {ArchitecturalMask} from "./ArchitecturalMask";
import {DarkHero} from "./DarkHero";
import {EditorialCover} from "./EditorialCover";
import {FilmGrain} from "./FilmGrain";
import {KineticType} from "./KineticType";
import {NativeVideo} from "./NativeVideo";
import {StudioLockup} from "./StudioLockup";

export const Shot: React.FC<{shot: ShotSpec; draft: boolean}> = ({shot, draft}) => {
  const f = useCurrentFrame();
  const {layerStack: stack, transitionFrames: tf} = shot;
  const bg = {backgroundColor: M.colors.background};
  if (stack === "pause") return <AbsoluteFill style={bg} />;
  if (stack === "type") return <AbsoluteFill style={bg}><KineticType text={shot.text ?? ""} frames={tf} /></AbsoluteFill>;
  if (stack === "lockup") return <AbsoluteFill style={bg}><StudioLockup frames={tf} /></AbsoluteFill>;

  const isVideo = stack === "native" || stack === "live";
  const over = (p: readonly [number, number]) => tween(f, 0, shot.durationInFrames - 1, p[0], p[1], shot.ease);
  // CARD supplies its own slide unless the shot states one. Its scale always comes from the shot.
  const cardX = shot.transition === "CARD" && shot.x[0] === 0 && shot.x[1] === 0 ? tween(f, 0, tf, 48, 0, "snap") : 0;
  const transform = shot.id === "A03_PAINTER_BACK"
    ? "scale(1.07) translate(-1%, -1%)"
    : `translate(${over(shot.x) + cardX}px, ${over(shot.y)}px) scale(${over(shot.scale)})`;

  return (
    <AbsoluteFill style={{...bg, overflow: "hidden"}}>
      <ArchitecturalMask transition={shot.transition} frames={tf}>
        <AbsoluteFill style={{transform, transformOrigin: "50% 50%", overflow: "hidden", borderRadius: shot.transition === "CARD" && f < tf ? 8 : 0}}>
          {isVideo ? <NativeVideo shot={shot} draft={draft} /> : <EditorialCover shotId={shot.id} />}
        </AbsoluteFill>
      </ArchitecturalMask>
      {stack === "live" || stack === "editorial" ? <FilmGrain /> : null}
      {stack === "dark" ? <DarkHero /> : null}
    </AbsoluteFill>
  );
};
