"use client";
import { useActionState, useEffect, useRef, useState, startTransition } from "react";
import { sendGreeting, type SendState } from "@/app/actions";
import { guard } from "@/lib/pii-guard";
import { LIMITS } from "@/lib/types";
import { BULBS, css } from "./Decor";
import { Keepsake } from "./Keepsake";

const START: SendState = { status: "idle", draft: { name: "", message: "" }, errors: {} };
const SAY: Partial<Record<SendState["status"], string>> = {
  closed: "Sarado muna ang pagtanggap ng pagbati. Nandito pa ang isinulat mo.",
  throttled: "Marami nang pagbati mula sa koneksiyon mo. Subukan ulit pagkalipas ng isang oras.",
  failed: "Hindi naipadala. Tingnan ang internet mo, tapos subukan ulit. Nandito pa ang isinulat mo.",
};
const LAMPS = 12;

export function GreetingForm({ open }: { open: boolean }) {
  const [state, act, busy] = useActionState(async (prev: SendState, form: FormData): Promise<SendState> => {
    try { return await sendGreeting(prev, form); } catch { return { status: "failed", draft: { name: String(form.get("name")), message: String(form.get("message")) }, errors: {} }; }
  }, START);
  const [name, setName] = useState(""), [message, setMessage] = useState("");
  const [known, setKnown] = useState(false), [errors, setErrors] = useState<SendState["errors"]>({}), [done, setDone] = useState<SendState | null>(null);
  const form = useRef<HTMLFormElement>(null), nameRef = useRef<HTMLInputElement>(null);

  // The name is kept only on this device.
  useEffect(() => { try { const n = localStorage.nmpName; if (n) { setName(n); setKnown(true); } } catch { /* private mode */ } }, []);
  useEffect(() => {
    setErrors(state.errors);
    if (state.status === "sent") { setDone(state); setMessage(""); setKnown(true); setName(state.draft.name); try { localStorage.nmpName = state.draft.name; } catch { /* private mode */ } }
    if (state.errors.name) setKnown(false);
  }, [state]);
  useEffect(() => { form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus(); }, [errors]);

  if (done) return done.token ? <Keepsake name={done.draft.name} message={done.draft.message} token={done.token} again={() => setDone(null)} /> : <p className="prose" role="status">Salamat sa pagbati mo!</p>;

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget), found: SendState["errors"] = { ...guard({ name, message }).errors };
    if (!data.get("consent")) found.consent = "Pakilagyan ng tsek para maipakita namin ang pagbati mo.";
    setErrors(found); if (found.name) setKnown(false);
    if (!Object.keys(found).length) startTransition(() => act(data));
  };
  const n = [...message].length;
  return (
    <form ref={form} action={act} onSubmit={submit} noValidate className="grid gap-6">
      <div className="type-lights !mb-0" aria-hidden="true">{Array.from({ length: LAMPS }, (_, i) => <i key={i} data-on={n > i * 5 ? "" : undefined} style={css({ "--c": BULBS[i % 5]! })} />)}</div>
      <div className="field">
        <label htmlFor="message" className="display text-crimson text-[clamp(1.9rem,4.4vw,3.2rem)] mb-3">Hi, kapitbahay! Anong gusto mong sabihin ngayong Pasko?</label>
        <textarea id="message" name="message" placeholder="Isulat dito ang pagbati mo" value={message} onChange={(e) => setMessage(e.target.value)} aria-invalid={!!errors.message} aria-describedby="message-err" enterKeyHint="next" />
        <p id="message-err" className="err empty:hidden">{errors.message}</p>
        {n > LIMITS.messageMax - 40 && <p className="hint tabular-nums mt-1">{n} / {LIMITS.messageMax}</p>}
      </div>
      <div className="field">
        {known ? <p className="flex flex-wrap items-center gap-x-4"><span className="prose">Mula kay <strong>{name}</strong></span><input type="hidden" name="name" value={name} /><button type="button" className="link" onClick={() => { setKnown(false); setTimeout(() => nameRef.current?.select()); }}>Palitan ang pangalan</button></p>
          : <><label htmlFor="name">Mula kay…</label><input ref={nameRef} id="name" name="name" placeholder="Pangalan mo" autoComplete="nickname" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!errors.name} aria-describedby="name-err" enterKeyHint="done" /><p id="name-err" className="err empty:hidden">{errors.name}</p></>}
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="sr-only" />
      <div>
        <label className="flex gap-3 items-start font-semibold py-1"><input type="checkbox" name="consent" className="size-6 mt-0.5 shrink-0 accent-crimson" aria-invalid={!!errors.consent} aria-describedby="consent-err" />Oo, ipakita ang pangalan at pagbati ko sa KapitBati.</label>
        <p id="consent-err" className="err empty:hidden">{errors.consent}</p>
      </div>
      <div><button className="btn btn-crimson w-full sm:w-auto !text-xl !min-h-[62px] !px-10" disabled={busy || !open}>{busy ? "Ipinapadala…" : "Ibigay ang Pamasko!"}</button></div>
      <p role="status" className="err !mt-0 empty:hidden">{!open ? SAY.closed : SAY[state.status]}</p>
    </form>
  );
}
