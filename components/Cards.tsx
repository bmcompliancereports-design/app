"use client";
import { useState } from "react";
import type { Greeting } from "@/lib/types";
import { Art, PAROL } from "./Decor";

export function Cards({ first, total }: { first: Greeting[]; total: number }) {
  const [list, setList] = useState(first), [busy, setBusy] = useState(false), [failed, setFailed] = useState(false);
  const more = async () => {
    setBusy(true); setFailed(false);
    try {
      const r = await fetch(`/api/wall?before=${encodeURIComponent(list.at(-1)!.approvedAt)}`); if (!r.ok) throw 0;
      const { greetings } = (await r.json()) as { greetings: Greeting[] };
      setList((l) => [...l, ...greetings.filter((g) => !l.some((x) => x.id === g.id))]);
    } catch { setFailed(true); } finally { setBusy(false); }
  };
  return <>
    <div className="cards">{list.map((g, i) => <figure key={g.id} className={`card tone-${i % 5}`}><blockquote><p data-len={[...g.message].length < 46 ? "s" : "l"}>{g.message}</p></blockquote><figcaption><cite>Mula kay {g.name}</cite></figcaption><Art name={`parol-${PAROL[(i * 3 + 1) % 5]}`} loading="lazy" /></figure>)}</div>
    {list.length < total && list.length % 60 === 0 && <p className="text-center mt-6"><button className="btn btn-gold" disabled={busy} onClick={more}>{busy ? "Kinukuha…" : "Marami pang pagbati"}</button></p>}
    <p role="status" className="text-center mt-3 font-bold">{failed && "Hindi nakuha ang iba pang pagbati. Subukan ulit."}</p>
  </>;
}
