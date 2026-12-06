"use client";

import Link from "next/link";
import { Photo } from "../Photo";
import { MaskLines } from "./MaskLines";
import { Configurator, type ConfigProduct } from "../Configurator";
import { AvailabilityChecker, type BranchLite } from "../AvailabilityChecker";
import { OrderDisclosure } from "../Disclosure";
import { MakilingLine } from "../motifs";
import { useScene, gsap } from "@/lib/motion";

/** Act 6. The red field of the collection recedes upward as the configurator's photograph slides in beneath it. */
export function ConfigureAct({ products }: { products: ConfigProduct[] }) {
  const ref = useScene<HTMLElement>((q, mq, root) => {
    if (mq.reduce) return;
    gsap.from(q(".cf-head [data-line]"), { yPercent: 110, stagger: 0.08, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: root, start: "top 70%" } });
    gsap.fromTo(
      q(".cf-body"),
      { clipPath: "inset(8% 0% 0% 0%)", y: 60 },
      { clipPath: "inset(0% 0% 0% 0%)", y: 0, ease: "power2.out", scrollTrigger: { trigger: root, start: "top 85%", end: "top 25%", scrub: 0.5 } },
    );
  });
  return (
    <section ref={ref} id="configure" aria-labelledby="cf-title" className="scroll-mt-[var(--header-h)] bg-cream px-[var(--gutter)] pb-24 pt-20 md:pb-32 md:pt-28">
      <div className="cf-head mb-12 grid gap-4 md:mb-16 md:grid-cols-12">
        <div className="md:col-span-7">
          <p className="eyebrow text-red">Make it yours</p>
          <MaskLines id="cf-title" lines={["Choose the cake,", "the size and the greeting."]} className="display h-lg mt-4 text-choc" />
        </div>
        <OrderDisclosure className="self-end md:col-span-4 md:col-start-9" />
      </div>
      <div className="cf-body">
        <Configurator products={products} />
      </div>
    </section>
  );
}

const STEPS = [
  { n: "01", t: "Choose a branch", d: "Los Baños, iMall Canlubang or Lipa in this demonstration." },
  { n: "02", t: "Pick a date and time", d: "Pickup windows show how many cakes each one can still take." },
  { n: "03", t: "Collect at the counter", d: "Bring your reference. In this demo, no payment is taken." },
];

