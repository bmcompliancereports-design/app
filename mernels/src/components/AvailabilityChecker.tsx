"use client";

import { useEffect, useState } from "react";

export type BranchLite = { id: string; name: string; town: string; is_open: boolean };
type Slot = { slot: string; remaining: number; capacity: number };
type State =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "ok"; slots: Slot[] };

/** Live, server-side pickup availability for a branch and date. */
export function AvailabilityChecker({
  branches,
  minDate,
  maxDate,
  tone = "light",
  value,
  onChange,
}: {
  branches: BranchLite[];
  minDate: string;
  maxDate: string;
  tone?: "light" | "dark";
  value?: { branch: string; date: string; slot: string };
  onChange?: (v: { branch: string; date: string; slot: string; remaining?: number }) => void;
}) {
  const [branch, setBranch] = useState(value?.branch ?? branches.find((b) => b.is_open)?.id ?? "");
  const [date, setDate] = useState(value?.date ?? minDate);
  const [slot, setSlot] = useState(value?.slot ?? "");
  const [state, setState] = useState<State>({ kind: "idle" });

  useEffect(() => {
    if (!branch || !date) return;
    const ctl = new AbortController();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loading state for a network request
    setState({ kind: "loading" });
    fetch(`/api/availability?branch=${encodeURIComponent(branch)}&date=${encodeURIComponent(date)}`, { signal: ctl.signal, cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setState(d.ok ? { kind: "ok", slots: d.slots } : { kind: "error", message: d.reason }))
      .catch((e) => {
        if (e.name !== "AbortError") setState({ kind: "error", message: "Availability could not be loaded. Try again." });
      });
    return () => ctl.abort();
  }, [branch, date]);

  useEffect(() => {
    const rem = state.kind === "ok" ? state.slots.find((s) => s.slot === slot)?.remaining : undefined;
    onChange?.({ branch, date, slot, remaining: rem });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [branch, date, slot, state]);

  const dark = tone === "dark";
  const muted = dark ? "text-cream/70" : "text-choc/70";

  return (
    <div className="grid gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="field">
          <span>Branch</span>
          <select className="input" value={branch} onChange={(e) => { setBranch(e.target.value); setSlot(""); }}>
            {branches.map((b) => (
              <option key={b.id} value={b.id} disabled={!b.is_open}>
                {b.town.startsWith(b.name) ? b.town : `${b.name}, ${b.town}`}{b.is_open ? "" : " (not taking orders)"}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Pickup date</span>
          <input className="input" type="date" min={minDate} max={maxDate} value={date} onChange={(e) => { setDate(e.target.value); setSlot(""); }} />
        </label>
      </div>
      <div aria-live="polite" className="min-h-[5.5rem]">
        {state.kind === "loading" && <p className={muted}>Checking pickup times…</p>}
        {state.kind === "error" && <p className={dark ? "font-semibold text-pink" : "font-semibold text-red"}>{state.message}</p>}
        {state.kind === "ok" && (
          <fieldset>
            <legend className={`mb-2 text-[0.8125rem] font-bold ${dark ? "" : "text-choc"}`}>Pickup time</legend>
            <div className="flex flex-wrap gap-2">
              {state.slots.map((s) => {
                const full = s.remaining === 0;
                const on = slot === s.slot;
                return (
                  <label
                    key={s.slot}
                    className={`rounded-lg border-[1.5px] px-3.5 py-2 text-[0.9375rem] ${full ? "cursor-not-allowed opacity-45" : "cursor-pointer"} ${
                      on ? (dark ? "border-cream bg-cream text-red" : "border-red bg-red text-cream") : dark ? "border-cream/35" : "border-choc/20 text-choc"
                    }`}
                  >
                    <input type="radio" name="slot" className="sr-only" disabled={full} checked={on} onChange={() => setSlot(s.slot)} />
                    <span className="font-semibold tabular-nums">{s.slot}</span>
                    <span className="ml-2 text-[0.8125rem] opacity-75">{full ? "Full" : `${s.remaining} left`}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        )}
      </div>
    </div>
  );
}
