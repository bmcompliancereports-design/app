import { ActOne } from "@/components/home/ActOne";
import { Hometown } from "@/components/home/Hometown";
import { Founders } from "@/components/home/Founders";
import { Collection } from "@/components/home/Collection";
import { ConfigureAct, PickupAct, ClosingAct } from "@/components/home/Ordering";
import { bookingWindow, listBranches, listProducts } from "@/lib/store";
import { toConfig } from "@/lib/view";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [products, branches] = await Promise.all([listProducts(), listBranches()]);
  const win = bookingWindow();
  return (
    <>
      <ActOne />
      <Hometown />
      <Founders />
      <Collection
        items={products.map((p) => ({
          id: p.id,
          name: p.name,
          assetId: p.asset_id,
          occasions: p.occasions,
          fromCents: Math.min(...p.variants.map((v) => v.price_cents)),
        }))}
      />
      <ConfigureAct products={products.filter((p) => p.variants.length).map(toConfig)} />
      <PickupAct branches={branches} minDate={win.min} maxDate={win.max} />
      <ClosingAct />
    </>
  );
}
