"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "./cart";

const NAV = [
  { href: "/shop", label: "Shop" },
  { href: "/our-story", label: "Our story" },
  { href: "/#pickup", label: "Pickup" },
  { href: "/track", label: "Track an order" },
];

export function Wordmark({ className = "" }: { className?: string }) {
  // Typeset name. The authentic wordmark file is an outstanding asset (see docs/asset-manifest.md).
  return (
    <span className={`display text-[1.5rem] leading-none tracking-[-0.01em] ${className}`} style={{ fontWeight: 600 }}>
      Mer-Nel&rsquo;s
    </span>
  );
}

export function Header() {
  const path = usePathname();
  const { count, ready } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const overHero = path === "/" && !scrolled;

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- close the menu on navigation
  useEffect(() => setOpen(false), [path]);

  if (path.startsWith("/admin")) return null;

  return (
    <header
      className={`sticky top-0 z-50 transition-colors duration-300 ${
        overHero ? "on-red bg-red text-cream" : "bg-cream/[0.97] text-choc shadow-[0_1px_0_rgb(60_33_26/0.12)]"
      }`}
    >
      <div className="flex h-[var(--header-h)] items-center justify-between gap-4 px-[var(--gutter)]">
        <Link href="/" aria-label="Mer-Nel's concept home" className={overHero ? "text-cream" : "text-red"}>
          <Wordmark />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-7 text-[0.9375rem] font-semibold md:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="underline-offset-4 hover:underline" aria-current={path === n.href ? "page" : undefined}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href="/cart"
            className={`btn btn-line !px-3.5 ${overHero ? "text-cream" : "text-choc"}`}
            aria-label={`Cart, ${ready ? count : 0} cake${count === 1 ? "" : "s"}`}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="3.5" y="8" width="17" height="12" rx="1" />
              <path d="M8 8V6.5a4 4 0 0 1 8 0V8" />
            </svg>
            <span className="tabular-nums">{ready ? count : 0}</span>
          </Link>
          <Link href="/shop" className={`btn ${overHero ? "btn-cream" : "btn-red"}`}>
            Order
          </Link>
          <button
            type="button"
            className={`btn btn-line !px-3 md:hidden ${overHero ? "text-cream" : "text-choc"}`}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="sr-only">Menu</span>
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" strokeWidth="2">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 8h16M4 16h16" />}
            </svg>
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-current/15 bg-cream px-[var(--gutter)] pb-6 pt-2 text-choc md:hidden">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="display block border-b border-choc/10 py-3 text-[1.75rem]">
              {n.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
