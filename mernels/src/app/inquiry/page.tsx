import type { Metadata } from "next";
import { InquiryForm } from "./InquiryForm";
import { OrderDisclosure } from "@/components/Disclosure";
import { listBranches } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Ask a question" };

export default async function Inquiry() {
  const branches = await listBranches();
  return (
    <div className="grid gap-10 px-[var(--gutter)] pb-24 pt-12 md:grid-cols-12 md:pt-16">
      <div className="md:col-span-5">
        <p className="eyebrow text-red">Inquiries</p>
        <h1 className="display h-lg mt-3 text-choc">Ask about a custom or large order.</h1>
        <OrderDisclosure className="mt-8" />
      </div>
      <div className="md:col-span-6 md:col-start-7">
        <InquiryForm branches={branches.map((b) => ({ id: b.id, name: b.name }))} />
      </div>
    </div>
  );
}
