"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MakilingLine } from "./motifs";
import { Wordmark } from "./Header";

export function Footer() {
  const path = usePathname();
  if (path.startsWith("/admin")) return null;
  return (
    <footer className="on-dark relative overflow-hidden bg-choc text-cream">
      <MakilingLine className="pointer-events-none absolute inset-x-0 top-10 h-28 w-full text-cream/25 md:top-6 md:h-40" />
      <div className="grid-12 relative gap-y-10 pb-10 pt-40 md:pt-52">
        <div className="col-span-12 md:col-span-5">
          <Wordmark className="text-[2.25rem] text-cream" />
          <p className="mt-4 max-w-[38ch] text-cream/75">
            Chocolate cakes from Los Baños, Laguna. Founded in January 1996 by Merle Mendoza Balicao and Nelson Balicao.
          </p>
        </div>
        <nav aria-label="Footer" className="col-span-6 grid content-start gap-2 md:col-span-2 md:col-start-7">
          <p className="eyebrow mb-1 text-cream/60">Visit</p>
          <Link href="/shop" className="hover:underline">Shop</Link>
          <Link href="/our-story" className="hover:underline">Our story</Link>
          <Link href="/#pickup" className="hover:underline">Pickup</Link>
          <Link href="/inquiry" className="hover:underline">Ask a question</Link>
          <Link href="/track" className="hover:underline">Track an order</Link>
        </nav>
        <div className="col-span-6 md:col-span-3">
          <p className="eyebrow mb-3 text-cream/60">About this site</p>
          <p className="text-[0.875rem] leading-relaxed text-cream/75">
            An independent redesign concept by G. Studio. It is not affiliated with or endorsed by Mer-Nel&rsquo;s Cake House.
            Orders and inquiries are stored as demonstrations only.
          </p>
          <Link href="/about-this-concept" className="mt-3 inline-block text-[0.875rem] font-semibold underline underline-offset-4">
            Sources and credits
          </Link>
        </div>
        <p className="col-span-12 border-t border-cream/15 pt-6 text-[0.8125rem] text-cream/70">
          14°10′ N 121°13′ E · Los Baños, Laguna · Concept by G. Studio, 2026
        </p>
      </div>
    </footer>
  );
}
