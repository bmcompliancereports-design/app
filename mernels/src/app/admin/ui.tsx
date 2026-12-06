"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import type { ActionState } from "./actions";

export function ActionForm({
  action,
  children,
  className = "",
  submit = "Save",
  resetKey,
}: {
  action: (s: ActionState, fd: FormData) => Promise<ActionState>;
  children: React.ReactNode;
  className?: string;
  submit?: string;
  /** Changes when saved data changes, so fields remount with the new values while the status message stays. */
  resetKey?: string;
}) {
  const [state, formAction] = useActionState(action, null);
  return (
    <form action={formAction} className={className}>
      <div key={resetKey} className="contents">{children}</div>
      <div className="flex flex-wrap items-center gap-3">
        <Submit label={submit} />
        <span aria-live="polite" className={`text-[0.8125rem] font-semibold ${state?.error ? "text-red" : "text-green"}`}>
          {state?.error ?? state?.ok ?? ""}
        </span>
      </div>
    </form>
  );
}

function Submit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="rounded-md bg-choc px-3.5 py-2 text-[0.8125rem] font-bold text-cream disabled:opacity-50">
      {pending ? "Saving…" : label}
    </button>
  );
}

const TABS = [
  { href: "/admin", label: "Orders" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/branches", label: "Branches & capacity" },
  { href: "/admin/inquiries", label: "Inquiries" },
  { href: "/admin/reports", label: "Reports" },
];

export function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="Dashboard" className="flex gap-1 overflow-x-auto no-scrollbar">
      {TABS.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={path === t.href ? "page" : undefined}
          className={`whitespace-nowrap rounded-md px-3 py-2 text-[0.875rem] font-semibold ${path === t.href ? "bg-choc text-cream" : "text-choc hover:bg-choc/10"}`}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
