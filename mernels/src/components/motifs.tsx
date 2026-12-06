/**
 * Recurring motifs.
 * MAKILING_PATH is a simplified ridgeline drawn as a single line. It is a
 * stylised placeholder until it can be traced from the authorized
 * makiling-landscape photograph (see docs/asset-manifest.md).
 */
export const MAKILING_VIEWBOX = "0 0 1440 240";
export const MAKILING_PATH =
  "M0 214 C 92 210 170 204 236 192 C 300 181 338 170 384 152 C 430 134 462 118 500 104 C 540 89 566 66 598 52 C 626 40 646 44 668 34 C 690 24 712 18 734 30 C 754 41 768 58 792 62 C 818 66 834 50 858 46 C 884 42 904 60 928 78 C 956 99 990 116 1030 132 C 1078 151 1124 166 1178 178 C 1240 192 1320 204 1440 212";

export function MakilingLine({
  className = "",
  strokeWidth = 1.5,
  id,
}: {
  className?: string;
  strokeWidth?: number;
  id?: string;
}) {
  return (
    <svg viewBox={MAKILING_VIEWBOX} preserveAspectRatio="none" className={className} aria-hidden="true" fill="none">
      <path id={id} d={MAKILING_PATH} stroke="currentColor" strokeWidth={strokeWidth} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
    </svg>
  );
}

/** Icing-flower contour: a five-petal piped rosette reduced to one line. */
export function IcingFlower({ className = "", title }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} fill="none">
      {title && <title>{title}</title>}
      <path
        d="M20 9.5c2.6-4.2 8.4-2.2 7.2 2.6 4.8-1 6.5 5 2.2 7.1 4.2 2.4 2 8.3-2.7 7.1.9 4.9-5 6.6-7 2.3-2.2 4.3-8 2.6-7-2.3-4.8 1.2-7-4.7-2.8-7.1-4.3-2.1-2.6-8 2.3-7.1C11.6 7.3 17.4 5.3 20 9.5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="20" cy="20" r="3.2" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

/** Red-box aperture marker in packaging proportion (4:5 face). */
export function BoxMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 20" className={className} aria-hidden="true">
      <rect x="0.75" y="0.75" width="14.5" height="18.5" rx="1" fill="currentColor" />
    </svg>
  );
}
