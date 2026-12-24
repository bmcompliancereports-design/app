import type { Metadata } from "next";
import Link from "next/link";
import { ActionButton, PhotoUpload, SignIn } from "@/components/Admin";
import { adminDb } from "@/lib/supabase";
import type { AdminGreeting, AdminPhoto, GreetingStatus } from "@/lib/types";
import { deletePhoto, eraseGreeting, setFeatured, setPhotoApproved, setStatus, setSubmissionsOpen, signOut } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
const TABS: [GreetingStatus, string][] = [["pending", "Naghihintay"], ["approved", "Nakasindi"], ["rejected", "Hindi ipinakita"]];
const when = new Intl.DateTimeFormat("fil-PH", { timeZone: "Asia/Manila", dateStyle: "medium", timeStyle: "short" });
const PAGE = 50;

export default async function Admin({ searchParams }: { searchParams: Promise<{ tab?: string; p?: string }> }) {
  const db = await adminDb();
  if (!db) return <main className="min-h-dvh grid place-items-center p-6"><SignIn /></main>;
  const q = await searchParams;
  const photosTab = q.tab === "photos";
  const tab = TABS.find(([t]) => t === q.tab)?.[0] ?? "pending";
  const page = Math.max(0, Math.floor(Number(q.p) || 0));

  const [settings, ...counts] = await Promise.all([
    db.from("site_settings").select("submissions_open").eq("id", 1).single(),
    ...TABS.map(([t]) => db.from("greetings").select("id", { count: "exact", head: true }).eq("status", t)),
  ]);
  if (settings.error || counts.some((c) => c.error)) throw new Error("admin: database unavailable");
  const open = settings.data.submissions_open as boolean;

  return (
    <main className="mx-auto max-w-[1080px] px-5 py-8">
      <header className="flex flex-wrap items-center gap-x-6 gap-y-3 mb-8">
        <h1 className="display font-semibold text-4xl mr-auto">Mga pagbati</h1>
        <ActionButton run={setSubmissionsOpen.bind(null, !open)} confirm={open ? "Isara ang pagtanggap ng pagbati?" : undefined} className="btn btn-line">{open ? "Isara ang pagtanggap" : "Buksan ang pagtanggap"}</ActionButton>
        <form action={signOut}><button className="link">Mag-sign out</button></form>
      </header>
      {!open && <p className="mb-6 p-4 bg-crimson text-paper font-bold">Sarado ang pagtanggap ng pagbati.</p>}
      <nav className="flex flex-wrap gap-x-7 mb-8 border-b-2 border-ink" aria-label="Mga listahan">
        {TABS.map(([t, label], i) => <Link key={t} href={`/admin?tab=${t}`} aria-current={!photosTab && t === tab ? "page" : undefined} className="py-3 font-bold text-muted aria-[current]:text-ink aria-[current]:shadow-[inset_0_-5px_0_var(--accent-crimson)]">{label} <span className="tabular-nums">{counts[i]!.count}</span></Link>)}
        <Link href="/admin?tab=photos" aria-current={photosTab ? "page" : undefined} className="py-3 font-bold text-muted aria-[current]:text-ink aria-[current]:shadow-[inset_0_-5px_0_var(--accent-crimson)]">Mga larawan</Link>
      </nav>
      {photosTab ? <Photos db={db} /> : <Queue db={db} tab={tab} page={page} total={counts[TABS.findIndex(([t]) => t === tab)]!.count ?? 0} />}
    </main>
  );
}

type Db = NonNullable<Awaited<ReturnType<typeof adminDb>>>;

