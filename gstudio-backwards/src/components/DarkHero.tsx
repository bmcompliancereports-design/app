import {AbsoluteFill} from "remotion";

/** Edge vignette for the dark stack. The optional rim light is off: over full-width crops it reads as a scan line. */
export const DarkHero: React.FC = () => (
  <AbsoluteFill style={{background: "radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(5,5,5,0.12) 100%)"}} />
);
