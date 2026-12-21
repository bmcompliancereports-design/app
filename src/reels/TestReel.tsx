import { Track, useVideoConfig } from "remotion";
import { Scene } from "./Scene";

export const TestReel = () => {
  const { fps } = useVideoConfig();
  return (
    <Track name="Scenes">
      <Scene
        name="Hook"
        durationInFrames={2 * fps}
        kicker="Test reel"
        headline="Made with code."
        accent="#FFD60A"
        style={{ backgroundColor: "#0B0B0F" }}
      />
      <Scene
        name="Body"
        from={2 * fps}
        durationInFrames={2 * fps}
        kicker="Remotion"
        headline="React in, MP4 out."
        accent="#4CC9F0"
        style={{ backgroundColor: "#101828" }}
      />
      <Scene
        name="Outro"
        from={4 * fps}
        durationInFrames={2 * fps}
        kicker="1080 × 1920"
        headline="Ready for Reels."
        accent="#F72585"
        style={{ backgroundColor: "#1A0B1F" }}
      />
    </Track>
  );
};
