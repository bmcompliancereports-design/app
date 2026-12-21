import {
  Easing,
  Interactive,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const SceneText = ({
  kicker,
  headline,
  accent,
}: {
  readonly kicker: string;
  readonly headline: string;
  readonly accent: string;
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 32,
        padding: "0 96px",
        fontFamily: "Inter, Helvetica, Arial, sans-serif",
        opacity: interpolate(
          frame,
          [0, 0.4 * fps, durationInFrames - 0.3 * fps, durationInFrames],
          [0, 1, 1, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
        ),
        translate: interpolate(frame, [0, 0.8 * fps], ["0px 80px", "0px 0px"], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        }),
      }}
    >
      <div
        style={{
          fontSize: 44,
          fontWeight: 700,
          letterSpacing: 6,
          textTransform: "uppercase",
          color: accent,
        }}
      >
        {kicker}
      </div>
      <div
        style={{
          fontSize: 128,
          fontWeight: 900,
          lineHeight: 1.02,
          color: "white",
        }}
      >
        {headline}
      </div>
      <div
        style={{
          height: 14,
          borderRadius: 7,
          backgroundColor: accent,
          width: interpolate(frame, [0.3 * fps, 1.2 * fps], [0, 360], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      />
    </div>
  );
};

const SceneInner = ({
  kicker,
  headline,
  accent,
}: {
  readonly kicker: string;
  readonly headline: string;
  readonly accent: string;
}) => (
  <>
    <SceneText kicker={kicker} headline={headline} accent={accent} />
  </>
);

export const Scene = Interactive.create({
  Component: SceneInner,
  layout: "absolute-fill",
  schema: {
    ...Interactive.backgroundSchema,
    kicker: { type: "string", default: "", description: "Kicker" },
    headline: { type: "string", default: "", description: "Headline" },
    accent: { type: "string", default: "#FFD60A", description: "Accent color" },
  },
});
