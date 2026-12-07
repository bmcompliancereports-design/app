import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { photos } from "../assets/images";
import { cakeOf, CAKE_RENDER_NOTE } from "../assets/cakes";
import { CakeImg } from "../components/Cake";
import { Concept } from "../components/ui";
import { GreetingPlaque } from "../sections/Configurator";
import { navigateWithViewTransition } from "../lib/routeMotion";
import { GREETING_MAX, OCCASIONS, addToCart, cleanGreeting, money, useStore } from "../lib/store";

export default function ProductPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const product = useStore((s) => s.products.find((p) => p.id === id));
  const [vid, setVid] = useState<string>("");
  const [occasion, setOccasion] = useState("");
  const [greeting, setGreeting] = useState("");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  if (!product) {
    return (
      <main className="px-5 pb-24 pt-[140px] text-center">
        <h1 className="text-4xl">That cake was not found.</h1>
        <Link to="/shop" className="btn btn-red mt-6">Back to the shop</Link>
      </main>
    );
  }
  const variant = product.variants.find((v) => v.id === vid) ?? product.variants[0];
  const occ = occasion || product.occasions[0];
  const ph = photos[product.photo];
  const cake = cakeOf(product.id);

  return (
    <main className="px-[var(--gutter)] pb-24 pt-[124px]">
      <div className="mx-auto max-w-[1500px]">
        <nav aria-label="Breadcrumb" className="mb-5 text-sm"><Link className="underline" to="/shop" onClick={(event) => { event.preventDefault(); navigateWithViewTransition(() => navigate("/shop")); }}>Shop</Link> / {product.name}</nav>
        <div className="grid gap-10 md:grid-cols-12 md:gap-12">
          <div className="md:col-span-7">
            <div className="md:sticky md:top-[112px]">
              <div className="relative flex aspect-square items-center justify-center overflow-hidden bg-cream-deep md:aspect-[6/5]">
                <CakeImg id={product.id} eager className="h-full w-full object-contain p-5 md:p-8" style={{ viewTransitionName: `cake-${product.id}` }} />
              </div>
              <GreetingPlaque text={cleanGreeting(greeting)} occasion={occ} />
              <div className="mt-5 grid grid-cols-[88px_1fr] items-center gap-4 border-t border-[var(--rule)] pt-4">
                <img src={ph.src} alt={ph.alt} width={ph.width} height={ph.height} loading="lazy" decoding="async" className="aspect-square w-full object-cover" />
                <p className="mono text-[0.62rem] leading-relaxed text-choc/75">Reference photograph from Mer-Nel's Facebook page, kept for comparison. {CAKE_RENDER_NOTE}{cake?.shown ? ` Render shows the ${cake.shown} size.` : ""}</p>
              </div>
            </div>
          </div>
          <div className="md:col-span-5">
            <p className="mono mb-4 text-heritage">Cake · {cake?.shown ? `${cake.shown} shown` : "Concept render"}</p>
            <h1 className="h-section !text-[clamp(2.4rem,4vw,4.4rem)]">{product.name}</h1>
            <p className="mt-5 text-[1.05rem]">{cake?.description ?? product.blurb}</p>
            {!product.available && <p className="mt-4 border-l-4 border-heritage bg-cream-deep p-3 font-bold">This cake is not available right now.</p>}
            {!variant ? (
              <div className="mt-8 border-l-4 border-heritage bg-cream-deep p-5">
                <p className="font-display text-2xl">Want this cake?</p>
                <p className="mt-2">The supplied menu reference does not list a size or price for this cake, so none is shown here. Send an inquiry and the bakery can confirm the options.</p>
                <Link to="/inquiry" className="btn btn-red mt-5">Ask about this cake</Link>
              </div>
            ) : (
              <form
                className="mt-8 space-y-6"
                onSubmit={(e) => {
                  e.preventDefault();
                  addToCart({ productId: product.id, variantId: variant.id, qty, occasion: occ, greeting });
                  setAdded(true);
                }}
              >
                <fieldset>
                  <legend className="label">Size</legend>
                  <div className="grid gap-2">
                    {product.variants.map((v) => (
                      <label key={v.id} className={`flex min-h-[48px] cursor-pointer items-center justify-between border px-4 py-2 ${v.id === variant.id ? "border-heritage bg-cream-deep" : "border-choc/30"}`}>
                        <span className="flex items-center gap-3"><input type="radio" name="v" className="h-4 w-4 accent-[#c4161c]" checked={v.id === variant.id} onChange={() => { setVid(v.id); setAdded(false); }} />{v.label}</span>
                        <span className="font-display text-lg">{money(v.price)}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div>
                  <label className="label" htmlFor="p-occ">Occasion</label>
                  <select id="p-occ" className="field" value={occ} onChange={(e) => setOccasion(e.target.value)}>
                    {OCCASIONS.map((o) => <option key={o}>{o}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label" htmlFor="p-g">Greeting (preview)</label>
                  <input id="p-g" className="field" maxLength={GREETING_MAX} value={greeting} onChange={(e) => setGreeting(e.target.value)} placeholder="Happy Birthday" />
                  <p className="mt-1 text-xs opacity-70">{greeting.length}/{GREETING_MAX}. Illustrative preview only.</p>
                </div>
                <div className="flex items-end justify-between border-t-2 border-choc pt-5">
                  <div>
                    <label className="label" htmlFor="p-q">Quantity</label>
                    <input id="p-q" type="number" min={1} max={10} value={qty} className="field !w-24" onChange={(e) => setQty(Math.max(1, Math.min(10, Number(e.target.value) || 1)))} />
                  </div>
                  <div className="text-right"><p className="eyebrow opacity-70">Menu total</p><p className="font-display text-4xl">{money(variant.price * qty)}</p></div>
                </div>
                <button className="btn btn-red w-full" disabled={!product.available}>Add to demo order</button>
                {added && <p role="status" className="border-l-4 border-makiling bg-cream-deep px-4 py-3 text-sm">Added. <Link to="/order" className="font-bold underline">Go to pickup order</Link></p>}
              </form>
            )}
            <Concept className="mt-6 opacity-80" />
          </div>
        </div>
      </div>
    </main>
  );
}
