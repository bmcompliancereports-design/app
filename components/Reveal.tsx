import { Art, Festoon } from "./Decor";
import { People } from "./People";

/** The opened Christmas card: the officials' own group photo under a giant lantern. */
export function Reveal({ children, priority }: { children: React.ReactNode; priority?: boolean }) {
  return (
    <section className="reveal wrap on-dark">
      <div className="reveal-top"><Festoon swags={5} bulbs={5} /></div>
      <Art name="bough" className="deco bough" style={{ left: -10 }} data-depth="-30" /><Art name="bough" className="deco bough" style={{ right: -10, scale: "-1 1" }} data-depth="-30" />
      {children}
      <div className="group"><div className="halo"><Art name="parol-giant" className="turn w-full" /></div><People priority={priority} /><div className="group-pad" /></div>
      <Art name="spray" className="deco spray" style={{ left: "-3%" }} /><Art name="spray" className="deco spray" style={{ right: "-3%", scale: "-1 1" }} />
      <div className="garland" />
    </section>
  );
}
