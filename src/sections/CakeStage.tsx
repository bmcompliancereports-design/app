import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { photos, reelAsset } from "../assets/images";
import { gsap, onLoaderDone, ScrollTrigger, useMode } from "../lib/motion";
import BoxReel, { type ReelHandle } from "./BoxReel";

/** Feature points on the supplied macro photograph, in % of the image. Descriptive only. */
const HOTSPOTS = [
  { n: "01", x: 52, y: 17, label: "Dark chocolate glaze" },
  { n: "02", x: 60, y: 47, label: "Piped roses" },
  { n: "03", x: 56, y: 70, label: "Scalloped pink and white edge" },
];

function HeroText({ className = "", mobile = false }: { className?: string; mobile?: boolean }) {
  return (
    <div className={className}>
      <p className="mono h-fade mb-6 text-choc/80">Mer-Nel's Cake House · Los Baños, Laguna · Est. 1996</p>
      <h1
        className={`font-display font-normal leading-[0.9] tracking-[-0.045em] ${mobile ? "text-[clamp(2.9rem,14vw,4.8rem)]" : "text-[clamp(3rem,6.3vw,7.2rem)]"}`}
        aria-label="Chocolate cake, carried home in a red box."
      >
        <span className="mask-line" aria-hidden="true"><span className="h-line"><span className="h-out block">Chocolate cake,</span></span></span>
        <span className="mask-line" aria-hidden="true"><span className="h-line"><span className="h-out block">carried home</span></span></span>
        <span className="mask-line" aria-hidden="true"><span className="h-line"><span className="h-out block">in a <em className="text-heritage">red box.</em></span></span></span>
      </h1>
      <p className="h-fade mt-7 max-w-[34rem] text-[1.05rem] text-choc/90">
        Baked in Los Baños, Laguna, since January 1996. 2026 marks thirty years since Merle and Nelson Balicao opened the cake house.
      </p>
      <div className="h-fade mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
        <Link to="/order" className="btn btn-red">Order for pickup</Link>
        <Link to={{ pathname: "/", hash: "collection" }} className="mono link-rule">See all 21 cakes</Link>
      </div>
    </div>
  );
}

function Stamp({ className = "" }: { className?: string }) {
  return (
    <div className={`h-stamp mono border border-current px-3 py-2 text-center text-[0.68rem] leading-[1.35] ${className}`} style={{ transformOrigin: "50% 50%" }} aria-hidden="true">
      Est. 1996<br />Los Baños
    </div>
  );
}

function MacroFigure({ className = "", outOfFlowCaption = false }: { className?: string; outOfFlowCaption?: boolean }) {
  const p = photos.hiMacro;
  return (
    <figure className={className}>
      <div className="macro-frame relative aspect-[640/852] w-full overflow-hidden bg-choc-soft">
        <img src={p.src} alt={p.alt} width={p.width} height={p.height} loading="lazy" decoding="async" className="macro-img h-full w-full object-cover" />
        {HOTSPOTS.map((h) => (
          <span key={h.n} className="hot mono absolute flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-cream bg-choc/80 text-[0.6rem] text-cream" style={{ left: `${h.x}%`, top: `${h.y}%` }}>
            {h.n}
          </span>
        ))}
      </div>
      <figcaption className={`mono text-[0.66rem] text-cream ${outOfFlowCaption ? "absolute left-0 top-full mt-3" : "mt-3"}`}>Heart cake detail · supplied photograph</figcaption>
    </figure>
  );
}

