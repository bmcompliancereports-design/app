import { createElement } from "react";

export function MaskLines({
  lines,
  as = "h2",
  className = "",
  lineClass = "",
  id,
}: {
  lines: string[];
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
  lineClass?: string;
  id?: string;
}) {
  return createElement(
    as,
    { className, id },
    lines.map((l, i) => (
      <span key={i} className="mask-line">
        <span className={lineClass} data-line>
          {l}
          {i < lines.length - 1 ? " " : ""}
        </span>
      </span>
    )),
  );
}
