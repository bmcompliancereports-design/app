"use client";
export default function Failed({ reset }: { reset: () => void }) {
  return <main className="min-h-dvh grid place-content-center gap-6 p-[var(--gutter)]"><h1 className="display font-semibold text-5xl">May sandaling aberya.</h1><p>Hindi mabuksan ang pahinang ito ngayon.</p><p><button className="btn" onClick={reset}>Subukan ulit</button></p></main>;
}
