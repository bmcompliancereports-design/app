import { Composition, Folder } from "remotion";
import { TestReel } from "./reels/TestReel";

export const RemotionRoot: React.FC = () => {
  return (
    <Folder name="Reels">
      <Composition
        id="TestReel"
        component={TestReel}
        durationInFrames={180}
        fps={30}
        width={1080}
        height={1920}
      />
    </Folder>
  );
};
