import resolved from "../config/resolved-assets.json";
import {Media} from "./Media";

export const EditorialCover: React.FC<{shotId: string}> = ({shotId}) => {
  const r = resolved[shotId as keyof typeof resolved];
  if (!r) throw new Error(`No crop defined for ${shotId}`);
  return (
    <>
      {r.panels.map((p, i) => (
        <Media key={i} asset={r.asset} sourceWidth={r.sourceWidth} sourceHeight={r.sourceHeight} {...p} />
      ))}
    </>
  );
};
