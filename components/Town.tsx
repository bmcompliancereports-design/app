import { lightCounts, PAROLS } from "@/lib/lights";
import { STREET_WINDOWS } from "@/lib/street-windows";
import { Art, css, PAROL } from "./Decor";

const SKY = 120;
const star = (i: number) => { const x = (i * 618.034) % 1000, side = x < 190 || x > 810, y = ((i * 377.7) % (side ? 370 : 120)) + 10, /* the middle is kept clear for words */ r = 4 + (i % 4) * 1.6; return `M${x.toFixed(0)} ${(y - r).toFixed(1)}l${(r * 0.28).toFixed(1)} ${(r * 0.72).toFixed(1)} ${(r * 0.72).toFixed(1)} ${(r * 0.28).toFixed(1)} ${(-r * 0.72).toFixed(1)} ${(r * 0.28).toFixed(1)} ${(-r * 0.28).toFixed(1)} ${(r * 0.72).toFixed(1)} ${(-r * 0.28).toFixed(1)} ${(-r * 0.72).toFixed(1)} ${(-r * 0.72).toFixed(1)} ${(-r * 0.28).toFixed(1)} ${(r * 0.72).toFixed(1)} ${(-r * 0.28).toFixed(1)}z`; };

/** The installation. One approved greeting, one light: a parol, a window or a star. Nothing is lit for show. */
export function Town({ total, children }: { total: number; children?: React.ReactNode }) {
  const lit = lightCounts(total);
  return (
    <div className="town night on-dark" data-testid="town" data-total={total}>
      <svg className="town-stars" viewBox="0 0 1000 400" preserveAspectRatio="xMidYMin slice" aria-hidden="true" fill="#ffe9b0">{Array.from({ length: SKY }, (_, i) => <path key={i} d={star(i + 1)} data-light={i < lit.stars ? "on" : ""} />)}</svg>
      <div className="town-street" aria-hidden="true">
        <Art name="street-dark" />
        <svg viewBox="0 0 2000 760" preserveAspectRatio="xMidYMax slice">
          <defs><pattern id="shell" width="13" height="13" patternUnits="userSpaceOnUse"><path d="M13 0H0V13" fill="none" stroke="#a05a22" strokeWidth="1.6" /></pattern></defs>
          {STREET_WINDOWS.map(([x, y, w, h], i) => <g key={i} data-light={i < lit.windows ? "on" : ""}><rect x={x - 9} y={y - 9} width={w + 18} height={h + 18} rx="8" fill="#ffb84d" opacity=".35" /><rect x={x} y={y} width={w} height={h} fill="#ffd06f" /><rect x={x} y={y} width={w} height={h} fill="url(#shell)" stroke="#3a1d16" strokeWidth="3" /></g>)}
        </svg>
      </div>
      <div className="lamps" aria-hidden="true">{Array.from({ length: PAROLS }, (_, i) => <div key={i} className="lamp" data-on={i < lit.parols ? "" : undefined} style={css({ "--col": [0.2, 0.9, 0.4, 1.1, 0.7, 0.1, 1, 0.5][i % 8]!, "--d": i })}><Art name={`parol-${PAROL[(i * 2 + Math.floor(i / 5)) % 5]}`} loading="lazy" /></div>)}</div>
      <div className="town-text">{children}</div>
    </div>
  );
}
export const lightLine = (n: number) => n > 0 ? `${n.toLocaleString("fil-PH")} pagbati na ang nagpapailaw sa Batong Malake` : "Madilim pa ang kalye. Ikaw ang unang magpailaw!";
