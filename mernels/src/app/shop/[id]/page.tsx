import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Configurator } from "@/components/Configurator";
import { OrderDisclosure } from "@/components/Disclosure";
import { getProduct } from "@/lib/store";
import { toConfig } from "@/lib/view";
import { OCCASIONS } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const p = await getProduct((await params).id);
  return { title: p?.name ?? "Cake not found" };
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const p = await getProduct((await params).id);
  if (!p || p.variants.length === 0) notFound();
  return (
    <div className="px-[var(--gutter)] pb-24 pt-10 md:pt-14">
      <nav aria-label="Breadcrumb" className="text-[0.875rem] text-choc/70">
        <Link href="/shop" className="underline underline-offset-4">Shop</Link> <span aria-hidden>/</span> {p.name}
      </nav>
      <div className="mt-6 grid gap-6 md:grid-cols-12 md:items-end">
        <div className="md:col-span-7">
          <p className="eyebrow text-red">{p.category}</p>
          <h1 className="display h-lg mt-3 text-choc">{p.name}</h1>
          <p className="measure mt-4 text-choc/80">{p.description}</p>
          <p className="mt-2 text-[0.875rem] text-choc/65">Good for: {p.occasions.map((o) => OCCASIONS[o] ?? o).join(", ")}</p>
        </div>
        <OrderDisclosure className="md:col-span-4 md:col-start-9" />
      </div>
      <div className="mt-12">
        <Configurator products={[toConfig(p)]} lockProduct />
      </div>
    </div>
  );
}
