import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { MaskLines } from "../components/ui";
import { gsap, ScrollTrigger, useMode } from "../lib/motion";
import BoxReel, { type ReelHandle } from "./BoxReel";

/** The opening box returns: it opens once as the section arrives and holds on the cake. */
export default function Closing() {
  const root = useRef<HTMLElement>(null);
  const reel = useRef<ReelHandle>(null);
  const mode = useMode();

  useLayoutEffect(() => {
    if (mode === "static" || !root.current) return;
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root);
      gsap.set(q(".cl-panel"), { clipPath: "inset(100% 0% 0% 0%)" });
      gsap.set(q(".cl-fade"), { opacity: 0, y: 18 });
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 65%", once: true } });
      tl.to(q(".cl-panel"), { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "expo.out" }, 0);
      tl.to(q(".cl-fade"), { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.09 }, 0.35);
      ScrollTrigger.create({ trigger: root.current, start: "top 45%", once: true, onEnter: () => reel.current?.playOnce() });
    }, root);
    return () => ctx.revert();
  }, [mode]);

  return (
    <section ref={root} id="closing" aria-label="Come home to Los Baños" className="on-red bg-heritage text-cream">
      <div className="grid min-h-[100vh] md:grid-cols-12">
        <div className="flex flex-col justify-center px-[var(--gutter)] py-24 md:col-span-7 md:py-32">
          <p className="eyebrow cl-fade mb-6">08 · Come home to Los Baños</p>
          <MaskLines lines={["Take a Mer-Nel's", "cake home from", "Los Baños."]} className="h-display !text-[clamp(3rem,6.6vw,7.4rem)]" />
          <p className="cl-fade mt-8 max-w-[32rem] text-[1.05rem]">
            Branch addresses and hours appear here once Mer-Nel's confirms them. The founding address is The Grove Ave., Los Baños, Laguna.
          </p>
          <div className="cl-fade mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
            <Link to="/order" className="btn btn-cream">Order for pickup</Link>
            <Link to="/our-story" className="mono link-rule">Read the founders' story</Link>
          </div>
        </div>
        <div className="cl-panel on-dark-text flex items-center justify-center bg-cream py-16 md:col-span-5 md:py-0">
          <BoxReel ref={reel} still={mode === "static"} className="h-[min(62vh,560px,calc((100vw-2.5rem)*1.331))]" />
        </div>
      </div>
    </section>
  );
}
