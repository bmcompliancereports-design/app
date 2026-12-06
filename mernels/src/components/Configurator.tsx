"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Photo } from "./Photo";
import { useCart } from "./cart";
import { peso } from "@/lib/money";
import { GREETING_FEE_CENTS, GREETING_MAX, OCCASIONS } from "@/lib/seed";
import { gsap } from "@/lib/motion";

export type ConfigProduct = {
  id: string;
  name: string;
  assetId: string;
  occasions: string[];
  allowsGreeting: boolean;
  variants: { id: number; label: string; priceCents: number }[];
};

export function Configurator({
  products,
  initialId,
  lockProduct = false,
}: {
  products: ConfigProduct[];
  initialId?: string;
  lockProduct?: boolean;
}) {
  const cart = useCart();
  const [pid, setPid] = useState(initialId && products.some((p) => p.id === initialId) ? initialId : products[0]?.id);
  const product = products.find((p) => p.id === pid) ?? products[0];
  const [vid, setVid] = useState<number | undefined>(product?.variants[0]?.id);
  const [occasion, setOccasion] = useState<string>(product?.occasions[0] ?? "");
  const [greeting, setGreeting] = useState("");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState<string | null>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  const variant = product?.variants.find((v) => v.id === vid) ?? product?.variants[0];
  const greetingClean = greeting.replace(/\s+/g, " ").trim();
  const totals = useMemo(() => {
    const base = (variant?.priceCents ?? 0) * qty;
    const g = product?.allowsGreeting && greetingClean ? GREETING_FEE_CENTS * qty : 0;
    return { base, g, total: base + g };
  }, [variant, qty, greetingClean, product]);

  // Accept picks from the collection ("Choose this cake") without a page load.
  useEffect(() => {
    if (lockProduct) return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLElement>("[data-pick]");
      if (!a) return;
      const id = a.dataset.pick!;
      if (!products.some((p) => p.id === id)) return;
      e.preventDefault();
      choose(id);
      document.getElementById("configure")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    };
    document.addEventListener("click", onClick);
    const fromUrl = new URLSearchParams(location.search).get("product");
    if (fromUrl && products.some((p) => p.id === fromUrl)) choose(fromUrl);
    return () => document.removeEventListener("click", onClick);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products, lockProduct]);

  // Directional photo wipe when the product changes (shared frame, new photograph).
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!photoRef.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(photoRef.current, { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7, ease: "power3.inOut" });
    gsap.fromTo(photoRef.current.firstElementChild, { scale: 1.12 }, { scale: 1, duration: 0.9, ease: "power2.out" });
  }, [pid]);

  function choose(id: string) {
    const p = products.find((x) => x.id === id);
    if (!p) return;
    setPid(id);
    setVid(p.variants[0]?.id);
    setOccasion(p.occasions[0] ?? "");
    setAdded(null);
  }

  if (!product || !variant) return <p className="text-choc">No cakes are available right now.</p>;

  function add() {
    cart.add({
      productId: product.id,
      variantId: variant!.id,
      qty,
      occasion,
      greeting: product.allowsGreeting ? greetingClean.slice(0, GREETING_MAX) : "",
      productName: product.name,
      variantLabel: variant!.label,
      unitCents: variant!.priceCents,
      assetId: product.assetId,
    });
    setAdded(`${qty} × ${product.name} added to your cart.`);
  }

  return (
    <div className="grid-12 gap-y-8 !px-0">
      <div className="col-span-12 md:col-span-6">
        <div className="md:sticky md:top-[calc(var(--header-h)+4vh)]">
          <div className="relative aspect-square overflow-hidden bg-cream-deep">
            <div ref={photoRef} className="absolute inset-0">
              <div className="absolute inset-0">
                <Photo id={product.assetId} sizes="(min-width: 768px) 50vw, 100vw" />
              </div>
            </div>
            {product.allowsGreeting && greetingClean && (
              <p
                aria-live="polite"
                className="display pointer-events-none absolute inset-x-[12%] top-[40%] text-center text-[clamp(1.25rem,3.2vw,2.5rem)] italic leading-tight text-pink [text-shadow:0_1px_0_#3c211a,0_0_12px_rgb(60_33_26/0.55)]"
              >
                {greetingClean}
              </p>
            )}
            <span className="absolute left-3 top-3 rounded-full bg-ink/85 px-3 py-1 text-[0.75rem] font-semibold text-cream">
              Illustrative preview
            </span>
          </div>
          <p className="mt-3 text-[0.8125rem] text-choc/70">
            The greeting overlay is illustrative and does not show final piping or placement.
          </p>
        </div>
      </div>

      <form
        className="col-span-12 grid content-start gap-7 md:col-span-5 md:col-start-8"
        onSubmit={(e) => {
          e.preventDefault();
          add();
        }}
      >
        {!lockProduct && (
          <fieldset>
            <legend className="eyebrow mb-3 text-choc/70">Cake</legend>
            <div className="grid gap-2">
              {products.map((p) => (
                <label
                  key={p.id}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border-[1.5px] p-2.5 transition-colors ${
                    p.id === pid ? "border-red bg-white/60" : "border-choc/15 hover:border-choc/40"
                  }`}
                >
                  <input type="radio" name="product" className="sr-only" checked={p.id === pid} onChange={() => choose(p.id)} />
                  <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded">
                    <Photo id={p.assetId} sizes="48px" compact className="!p-1 !text-[0px]" />
                  </span>
                  <span className="font-semibold text-choc">{p.name}</span>
                  <span className="ml-auto text-[0.875rem] text-choc/70">from {peso(Math.min(...p.variants.map((v) => v.priceCents)))}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        <fieldset>
          <legend className="eyebrow mb-3 text-choc/70">Size</legend>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((v) => (
              <label key={v.id} className={`cursor-pointer rounded-full border-[1.5px] px-4 py-2 text-[0.9375rem] ${v.id === variant.id ? "border-red bg-red text-cream" : "border-choc/20 text-choc hover:border-choc/50"}`}>
                <input type="radio" name="variant" className="sr-only" checked={v.id === variant.id} onChange={() => setVid(v.id)} />
                {v.label} · {peso(v.priceCents)}
              </label>
            ))}
          </div>
        </fieldset>

        {product.occasions.length > 0 && (
          <fieldset>
            <legend className="eyebrow mb-3 text-choc/70">Occasion</legend>
            <div className="flex flex-wrap gap-2">
              {product.occasions.map((o) => (
                <label key={o} className={`cursor-pointer rounded-full border-[1.5px] px-3.5 py-1.5 text-[0.875rem] ${o === occasion ? "border-choc bg-choc text-cream" : "border-choc/20 text-choc hover:border-choc/50"}`}>
                  <input type="radio" name="occasion" className="sr-only" checked={o === occasion} onChange={() => setOccasion(o)} />
                  {OCCASIONS[o] ?? o}
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {product.allowsGreeting && (
          <label className="field">
            <span className="text-choc">Greeting on the cake (optional, {peso(GREETING_FEE_CENTS)} demo fee)</span>
            <input
              className="input"
              value={greeting}
              maxLength={GREETING_MAX}
              placeholder="Happy 7th Birthday, Ana"
              onChange={(e) => setGreeting(e.target.value.replace(/[<>]/g, ""))}
              aria-describedby="greet-count"
            />
            <small id="greet-count" className="text-[0.8125rem] text-choc/75">{greeting.length}/{GREETING_MAX} characters</small>
          </label>
        )}

        <div className="flex items-end gap-4">
          <label className="field w-28">
            <span className="text-choc">Quantity</span>
            <select className="input" value={qty} onChange={(e) => setQty(Number(e.target.value))}>
              {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </label>
          <dl className="ml-auto text-right text-[0.875rem] text-choc/80">
            <div><dt className="sr-only">Cakes</dt><dd>{peso(variant.priceCents)} × {qty} = {peso(totals.base)}</dd></div>
            {totals.g > 0 && <div><dt className="inline">Greeting: </dt><dd className="inline">{peso(totals.g)}</dd></div>}
            <div className="display mt-1 text-[1.75rem] text-choc" aria-live="polite">
              <dt className="sr-only">Total</dt>
              <dd>{peso(totals.total)}</dd>
            </div>
          </dl>
        </div>

        <div className="grid gap-3">
          <button type="submit" className="btn btn-red w-full">Add to cart</button>
          {added && (
            <p role="status" className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-green/15 px-4 py-3 text-[0.9375rem] text-choc">
              {added}
              <Link href="/cart" className="font-bold underline underline-offset-4">View cart</Link>
            </p>
          )}
          <p className="text-[0.8125rem] text-choc/75">Demonstration prices. Totals are re-checked by the server at checkout. No payment is taken.</p>
        </div>
      </form>
    </div>
  );
}
