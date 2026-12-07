import { useLayoutEffect, useRef } from "react";
import { placeAssets } from "../assets/images";
import { MakilingLine, MaskLines } from "../components/ui";
import { gsap, useMode } from "../lib/motion";

export default function Place() {
  const root = useRef<HTMLElement>(null);
  const mode = useMode();
  const scrub = mode === "desktop";
  const { makiling, plate, elevation } = placeAssets;

  useLayoutEffect(() => {
    if (mode === "static" || !root.current) return;
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root);
      // A. match cut: the Makiling photograph opens through the same circular aperture the macro used
      gsap.set(q(".mk-mask"), { clipPath: "circle(0% at 52% 44%)" });
      gsap.to(q(".mk-mask"), { clipPath: "circle(145% at 52% 44%)", ease: "power2.inOut", scrollTrigger: { trigger: q(".mk")[0], start: "top 92%", end: "top 15%", scrub: scrub ? true : 0.4 } });
      if (scrub) {
        gsap.fromTo(q(".mk-img"), { scale: 1.25, yPercent: 6 }, { scale: 1.02, yPercent: -4, ease: "none", scrollTrigger: { trigger: q(".mk")[0], start: "top bottom", end: "bottom top", scrub: 0.6 } });
        gsap.fromTo(q(".mk-card"), { y: 70 }, { y: -50, ease: "none", scrollTrigger: { trigger: q(".mk")[0], start: "top bottom", end: "bottom top", scrub: 0.6 } });
      } else {
        gsap.fromTo(q(".mk-img"), { scale: 1.12 }, { scale: 1, duration: 1.4, ease: "power2.out", scrollTrigger: { trigger: q(".mk")[0], start: "top 80%", once: true } });
        gsap.fromTo(q(".mk-card"), { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.52, ease: "power3.out", scrollTrigger: { trigger: q(".mk-card")[0], start: "top 88%", once: true } });
      }
      gsap.fromTo(q(".mk-note"), { x: 40, opacity: 0 }, { x: 0, opacity: 1, ease: "power2.out", scrollTrigger: { trigger: q(".mk")[0], start: "top 40%", end: "top 5%", scrub: scrub ? true : 0.3 } });

      // B. the aerial plate opens like the box lid: a framed aperture with image drift
      gsap.set(q(".plate-frame"), { clipPath: "inset(10% 8% 10% 8%)" });
      gsap.to(q(".plate-frame"), { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.inOut", scrollTrigger: { trigger: q(".plate")[0], start: "top 88%", end: "top 30%", scrub: scrub ? true : 0.4 } });
      gsap.fromTo(q(".plate-img"), { scale: 1.14 }, { scale: 1, ease: "none", scrollTrigger: { trigger: q(".plate")[0], start: "top 90%", end: "bottom 40%", scrub: scrub ? 0.6 : 0.4 } });

      // C. field notes: map wipes up, caption follows
      gsap.set(q(".map-frame"), { clipPath: "inset(100% 0% 0% 0%)" });
      gsap.to(q(".map-frame"), { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "expo.out", scrollTrigger: { trigger: q(".fnotes")[0], start: "top 80%", once: true } });
      gsap.fromTo(q(".field-copy > *"), { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65, ease: "power3.out", stagger: 0.09, scrollTrigger: { trigger: q(".fnotes")[0], start: "top 75%", once: true } });
    }, root);
    return () => ctx.revert();
  }, [mode, scrub]);

  return (
    <section ref={root} id="los-banos" className="relative overflow-hidden bg-choc" aria-label="Los Baños">
      {/* A. Makiling */}
      <div className="mk on-dark relative md:min-h-[120vh]">
        <div className="mk-mask relative aspect-[4/5] w-full overflow-hidden md:absolute md:inset-0 md:aspect-auto" style={{ clipPath: "inset(0% 0% 0% 0%)" }}>
          <img className="mk-img absolute inset-0 h-full w-full object-cover" src={makiling.src} alt={makiling.alt} width={makiling.width} height={makiling.height} loading="lazy" decoding="async" style={{ objectPosition: "50% 38%" }} />
        </div>

        <div className="pointer-events-none absolute inset-x-0 top-[24%] z-10 md:top-[20%]">
          <MakilingLine draw className="h-24 w-full md:h-44" color="#FAF5EE" strokeWidth={2.5} triggerStart="top 70%" triggerEnd="top 10%" />
        </div>
        <div className="mk-note mono absolute right-[var(--gutter)] top-[calc(24%+5.4rem)] z-10 text-right text-cream md:top-[calc(20%+10.5rem)]">
          <p>Los Baños, Laguna</p>
          <p className="opacity-85">≈ 14.17° N, 121.24° E</p>
          <p className="mt-1 normal-case tracking-normal opacity-85">Ridgeline drawn schematically</p>
        </div>

        <div className="mk-card relative z-10 bg-cream px-[var(--gutter)] py-10 text-choc md:absolute md:bottom-[9vh] md:left-[var(--gutter)] md:w-[41vw] md:max-w-[40rem] md:px-12 md:py-12">
          <p className="eyebrow mb-5 text-heritage">02 · Los Baños, Laguna</p>
          <MaskLines lines={["Opened on", "The Grove Ave.", "in January 1996."]} className="text-[clamp(2.1rem,3.5vw,3.7rem)]" />
          <div className="mt-6 space-y-4 text-[1.02rem]">
            <p>Mer-Nel's Cake House began in Los Baños, Laguna, in January 1996.</p>
            <p>Merle and Nelson Balicao both had food-service experience before they opened. Published accounts differ on where each of them worked.</p>
            <p>Los Baños is also where Merle's cafeteria years at the University of the Philippines began, according to Philstar.</p>
          </div>
          <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-choc pt-5">
            <div><dt className="mono text-heritage">Founded</dt><dd className="mt-1 font-display text-2xl">1996</dd></div>
            <div><dt className="mono text-heritage">Town</dt><dd className="mt-1 font-display text-2xl">Los Baños</dd></div>
            <div><dt className="mono text-heritage">Years</dt><dd className="mt-1 font-display text-2xl">30</dd></div>
          </dl>
        </div>
      </div>

      {/* B + C on cream */}
      <div className="bg-cream px-[var(--gutter)] pb-24 pt-20 text-choc md:pb-36 md:pt-32">
        <div className="mx-auto max-w-[1500px]">
          <div className="plate">
            <div className="rule-t grid gap-3 pt-4 md:grid-cols-12 md:gap-8">
              <p className="eyebrow text-heritage md:col-span-3">Plate · The shore</p>
              <p className="mono text-choc/75 md:col-span-6">Los Baños on Laguna de Bay</p>
            </div>
            <figure className="mt-6">
              <div className="plate-frame relative aspect-[2576/1446] w-full overflow-hidden bg-choc">
                <img className="plate-img absolute inset-0 h-full w-full object-cover" src={plate.src} alt={plate.alt} width={plate.width} height={plate.height} loading="lazy" decoding="async" />
              </div>
              <figcaption className="mono mt-3 max-w-[60rem] text-[0.66rem] leading-relaxed text-choc/70">
                Supplied aerial image. The title lettering is part of the supplied artwork, including its "famous original chocolate cake of Laguna" line, which is not a claim this concept verifies. Location, rights and wording to be confirmed with Mer-Nel's before public use.
              </figcaption>
            </figure>
          </div>

          <div className="fnotes mt-24 grid gap-10 md:mt-36 md:grid-cols-12 md:gap-12">
            <div className="md:col-span-7">
              <div className="map-frame relative bg-cream-deep p-3 md:p-4">
                <img src={elevation.src} alt={elevation.alt} width={elevation.width} height={elevation.height} loading="lazy" decoding="async" className="h-auto w-full" />
              </div>
              <p className="mono mt-3 text-[0.66rem] leading-relaxed text-choc/70">
                Figure · Mt. Makiling Forest Reserve elevation map. Source: Makiling Center for Mountain Ecosystems, College of Forestry and Natural Resources, University of the Philippines Los Baños (credit as printed on the supplied map). Attribution kept; permission for commercial use to be confirmed.
              </p>
            </div>
            <div className="field-copy md:col-span-4 md:col-start-9 md:pt-8">
              <p className="eyebrow text-heritage">Field notes</p>
              <h3 className="mt-4 text-[clamp(1.9rem,2.9vw,3rem)]">The mountain behind the town.</h3>
              <p className="mt-5 text-[1.02rem]">The map shows the reserve boundary, its stream lines and elevation contours, with a small inset locating the reserve in relation to Metro Manila. The ridgeline drawn over the photograph above is schematic, not taken from this map.</p>
              <p className="mono mt-6 border-t border-[var(--rule)] pt-4 text-choc/75">No markers have been added to this map. Mer-Nel's locations are shown only once branch details are confirmed.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
