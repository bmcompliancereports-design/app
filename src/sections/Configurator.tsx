import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { CAKE_RENDER_NOTE } from "../assets/cakes";
import { CakeImg } from "../components/Cake";
import { MaskLines } from "../components/ui";
import { gsap, useMode } from "../lib/motion";
import { GREETING_MAX, OCCASIONS, addToCart, cleanGreeting, money, useStore } from "../lib/store";

/** Reusable: used on the home page and on product pages. */
export function GreetingPlaque({ text, occasion }: { text: string; occasion: string }) {
  return (
    <div className="mt-4 border border-[var(--rule)] bg-cream px-4 py-3 text-center text-choc">
      <p className="mono text-heritage">Illustrative greeting preview</p>
      <p className="mt-1 font-display text-2xl italic leading-snug md:text-[1.7rem]">{text.trim() || `Happy ${occasion === "Graduation" ? "Graduation" : occasion === "Birthday" ? "Birthday" : "Celebration"}`}</p>
      <p className="mono mt-1 text-[0.62rem] text-choc/65">Preview only. Lettering is not shown on the real cake.</p>
    </div>
  );
}

export default function Configurator() {
  const products = useStore((s) => s.products).filter((p) => p.available && p.variants.length > 0);
  const [pid, setPid] = useState(products[0]?.id ?? "");
  const product = products.find((p) => p.id === pid) ?? products[0];
  const [vid, setVid] = useState(product?.variants[0].id ?? "");
  const [occasion, setOccasion] = useState("Birthday");
  const [greeting, setGreeting] = useState("");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const root = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const mode = useMode();

  const variant = product?.variants.find((v) => v.id === vid) ?? product?.variants[0];
  const total = variant ? variant.price * qty : 0;

  useLayoutEffect(() => {
    if (mode === "static" || !frame.current) return;
    if (first.current) {
      first.current = false;
      return;
    }
    // directional reveal on product change
    gsap.fromTo(frame.current, { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.8, ease: "power3.inOut" });
    gsap.fromTo(frame.current.querySelector("img"), { scale: 1.25 }, { scale: 1, duration: 1.1, ease: "power3.out" });
  }, [pid, mode]);

  useLayoutEffect(() => {
    if (mode === "static") return;
    const ctx = gsap.context(() => {
      gsap.fromTo(frame.current, { clipPath: "inset(14% 14% 14% 14%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.inOut", scrollTrigger: { trigger: root.current, start: "top 80%", end: "top 25%", scrub: true } });
    }, root);
    return () => ctx.revert();
  }, [mode]);

  if (!product || !variant) return null;

  return (
    <section ref={root} id="celebrate" className="bg-cream-deep px-[var(--gutter)] py-20 md:py-32" aria-label="Celebration configurator">
      <div className="mx-auto grid max-w-[1500px] gap-10 md:grid-cols-12 md:gap-12">
        <div className="md:col-span-7">
          <div className="md:sticky md:top-[112px]">
            <div ref={frame} className="relative aspect-square w-full overflow-hidden bg-cream md:aspect-[6/5]">
              <span aria-hidden="true" className="pointer-events-none absolute inset-0 flex select-none items-center justify-center font-display text-[min(34vw,26rem)] leading-none tracking-[-0.06em] text-transparent [-webkit-text-stroke:1px_rgba(43,24,16,0.10)]">
                {String(products.findIndex((p) => p.id === product.id) + 1).padStart(2, "0")}
              </span>
              <CakeImg id={product.id} eager className="relative z-10 h-full w-full object-contain p-4 md:p-6" />
            </div>
            <GreetingPlaque text={cleanGreeting(greeting)} occasion={occasion} />
            <p className="mono mt-3 text-[0.62rem] text-choc/65">{CAKE_RENDER_NOTE}</p>
          </div>
        </div>
        <div className="md:col-span-5">
          <p className="eyebrow mb-5 text-heritage">05 · Celebrate with Mer-Nel's</p>
          <MaskLines lines={["Set it up for", "the occasion."]} className="h-section !text-[clamp(2.3rem,3.8vw,4.2rem)]" />
          <form
            className="mt-8 space-y-6"
            onSubmit={(e) => {
              e.preventDefault();
              addToCart({ productId: product.id, variantId: variant.id, qty, occasion, greeting });
              setAdded(true);
            }}
          >
            <div>
              <label className="label" htmlFor="cfg-cake">Cake</label>
              <select id="cfg-cake" className="field" value={product.id} onChange={(e) => { const p = products.find((x) => x.id === e.target.value)!; setPid(p.id); setVid(p.variants[0].id); setOccasion(p.occasions[0]); setAdded(false); }}>
                {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <fieldset>
              <legend className="label">Size</legend>
              <div className="grid gap-2">
                {product.variants.map((v) => (
                  <label key={v.id} className={`flex min-h-[48px] cursor-pointer items-center justify-between border px-4 py-2 ${v.id === variant.id ? "border-heritage bg-cream" : "border-choc/30"}`}>
                    <span className="flex items-center gap-3">
                      <input type="radio" name="size" className="h-4 w-4 accent-[#c4161c]" checked={v.id === variant.id} onChange={() => { setVid(v.id); setAdded(false); }} />
                      {v.label}
                    </span>
                    <span className="font-display text-lg">{money(v.price)}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="label">Occasion</legend>
              <div className="flex flex-wrap gap-2">
                {OCCASIONS.map((o) => (
                  <button type="button" key={o} aria-pressed={o === occasion} onClick={() => setOccasion(o)} className={`min-h-[44px] border px-3 text-sm font-bold ${o === occasion ? "border-heritage bg-heritage text-cream" : "border-choc/40 hover:border-heritage"}`}>
                    {o}
                  </button>
                ))}
              </div>
            </fieldset>
            <div>
              <label className="label" htmlFor="cfg-greet">Greeting (preview)</label>
              <input id="cfg-greet" className="field" maxLength={GREETING_MAX} value={greeting} onChange={(e) => { setGreeting(e.target.value); setAdded(false); }} placeholder="Happy Birthday, Lola" />
              <p className="mt-1 text-xs opacity-70">{greeting.length}/{GREETING_MAX} characters. Shown as an illustrative preview only.</p>
            </div>
            <div className="flex items-end justify-between gap-4 border-t-2 border-choc pt-5">
              <div>
                <label className="label" htmlFor="cfg-qty">Quantity</label>
                <input id="cfg-qty" type="number" min={1} max={10} value={qty} onChange={(e) => setQty(Math.max(1, Math.min(10, Number(e.target.value) || 1)))} className="field !w-24" />
              </div>
              <div className="text-right">
                <p className="eyebrow opacity-70">Menu total</p>
                <p className="font-display text-4xl" aria-live="polite">{money(total)}</p>
              </div>
            </div>
            <button type="submit" className="btn btn-red w-full">Add to demo order</button>
            {added && (
              <p role="status" className="border-l-4 border-makiling bg-cream px-4 py-3 text-sm">
                Added to your demo order. <Link to="/order" className="font-bold underline">Review and set pickup</Link> or keep choosing.
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