/** Act 7. Steps draw along a single rule; the storefront opens through the box aperture. */
export function PickupAct({ branches, minDate, maxDate }: { branches: BranchLite[]; minDate: string; maxDate: string }) {
  const ref = useScene<HTMLElement>((q, mq, root) => {
    if (mq.reduce) return;
    const tl = gsap.timeline({ scrollTrigger: { trigger: root, start: "top 75%", end: "top 15%", scrub: 0.5 } });
    tl.fromTo(q(".pk-rule"), { scaleX: 0 }, { scaleX: 1, ease: "none", duration: 1 }, 0);
    q(".pk-step").forEach((el, i) => tl.fromTo(el, { y: 28, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.4, ease: "power2.out" }, 0.15 + i * 0.25));
    gsap.fromTo(
      q(".pk-photo"),
      { clipPath: "inset(30% 35% 30% 35%)" },
      { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.out", scrollTrigger: { trigger: q(".pk-photo")[0], start: "top 90%", end: "center 55%", scrub: 0.5 } },
    );
    gsap.fromTo(q(".pk-photo-inner"), { scale: 1.2 }, { scale: 1, ease: "none", scrollTrigger: { trigger: q(".pk-photo")[0], start: "top 90%", end: "bottom top", scrub: true } });
  });
  return (
    <section ref={ref} id="pickup" aria-labelledby="pk-title" className="on-dark scroll-mt-[var(--header-h)] bg-choc pb-24 pt-20 text-cream md:pb-32 md:pt-28">
      <div className="grid-12 gap-y-10">
        <div className="col-span-12 md:col-span-6">
          <p className="eyebrow text-cream/65">Pickup</p>
          <h2 id="pk-title" className="display h-lg mt-4">Order ahead, collect at the branch.</h2>
        </div>
        <ol className="relative col-span-12 grid gap-8 pt-8 md:grid-cols-3">
          <span aria-hidden className="pk-rule absolute left-0 right-0 top-0 h-px origin-left bg-cream/35" />
          {STEPS.map((s) => (
            <li key={s.n} className="pk-step">
              <p className="display text-[1.25rem] text-pink">{s.n}</p>
              <p className="display mt-2 text-[1.625rem]">{s.t}</p>
              <p className="mt-2 max-w-[34ch] text-cream/75">{s.d}</p>
            </li>
          ))}
        </ol>
        <div className="col-span-12 md:col-span-5">
          <div className="pk-photo relative aspect-[3/2] overflow-hidden">
            <div className="pk-photo-inner absolute inset-0">
              <Photo id="branch-storefront" sizes="(min-width: 768px) 40vw, 100vw" tone="dark" />
            </div>
          </div>
        </div>
        <div className="col-span-12 md:col-span-6 md:col-start-7">
          <h3 className="display text-[1.75rem]">Check pickup times</h3>
          <p className="mb-6 mt-2 text-cream/70">Live from the demo database. Choose a cake first, then check out with the time that suits you.</p>
          <AvailabilityChecker branches={branches} minDate={minDate} maxDate={maxDate} tone="dark" />
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/cart" className="btn btn-cream">Go to cart</Link>
            <Link href="/inquiry" className="btn btn-line text-cream">Ask about a custom order</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Act 8. The aperture closes back onto the box and cake: the opening, reversed. */
export function ClosingAct() {
  const ref = useScene<HTMLElement>((q, mq, root) => {
    if (mq.reduce) return;
    const tl = gsap.timeline({ scrollTrigger: { trigger: root, start: "top 80%", end: "bottom bottom", scrub: 0.5 } });
    tl.fromTo(
      q(".cs-frame"),
      { clipPath: "inset(0% 0% 0% 0%)" },
      { clipPath: mq.desktop ? "inset(8% 12% 8% 46%)" : "inset(4% 6% 30% 6%)", ease: "power2.inOut", duration: 1 },
      0,
    )
      .fromTo(q(".cs-inner"), { scale: 1 }, { scale: 1.08, ease: "none", duration: 1 }, 0)
      .from(q(".cs-copy [data-line]"), { yPercent: 110, stagger: 0.08, duration: 0.5, ease: "power3.out" }, 0.45)
      .from(q(".cs-cta"), { y: 20, autoAlpha: 0, duration: 0.3 }, 0.7);
  });
  return (
    <section ref={ref} aria-labelledby="cs-title" className="on-red relative h-[115svh] overflow-hidden bg-red text-cream lg:h-[130svh]">
      <div className="sticky top-[var(--header-h)] h-[calc(100svh-var(--header-h))] overflow-hidden">
        <div className="cs-frame absolute inset-0">
          <div className="cs-inner absolute inset-0">
            <Photo id="hero-box-cake" sizes="100vw" tone="dark" />
          </div>
        </div>
        <div className="cs-copy absolute bottom-[8%] left-[var(--gutter)] z-10 w-[88%] lg:bottom-[10%] lg:w-[40%]">
          <MaskLines id="cs-title" lines={["Take a Mer-Nel’s cake", "home from Los Baños."]} className="display h-lg" />
          <div className="cs-cta mt-7 flex flex-wrap gap-3">
            <Link href="/shop" className="btn btn-cream">Order for pickup</Link>
            <Link href="/our-story" className="btn btn-line text-cream">Our story</Link>
          </div>
        </div>
        <MakilingLine className="pointer-events-none absolute inset-x-0 bottom-0 h-16 w-full text-cream/40" />
      </div>
    </section>
  );
}
