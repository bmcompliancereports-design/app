import "server-only";
import type { Product } from "./store";
import type { ConfigProduct } from "@/components/Configurator";

export const toConfig = (p: Product): ConfigProduct => ({
  id: p.id,
  name: p.name,
  assetId: p.asset_id,
  occasions: p.occasions,
  allowsGreeting: p.allows_greeting,
  variants: p.variants.map((v) => ({ id: v.id, label: v.label, priceCents: v.price_cents })),
});
