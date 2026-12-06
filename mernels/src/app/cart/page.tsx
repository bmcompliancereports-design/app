import type { Metadata } from "next";
import { Checkout } from "./Checkout";
import { bookingWindow, listBranches } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Cart and pickup" };

export default async function CartPage() {
  const branches = await listBranches();
  const w = bookingWindow();
  return (
    <div className="px-[var(--gutter)] pb-24 pt-12 md:pt-16">
      <Checkout branches={branches} minDate={w.min} maxDate={w.max} />
    </div>
  );
}
