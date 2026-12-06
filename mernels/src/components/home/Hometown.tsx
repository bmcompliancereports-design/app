"use client";

import { Photo } from "../Photo";
import { MaskLines } from "./MaskLines";
import { MAKILING_PATH, MAKILING_VIEWBOX } from "../motifs";
import { useScene, gsap } from "@/lib/motion";

const NOTES = [
  { k: "Coordinates", v: "14°10′ N 121°13′ E" },
  { k: "South", v: "Mount Makiling" },
  { k: "North", v: "Laguna de Bay" },
  { k: "Since", v: "January 1996" },
];

/**
 * Act 3. The ridgeline is drawn first on the cream field the cake portrait left
 * behind, then the landscape rises up through the line from below, so the
 * line becomes the mountain's edge rather than cutting to a new slide.
 */
export function Hometown() {
  const ref = useScene<HTMLElement>((q, mq, root) => {
    const path = q(".ht-path")[0] as SVGPathElement;
    const len = path.getTotalLength();
    if (mq.reduce) return;
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });

    if (mq.desktop) {
      gsap.set(q(".ht-land"), { clipPath: "inset(100% 0% 0% 0%)" });
      gsap.set(q(".ht-panel"), { xPercent: -104 });
      gsap.set(q(".ht-copy [data-line]"), { yPercent: 110 });
      gsap.set(q(".ht-note"), { autoAlpha: 0, y: 12 });
      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        scrollTrigger: { trigger: root, start: "top top+=64", end: "+=200%", pin: true, scrub: 0.6, invalidateOnRefresh: true },
      });
      // The ridge draws while the landscape is already rising beneath it: no empty frame.
      tl.to(path, { strokeDashoffset: 0, duration: 0.3, ease: "power1.inOut" }, 0)
        .fromTo(q(".ht-land"), { clipPath: "inset(62% 0% 0% 0%)" }, { clipPath: "inset(34% 0% 0% 0%)", duration: 0.3, ease: "none" }, 0)
        .to(q(".ht-label"), { autoAlpha: 1, y: 0, duration: 0.1 }, 0.18)
        .to(q(".ht-land"), { clipPath: "inset(0% 0% 0% 0%)", duration: 0.3 }, 0.3)
        .fromTo(q(".ht-land-inner"), { scale: 1.14, yPercent: 4 }, { scale: 1, yPercent: 0, duration: 0.55, ease: "power1.out" }, 0)
        .to(q(".ht-line"), { color: "#F7F0E5", opacity: 0.7, duration: 0.2 }, 0.45)
        .to(q(".ht-line"), { yPercent: -6, duration: 0.5, ease: "none" }, 0.45)
        .to(q(".ht-label"), { autoAlpha: 0, duration: 0.08 }, 0.5)
        .to(q(".ht-panel"), { xPercent: 0, duration: 0.25, ease: "power3.out" }, 0.58)
        .to(q(".ht-copy [data-line]"), { yPercent: 0, stagger: 0.03, duration: 0.18, ease: "power3.out" }, 0.66)
        .to(q(".ht-note"), { autoAlpha: 1, y: 0, stagger: 0.03, duration: 0.12 }, 0.76)
        .to({}, { duration: 0.25 }, 0.95);
    }

    if (mq.mobile) {
      gsap.set(q(".ht-land"), { clipPath: "inset(100% 0% 0% 0%)" });
      gsap
        .timeline({ scrollTrigger: { trigger: q(".ht-stage")[0], start: "top 80%", end: "bottom 45%", scrub: 0.5 } })
        .to(path, { strokeDashoffset: 0, duration: 0.45, ease: "none" }, 0)
        .to(q(".ht-land"), { clipPath: "inset(0% 0% 0% 0%)", duration: 0.55, ease: "power2.out" }, 0.3)
        .fromTo(q(".ht-land-inner"), { scale: 1.15 }, { scale: 1, duration: 0.7, ease: "none" }, 0.3)
        .to(q(".ht-line"), { color: "#F7F0E5", duration: 0.3 }, 0.5);
      gsap.from(q(".ht-copy [data-line]"), {
        yPercent: 110,
        stagger: 0.08,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: { trigger: q(".ht-copy")[0], start: "top 85%" },
      });
    }
  });

  return (
    <section ref={ref} aria-labelledby="ht-title" className="relative overflow-hidden bg-cream md:h-[calc(100svh-var(--header-h))]">
      <div className="ht-stage relative h-[62svh] md:absolute md:inset-0 md:h-auto">
        <div className="ht-land absolute inset-0">
          <div className="ht-land-inner absolute inset-0">
            <Photo id="makiling-landscape" sizes="100vw" tone="dark" />
          </div>
        </div>
        <div className="ht-line pointer-events-none absolute inset-x-0 top-[14%] h-[30%] text-choc md:top-[10%] md:h-[34%]">
          <svg viewBox={MAKILING_VIEWBOX} preserveAspectRatio="none" className="h-full w-full" aria-hidden="true" fill="none">
            <path className="ht-path" d={MAKILING_PATH} stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
          </svg>
          <p className="ht-label eyebrow invisible absolute left-[46%] top-[-14%] translate-y-2 text-choc">Mount Makiling</p>
        </div>
      </div>

      <div className="ht-panel on-dark relative z-10 bg-choc px-[var(--gutter)] py-10 text-cream md:absolute md:inset-y-0 md:left-0 md:flex md:w-[42%] md:flex-col md:justify-end md:pb-[8vh] md:pt-0">
        <div className="ht-copy">
          <p className="eyebrow text-cream/70">Los Baños, Laguna</p>
          <MaskLines id="ht-title" lines={["A town at the foot", "of Mount Makiling."]} className="display h-lg mt-4" />
          <p className="measure mt-6 text-cream/80">
            Mer-Nel&rsquo;s opened here in January 1996. Its cakes leave town as pasalubong, carried home in the red box.
          </p>
        </div>
        <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-cream/20 pt-6 text-[0.875rem]">
          {NOTES.map((n) => (
            <div key={n.k} className="ht-note">
              <dt className="eyebrow text-cream/55">{n.k}</dt>
              <dd className="mt-1 font-semibold">{n.v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
