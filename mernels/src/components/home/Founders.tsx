"use client";

import Link from "next/link";
import { Photo } from "../Photo";
import { MaskLines } from "./MaskLines";
import { BoxMark, IcingFlower } from "../motifs";
import { useScene, gsap } from "@/lib/motion";
import { TIMELINE } from "@/content/timeline";



/** Act 4. Sticky portrait; the timeline spine draws with scroll and flower markers bloom at each verified fact. */
export function Founders() {
  const ref = useScene<HTMLElement>((q, mq) => {
    if (mq.reduce) return;
    gsap.from(q(".fd-head [data-line]"), {
      yPercent: 110,
      stagger: 0.07,
      duration: 0.9,
      ease: "power3.out",
      scrollTrigger: { trigger: q(".fd-head")[0], start: "top 80%" },
    });
    gsap.fromTo(
      q(".fd-portrait"),
      { clipPath: "inset(0% 0% 100% 0%)" },
      { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.out", scrollTrigger: { trigger: q(".fd-portrait")[0], start: "top 85%", end: "top 30%", scrub: 0.5 } },
    );
    gsap.fromTo(
      q(".fd-portrait-inner"),
      { scale: 1.12 },
      { scale: 1, ease: "none", scrollTrigger: { trigger: q(".fd-portrait")[0], start: "top 85%", end: "bottom top", scrub: true } },
    );
    gsap.fromTo(
      q(".fd-spine"),
      { scaleY: 0 },
      { scaleY: 1, ease: "none", scrollTrigger: { trigger: q(".fd-list")[0], start: "top 70%", end: "bottom 60%", scrub: 0.4 } },
    );
    q(".fd-item").forEach((el) => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 72%", end: "top 45%", scrub: 0.4 } });
      tl.fromTo(el.querySelector(".fd-flower"), { scale: 0.2, rotate: -60, autoAlpha: 0 }, { scale: 1, rotate: 0, autoAlpha: 1, ease: "back.out(2)" }, 0)
        .fromTo(el.querySelector(".fd-body"), { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, ease: "power2.out" }, 0.1);
    });
    // Bridge: the red-box marker grows as the collection approaches.
    gsap.fromTo(
      q(".fd-box"),
      { scale: 1 },
      { scale: 3.2, rotate: 0, ease: "power2.in", scrollTrigger: { trigger: q(".fd-box")[0], start: "top 75%", end: "top 20%", scrub: 0.4 } },
    );
  });

  return (
    <section ref={ref} id="founders" aria-labelledby="fd-title" className="relative bg-cream pb-24 pt-20 md:pb-32 md:pt-32">
      <div className="grid-12 gap-y-12">
        <div className="col-span-12 md:col-span-5">
          <div className="md:sticky md:top-[calc(var(--header-h)+5vh)]">
            <div className="fd-portrait relative aspect-[3/4] overflow-hidden">
              <div className="fd-portrait-inner absolute inset-0">
                <Photo id="founders-portrait" sizes="(min-width: 768px) 40vw, 100vw" />
              </div>
            </div>
            <p className="mt-3 text-[0.8125rem] text-choc/70">Merle Mendoza Balicao and Nelson Balicao, founders.</p>
          </div>
        </div>

        <div className="col-span-12 md:col-span-6 md:col-start-7">
          <div className="fd-head">
            <p className="eyebrow text-red">The founders</p>
            <MaskLines
              id="fd-title"
              lines={["Merle and Nelson", "started in 1996 with", "the goal of three", "cake orders a day."]}
              className="display h-lg mt-4 text-choc"
            />
            <p className="measure mt-7 text-choc/85">
              Merle Mendoza Balicao and Nelson Balicao both worked in food service before they opened their own cake house in Los Baños.
            </p>
          </div>

          <ol className="fd-list relative mt-14 md:mt-20">
            <span aria-hidden className="fd-spine absolute bottom-6 left-[15px] top-2 w-px origin-top bg-choc/25" />
            {TIMELINE.map((t) => (
              <li key={t.when} className="fd-item relative grid grid-cols-[32px_1fr] gap-5 pb-12 last:pb-6">
                <IcingFlower className="fd-flower relative z-10 h-8 w-8 rounded-full bg-cream text-red" />
                <div className="fd-body">
                  <p className="display text-[1.5rem] text-choc">{t.when}</p>
                  <p className="mt-1 max-w-[44ch] text-choc/80">{t.what}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex items-center gap-6">
            <BoxMark className="fd-box h-10 w-8 origin-center text-red" />
            <Link href="/our-story" className="btn btn-line text-choc">Read the full story</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
