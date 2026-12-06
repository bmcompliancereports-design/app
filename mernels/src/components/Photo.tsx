import Image from "next/image";
import { assetById, isRenderable } from "@/content/assets";

type Props = {
  id: string;
  sizes: string;
  priority?: boolean;
  tone?: "light" | "dark";
  className?: string;
  /** Override focal point, e.g. for mobile crops. */
  position?: string;
  /** Compact slot label for small thumbnails. */
  compact?: boolean;
};

/**
 * Renders an authorized photograph from the asset manifest, or a labelled
 * slot naming the missing photograph. Always fills its positioned parent.
 */
export function Photo({ id, sizes, priority, tone = "light", className = "", position, compact }: Props) {
  const a = assetById(id);
  if (isRenderable(a)) {
    return (
      <Image
        src={a.file}
        alt={a.alt}
        fill
        sizes={sizes}
        priority={priority}
        className={`object-cover ${className}`}
        style={{ objectPosition: position ?? a.focal }}
      />
    );
  }
  return (
    <div
      className={`asset-slot ${className}`}
      data-tone={tone}
      data-asset-slot={id}
      role="img"
      aria-label={`Photograph not yet authorized: ${a?.alt ?? id}`}
    >
      <span style={{ fontWeight: 700, letterSpacing: "0.08em" }}>PHOTOGRAPH REQUIRED</span>
      <span>
        {id} · {a ? `${a.aspect[0]}:${a.aspect[1]}` : "unknown"} · rights: {a?.rights ?? "n/a"}
      </span>
      {!compact && a && <span style={{ opacity: 0.8, maxWidth: "46ch" }}>{a.subject}</span>}
    </div>
  );
}
