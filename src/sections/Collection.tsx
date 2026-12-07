import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import { cakeOf, CAKE_RENDER_NOTE } from "../assets/cakes";
import { CakeImg } from "../components/Cake";
import { MaskLines } from "../components/ui";
import { gsap, ScrollTrigger, useMode } from "../lib/motion";
import { navigateWithViewTransition } from "../lib/routeMotion";
import { money, useStore, type Product } from "../lib/store";

/** Matches Tailwind's md breakpoint, which is where the two-column index + stage layout begins. */
function useTwoColumn() {
  const q = "(min-width: 768px)";
  const [v, setV] = useState(() => typeof window !== "undefined" && window.matchMedia(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q);
    const h = () => setV(m.matches);
    m.addEventListener("change", h);
    h();
    return () => m.removeEventListener("change", h);
  }, []);
  return v;
}

const fromPrice = (p: Product) => (p.variants.length ? Math.min(...p.variants.map((v) => v.price)) : null);

/** One cake on the sticky stage. Mount = bottom-to-top clip reveal (MOTION_SPEC 3.3); un-current = soft fade. */
function StageImage({ id, current, animate }: { id: string; current: boolean; animate: boolean }) {
  const el = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!animate || !el.current) return;
    const tween = gsap.fromTo(el.current, { clipPath: "inset(0 0 12% 0)", opacity: 0, y: 28, scale: 1.04 }, { clipPath: "inset(0 0 0% 0)", opacity: 1, y: 0, scale: 1, duration: 0.65, ease: "power3.out" });
    return () => { tween.kill(); };
  }, [animate]);
  return (
    <div
      ref={el}
      className="absolute inset-0 flex items-center justify-center"
      style={{ opacity: current ? 1 : 0, transition: "opacity 450ms var(--ease-settle)", zIndex: current ? 2 : 1, viewTransitionName: current ? `cake-${id}` : undefined }}
    >
      <CakeImg id={id} eager className="h-full w-full object-contain" />
    </div>
  );
}

