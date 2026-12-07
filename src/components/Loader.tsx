import { useLayoutEffect, useRef, useState } from "react";
import { gsap, markLoaderDone, prefersReducedMotion } from "../lib/motion";

const FLAG = "mn-loader-seen";

/** Branded loader (MOTION_SPEC 3.1): red-box outline draws, then the cream curtain lifts into the hero. ~850 ms, once per session. */
export default function Loader() {
  const [show, setShow] = useState(() => {
    if (typeof window === "undefined" || prefersReducedMotion()) return false;
    try { return sessionStorage.getItem(FLAG) !== "1"; } catch { return true; }
  });
  const root = useRef<HTMLDivElement>(null);
  const draw = useRef<SVGGElement>(null);

  useLayoutEffect(() => {
    if (!show) {
      markLoaderDone();
      return;
    }
    try { sessionStorage.setItem(FLAG, "1"); } catch { /* storage unavailable */ }
    const paths = draw.current!.querySelectorAll<SVGGeometryElement>("rect, path, line");
    const ctx = gsap.context(() => {
      paths.forEach((p) => {
        const len = p.getTotalLength();
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
      });
      gsap.set(root.current, { opacity: 1 });
      const tl = gsap.timeline({ onComplete: () => setShow(false) });
      // 0 to 400 ms: stroke draws in the packaging red while opacity rises
      tl.to(draw.current, { opacity: 1, duration: 0.4, ease: "power2.out" }, 0);
      tl.to(paths, { strokeDashoffset: 0, duration: 0.4, ease: "power2.inOut", stagger: 0.04 }, 0);
      tl.to(".ld-label", { opacity: 1, duration: 0.3, ease: "power1.out" }, 0.1);
      // 450 to 850 ms: curtain lifts, handing straight to the hero (150 ms overlap)
      tl.to(root.current, { yPercent: -100, duration: 0.4, ease: "power3.inOut" }, 0.45);
      tl.call(markLoaderDone, [], 0.7);
    }, root);
    return () => ctx.revert();
  }, [show]);

  if (!show) return null;
  return (
    <div ref={root} className="fixed inset-0 z-[90] flex flex-col items-center justify-center gap-6 bg-cream" role="status" aria-label="Loading Mer-Nel's">
      <svg viewBox="0 0 80 100" width="76" height="95" aria-hidden="true">
        <g ref={draw} className="draw-path" stroke="#c4161c" strokeWidth="2.4" style={{ opacity: 0 }}>
          <rect x="6" y="22" width="68" height="72" />
          <path d="M6 22 L14 6 H66 L74 22" />
          <line x1="40" y1="22" x2="40" y2="34" />
        </g>
      </svg>
      <p className="ld-label mono text-heritage" style={{ opacity: 0 }}>Mer-Nel's · Los Baños · 1996</p>
    </div>
  );
}
