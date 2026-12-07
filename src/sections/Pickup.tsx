import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { CAKE_RENDER_NOTE } from "../assets/cakes";
import { CakeImg } from "../components/Cake";
import { BoxMark, Concept, MaskLines } from "../components/ui";
import { gsap, useMode } from "../lib/motion";
import { availability, cartTotal, money, setPickup, todayISO, useStore } from "../lib/store";

export default function Pickup() {
  const s = useStore((x) => x);
  const total = cartTotal(s);
  const count = s.cart.reduce((n, l) => n + l.qty, 0);
  const a = availability(s, s.pickup.branchId, s.pickup.date);
  const root = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const mode = useMode();

  useLayoutEffect(() => {
    if (mode === "static") return;
    const ctx = gsap.context(() => {
      // box aperture opens as the section arrives
      gsap.fromTo(frame.current, { clipPath: "inset(30% 22% 30% 22%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.inOut", scrollTrigger: { trigger: root.current, start: "top 85%", end: "top 20%", scrub: true } });
      gsap.fromTo(frame.current!.querySelector("img"), { scale: 1.35 }, { scale: 1.02, ease: "none", scrollTrigger: { trigger: root.current, start: "top 90%", end: "bottom 40%", scrub: true } });
    }, root);
    return () => ctx.revert();
  }, [mode]);

  return (
    <section ref={root} id="pickup" className="on-red bg-heritage px-[var(--gutter)] py-20 text-cream md:py-32" aria-label="Pickup ordering">
      <div className="mx-auto grid max-w-[1500px] gap-10 md:grid-cols-12 md:gap-12">
        <div className="md:col-span-5">
          <div className="md:sticky md:top-[112px]">
            <div ref={frame} className="relative flex aspect-[4/5] w-full items-center justify-center overflow-hidden on-dark">
              <CakeImg id="choco-strawberry-cream" className="h-full w-full object-contain p-6" />
            </div>
            <p className="mono mt-3 text-[0.62rem] text-cream">{CAKE_RENDER_NOTE}</p>
          </div>
        </div>
        <div className="md:col-span-6 md:col-start-7">
          <BoxMark className="mb-5 h-12 text-cream" />
          <MaskLines lines={["Pick up at the", "branch you choose."]} className="text-[clamp(2.4rem,4vw,4.5rem)] font-medium" />
          <p className="mt-5 text-[1.05rem]">Choose a branch, a day and a time. The order page checks capacity before it accepts the request.</p>

          <div className="mt-8 space-y-6 bg-cream p-5 text-choc md:p-7">
            <fieldset>
              <legend className="label">Branch</legend>
              <div className="grid gap-2">
                {s.branches.map((b) => (
                  <label key={b.id} className={`flex min-h-[48px] items-start gap-3 border px-3 py-2 ${!b.active ? "cursor-not-allowed opacity-50" : "cursor-pointer"} ${b.id === s.pickup.branchId ? "border-heritage" : "border-choc/30"}`}>
                    <input type="radio" name="branch" disabled={!b.active} checked={b.id === s.pickup.branchId} onChange={() => setPickup({ branchId: b.id })} className="mt-1.5 h-4 w-4 accent-[#c4161c]" />
                    <span>
                      <span className="block font-bold">{b.name}{!b.active && " (not available in this demo)"}</span>
                      <span className="block text-sm opacity-75">{b.address}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="pk-date">Pickup date</label>
                <input id="pk-date" type="date" className="field" min={todayISO(1)} max={todayISO(45)} value={s.pickup.date} onChange={(e) => setPickup({ date: e.target.value })} />
              </div>
              <div>
                <label className="label" htmlFor="pk-time">Pickup time</label>
                <select id="pk-time" className="field" value={s.pickup.time} onChange={(e) => setPickup({ time: e.target.value })}>
                  {a.slots.map((sl) => (
                    <option key={sl.time} value={sl.time} disabled={sl.left < 1}>
                      {sl.time}{sl.left < 1 ? " (full)" : ` (${sl.left} left)`}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <p className="text-sm opacity-80">Capacity counts demo orders made in this browser only. It is not live availability at Mer-Nel's.</p>
            <div className="flex flex-wrap items-center justify-between gap-4 border-t-2 border-choc pt-5">
              <p>
                <span className="eyebrow block opacity-70">Your demo order</span>
                <span className="font-display text-3xl">{count} {count === 1 ? "cake" : "cakes"} · {money(total)}</span>
              </p>
              {count > 0 ? (
                <Link to="/order" className="btn btn-red">Continue to order</Link>
              ) : (
                <Link to={{ pathname: "/", hash: "celebrate" }} className="btn btn-red">Add a cake first</Link>
              )}
            </div>
          </div>
          <Concept className="mt-5 opacity-90" />
        </div>
      </div>
    </section>
  );
}