export default function Collection() {
  const root = useRef<HTMLElement>(null);
  const navigate = useNavigate();
  const products = useStore((s) => s.products).filter((p) => p.available);
  const mode = useMode();
  const wide = useTwoColumn();
  const [active, setActive] = useState(0);
  const [clicked, setClicked] = useState("");
  const activeP = products[Math.min(active, products.length - 1)];
  const [stack, setStack] = useState<string[]>([products[0]?.id ?? ""]);

  // keep at most two layers: previous (fading out) and current
  useEffect(() => {
    if (!activeP) return;
    setStack((s) => (s[s.length - 1] === activeP.id ? s : [...s.slice(-1), activeP.id]));
    const t = window.setTimeout(() => setStack((s) => s.slice(-1)), 700);
    return () => window.clearTimeout(t);
  }, [activeP?.id]);

  // scroll position drives the stage on desktop (the row crossing the middle band is active)
  useEffect(() => {
    if (!wide || !root.current) return;
    const rows = Array.from(root.current.querySelectorAll<HTMLElement>("[data-row]"));
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.row)); }),
      { rootMargin: "-42% 0px -50% 0px" },
    );
    rows.forEach((r) => io.observe(r));
    return () => io.disconnect();
  }, [wide, products.length]);

  // staggered row entrance, 90 ms rhythm (once)
  useLayoutEffect(() => {
    if (mode === "static" || !root.current) return;
    const ctx = gsap.context(() => {
      gsap.set(".row-in", { opacity: 0, y: 28 });
      ScrollTrigger.batch(".row-in", { start: "top 92%", once: true, onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.65, ease: "power3.out", stagger: 0.09 }) });
    }, root);
    return () => ctx.revert();
  }, [mode, products.length]);

  const go = (e: React.MouseEvent, p: Product, i: number) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    flushSync(() => { setActive(i); setClicked(p.id); setStack([p.id]); });
    navigateWithViewTransition(() => navigate(`/product/${p.id}`));
  };

  const cake = activeP ? cakeOf(activeP.id) : undefined;

  return (
    <section ref={root} id="collection" className="bg-cream px-[var(--gutter)] pb-24 pt-20 md:pb-32 md:pt-32" aria-label="The cakes">
      <div className="mx-auto max-w-[1500px]">
        <div className="rule-t grid gap-6 pt-5 md:grid-cols-12 md:gap-8">
          <p className="eyebrow text-heritage md:col-span-3">Index · 21 designs</p>
          <div className="md:col-span-5">
            <MaskLines lines={["Twenty-one", "cakes."]} className="h-section" />
          </div>
          <p className="editorial-copy text-[1.02rem] md:col-span-3 md:col-start-10 md:pt-3">
            Names and sizes follow the supplied Mer-Nel's menu references. A price appears only where that menu shows one; everything else is price upon inquiry.
          </p>
        </div>

        <div className="mt-14 md:mt-24 md:grid md:grid-cols-12 md:gap-10">
          {/* index */}
          <ol className="md:col-span-6" aria-label="Cake index">
            {products.map((p, i) => {
              const c = cakeOf(p.id);
              const price = fromPrice(p);
              const isActive = i === active;
              return (
                <li key={p.id} data-row={i} className="row-in border-t border-[var(--rule)] last:border-b">
                  <Link
                    to={`/product/${p.id}`}
                    onClick={(e) => go(e, p, i)}
                    onPointerEnter={(e) => { if (e.pointerType === "mouse") setActive(i); }}
                    onFocus={() => setActive(i)}
                    className="group relative flex items-center gap-4 py-4 md:gap-6 md:py-6"
                    aria-label={`${p.name}${price ? `, from ${money(price)}` : ", price upon inquiry"}`}
                  >
                    <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-full origin-left scale-x-0 bg-cream-deep/70 transition-transform duration-[320ms] [transition-timing-function:var(--ease-panel)] ${isActive && wide ? "scale-x-100" : "group-hover:scale-x-100"} -z-0`} />
                    <span className={`mono relative w-8 shrink-0 transition-colors duration-[320ms] ${isActive && wide ? "text-heritage" : "text-choc/60"}`}>{String(i + 1).padStart(2, "0")}</span>
                    <span className="relative md:hidden" style={{ viewTransitionName: !wide && clicked === p.id ? `cake-${p.id}` : undefined }}>
                      <CakeImg id={p.id} size="small" className="h-16 w-16 object-contain" />
                    </span>
                    <span className="relative min-w-0 flex-1">
                      <span className="block font-display text-[clamp(1.45rem,2.3vw,2.5rem)] leading-[1.02] tracking-[-0.02em] transition-transform duration-[320ms] [transition-timing-function:var(--ease-settle)] group-hover:translate-x-1">{p.name}</span>
                      <span className="mono mt-1 block text-[0.66rem] text-choc/70">{[c?.shown, p.occasions.slice(0, 2).join(" / ")].filter(Boolean).join(" · ")}</span>
                    </span>
                    <span className="relative shrink-0 text-right transition-transform duration-[320ms] [transition-timing-function:var(--ease-settle)] group-hover:translate-x-1">
                      {price ? (
                        <span className="font-display text-[clamp(1.15rem,1.6vw,1.6rem)] tabular-nums"><span className="mono mr-1.5 text-[0.62rem] text-choc/60">from</span>{money(price)}</span>
                      ) : (
                        <span className="mono text-[0.64rem] text-heritage">Price upon<br className="md:hidden" /> inquiry</span>
                      )}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>

          {/* sticky stage (desktop) */}
          <div className="relative hidden md:col-span-6 md:block">
            <div className="sticky top-[104px] flex h-[calc(100vh-130px)] min-h-[560px] flex-col">
              <div className="relative flex-1">
                <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none text-center font-display text-[min(30vw,28rem)] font-normal leading-none tracking-[-0.06em] text-transparent [-webkit-text-stroke:1px_rgba(43,24,16,0.14)]">
                  {String(active + 1).padStart(2, "0")}
                </span>
                {stack.map((id) => (
                  <StageImage key={id} id={id} current={id === activeP?.id} animate={mode !== "static" && !clicked} />
                ))}
              </div>
              {activeP && (
                <div className="rule-t grid grid-cols-12 items-end gap-4 pt-4">
                  <div className="col-span-8">
                    <p className="mono text-heritage">{String(active + 1).padStart(2, "0")} / {String(products.length).padStart(2, "0")}</p>
                    <p className="mt-1 max-w-[34rem] text-[0.95rem] leading-snug">{cake?.description}</p>
                    <p className="mono mt-2 text-[0.62rem] text-choc/65">{CAKE_RENDER_NOTE}</p>
                  </div>
                  <div className="col-span-4 text-right">
                    <Link to={`/product/${activeP.id}`} onClick={(e) => go(e, activeP, active)} className="btn btn-red">View cake</Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        <p className="mono mt-10 text-[0.66rem] text-choc/70 md:hidden">{CAKE_RENDER_NOTE}</p>
      </div>
    </section>
  );
}
