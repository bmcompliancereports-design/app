import { useSyncExternalStore } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
export { gsap, ScrollTrigger };

export type Mode = "desktop" | "mobile" | "static";

const desktopQ = "(min-width: 900px)";
const reduceQ = "(prefers-reduced-motion: reduce)";

function subscribe(cb: () => void) {
  const a = window.matchMedia(desktopQ);
  const b = window.matchMedia(reduceQ);
  a.addEventListener("change", cb);
  b.addEventListener("change", cb);
  return () => {
    a.removeEventListener("change", cb);
    b.removeEventListener("change", cb);
  };
}
function snapshot(): Mode {
  if (window.matchMedia(reduceQ).matches) return "static";
  return window.matchMedia(desktopQ).matches ? "desktop" : "mobile";
}
/** desktop = pinned choreography, mobile = sticky + short scrubs, static = reduced motion stills */
export function useMode(): Mode {
  return useSyncExternalStore(subscribe, snapshot, () => "desktop" as Mode);
}
export function useIsWide(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(desktopQ);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(desktopQ).matches,
    () => true,
  );
}

/** Shared ridgeline path (viewBox 0 0 1200 220). Schematic, not surveyed. */
export const MAKILING_D =
  "M0 196 C90 190 150 172 214 150 C262 133 292 104 338 96 C374 90 396 112 430 98 C470 82 492 44 540 38 C578 33 600 60 636 66 C676 73 700 40 744 34 C790 28 812 70 858 92 C906 115 952 112 1000 134 C1060 160 1130 178 1200 184";

/* ── Loader hand-off: the hero entrance starts as the curtain lifts ───────────────────────────── */
let loaderDone = false;
export function markLoaderDone() {
  if (loaderDone) return;
  loaderDone = true;
  // Dispatch outside the caller's GSAP context: tweens created by listeners must not be recorded
  // into (and later reverted with) the loader's context.
  window.setTimeout(() => window.dispatchEvent(new Event("mn:loader-done")), 0);
}
/** Runs cb once the branded loader has handed off (immediately if it already did or was skipped). */
export function onLoaderDone(cb: () => void): () => void {
  if (loaderDone) {
    cb();
    return () => undefined;
  }
  const h = () => cb();
  window.addEventListener("mn:loader-done", h, { once: true });
  return () => window.removeEventListener("mn:loader-done", h);
}

export const prefersReducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
