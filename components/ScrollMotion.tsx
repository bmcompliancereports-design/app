"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { isLite, reducedMotion } from "@/lib/device";

/** Depth and entrances on scroll. Loaded once the page is idle; without it everything is simply visible. */
export function ScrollMotion() {
  const path = usePathname();
  useEffect(() => {
    if (reducedMotion() || isLite()) return;
    let dead = false, stop = () => {};
    const start = async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (dead) return;
      gsap.registerPlugin(ScrollTrigger);
      const ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>("[data-depth]").forEach((el) => {
          const section = el.closest("section")!, first = section.getBoundingClientRect().top + scrollY < 10;
          gsap.fromTo(el, { y: first ? 0 : -Number(el.dataset.depth) }, { y: Number(el.dataset.depth), ease: "none", scrollTrigger: { trigger: section, start: first ? "top top" : "top bottom", end: "bottom top", scrub: 0.6 } });
        });
        const below = (q: string) => gsap.utils.toArray<HTMLElement>(q).filter((el) => el.getBoundingClientRect().top > innerHeight); // never hide what is on screen
        for (const el of below("[data-reveal]")) gsap.from(el, { y: 70, rotation: -2, autoAlpha: 0, duration: 1, ease: "back.out(1.4)", scrollTrigger: { trigger: el, start: "top 86%", once: true } });
        const lines = below("[data-words]");
        for (const el of lines) gsap.from(el.children, { y: 46, rotation: 4, autoAlpha: 0, duration: 0.8, ease: "back.out(1.6)", stagger: 0.06, scrollTrigger: { trigger: el, start: "top 82%", once: true } });
      });
      stop = () => ctx.revert();
    };
    const idle = window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 800));
    const id = idle(() => void start());
    return () => { dead = true; (window.cancelIdleCallback ?? clearTimeout)(id); stop(); };
  }, [path]);
  return null;
}