function Legend({ className = "" }: { className?: string }) {
  return (
    <div className={className}>
      <p className="mono leg mb-5 text-foil">The signature · chocolate</p>
      <h2 className="font-display text-[clamp(2.3rem,4.6vw,5rem)] font-normal leading-[0.94] tracking-[-0.035em]" aria-label="Dark glaze, piped roses, a scalloped edge.">
        <span className="mask-line" aria-hidden="true"><span className="leg-line">Dark glaze,</span></span>
        <span className="mask-line" aria-hidden="true"><span className="leg-line">piped roses,</span></span>
        <span className="mask-line" aria-hidden="true"><span className="leg-line">a scalloped edge.</span></span>
      </h2>
      <ol className="mt-8 max-w-[26rem]">
        {HOTSPOTS.map((h) => (
          <li key={h.n} className="leg border-t border-cream/25 py-3 last:border-b">
            <span className="mono flex items-baseline justify-between gap-6"><span>{h.label}</span><span className="text-cream/60">{h.n}</span></span>
          </li>
        ))}
      </ol>
      <p className="leg mt-6 max-w-[28rem] text-[0.98rem] text-cream/85">
        What you see is the cake as photographed: no recipe claims, no invented ingredients. Sizes and prices are in the shop.
      </p>
      <div className="leg mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
        <Link to={{ pathname: "/", hash: "collection" }} className="btn btn-cream">Explore the cakes</Link>
        <Link to="/shop" className="mono link-rule">Open the shop</Link>
      </div>
    </div>
  );
}

