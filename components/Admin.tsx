"use client";
import { useActionState, useRef, useState, useTransition } from "react";
import { addPhoto, signIn } from "@/app/admin/actions";
import { rgbToHex } from "@/lib/color";

export function SignIn() {
  const [error, action, pending] = useActionState(signIn, "");
  return (
    <form action={action} className="letter w-full max-w-md grid gap-7">
      <h1 className="display font-semibold text-4xl">Para sa mga tagapangasiwa</h1>
      <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="username" required /></div>
      <div className="field"><label htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete="current-password" required /></div>
      <button className="btn" disabled={pending}>{pending ? "Sandali lang po…" : "Mag-sign in"}</button>
      <p role="alert" className="err !mt-0 empty:hidden">{error}</p>
    </form>
  );
}

export function ActionButton({ run, confirm: ask, className, children }: { run: () => Promise<void>; confirm?: string; className: string; children: React.ReactNode }) {
  const [pending, start] = useTransition();
  const [failed, setFailed] = useState(false);
  return (
    <span className="grid gap-1">
      <button className={className} disabled={pending} onClick={() => { if (ask && !confirm(ask)) return; setFailed(false); start(async () => { try { await run(); } catch { setFailed(true); } }); }}>{children}</button>
      {failed && <span role="alert" className="err !mt-0">Hindi nagawa. Subukan ulit.</span>}
    </span>
  );
}

/** Shrinks to 2400px and re-encodes, which also strips GPS and other camera data. */
async function prepare(file: File) {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const k = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
  const c = Object.assign(document.createElement("canvas"), { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  const enc = (t: string, q: number) => new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error())), t, q));
  let blob = await enc("image/webp", 0.86);
  if (blob.type !== "image/webp") blob = await enc("image/jpeg", 0.88);
  if (blob.size > 3_500_000) blob = await enc("image/jpeg", 0.7);
  if (blob.size > 3_500_000) throw new Error("too large");
  // Average colour, weighted toward saturated pixels so a grey sky does not win.
  const s = document.createElement("canvas"); s.width = s.height = 32;
  const x = s.getContext("2d")!; x.drawImage(c, 0, 0, 32, 32);
  const d = x.getImageData(0, 0, 32, 32).data; let r = 0, g = 0, b = 0, w = 0;
  for (let i = 0; i < d.length; i += 4) { const [p, q, t] = [d[i]!, d[i + 1]!, d[i + 2]!]; const m = 1 + (Math.max(p, q, t) - Math.min(p, q, t)) / 16; r += p * m; g += q * m; b += t * m; w += m; }
  return { blob, width: c.width, height: c.height, tone: rgbToHex([r / w, g / w, b / w]) };
}

export function PhotoUpload() {
  const [pending, start] = useTransition();
  const [note, setNote] = useState("");
  const form = useRef<HTMLFormElement>(null);
  return (
    <form ref={form} className="letter grid gap-6" onSubmit={(e) => {
      e.preventDefault();
      const f = new FormData(e.currentTarget), file = f.get("file") as File;
      setNote("");
      start(async () => {
        try {
          const p = await prepare(file);
          f.set("file", new File([p.blob], "photo", { type: p.blob.type })); f.set("width", String(p.width)); f.set("height", String(p.height)); f.set("tone", p.tone);
          const err = await addPhoto(f);
          setNote(err || "Na-upload na. Aprubahan ito sa ibaba para makita ng publiko.");
          if (!err) form.current?.reset();
        } catch { setNote("Hindi mabuksan ang larawan. Gumamit po ng JPG, PNG o WebP."); }
      });
    }}>
      <h2 className="display font-semibold text-3xl">Magdagdag ng larawan</h2>
      <input type="file" name="file" accept="image/jpeg,image/png,image/webp" required aria-label="Larawan" />
      <fieldset className="flex flex-wrap gap-x-7 gap-y-2"><legend className="font-bold mb-2">Saan po ito ilalagay?</legend>
        {[["SB", "Sangguniang Barangay"], ["SK", "Sangguniang Kabataan"], ["community", "KapitBati"]].map(([v, l], i) => <label key={v} className="flex gap-2 items-center min-h-11"><input type="radio" name="kind" value={v} defaultChecked={i === 0} className="size-5 accent-[var(--accent-crimson)]" />{l}</label>)}
      </fieldset>
      <div className="field"><label htmlFor="alt">Ano ang nasa larawan?</label><input id="alt" name="alt" required minLength={4} maxLength={200} aria-describedby="alt-h" /><p id="alt-h" className="hint mt-2">Binabasa ito para sa mga hindi nakakakita.</p></div>
      <div><button className="btn" disabled={pending}>{pending ? "Ina-upload…" : "I-upload"}</button></div>
      <p role="status" className="font-bold empty:hidden">{note}</p>
    </form>
  );
}
