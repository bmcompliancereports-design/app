"use client";
import { useEffect, useMemo, useState } from "react";
import { reducedMotion } from "@/lib/device";
import { programme } from "@/lib/programme";
import type { Greeting, Photo } from "@/lib/types";
import { Art, KapitBati } from "./Decor";
import { lightLine } from "./Town";
import { World } from "./Worlds";

type Feed = { greetings: Greeting[]; total: number; photos: Photo[] };
const HOLD = 13_000;
const POLL = 30_000, COVERED = 800;

export function Kiosk({ first, qr, host }: { first: Feed; qr: string; host: string }) {
  const [feed, setFeed] = useState(first);
  const [turn, setTurn] = useState(0);
  const [curtain, setCurtain] = useState(0);
  useEffect(() => {
    let cover = 0;
    // The curtain crosses, and the scene changes while it hides the screen.
    const next = setInterval(() => { setCurtain((c) => c + 1); cover = window.setTimeout(() => setTurn((t) => t + 1), reducedMotion() ? 0 : COVERED); }, HOLD);
    // If the network drops, the last greetings keep playing.
    const poll = setInterval(async () => { try { const r = await fetch("/api/wall?photos=1"); if (r.ok) setFeed(await r.json()); } catch { /* retry next time */ } }, POLL);
    let lock: WakeLockSentinel | undefined;
    const awake = async () => { try { if (document.visibilityState === "visible") lock = await navigator.wakeLock?.request("screen"); } catch { /* unsupported */ } };
    void awake(); document.addEventListener("visibilitychange", awake);
    return () => { clearInterval(next); clearInterval(poll); clearTimeout(cover); document.removeEventListener("visibilitychange", awake); void lock?.release(); };
  }, []);
  const show = useMemo(() => programme(feed.greetings, feed.photos), [feed]);
  const scene = show[turn % show.length]!;
  return (
    <main className="tv on-dark">
      <div className="stage"><World key={turn} scene={scene} total={feed.total} />{curtain > 0 && <div key={`c${curtain}`} className="curtain wrap" aria-hidden="true"><Art name="parol-giant" className="turn" /></div>}</div>
      <footer className="tv-bar">
        <div className="garland" />
        <h1 className="text-[clamp(1.7rem,4.6vw,9rem)]"><KapitBati /></h1>
        <p className="tv-count font-bold text-[clamp(0.95rem,1.5vw,3.2rem)] leading-snug mr-auto">{lightLine(feed.total)}</p>
        <p className="font-bold text-[clamp(0.95rem,1.5vw,3.2rem)] leading-snug text-right">I-scan at magbigay ng pagbati<br /><span className="tv-host">{host}</span></p>
        <div className="qr w-[clamp(72px,13vh,300px)] shrink-0" role="img" aria-label="QR code papunta sa website" dangerouslySetInnerHTML={{ __html: qr }} />
      </footer>
    </main>
  );
}
