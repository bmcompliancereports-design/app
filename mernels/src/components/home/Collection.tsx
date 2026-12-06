"use client";

import Link from "next/link";
import { Photo } from "../Photo";
import { MaskLines } from "./MaskLines";
import { useScene, gsap } from "@/lib/motion";
import { peso } from "@/lib/money";

export type CollectionItem = { id: string; name: string; assetId: string; fromCents: number; occasions: string[] };

const EDITORIAL: Record<string, { lines: string[]; body: string }> = {
  "chocolate-heart": { lines: ["The heart-shaped", "chocolate cake."], body: "For birthdays, anniversaries and the trip home." },
  "chocolate-round": { lines: ["Round, for", "a full table."], body: "Chocolate cake for family gatherings and pasalubong." },
  celebration: { lines: ["Decorated for", "the occasion."], body: "Piped icing and a greeting for birthdays and graduations." },
};

/**
 * Act 5. The founders' red-box marker becomes this section's red field: a
 * curtain opens from a box-sized aperture to full width, then each product
 * opens through its own aperture with counter-scaled photography.
 */
export function Collection({ items }: { items: CollectionItem[] }) {
  const ref = useScene<HTMLElement>((q, mq, root) => {
    if (mq.reduce) return;
    gsap.fromTo(
      q(".cl-curtain"),
      { clipPath: "inset(0% 47% 92% 47%)" },
      { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.inOut", scrollTrigger: { trigger: root, start: "top 95%", end: "top 25%", scrub: 0.5 } },
    );
    q(".cl-item").forEach((el, i) => {
      const frame = el.querySelector(".cl-frame")!;
      const inner = el.querySelector(".cl-inner")!;
      const side = i % 2 === 0 ? 1 : -1;
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 85%", end: "center 55%", scrub: 0.5 } });
      tl.fromTo(frame, { clipPath: "inset(14% 26% 14% 26%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.out" }, 0)
        .fromTo(inner, { scale: 1.2 }, { scale: 1, ease: "power2.out" }, 0)
        .fromTo(el.querySelector(".cl-text"), { x: 40 * side }, { x: 0, ease: "power2.out" }, 0.15)
        .fromTo(el.querySelectorAll(".cl-text [data-line]"), { yPercent: 110 }, { yPercent: 0, stagger: 0.08, ease: "power3.out" }, 0.2);
      // Foreground / background counter-motion through the rest of the scroll.
      if (mq.desktop) {
        gsap.fromTo(inner, { yPercent: -4 }, { yPercent: 4, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
        gsap.fromTo(el.querySelector(".cl-text"), { yPercent: 12 }, { yPercent: -12, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
      }
    });
  });

  return (
    <section ref={ref} id="collection" aria-labelledby="cl-title" className="relative bg-cream">
      <div className="cl-curtain on-red bg-red pb-24 pt-24 text-cream md:pb-36 md:pt-32">
        <div className="grid-12">
          <div className="col-span-12 md:col-span-6">
            <p className="eyebrow text-cream/75">The collection</p>
            <h2 id="cl-title" className="display h-lg mt-4">Chocolate cakes, in three forms.</h2>
          </div>
        </div>
        <div className="mt-14 space-y-20 md:mt-24 md:space-y-36">
          {items.map((p, i) => {
            const e = EDITORIAL[p.id] ?? { lines: [p.name], body: "" };
            const flip = i % 2 === 1;
            return (
              <article key={p.id} className="cl-item grid-12 items-end gap-y-6">
                <div className={`col-span-12 md:col-span-8 ${flip ? "md:order-2 md:col-start-5" : ""}`}>
                  <div className="cl-frame relative aspect-square overflow-hidden md:aspect-[4/3]">
                    <div className="cl-inner absolute inset-0">
                      <Photo id={p.assetId} sizes="(min-width: 768px) 66vw, 100vw" tone="dark" />
                    </div>
                  </div>
                </div>
                <div className={`cl-text col-span-12 md:col-span-4 ${flip ? "md:order-1 md:col-start-1 md:row-start-1" : ""}`}>
                  <p className="eyebrow text-cream/70">{String(i + 1).padStart(2, "0")} · {p.name}</p>
                  <MaskLines as="h3" lines={e.lines} className="display h-md mt-3" />
                  <p className="mt-4 max-w-[36ch] text-cream/80">{e.body}</p>
                  <p className="mt-4 text-[0.875rem] text-cream/70">From {peso(p.fromCents)} <span className="opacity-80">(demo price)</span></p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <a href={`/?product=${p.id}#configure`} data-pick={p.id} className="btn btn-cream">Choose this cake</a>
                    <Link href={`/shop/${p.id}`} className="btn btn-line text-cream">Details</Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
