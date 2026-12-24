"use client";
import { useEffect, useRef, useState } from "react";
import { haptic, reducedMotion } from "@/lib/device";
import { knockSound, wantsSound, setSound, soundOn } from "@/lib/sound";
import { Art, css, Festoon, Title } from "./Decor";
import { Parol } from "./Parol";

/** Christmas Eve on the street, then the knock, then the door. The page behind stays inert until it opens. */
export function Gate({ sender }: { sender?: string }) {
  const [phase, setPhase] = useState<"shut" | "knock" | "open" | "gone">("shut");
  const timers = useRef<number[]>([]);
  useEffect(() => {
    const page = document.getElementById("page")!, root = document.documentElement;
    if ("open" in root.dataset || location.hash) { setPhase("gone"); root.dataset.open = ""; return; }
    page.inert = true;
    return () => { page.inert = false; timers.current.forEach(clearTimeout); };
  }, []);
  const finish = () => {
    const page = document.getElementById("page")!;
    page.inert = false; document.documentElement.dataset.open = "";
    try { sessionStorage.nmpOpen = "1"; } catch { /* private mode */ }
    setPhase("gone"); document.getElementById("pagbati")?.focus({ preventScroll: true });
  };
  const open = () => {
    if (phase !== "shut") return;
    haptic();
    // The press itself is what lets the browser play sound. Someone who muted it before stays muted.
    if (wantsSound() && !soundOn()) void setSound(true).then(knockSound); else knockSound();
    if (reducedMotion()) return finish();
    setPhase("knock");
    timers.current = [window.setTimeout(() => setPhase("open"), 820), window.setTimeout(finish, 2300)];
  };
  if (phase === "gone") return null;
  return (
    <section className="gate on-dark" data-phase={phase} aria-label="Pinto">
      <div className="gate-scene night">
        <Art name="street" className="deco gate-street" />
        <Art name="hall" className="deco hall" />
        <Parol kind="crimson" d={0} className="wide-only" style={{ left: "17%", top: "27%", width: "10vw" }} />
        <Parol kind="gold" d={1} style={{ right: "12%", top: "29%", width: "clamp(66px, 10.5vw, 168px)" }} />
        <Parol kind="green" d={2} className="wide-only" style={{ left: "5%", top: "44%", width: "9vw" }} />
        <Parol kind="rose" d={3} className="wide-only" style={{ right: "4%", top: "42%", width: "8vw" }} />
        <Parol kind="capiz" d={4} className="wide-only" style={{ left: "30%", top: "31%", width: "6vw" }} />
        <Parol kind="crimson" d={5} className="wide-only" style={{ right: "28.5%", top: "39%", width: "6.4vw" }} />
        <div className="entry">
          <div className="entry-frame" /><div className="entry-in" />
          <div className="leaf leaf-l"><Art name="wreath" /></div><div className="leaf leaf-r"><Art name="wreath" /></div>
          {["-16%,20%", "60%,4%", "22%,-13%"].map((p, i) => { const [left, top] = p.split(","); return <span key={i} className="tok" aria-hidden="true" style={css({ left: left!, top: top!, "--i": i })}>Tok!</span>; })}
        </div>
      </div>
      <div className="gate-front">
        <Festoon swags={5} bulbs={5} />
        <Art name="bough" className="deco bough bough-l" /><Art name="bough" className="deco bough bough-r" />
        <Title drop as="h1" className="gate-title" />
        <div className="gate-panel wrap">
          <div className="garland" />
          <p className="gate-say">{sender ? `May pamasko sa iyo si ${sender}!` : <><span className="whitespace-nowrap">Tok! Tok! Tok!</span> <span className="whitespace-nowrap">May namamasko po!</span></>}</p>
          <button className="btn btn-gold" onClick={open}>Buksan ang Pinto</button>
        </div>
      </div>
    </section>
  );
}
