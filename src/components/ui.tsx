import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { photos, type PhotoKey } from "../assets/images";
import { gsap, MAKILING_D, ScrollTrigger, useMode } from "../lib/motion";

/** Photograph with intrinsic dimensions and an honest stand-in tag. */
export function Photo({
  k,
  className = "",
  imgClassName = "",
  imgStyle,
  priority = false,
  tag = true,
  imgRef,
}: {
  k: PhotoKey;
  className?: string;
  imgClassName?: string;
  imgStyle?: CSSProperties;
  priority?: boolean;
  tag?: boolean;
  imgRef?: React.Ref<HTMLImageElement>;
}) {
  const p = photos[k];
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <img
        ref={imgRef}
        src={p.src}
        alt={p.alt}
        width={p.width}
        height={p.height}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
        className={`h-full w-full object-cover ${imgClassName}`}
        style={imgStyle}
      />
      {tag && (
        <span className="pointer-events-none absolute bottom-2 left-2 z-20 max-w-[85%] bg-choc/85 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cream">
          {p.standIn}
        </span>
      )}
    </div>
  );
}

/** Masked line-by-line headline. Lines are supplied so wraps stay art-directed. */
export function MaskLines({
  lines,
  as: Tag = "h2",
  className = "",
  trigger = "scroll",
  delay = 0,
}: {
  lines: string[];
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
  trigger?: "scroll" | "load" | "none";
  delay?: number;
}) {
  const ref = useRef<HTMLElement>(null);
  const mode = useMode();
  useLayoutEffect(() => {
    if (mode === "static" || trigger === "none" || !ref.current) return;
    const ctx = gsap.context(() => {
      const spans = ref.current!.querySelectorAll(".mask-line > span");
      gsap.set(spans, { yPercent: 138 });
      const vars: gsap.TweenVars = { yPercent: 0, duration: 1.0, ease: "power3.out", stagger: 0.09, delay };
      if (trigger === "scroll") {
        vars.scrollTrigger = { trigger: ref.current, start: "top 88%", once: true };
      }
      gsap.to(spans, vars);
    }, ref);
    return () => ctx.revert();
  }, [mode, trigger, delay]);
  const T = Tag as "h2";
  return (
    <T ref={ref as React.RefObject<HTMLHeadingElement>} className={className} aria-label={lines.join(" ")}>
      {lines.map((l, i) => (
        <span key={i} className="mask-line" aria-hidden="true">
          <span>{l}</span>
        </span>
      ))}
    </T>
  );
}

/** Simplified piped-flower contour used as timeline marker and divider. */
export function IcingFlower({ size = 28, color = "currentColor", className = "" }: { size?: number; color?: string; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden="true">
      <g className="draw-path" stroke={color} strokeWidth="1.6">
        <path d="M16 3.5c3.2-2.2 7.6 0 7.4 3.8 3.7-.9 6.4 2.6 4.6 5.8 3 2.4 2 6.9-1.7 7.6.6 3.8-3.2 6.4-6.4 4.6-1.9 3-6.5 3-8.4 0-3.2 1.8-7-.8-6.4-4.6-3.7-.7-4.7-5.2-1.7-7.6-1.8-3.2.9-6.7 4.6-5.8-.2-3.8 4.2-6 7.4-3.8Z" />
        <path d="M16 12.5c2.6 0 4 2 3.5 4s-3 3.2-5 2.2-2.4-3.8-.8-5" />
      </g>
    </svg>
  );
}

/** Red-box aperture outline, 4:5 packaging proportion. */
export function BoxMark({ className = "", color = "currentColor" }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 40 50" className={className} aria-hidden="true">
      <rect x="1.5" y="1.5" width="37" height="47" fill="none" stroke={color} strokeWidth="2" />
      <rect x="1.5" y="1.5" width="37" height="9" fill={color} opacity="0.25" />
    </svg>
  );
}

/** Makiling ridgeline. When `draw` is set, the stroke is scrubbed on scroll. */
export function MakilingLine({
  className = "",
  color = "currentColor",
  draw = false,
  strokeWidth = 2,
  triggerStart = "top 85%",
  triggerEnd = "top 35%",
}: {
  className?: string;
  color?: string;
  draw?: boolean;
  strokeWidth?: number;
  triggerStart?: string;
  triggerEnd?: string;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const path = useRef<SVGPathElement>(null);
  const mode = useMode();
  useLayoutEffect(() => {
    if (!draw || mode === "static" || !path.current || !svg.current) return;
    const ctx = gsap.context(() => {
      const len = path.current!.getTotalLength();
      gsap.set(path.current, { strokeDasharray: len, strokeDashoffset: len });
      gsap.to(path.current, {
        strokeDashoffset: 0,
        ease: "power2.inOut",
        scrollTrigger: { trigger: svg.current, start: triggerStart, end: triggerEnd, scrub: true },
      });
    }, svg);
    return () => ctx.revert();
  }, [draw, mode, triggerStart, triggerEnd]);
  return (
    <svg ref={svg} viewBox="0 0 1200 220" preserveAspectRatio="none" className={className} aria-hidden="true">
      <path ref={path} d={MAKILING_D} className="draw-path" stroke={color} strokeWidth={strokeWidth} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function Concept({ className = "" }: { className?: string }) {
  return (
    <p className={`text-sm leading-snug ${className}`}>
      <strong>Independent concept.</strong> This is a G. Studio redesign concept, not the official Mer-Nel's website. Orders here are demonstrations: no payment is taken and nothing is sent to Mer-Nel's.
    </p>
  );
}

export function Section({ children, className = "", id }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={className}>
      {children}
    </section>
  );
}

export function refreshScroll() {
  ScrollTrigger.refresh();
}
