import {AbsoluteFill, random, staticFile, useCurrentFrame} from "remotion";

export const FilmGrain: React.FC = () => {
  const f = Math.floor(useCurrentFrame() / 2);
  const at = (axis: string) => Math.floor(random(`grain-${axis}-${f}`) * 512);
  return (
    <AbsoluteFill
      style={{opacity: 0.025, backgroundImage: `url(${staticFile("assets/brand/grain.png")})`, backgroundPosition: `${at("x")}px ${at("y")}px`}}
    />
  );
};
