"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { fit, rows } from "@/lib/fit";
import type { Scene } from "@/lib/programme";
import type { Greeting } from "@/lib/types";
import { Art, BULBS, css, PAROL } from "./Decor";
import { People } from "./People";
import { lightLine, Town } from "./Town";

const Say = ({ g }: { g: Greeting }) => <><blockquote className="q" style={fit(g.message)}>{g.message}</blockquote><p className="by">Mula kay {g.name}</p></>;

function Festival({ g }: { g: Greeting }) {
  return <><div className="deco halo"><Art name="parol-giant" className="turn" /></div><div className="shade" />
    {[["4%", 0], ["19%", 2], ["35%", 3]].map(([l, k], i) => <div key={i} className="parol" style={css({ left: l!, top: `calc(var(--u) * ${[-3, 0, -4][i]})`, "--d": i })}><Art name={`parol-${PAROL[k as number]}`} /></div>)}
    <div className="say rise"><Say g={g} /></div></>;
}
const Postcards = ({ gs }: { gs: Greeting[] }) => <div className="row">{gs.map((g, i) => <div key={g.id} className="postcard" style={css({ "--i": i, "--r": [-4, 1.5, 4][i]! })}><Art name={`parol-${PAROL[i]}`} className="stamp" /><Say g={g} /></div>)}</div>;
const Neighbours = ({ gs }: { gs: Greeting[] }) => <><div className="garland" /><div className="row">{gs.map((g, i) => <div key={g.id} className="sash" style={css({ "--i": i })}><Say g={g} /><i /><i /></div>)}</div></>;
function Album({ scene }: { scene: Scene }) {
  const p = scene.photo;
  return <><div className="garland" /><figure><div className="pic">{p ? <Image src={`/api/photo/${p.id}`} alt={p.alt} fill sizes="60vw" loading="eager" className="photo" /> : <><Art name="parol-giant" className="deco" /><People sizes="60vw" eager /></>}</div><figcaption>{p ? p.alt : "Sangguniang Barangay at Sangguniang Kabataan"}</figcaption></figure><div className="say rise"><Say g={scene.greetings[0]!} /></div></>;
}
function Words({ g }: { g: Greeting }) {
  const parts = g.message.split(/(\s+)/), n = parts.filter((p) => p.trim()).length; let k = 0;
  const N = 56;
  return <><div className="frame" aria-hidden="true">{Array.from({ length: N }, (_, i) => { const t = i / N, side = Math.floor(t * 4), f = (t * 4 - side) * 100; return <b key={i} style={css({ "--i": i, "--c": BULBS[i % 5]!, left: side === 0 ? `${f}%` : side === 1 ? "100%" : side === 2 ? `${100 - f}%` : "0%", top: side === 0 ? "0%" : side === 1 ? `${f}%` : side === 2 ? "100%" : `${100 - f}%` })} />; })}</div>
    <div className="say"><blockquote className="q" style={{ ...fit(g.message), ...css({ "--step": `${Math.min(0.32, 6 / n).toFixed(3)}s` }) }}>{parts.map((p, i) => p.trim() ? <span key={i} style={css({ "--i": k++ })}>{p}</span> : p)}</blockquote><p className="by">Mula kay {g.name}</p></div></>;
}
const BAND = [["#B51E36", "#FFF5E4"], ["#EFC66D", "#2a1118"], ["#124A36", "#FFF5E4"], ["#FFF5E4", "#B51E36"], ["#101B35", "#EFC66D"]];
function Typography({ g }: { g: Greeting }) {
  const r = rows(g.message), chars = Math.max(6, ...r.map((x) => [...x].length));
  return <div className="bands" style={css({ "--rows": r.length, "--chars": chars })}><blockquote className="contents">{r.map((line, i) => <span key={i} className="band" style={css({ background: BAND[i % 5]![0]!, color: BAND[i % 5]![1]!, "--i": i, "--from": i % 2 ? 1 : -1 })}><b>{line}</b></span>)}</blockquote><p className="by">Mula kay {g.name}</p></div>;
}
const NEW_YEAR = Date.parse("2027-01-01T00:00:00+08:00");
function Countdown() {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => { const f = () => setLeft(Math.max(0, NEW_YEAR - Date.now())); f(); const t = setInterval(f, 1000); return () => clearInterval(t); }, []);
  const s = Math.floor((left ?? 0) / 1000), parts = [[Math.floor(s / 86400), "araw"], [Math.floor(s / 3600) % 24, "oras"], [Math.floor(s / 60) % 60, "minuto"], [s % 60, "segundo"]] as const;
  return <><div className="rays" /><div className="in rise"><Art name="parol-capiz" className="star" />
    <p className="sign on-red big">{left === 0 ? "Manigong Bagong Taon, Batong Malake!" : "Malapit na ang 2027!"}</p>
    {left !== 0 && <div className="clock" role="timer" aria-live="off">{parts.map(([n, l]) => <div key={l}><b>{left === null ? "00" : String(n).padStart(2, "0")}</b><span>{l}</span></div>)}</div>}</div></>;
}

export function World({ scene, total }: { scene: Scene; total: number }) {
  const g = scene.greetings[0];
  const night = scene.world === "festival" ? "night" : scene.world === "postcards" ? "wrap" : "";
  return (
    <div className={`world w-${scene.world} ${night}`} data-world={scene.world}>
      {scene.world === "festival" && <Festival g={g!} />}
      {scene.world === "postcards" && <Postcards gs={scene.greetings} />}
      {scene.world === "kapitbahay" && <Neighbours gs={scene.greetings} />}
      {scene.world === "album" && <Album scene={scene} />}
      {scene.world === "words" && <Words g={g!} />}
      {scene.world === "typography" && <Typography g={g!} />}
      {scene.world === "countdown" && <Countdown />}
      {scene.world === "celebration" && <Town total={total}><p className="sign !mt-0">Pasko sa Batong Malake</p><p>{lightLine(total)}</p></Town>}
    </div>
  );
}
