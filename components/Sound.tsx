"use client";
import { useEffect, useState } from "react";
import { onSound, setSound, soundOn } from "@/lib/sound";
export function SoundButton({ className = "sound" }: { className?: string }) {
  const [on, set] = useState(false);
  useEffect(() => { set(soundOn()); return onSound(set); }, []);
  return <button type="button" className={className} aria-pressed={on} onClick={() => void setSound(!on)}>{on ? "Patayin ang tugtog" : "Lagyan ng tugtog"}</button>;
}