/* ───────────────────────── Desktop: pinned, scrubbed scene ───────────────────────── */
function DesktopStage() {
  const root = useRef<HTMLElement>(null);
  const reel = useRef<ReelHandle>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root);
      const proxy = { t: 0 };
      const zoomEl = q(".reel-zoom")[0];

      // initial states
      gsap.set(q(".h-line"), { yPercent: 138 });
      gsap.set(q(".h-fade"), { opacity: 0, y: 16 });
      gsap.set(q(".h-stamp"), { opacity: 0, rotate: -4 });
      gsap.set(q(".leg-line"), { yPercent: 138 });
      gsap.set(q(".leg"), { opacity: 0, y: 14 });
      gsap.set(q(".hot"), { scale: 0, opacity: 0 });
      gsap.set(q(".choc-layer"), { opacity: 0 });
      gsap.set(q(".macro-frame"), { clipPath: "circle(0% at 50% 50%)" });
      gsap.set(q(".macro-img"), { scale: 1.12 });
      gsap.set(q(".red-half, .red-field"), { clipPath: "inset(0% 0% 0% 100%)" });
      gsap.set(zoomEl, { transformOrigin: "50% 62%" });
      gsap.set(q(".stage-in"), { clipPath: "inset(8% 0% 0% 0%)", scale: 1.06, opacity: 0 });

      // entrance, as the loader clears (MOTION_SPEC 3.2)
      let entrance: gsap.core.Timeline | undefined;
      const stop = onLoaderDone(() => {
        const e = (entrance = gsap.timeline());
        e.to(q(".red-half"), { clipPath: "inset(0% 0% 0% 52%)", duration: 0.9, ease: "expo.out" }, 0);
        e.to(q(".stage-in"), { clipPath: "inset(0% 0% 0% 0%)", scale: 1, opacity: 1, duration: 0.9, ease: "expo.out" }, 0.05);
        e.to(q(".h-line"), { yPercent: 0, duration: 0.65, ease: "power3.out", stagger: 0.08 }, 0.05);
        e.to(q(".h-fade"), { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.09 }, 0.23);
        e.to(q(".h-stamp"), { opacity: 1, rotate: 0, duration: 0.55, ease: "power3.out" }, 0.33);
      });

      // scrubbed story: open box > dolly into cake > macro with legend (pin 340%)
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: root.current, start: "top top", end: "+=340%", pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true },
      });
      // A. the box opens (video time 0 to 4.90 s), headline steps away, red floods the stage
      tl.to(proxy, { t: reelAsset.openTime, duration: 0.34, onUpdate: () => reel.current?.seek(proxy.t) }, 0);
      // the scroll timeline never touches the properties the entrance animates: it drives separate layers
      tl.fromTo(q(".red-field"), { clipPath: "inset(0% 0% 0% 52%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.26, ease: "power2.inOut", immediateRender: false }, 0.02);
      tl.to(q(".h-out"), { yPercent: -138, duration: 0.14, ease: "power2.in", stagger: 0.02, immediateRender: false }, 0.05);
      tl.to(q(".hero-copy, .stamp-wrap"), { opacity: 0, duration: 0.1, immediateRender: false }, 0.03);
      tl.to(q(".scroll-cue"), { opacity: 0, y: -18, duration: 0.1, immediateRender: false }, 0.03);
      tl.to(q(".reel-zoom"), { scale: 1.1, duration: 0.34 }, 0);
      tl.to(q(".progress"), { scaleX: 1, duration: 1 }, 0);
      // B. chocolate takes the stage; the camera dollies into the cake
      tl.to(q(".choc-layer"), { opacity: 1, duration: 0.14, ease: "power1.inOut" }, 0.28);
      tl.to(q(".reel-zoom"), { scale: 2.4, duration: 0.27, ease: "power2.inOut" }, 0.34);
      tl.to(q(".reel-zoom"), { opacity: 0, duration: 0.07 }, 0.6);
      // C. match cut: the macro photograph opens through a circular aperture at the same focal point
      tl.to(q(".macro-frame"), { clipPath: "circle(82% at 50% 50%)", duration: 0.2, ease: "power2.inOut" }, 0.5);
      tl.to(q(".macro-img"), { scale: 1, duration: 0.4, ease: "power1.out" }, 0.5);
      tl.to(q(".leg-line"), { yPercent: 0, duration: 0.12, ease: "power3.out", stagger: 0.03 }, 0.66);
      tl.to(q(".leg"), { opacity: 1, y: 0, duration: 0.1, stagger: 0.025 }, 0.7);
      tl.to(q(".hot"), { scale: 1, opacity: 1, duration: 0.06, ease: "back.out(1.4)", stagger: 0.03 }, 0.78);
      tl.to({}, { duration: 0.16 }, 0.84); // hold: reading time before the hand-off
      return () => { stop(); entrance?.kill(); };
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="top" aria-label="Mer-Nel's red box opening" className="hero-unbox-section relative h-screen min-h-[640px] overflow-hidden bg-cream">
      {/* layers */}
      <div className="red-half on-red absolute inset-0 bg-heritage" aria-hidden="true" />
      <div className="red-field on-red absolute inset-0 bg-heritage" aria-hidden="true" />
      <div className="choc-layer on-dark absolute inset-0 bg-choc" aria-hidden="true" />

      {/* hero copy (cream surface, left) */}
      <HeroText className="hero-copy absolute left-[var(--gutter)] top-[calc(50%+44px)] z-10 w-[min(46vw,58rem)] -translate-y-1/2" />
      <div className="stamp-wrap absolute left-[calc(52vw+1.5rem)] top-[124px] z-10 text-cream"><Stamp /></div>

      {/* right region: box reel, then macro photograph, share one focal point */}
      <div className="absolute inset-y-0 right-0 flex w-[48vw] items-center justify-center pb-6 pt-[88px]">
        <div className="stage-in relative flex items-center justify-center" style={{ willChange: "transform, clip-path" }}>
          <BoxReel ref={reel} className="reel-zoom h-[min(70vh,680px)]" />
        </div>
        <MacroFigure outOfFlowCaption className="on-dark absolute w-[calc(min(70vh,680px)*0.7512)] text-cream" />
      </div>

      {/* chapter legend (appears on chocolate, left) */}
      <Legend className="on-dark absolute left-[var(--gutter)] top-[calc(50%+44px)] z-10 w-[min(42vw,46rem)] -translate-y-1/2 text-cream" />

      {/* scroll cue + progress rule */}
      <div className="scroll-cue absolute bottom-6 left-[var(--gutter)] z-10 flex items-center gap-4 text-cream">
        <span className="mono">Scroll to open the box</span>
      </div>
      <div className="absolute inset-x-0 bottom-0 z-20 h-[3px] bg-choc/15" aria-hidden="true">
        <div className="progress h-full origin-left bg-foil" style={{ transform: "scaleX(0)" }} />
      </div>
    </section>
  );
}

