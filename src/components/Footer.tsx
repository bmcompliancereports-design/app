import { Link } from "react-router-dom";
import { MakilingLine } from "./ui";

export default function Footer() {
  return (
    <footer className="on-dark bg-choc text-cream">
      <MakilingLine className="block h-24 w-full text-makiling md:h-32" color="#81925C" strokeWidth={2} />
      <div className="mx-auto grid max-w-[1600px] gap-10 px-[var(--gutter)] pb-12 pt-6 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="font-display text-3xl">Mer-Nel's Cake House</p>
          <p className="mt-3 text-[0.98rem] opacity-90">Los Baños, Laguna. Founded January 1996 by Merle and Nelson Balicao. 2026 marks 30 years since.</p>
        </div>
        <nav aria-label="Footer" className="md:col-span-3">
          <p className="mono mb-3 opacity-70">Pages</p>
          <ul className="space-y-2 text-[0.98rem]">
            <li><Link className="underline-offset-4 hover:underline" to="/shop">Shop</Link></li>
            <li><Link className="underline-offset-4 hover:underline" to="/our-story">Our story</Link></li>
            <li><Link className="underline-offset-4 hover:underline" to="/order">Pickup order</Link></li>
            <li><Link className="underline-offset-4 hover:underline" to="/track">Track an order</Link></li>
            <li><Link className="underline-offset-4 hover:underline" to="/inquiry">Inquiry</Link></li>
            <li><Link className="underline-offset-4 hover:underline" to="/dashboard">Owner dashboard demo</Link></li>
          </ul>
        </nav>
        <div className="md:col-span-4">
          <p className="mono mb-3 opacity-70">Disclosure</p>
          <p className="text-sm leading-relaxed opacity-90">
            This is an independent G. Studio redesign concept. It is not the official Mer-Nel's website and is not affiliated with or endorsed by Mer-Nel's Cake House. Cake images are AI-assisted concept renders built from Mer-Nel's reference photographs, and the red-box opening is an AI-generated clip; neither is original photography. Archive and place images are supplied and await confirmation. Prices, branches and capacity are demonstration data. Orders never charge a card or reach the business.
          </p>
        </div>
      </div>
      <p className="mono border-t border-cream/20 px-4 py-4 text-center text-[0.62rem] opacity-70">© 2026 G. Studio concept · Historical facts are listed with sources in the fact-checking register.</p>
    </footer>
  );
}
