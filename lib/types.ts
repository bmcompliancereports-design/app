export type Greeting = {
  id: string; name: string; message: string;
  featured: boolean; approvedAt: string;
};
export type Photo = { id: string; alt: string; width: number; height: number; tone: string };
export type Portrait = Photo & { body: "SB" | "SK" };
export type Season = "christmas2026" | "newyear2027";
export type Settings = { submissionsOpen: boolean; season: Season };
export type GreetingStatus = "pending" | "approved" | "rejected";
export type AdminGreeting = Omit<Greeting, "approvedAt"> & { status: GreetingStatus; flags: string[]; createdAt: string };
export type PhotoKind = "SB" | "SK" | "community";
export type AdminPhoto = Photo & { kind: PhotoKind; approved: boolean };

export const LIMITS = { name: 40, messageMin: 4, messageMax: 240 } as const;
