"use client";

import { useScene, gsap } from "@/lib/motion";

/**
 * Wraps editorial content and applies documentary-paced motion to marked
 * descendants:
 *   [data-clip]     photograph opens from its centre through a box-shaped aperture
 *   [data-parallax] inner photograph drifts against the scroll
 *   [data-lines]    masked line reveal of its [data-line] children
 *   [data-rise]     short rise for captions and small text
 */
export function Reveals({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useScene<HTMLDivElement>((q, mq) => {
    if (mq.reduce) return;
    q("[data-clip]").forEach((el) => {
      gsap.fromTo(
        el,
        { clipPath: "inset(12% 18% 12% 18%)" },
        { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.out", scrollTrigger: { trigger: el, start: "top 90%", end: "top 35%", scrub: 0.5 } },
      );
    });
    q("[data-parallax]").forEach((el) => {
      gsap.fromTo(el, { yPercent: -5, scale: 1.12 }, { yPercent: 5, scale: 1.04, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
    });
    q("[data-lines]").forEach((el) => {
      gsap.from(el.querySelectorAll("[data-line]"), {
        yPercent: 110,
        stagger: 0.08,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 85%" },
      });
    });
    q("[data-rise]").forEach((el) => {
      gsap.from(el, { y: 16, autoAlpha: 0, duration: 0.8, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 90%" } });
    });
  });
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