async function Queue({ db, tab, page, total }: { db: Db; tab: GreetingStatus; page: number; total: number }) {
  // Oldest first while waiting, newest first afterwards.
  const { data, error } = await db.from("greetings").select("id, name, message, status, featured, flags, created_at").eq("status", tab).order("created_at", { ascending: tab === "pending" }).order("id").range(page * PAGE, page * PAGE + PAGE - 1);
  if (error) throw new Error(error.message);
  const rows: AdminGreeting[] = data.map(({ created_at, ...r }) => ({ ...r, createdAt: created_at }));
  if (!rows.length) return <p className="prose py-10">{tab === "pending" ? "Nabasa na po lahat. Walang naghihintay." : "Wala pang laman."}</p>;
  return (
    <>
      <ul className="grid gap-4">
        {rows.map((g) => (
          <li key={g.id} className="bg-raised p-6 grid gap-5 md:grid-cols-[1fr_auto] shadow-[0_1px_0_var(--paper-deep)]" data-testid="queue-item">
            <div className="min-w-0">
              {g.flags.length > 0 && <p className="font-bold text-crimson mb-2">Pakisuri: {g.flags.join(", ")}</p>}
              <p className="prose whitespace-pre-line break-words">{g.message}</p>
              <p className="mt-3 break-words"><strong>{g.name}</strong> <span className="hint">{when.format(new Date(g.createdAt))}</span></p>
            </div>
            <div className="flex md:flex-col gap-3 flex-wrap">
              {tab !== "approved" && <ActionButton run={setStatus.bind(null, g.id, "approved")} className="btn btn-crimson">Sindihan</ActionButton>}
              {tab !== "rejected" && <ActionButton run={setStatus.bind(null, g.id, "rejected")} className="btn btn-line">Huwag ipakita</ActionButton>}
              {tab === "approved" && <ActionButton run={setFeatured.bind(null, g.id, !g.featured)} className="link">{g.featured ? "Alisin sa tampok" : "Itampok"}</ActionButton>}
              {tab === "rejected" && <ActionButton run={eraseGreeting.bind(null, g.id)} confirm="Burahin nang tuluyan? Hindi na ito maibabalik." className="link">Burahin nang tuluyan</ActionButton>}
            </div>
          </li>
        ))}
      </ul>
      <nav className="flex gap-8 mt-8" aria-label="Mga pahina">
        {page > 0 && <Link className="link" href={`/admin?tab=${tab}&p=${page - 1}`}>Nakaraan</Link>}
        {(page + 1) * PAGE < total && <Link className="link" href={`/admin?tab=${tab}&p=${page + 1}`}>Susunod</Link>}
      </nav>
    </>
  );
}

async function Photos({ db }: { db: Db }) {
  const cols = "id, alt, width, height, tone, approved";
  const [o, c] = await Promise.all([db.from("official_portraits").select(`${cols}, body`).order("created_at"), db.from("public_photos").select(cols).order("created_at")]);
  if (o.error || c.error) throw new Error("photos unavailable");
  const photos: AdminPhoto[] = [...o.data.map(({ body, ...p }) => ({ ...p, kind: body })), ...c.data.map((p) => ({ ...p, kind: "community" as const }))];
  const LABEL = { SB: "Sangguniang Barangay", SK: "Sangguniang Kabataan", community: "KapitBati" };
  return (
    <>
      <PhotoUpload />
      <ul className="grid gap-6 mt-8 md:grid-cols-2">
        {photos.map((p) => (
          <li key={p.id} className="bg-raised" data-testid="photo-item">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/admin/photo/${p.id}`} alt={p.alt} width={p.width} height={p.height} className="w-full h-auto" />
            <div className="p-5"><p className="font-bold">{LABEL[p.kind]}: {p.approved ? "nakikita ng publiko" : "hindi pa nakikita"}</p><p className="hint">{p.alt}</p>
              <div className="flex flex-wrap items-center gap-5 mt-4">
                <ActionButton run={setPhotoApproved.bind(null, p.kind, p.id, !p.approved)} className={p.approved ? "btn btn-line" : "btn btn-crimson"} confirm={p.approved ? undefined : "Pumayag na ba ang lahat ng nasa larawan na ipakita ito sa publiko?"}>{p.approved ? "Itago" : "Aprubahan"}</ActionButton>
                <ActionButton run={deletePhoto.bind(null, p.kind, p.id)} confirm="Burahin ang larawan? Hindi na ito maibabalik." className="link">Burahin</ActionButton>
              </div></div>
          </li>
        ))}
      </ul>
    </>
  );
}
