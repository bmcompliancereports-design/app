"use client";
import { useState } from "react";

const touch = () => matchMedia("(pointer: coarse)").matches;
/** Opens the phone's own share sheet, where Messenger is listed. Elsewhere it copies the link. */
export function ShareButton({ url, name, className = "btn btn-crimson" }: { url: string; name: string; className?: string }) {
  const [note, setNote] = useState("");
  const share = async () => {
    setNote("");
    if (touch() && navigator.share) { try { await navigator.share({ title: "Namamasko Po!", text: `May pamasko sa iyo si ${name}!`, url }); return; } catch (e) { if ((e as Error).name === "AbortError") return; } }
    try { await navigator.clipboard.writeText(url); setNote("Nakopya na ang link. I-paste mo na lang sa Messenger."); } catch { setNote(url); }
  };
  return <span className="contents"><button type="button" className={className} onClick={share}>I-share sa Messenger</button><span role="status" className="block w-full empty:hidden font-bold break-all order-last">{note}</span></span>;
}