/* ───────────────────────── Mobile + reduced motion: unpinned ───────────────────────── */
function FlowStage({ animate }: { animate: boolean }) {
  const root = useRef<HTMLElement>(null);
  const reel = useRef<ReelHandle>(null);

  useLayoutEffect(() => {
    if (!animate) return;
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root);
      gsap.set(q(".h-line"), { yPercent: 138 });
      gsap.set(q(".h-fade"), { opacity: 0, y: 14 });
      gsap.set(q(".h-stamp"), { opacity: 0, rotate: -4 });
      let entrance: gsap.core.Timeline | undefined;
      const stop = onLoaderDone(() => {
        const e = (entrance = gsap.timeline());
        e.to(q(".h-line"), { yPercent: 0, duration: 0.52, ease: "power3.out", stagger: 0.07 }, 0);
        e.to(q(".h-fade"), { opacity: 1, y: 0, duration: 0.5, ease: "power3.out", stagger: 0.08 }, 0.2);
        e.to(q(".h-stamp"), { opacity: 1, rotate: 0, duration: 0.45, ease: "power3.out" }, 0.3);
      });
      // Pattern B: play the box open once when it is 40% in view, hold on the open frame
      ScrollTrigger.create({ trigger: q(".reel-wrap")[0], start: "top 60%", once: true, onEnter: () => reel.current?.playOnce() });

      // macro scene: one-shot reveals (no scrubbed parallax on touch)
      gsap.set(q(".macro-frame"), { clipPath: "circle(0% at 50% 50%)" });
      gsap.set(q(".leg-line"), { yPercent: 138 });
      gsap.set(q(".leg"), { opacity: 0, y: 14 });
      gsap.set(q(".hot"), { scale: 0, opacity: 0 });
      const m = gsap.timeline({ scrollTrigger: { trigger: q(".macro-block")[0], start: "top 70%", once: true } });
      m.to(q(".macro-frame"), { clipPath: "circle(82% at 50% 50%)", duration: 0.9, ease: "power3.inOut" }, 0);
      m.fromTo(q(".macro-img"), { scale: 1.12 }, { scale: 1, duration: 1.1, ease: "power2.out" }, 0);
      m.to(q(".leg-line"), { yPercent: 0, duration: 0.6, ease: "power3.out", stagger: 0.07 }, 0.35);
      m.to(q(".leg"), { opacity: 1, y: 0, duration: 0.5, ease: "power3.out", stagger: 0.06 }, 0.55);
      m.to(q(".hot"), { scale: 1, opacity: 1, duration: 0.35, ease: "back.out(1.4)", stagger: 0.08 }, 0.9);
      return () => { stop(); entrance?.kill(); };
    }, root);
    return () => ctx.revert();
  }, [animate]);

  return (
    <section ref={root} id="top" aria-label="Mer-Nel's red box opening" className="bg-cream">
      <div className="px-[var(--gutter)] pb-14 pt-[112px] md:grid md:min-h-[90vh] md:grid-cols-12 md:items-center md:gap-8 md:pb-20">
        <div className="md:col-span-7">
          <HeroText mobile />
          <Stamp className="mt-8 inline-block text-heritage" />
        </div>
        <div className="reel-wrap relative mt-12 flex justify-center bg-heritage py-10 md:col-span-5 md:mt-0">
          <BoxReel ref={reel} still={!animate} className="h-[min(58svh,520px)]" />
        </div>
      </div>
      <div className="macro-block on-dark bg-choc px-[var(--gutter)] py-16 text-cream md:py-24">
        <div className="mx-auto grid max-w-[1400px] gap-12 md:grid-cols-12 md:items-center md:gap-10">
          <Legend className="order-2 md:order-1 md:col-span-6" />
          <MacroFigure className="order-1 mx-auto w-full max-w-[26rem] md:order-2 md:col-span-5 md:col-start-8 md:max-w-none" />
        </div>
      </div>
    </section>
  );
}

export default function CakeStage() {
  const mode = useMode();
  if (mode === "desktop") return <DesktopStage />;
  return <FlowStage animate={mode === "mobile"} />;
}
