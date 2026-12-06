import type { Metadata } from "next";
import Link from "next/link";
import { isAdmin, usingDefaultPasscode } from "@/lib/auth";
import { dbMode } from "@/lib/db";
import { logout } from "./actions";
import { AdminNav } from "./ui";
import { LoginForm } from "./LoginForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Owner dashboard (demo)" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const ok = await isAdmin();
  return (
    <div className="min-h-screen bg-[#faf7f2] text-ink">
      <div className="border-b border-choc/15 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
          <div className="flex items-baseline gap-3">
            <Link href="/" className="display text-[1.375rem] text-red">Mer-Nel&rsquo;s</Link>
            <span className="text-[0.875rem] font-semibold text-choc/70">Owner dashboard · demonstration data</span>
          </div>
          {ok && (
            <form action={logout}>
              <button className="text-[0.875rem] font-semibold text-choc underline underline-offset-4">Sign out</button>
            </form>
          )}
        </div>
        {ok && <div className="px-4 pb-2"><AdminNav /></div>}
      </div>
      <p className="bg-cream-deep px-5 py-2 text-[0.8125rem] text-choc">
        Concept dashboard by G. Studio. All orders, inquiries and figures here are demonstration data, not Mer-Nel&rsquo;s business records.
        Database: {dbMode()}.
      </p>
      <div className="px-5 py-6">{ok ? children : <LoginForm showDefault={usingDefaultPasscode()} />}</div>
    </div>
  );
}
