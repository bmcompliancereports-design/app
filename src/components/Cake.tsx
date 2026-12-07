import type { CSSProperties } from "react";
import { cakeOf } from "../assets/cakes";

/** Transparent cake render on a soft contact shadow. Falls back to nothing if a product has no render. */
export function CakeImg({
  id,
  size = "large",
  className = "",
  style,
  eager = false,
  alt,
}: {
  id: string;
  size?: "large" | "small";
  className?: string;
  style?: CSSProperties;
  eager?: boolean;
  alt?: string;
}) {
  const c = cakeOf(id);
  if (!c) return null;
  const px = size === "large" ? 1100 : 520;
  return (
    <img
      src={size === "large" ? c.large : c.small}
      width={px}
      height={px}
      alt={alt ?? `${c.packName}, concept render`}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={`cake-shadow ${className}`}
      style={style}
    />
  );
}
