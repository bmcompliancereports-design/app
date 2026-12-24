import type { Greeting, Photo } from "./types";

/** The eight worlds of KapitBati, in broadcast order. */
export const WORLDS = ["celebration", "festival", "postcards", "words", "kapitbahay", "typography", "album", "countdown"] as const;
export type World = (typeof WORLDS)[number];
export type Scene = { world: World; greetings: Greeting[]; photo: Photo | null };

const letters = (g: Greeting) => [...g.message].length;
const SEATS: Record<World, { n: number; fits: (g: Greeting) => boolean }> = {
  celebration: { n: 0, fits: () => false }, countdown: { n: 0, fits: () => false },
  festival: { n: 1, fits: () => true }, album: { n: 1, fits: () => true },
  words: { n: 1, fits: () => true },
  postcards: { n: 3, fits: (g) => letters(g) <= 150 }, kapitbahay: { n: 3, fits: (g) => letters(g) <= 110 },
  typography: { n: 1, fits: (g) => letters(g) <= 60 && !g.message.includes("\n") },
};

/** Plays the worlds in order until every greeting has been shown once. Same input, same show. */
export function programme(greetings: Greeting[], photos: Photo[], maxScenes = 80): Scene[] {
  const queue = [...greetings].sort((a, b) => Number(b.featured) - Number(a.featured));
  const scenes: Scene[] = []; let photo = 0;
  do {
    for (const world of WORLDS) {
      const seat = SEATS[world], chosen: Greeting[] = [];
      for (let i = 0; i < queue.length && chosen.length < seat.n; ) if (seat.fits(queue[i]!)) chosen.push(...queue.splice(i, 1)); else i++;
      if (seat.n && !chosen.length) continue;
      scenes.push({ world, greetings: chosen, photo: world === "album" && photos.length ? photos[photo++ % photos.length]! : null });
    }
  } while (queue.length && scenes.length < maxScenes);
  return scenes.slice(0, maxScenes);
}
