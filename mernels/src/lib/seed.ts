/**
 * Demonstration seed data. Names follow the brief's documented product family
 * (chocolate cakes, decorated celebration cakes). Sizes and prices are
 * placeholders for the demo and must be replaced by the owner in /admin.
 * Branch towns come from public delivery-listing URLs cited in the brief;
 * street addresses are not published here because they were not verified.
 */
export const seedBranches = [
  {
    id: "los-banos",
    name: "Los Baños",
    town: "Los Baños, Laguna",
    addressNote: "Address pending verification",
    slotCapacity: 6,
    capacityNote: "Demo capacity. Set real limits per pickup window.",
    sort: 0,
  },
  {
    id: "imall-canlubang",
    name: "iMall Canlubang",
    town: "Calamba, Laguna",
    addressNote: "Listed on a delivery platform; address pending verification",
    slotCapacity: 4,
    capacityNote: "Demo capacity.",
    sort: 1,
  },
  {
    id: "lipa",
    name: "Lipa",
    town: "Lipa, Batangas",
    addressNote: "Listed on a delivery platform; address pending verification",
    slotCapacity: 4,
    capacityNote: "Demo capacity.",
    sort: 2,
  },
];

export const seedProducts = [
  {
    id: "chocolate-heart",
    name: "Chocolate Cake, Heart",
    category: "Chocolate cakes",
    occasions: ["birthday", "anniversary", "pasalubong", "gift"],
    description: "The heart-shaped chocolate cake. Sizes and prices shown are demonstration values.",
    assetId: "cake-full",
    allowsGreeting: true,
    sort: 0,
    variants: [
      { label: "Regular (demo size)", priceCents: 65000 },
      { label: "Large (demo size)", priceCents: 95000 },
    ],
  },
  {
    id: "chocolate-round",
    name: "Chocolate Cake, Round",
    category: "Chocolate cakes",
    occasions: ["birthday", "family", "pasalubong", "gift"],
    description: "Round chocolate cake. Sizes and prices shown are demonstration values.",
    assetId: "cake-round",
    allowsGreeting: true,
    sort: 1,
    variants: [
      { label: "8 inch (demo)", priceCents: 60000 },
      { label: "10 inch (demo)", priceCents: 85000 },
    ],
  },
  {
    id: "celebration",
    name: "Decorated Celebration Cake",
    category: "Celebration cakes",
    occasions: ["birthday", "graduation", "family", "anniversary"],
    description: "Chocolate cake with piped icing decoration and a greeting. Prices shown are demonstration values.",
    assetId: "cake-celebration",
    allowsGreeting: true,
    sort: 2,
    variants: [
      { label: "Single tier (demo)", priceCents: 120000 },
      { label: "Two tier (demo)", priceCents: 240000 },
    ],
  },
];

export const OCCASIONS: Record<string, string> = {
  birthday: "Birthday",
  graduation: "Graduation",
  family: "Family gathering",
  anniversary: "Anniversary",
  gift: "Gift",
  pasalubong: "Pasalubong",
};

export const PICKUP_SLOTS = ["10:00", "12:00", "14:00", "16:00", "18:00"] as const;
export const GREETING_FEE_CENTS = 5000; // demo value
export const GREETING_MAX = 40;
export const LEAD_DAYS = 1;
export const BOOKING_WINDOW_DAYS = 30;
