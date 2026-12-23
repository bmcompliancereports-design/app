import {Img, staticFile} from "remotion";

type Rect = {x: number; y: number; width: number; height: number};
/** One undistorted crop of a still: sourceRect pixels are drawn into destinationRect. */
export const Media: React.FC<{asset: string; sourceWidth: number; sourceHeight: number; sourceRect: Rect; destinationRect: Rect}> = ({
  asset, sourceWidth, sourceHeight, sourceRect: s, destinationRect: d,
}) => {
  const k = d.width / s.width;
  return (
    <div style={{position: "absolute", left: d.x, top: d.y, width: d.width, height: d.height, overflow: "hidden"}}>
      <Img
        src={staticFile(`assets/${asset}`)}
        style={{position: "absolute", left: -s.x * k, top: -s.y * k, width: sourceWidth * k, height: sourceHeight * k, maxWidth: "none"}}
      />
    </div>
  );
};
