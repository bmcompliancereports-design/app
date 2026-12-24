"use client";
import { useState } from "react";
import { chime } from "@/lib/sound";
import { Art, css } from "./Decor";

/** A hanging parol. Touch it and it swings, and rings if the sound is on. Purely for joy, so not in the tab order. */
export function Parol({ kind, d = 0, className = "", style }: { kind: string; d?: number; className?: string; style: Record<string, string | number> }) {
  const [hit, setHit] = useState(false);
  return <div aria-hidden="true" className={`parol ${hit ? "hit" : ""} ${className}`} style={css({ ...style, "--d": d })} onPointerDown={() => { setHit(true); chime(d); }} onPointerEnter={(e) => { if (e.pointerType === "mouse") setHit(true); }} onAnimationEnd={(e) => { if (e.animationName === "swing") setHit(false); }}><Art name={`parol-${kind}`} /></div>;
}
