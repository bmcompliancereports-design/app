"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { drawShareCard } from "@/lib/share-card";
import { ShareButton } from "./ShareRow";
import { TransitionLink } from "./TransitionLink";

/** The sender's finished card, its private link, and the three things to do with it. */
export function Keepsake({ name, message, token, again }: { name: string; message: string; token: string; again: () => void }) {
  const [src, setSrc] = useState(""), [waiting, setWaiting] = useState(false);
  const file = useRef<File | null>(null), head = useRef<HTMLHeadingElement>(null);
  const [url, setUrl] = useState("");
  const draw = useCallback(async () => {
    setWaiting(false);
    try {
      if (!navigator.onLine) throw new Error("offline");
      const blob = await drawShareCard({ name, message, url: `${location.origin}/p/${token}` });
      file.current = new File([blob], "namamasko-po.png", { type: "image/png" }); setSrc((old) => { if (old) URL.revokeObjectURL(old); return URL.createObjectURL(blob); });
    } catch { setWaiting(true); }
  }, [name, message, token]);
  useEffect(() => { setUrl(`${location.origin}/p/${token}`); head.current?.focus(); void draw(); }, [draw, token]);
  useEffect(() => { if (!waiting) return; const f = () => void draw(); addEventListener("online", f); return () => removeEventListener("online", f); }, [waiting, draw]);
  const save = async () => {
    // iPhones can only reach Photos through the share sheet; everything else can simply download.
    if (/iP(hone|ad|od)/.test(navigator.userAgent) && file.current && navigator.canShare?.({ files: [file.current] })) { try { await navigator.share({ files: [file.current] }); } catch { /* closed */ } return; }
    Object.assign(document.createElement("a"), { href: src, download: "namamasko-po.png" }).click();
  };
  return (
    <div className="grid gap-8 md:grid-cols-[minmax(0,340px)_1fr] md:items-center">
      <div className="pop mx-auto w-full max-w-[300px] md:max-w-none">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {src ? <img src={src} width={1080} height={1920} alt="Ang Christmas card mo" className="w-full h-auto rounded-xl" />
          : <div className="wrap rounded-xl aspect-[9/16] grid place-items-center text-ivory font-bold p-6 text-center">{waiting ? <button className="btn btn-gold" onClick={() => void draw()}>Subukan ulit kapag may internet na</button> : "Ginagawa ang card mo…"}</div>}
      </div>
      <div>
        <h3 ref={head} tabIndex={-1} className="display outline-none text-crimson text-[clamp(2.2rem,5vw,4rem)]">Salamat, {name}! Heto ang pamasko mo.</h3>
        <p className="prose mt-4">Ipadala mo na sa mga mahal mo. Kapag naaprubahan ang pagbati, may bagong ilaw sa Batong Malake dahil sa iyo.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <ShareButton url={url} name={name} />
          <button type="button" className="btn" style={{ background: "var(--green)" }} disabled={!src} onClick={save}>I-save ang Pamasko</button>
          <TransitionLink href="/kapitbati" className="btn btn-gold">Tingnan ang KapitBati</TransitionLink>
        </div>
        <p className="mt-5"><button type="button" className="link" onClick={again}>Magbigay ng isa pang pagbati</button></p>
      </div>
    </div>
  );
}
