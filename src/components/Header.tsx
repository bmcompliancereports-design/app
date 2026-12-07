import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { wordmark } from "../assets/images";
import { gsap, useMode } from "../lib/motion";
import { cartTotal, money, useStore } from "../lib/store";

const PRIMARY = [
  { to: { pathname: "/", hash: "collection" }, label: "The cakes", n: "01" },
  { to: "/our-story", label: "Our Los Baños story", n: "02" },
  { to: "/order", label: "Order & pickup", n: "03" },
  { to: { pathname: "/", hash: "pickup" }, label: "Branches", n: "04" },
  { to: "/shop", label: "Shop all cakes", n: "05" },
] as const;

/** Single-digit "slot roll" for the order-bag counter (translateY 100% to 0). */
function BagCount({ n }: { n: number }) {
  return (
    <span className="inline-block h-[1.2em] overflow-hidden align-middle leading-[1.2]" aria-hidden="true">
      <span key={n} className="slot-in block">{n}</span>
    </span>
  );
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const count = useStore((s) => s.cart.reduce((n, l) => n + l.qty, 0));
  const total = useStore(cartTotal);
  const loc = useLocation();
  const mode = useMode();
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const wasOpen = useRef(false);

  // close on navigation
  useEffect(() => { setOpen(false); }, [loc.pathname, loc.hash]);

  // body scroll lock while the panel is open
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [open]);

  // choreography: scrim 280ms, panel 420ms (--ease-panel), links 45ms stagger from +140ms, meta at +320ms
  useLayoutEffect(() => {
    const p = panel.current;
    const s = scrim.current;
    if (!p || !s) return;
    tl.current?.kill();
    const links = p.querySelectorAll(".m-link");
    const meta = p.querySelectorAll(".m-meta");
    if (mode === "static") {
      gsap.set(p, { xPercent: 0, opacity: open ? 1 : 0, clearProps: "transform" });
      gsap.set(s, { opacity: open ? 1 : 0 });
      gsap.set([links, meta], { opacity: 1, y: 0 });
      return;
    }
    gsap.set(p, { opacity: 1 });
    if (open) {
      const t = gsap.timeline();
      t.set([links, meta], { opacity: 0, y: 18 }, 0);
      t.to(s, { opacity: 1, duration: 0.28, ease: "power1.out" }, 0);
      t.fromTo(p, { xPercent: 100 }, { xPercent: 0, duration: 0.42, ease: "power3.inOut" }, 0);
      t.to(links, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out", stagger: 0.045 }, 0.14);
      t.to(meta, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, 0.32);
      tl.current = t;
    } else if (wasOpen.current) {
      const t = gsap.timeline();
      t.to([links, meta], { opacity: 0, duration: 0.14, ease: "power1.in" }, 0);
      t.to(p, { xPercent: 100, duration: 0.3, ease: "power3.inOut" }, 0);
      t.to(s, { opacity: 0, duration: 0.28, ease: "power1.in" }, 0);
      tl.current = t;
    } else {
      gsap.set(p, { xPercent: 100 });
      gsap.set(s, { opacity: 0 });
    }
    wasOpen.current = open;
    return () => { tl.current?.kill(); };
  }, [open, mode]);

  // Escape closes, Tab is trapped inside the panel, focus returns to the toggle
  useEffect(() => {
    if (!open) return;
    const p = panel.current!;
    const focusables = () => Array.from(p.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"));
    const t = window.setTimeout(() => focusables()[0]?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); setOpen(false); toggle.current?.focus(); return; }
      if (e.key !== "Tab") return;
      const f = focusables();
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => { window.clearTimeout(t); document.removeEventListener("keydown", onKey); };
  }, [open]);

  return (
    <div className="fixed inset-x-0 top-0 z-50">
      <div className="mono relative z-[4] flex h-7 items-center justify-center bg-choc px-3 text-[10px] tracking-[0.1em] text-cream">
        <span className="truncate">Independent G. Studio concept<span className="hidden sm:inline"> · Not the official Mer-Nel's website · Product images are concept renders</span></span>
      </div>
      <header className="rule-b relative z-[4] bg-cream">
        <div className="flex h-[60px] items-center justify-between px-[var(--gutter)]">
          <Link to="/" className="flex items-center" aria-label="Mer-Nel's Cake House, home">
            <img src={wordmark.src} width={wordmark.width} height={wordmark.height} alt="" className="h-9 w-auto mix-blend-multiply" />
          </Link>
          <nav aria-label="Primary" className="hidden items-center gap-9 md:flex">
            {[["Shop", "/shop"], ["Our story", "/our-story"], ["Track", "/track"]].map(([l, to]) => (
              <Link key={to} to={to} className="mono link-rule text-[0.72rem]">{l}</Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/order" className="btn btn-red !min-h-[42px] !px-4" aria-label={`Order, ${count} items in bag, ${money(total)}`}>
              Order
              <span className="mono tabular-nums">[<BagCount n={count} />]</span>
            </Link>
            <button
              ref={toggle}
              type="button"
              className="btn !min-h-[42px] !px-4"
              aria-expanded={open}
              aria-controls="site-menu"
              onClick={() => setOpen((o) => !o)}
            >
              {open ? "Close" : "Menu"}
              <span aria-hidden="true" className="relative block h-[7px] w-[18px]">
                <span className="absolute inset-x-0 top-0 h-px bg-current" />
                <span className="absolute inset-x-0 bottom-0 h-px bg-current" />
              </span>
            </button>
          </div>
        </div>
      </header>

      <div
        ref={scrim}
        aria-hidden="true"
        onClick={() => setOpen(false)}
        className="fixed inset-0 z-[1]"
        style={{ background: "rgba(36, 20, 14, 0.55)", opacity: 0, pointerEvents: open ? "auto" : "none", transition: mode === "static" ? "opacity 150ms linear" : undefined }}
      />
      <div
        ref={panel}
        id="site-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        inert={!open}
        className="on-dark fixed bottom-0 right-0 top-0 z-[3] flex w-full max-w-[560px] flex-col bg-choc px-[var(--gutter)] pb-8 pt-[110px] text-cream"
        style={{ pointerEvents: open ? "auto" : "none", transition: mode === "static" ? "opacity 150ms linear" : undefined }}
      >
        <p className="mono m-meta mb-6 opacity-70">Menu</p>
        <ul className="flex-1">
          {PRIMARY.map((l) => (
            <li key={l.label} className="m-link border-t border-cream/20 last:border-b">
              <Link to={l.to} className="group flex items-baseline justify-between gap-4 py-4 font-display text-[clamp(1.7rem,4.2vw,2.6rem)] leading-none tracking-[-0.02em] transition-transform duration-[320ms] [transition-timing-function:var(--ease-settle)] hover:translate-x-1">
                <span>{l.label}</span>
                <span className="mono text-[0.7rem] opacity-60">{l.n}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="m-meta mt-8 grid gap-1 text-sm opacity-90">
          <p className="mono opacity-70">Founding address</p>
          <p>The Grove Ave., Los Baños, Laguna. Current branch details to be confirmed with Mer-Nel's.</p>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
            <Link to="/inquiry" className="mono link-rule">Inquiry</Link>
            <Link to="/track" className="mono link-rule">Track an order</Link>
            <Link to="/dashboard" className="mono link-rule">Owner demo</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
