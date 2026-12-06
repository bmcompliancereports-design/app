"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
}

const useIso = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** One debounced global refresh after fonts and images settle, shared by every scene. */
let refreshTimer: ReturnType<typeof setTimeout> | undefined;
let settleHooked = false;
function scheduleRefresh() {
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 120);
}
function hookSettle() {
  if (settleHooked || typeof window === "undefined") return;
  settleHooked = true;
  document.fonts?.ready.then(scheduleRefresh);
  if (document.readyState !== "complete") window.addEventListener("load", scheduleRefresh, { once: true });
}

export const MQ = {
  desktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
  mobile: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
  reduce: "(prefers-reduced-motion: reduce)",
} as const;

export type MQState = { desktop: boolean; mobile: boolean; reduce: boolean };

/**
 * Builds a scene inside a gsap.context scoped to the returned ref, with
 * gsap.matchMedia for desktop / mobile / reduced-motion variants.
 * Everything is reverted on unmount and when a media query flips.
 */
export function useScene<T extends HTMLElement>(
  build: (q: (sel: string) => Element[], mq: MQState, root: T) => void | (() => void),
) {
  const ref = useRef<T>(null);
  useIso(() => {
    const root = ref.current;
    if (!root) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add(MQ, (c) => {
        const cond = c.conditions as MQState;
        return build(gsap.utils.selector(root) as (s: string) => Element[], cond, root);
      });
    }, root);
    // Fonts and images change layout; recalc pin positions once they settle.
    hookSettle();
    return () => ctx.revert();
  }, []);
  return ref;
}

export { gsap, ScrollTrigger };
