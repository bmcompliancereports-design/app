import { css } from "@/lib/fit";
export { css };

export const BULBS = ["#FFB84D", "#ff6b78", "#7fd6a8", "#fff1c4", "#8fb4ff"];
export const PAROL = ["crimson", "gold", "green", "capiz", "rose"] as const;

/** A decoration. Always hidden from screen readers. */
export const Art = ({ name, className = "", ...rest }: { name: string; className?: string } & React.ImgHTMLAttributes<HTMLImageElement>) =>
  // eslint-disable-next-line @next/next/no-img-element
  <img src={`/art/${name}.svg`} alt="" aria-hidden="true" draggable={false} className={className} {...rest} />;

/** Christmas lights on a sagging wire. The glow travels from left to right. */
export function Festoon({ swags = 4, bulbs = 6, className = "" }: { swags?: number; bulbs?: number; className?: string }) {
  return (
    <div className={`festoon ${className}`} aria-hidden="true">
      {Array.from({ length: swags }, (_, s) => <div key={s} className="swag">{Array.from({ length: bulbs }, (_, b) => {
        const t = (b + 0.5) / bulbs, i = s * bulbs + b;
        return <span key={b} className="bulb" style={css({ left: `${t * 100}%`, top: `${4 + 120 * t * (1 - t)}%`, "--c": BULBS[i % 5]!, "--i": i })} />;
      })}</div>)}
    </div>
  );
}

const letters = (s: string, from: number) => [...s].map((c, i) => <span key={i} style={css({ "--i": from + i, "--r": ((i * 7) % 5) - 2 })}>{c}</span>);
/** NAMAMASKO PO! as cut-paper lettering. Read as one phrase by screen readers. */
export function Title({ className = "", drop, as: Tag = "p" }: { className?: string; drop?: boolean; as?: "p" | "h1" }) {
  return <Tag className={`sign ${drop ? "drop" : ""} ${className}`}><b className="sr-only">Namamasko Po!</b><span className="line" aria-hidden="true">{letters("NAMAMASKO", 0)}</span>{" "}<span className="line po" aria-hidden="true">{letters("PO!", 9)}</span></Tag>;
}
export const KapitBati = ({ className = "" }: { className?: string }) => <span className={`sign kb ${className}`}>Kapit<span className="b2">Bati</span></span>;
