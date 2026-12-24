"use client";
import { useEffect, useState } from "react";
import { onSound, setSound, soundOn } from "@/lib/sound";
export function SoundButton() {
  const [on, set] = useState(false);
  useEffect(() => { set(soundOn()); return onSound(set); }, []);
  return <button type="button" className="sound" aria-pressed={on} aria-label={on ? "Patayin ang tugtog" : "Lagyan ng tugtog"} onClick={() => void setSound(!on, true)}>
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><g className="notes"><path d="M9 18V6l11-2v12" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="17.5" cy="16" r="2.5" /></g><path className="slash" d="M3 3l18 18" /></svg>
  </button>;
}
