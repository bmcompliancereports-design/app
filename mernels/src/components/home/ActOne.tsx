"use client";

import Link from "next/link";
import { Photo } from "../Photo";
import { MaskLines } from "./MaskLines";
import { useScene, gsap } from "@/lib/motion";

const HEADLINE = ["Every celebration", "has a hometown."];
const PORTRAIT = ["The chocolate cake", "people bring home", "for birthdays and", "graduations."];

/**
 * Acts 1 and 2: Opening and Cake Portrait share one pinned stage on desktop so
 * the product never leaves the screen. The red-box aperture (the frame) opens to
 * full bleed, a directional wipe hands the box-and-cake photograph to the whole
 * cake, and the aperture closes onto the portrait while macros enter.
 */
export function ActOne() {
  const ref = useScene<HTMLDivElement>((q, mq) => {
    if (mq.desktop) {
      const [stage] = q(".a1d");
      const headerH = () => (document.querySelector("header") as HTMLElement | null)?.offsetHeight ?? 64;
      gsap.set(q(".a1-cake"), { clipPath: "inset(0% 0% 0% 100%)" });
      gsap.set(q(".a1-m"), { clipPath: "inset(100% 0% 0% 0%)" });
      gsap.set(q(".a1-m img, .a1-m .asset-slot"), { scale: 1.15 });
      gsap.set(q(".a1-ptext [data-line]"), { y: 0, yPercent: 110 });
      gsap.set(q(".a1-ptext"), { x: 48, autoAlpha: 0 });
      gsap.set(q(".a1-cake-inner"), { transformOrigin: "50% 50%" });

      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        scrollTrigger: {
          trigger: stage,
          start: () => `top ${headerH()}`,
          end: "+=320%",
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      // 0.00-0.10 hold: cake and box readable.
      tl.to({}, { duration: 0.1 }, 0);
      // Headline exits line by line through its mask.
      tl.to(q(".a1-text [data-line]"), { yPercent: -110, stagger: 0.04, duration: 0.18, ease: "power2.in" }, 0.08);
      tl.to(q(".a1-meta"), { y: -24, autoAlpha: 0, duration: 0.14, ease: "power2.in" }, 0.1);
      // Aperture opens to full bleed; photograph counter-scales so the cake holds its size.
      tl.to(q(".a1-frame"), { top: "0%", bottom: "0%", left: "0%", right: "0%", duration: 0.28 }, 0.1);
      tl.fromTo(q(".a1-hero-inner"), { scale: 1.1 }, { scale: 1, duration: 0.28 }, 0.1);
      tl.to(q(".a1-boxtick"), { autoAlpha: 0, duration: 0.08 }, 0.1);
      // Directional wipe: whole cake enters from the right while the box photograph drifts left.
      tl.to(q(".a1-cake"), { clipPath: "inset(0% 0% 0% 0%)", duration: 0.17, ease: "power3.inOut" }, 0.38);
      tl.to(q(".a1-hero-inner"), { xPercent: -8, duration: 0.17, ease: "power3.inOut" }, 0.38);
      tl.to(stage, { backgroundColor: "#F7F0E5", duration: 0.12, ease: "none" }, 0.4);
      // Aperture closes onto the portrait position (columns 1-7).
      tl.to(q(".a1-frame"), { top: "7%", bottom: "7%", left: "3.2%", right: "46.5%", duration: 0.16 }, 0.55);
      // Progressive focal shift toward the frosting.
      tl.to(q(".a1-cake-inner"), { scale: 1.35, xPercent: -10, duration: 0.22, ease: "power1.inOut" }, 0.63);
      // Macros rise through their own apertures, overlapping the zoom.
      tl.to(q(".a1-m1"), { clipPath: "inset(0% 0% 0% 0%)", duration: 0.16, ease: "power3.out" }, 0.66);
      tl.to(q(".a1-m1 img, .a1-m1 .asset-slot"), { scale: 1, duration: 0.2, ease: "power2.out" }, 0.66);
      tl.to(q(".a1-m2"), { clipPath: "inset(0% 0% 0% 0%)", duration: 0.16, ease: "power3.out" }, 0.72);
      tl.to(q(".a1-m2 img, .a1-m2 .asset-slot"), { scale: 1, duration: 0.2, ease: "power2.out" }, 0.72);
      tl.to(q(".a1-ptext"), { x: 0, autoAlpha: 1, duration: 0.2, ease: "power2.out" }, 0.76);
      tl.to(q(".a1-ptext [data-line]"), { yPercent: 0, stagger: 0.03, duration: 0.16, ease: "power3.out" }, 0.76);
      // Reading hold.
      tl.to({}, { duration: 0.28 }, 0.97);
    }

    if (mq.mobile) {
      // Opening: the aperture widens to the screen edge and the photograph settles.
      gsap
        .timeline({ scrollTrigger: { trigger: q(".a1m-hero")[0], start: "top top", end: "bottom 35%", scrub: 0.5 } })
        .fromTo(q(".a1m-frame"), { clipPath: "inset(0% 4.5% 0% 4.5% round 6px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none" }, 0)
        .fromTo(q(".a1m-frame-inner"), { scale: 1.12 }, { scale: 1, ease: "none" }, 0)
        .to(q(".a1m-copy"), { y: -40, ease: "none" }, 0);
    }

    if (mq.mobile) {
      // Portrait: sticky cake, macros wipe over it from alternate sides, caption rises.
      const p = q(".a1p")[0];
      gsap.set(q(".a1p-m1"), { clipPath: "inset(0% 0% 0% 100%)" });
      gsap.set(q(".a1p-m2"), { clipPath: "inset(0% 100% 0% 0%)" });
      gsap.set(q(".a1p-text [data-line]"), { yPercent: 110 });
      gsap
        .timeline({ defaults: { ease: "power2.inOut" }, scrollTrigger: { trigger: p, start: "top top+=64", end: "bottom bottom", scrub: 0.5 } })
        .to(q(".a1p-text [data-line]"), { yPercent: 0, stagger: 0.05, duration: 0.25, ease: "power3.out" }, 0.02)
        .fromTo(q(".a1p-cake-inner"), { scale: 1 }, { scale: 1.3, xPercent: -8, duration: 0.5 }, 0.15)
        .to(q(".a1p-m1"), { clipPath: "inset(0% 0% 0% 0%)", duration: 0.25 }, 0.35)
        .to(q(".a1p-m2"), { clipPath: "inset(0% 0% 0% 0%)", duration: 0.25 }, 0.6)
        .to({}, { duration: 0.15 }, 0.85);
    }
  });

  return (
    <div ref={ref}>
      {/* ---------- Desktop stage ---------- */}
      <section
        aria-labelledby="a1-title"
        className="a1d on-red relative hidden h-[calc(100svh-var(--header-h))] min-h-[600px] overflow-hidden bg-red text-cream lg:block"
      >
        <div className="a1-frame absolute z-10 overflow-hidden" style={{ top: "6%", bottom: "6%", left: "43%", right: "11.25%" }}>
          <div className="a1-hero-inner absolute inset-0">
            <Photo id="hero-box-cake" sizes="(min-width: 1024px) 100vw" priority tone="dark" />
          </div>
          <div className="a1-cake absolute inset-0">
            <div className="a1-cake-inner absolute inset-0">
              <Photo id="cake-full" sizes="(min-width: 1024px) 100vw" tone="dark" />
            </div>
          </div>
        </div>
        {/* Box-edge ticks: the frame reads as the red box's face. */}
        <div aria-hidden className="a1-boxtick pointer-events-none absolute z-20" style={{ top: "6%", bottom: "6%", left: "43%", right: "11.25%" }}>
          <span className="absolute -left-3 -top-3 h-6 w-6 border-l-2 border-t-2 border-cream/80" />
          <span className="absolute -bottom-3 -right-3 h-6 w-6 border-b-2 border-r-2 border-cream/80" />
        </div>

        <div className="a1-meta absolute left-[var(--gutter)] top-[8%] z-20 max-w-[30%]">
          <p className="eyebrow text-cream/95">Los Baños, Laguna · Since January 1996</p>
          <p className="mt-2 text-[0.9375rem] text-cream/95">30th year of chocolate cakes for birthdays, graduations and pasalubong.</p>
        </div>

        <div className="a1-text absolute bottom-[7%] left-[var(--gutter)] z-20 w-[50%]">
          <MaskLines as="h1" id="a1-title" lines={HEADLINE} className="display h-xl" />
          <div className="a1-meta mt-7 flex flex-wrap items-center gap-3">
            <Link href="/shop" className="btn btn-cream">Order for pickup</Link>
            <Link href="/our-story" className="btn btn-line text-cream">Read our story</Link>
          </div>
        </div>

        {/* Portrait state (revealed by the timeline) */}
        <div className="a1-m a1-m1 absolute z-20 overflow-hidden" style={{ top: "7%", right: "var(--gutter)", width: "19%", aspectRatio: "4 / 5" }}>
          <Photo id="macro-frosting" sizes="22vw" compact />
        </div>
        <div className="a1-m a1-m2 absolute z-30 overflow-hidden shadow-[0_18px_40px_rgb(36_20_15/0.25)]" style={{ top: "22%", right: "calc(var(--gutter) + 15%)", width: "12.5%", aspectRatio: "4 / 5" }}>
          <Photo id="macro-icing-flower" sizes="15vw" compact />
        </div>
        <div className="a1-ptext absolute bottom-[7%] right-[var(--gutter)] z-20 w-[40%] text-choc">
          <p className="eyebrow mb-4 text-red">The cake</p>
          <MaskLines lines={PORTRAIT} className="display h-md" />
          <p className="mt-5 max-w-[42ch] text-[0.9375rem] text-choc/80">
            Chocolate frosting and piped icing, made for the table at home.
          </p>
        </div>
      </section>

      {/* ---------- Mobile opening ---------- */}
      <section aria-labelledby="a1m-title" className="a1m-hero on-red bg-red pb-10 pt-3 text-cream lg:hidden">
        <div className="a1m-frame relative h-[50svh] min-h-[320px] overflow-hidden">
          <div className="a1m-frame-inner absolute inset-0">
            <Photo id="hero-box-cake" sizes="100vw" priority tone="dark" position="50% 40%" />
          </div>
        </div>
        <div className="a1m-copy px-[var(--gutter)] pt-6">
          <p className="eyebrow text-cream/95">Los Baños, Laguna · Since 1996</p>
          <MaskLines as="h1" id="a1m-title" lines={HEADLINE} className="display mt-3 text-[2.75rem]" />
          <div className="mt-6 flex gap-3">
            <Link href="/shop" className="btn btn-cream">Order for pickup</Link>
            <Link href="/our-story" className="btn btn-line text-cream">Our story</Link>
          </div>
        </div>
      </section>

      {/* ---------- Mobile portrait (also the reduced-motion desktop portrait) ---------- */}
      <section aria-labelledby="a1p-title" className="a1p a1p-static relative h-[210svh] bg-cream">
        <div className="sticky top-[var(--header-h)] h-[calc(100svh-var(--header-h))] overflow-hidden">
          <div className="relative mx-auto h-full max-w-[1440px] lg:grid lg:grid-cols-12 lg:gap-6 lg:px-[var(--gutter)] lg:py-[6vh]">
            <div className="a1p-cake relative h-[58%] overflow-hidden lg:col-span-7 lg:h-full">
              <div className="a1p-cake-inner absolute inset-0">
                <Photo id="cake-full" sizes="(min-width: 1024px) 58vw, 100vw" />
              </div>
              <div className="a1p-m1 absolute bottom-0 right-0 h-[46%] w-[56%] overflow-hidden border-l-4 border-t-4 border-cream lg:hidden">
                <Photo id="macro-frosting" sizes="56vw" compact />
              </div>
              <div className="a1p-m2 absolute bottom-0 left-0 h-[34%] w-[40%] overflow-hidden border-r-4 border-t-4 border-cream lg:hidden">
                <Photo id="macro-icing-flower" sizes="40vw" compact />
              </div>
            </div>
            <div className="a1p-text px-[var(--gutter)] pt-6 text-choc lg:col-span-5 lg:flex lg:flex-col lg:justify-end lg:px-0">
              <div className="mb-6 hidden gap-4 lg:grid lg:grid-cols-2">
                <div className="relative aspect-[4/5] overflow-hidden"><Photo id="macro-frosting" sizes="20vw" compact /></div>
                <div className="relative aspect-[4/5] overflow-hidden"><Photo id="macro-icing-flower" sizes="20vw" compact /></div>
              </div>
              <p className="eyebrow mb-3 text-red">The cake</p>
              <MaskLines id="a1p-title" lines={PORTRAIT} className="display text-[2rem] leading-[1.05] lg:h-md" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
