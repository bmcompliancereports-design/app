/**
 * Historical fact register. Only entries listed here may appear in public copy.
 *
 * status:
 *   "brief"    supplied in the G. Studio brief with cited sources; independent
 *              re-reading of the sources is still required before launch
 *              (the build environment could not reach the publishers).
 *   "verified" read against the source by a person; record who and when.
 *   "conflict" sources disagree; copy must not pick one version.
 */
export type Fact = {
  id: string;
  statement: string;
  status: "brief" | "verified" | "conflict";
  sources: string[];
  note?: string;
};

const S = {
  philstar: "https://www.philstar.com/lifestyle/business-life/2011/08/15/716407/cakes-riches/amp/",
  hicaps: "https://hicaps.com.ph/mernels-cake-house/",
  bm: "https://businessmirror.com.ph/2021/11/18/mer-nels-is-home-of-the-famous-chocolate-cake/",
  bn: "https://www.businessnews.com.ph/success-story-lagunas-famous-chocolate-cake-mer-nels-20170329/",
  ala: "https://asialeadersawards.asia/news/details/14",
  rt1: "https://rising-tigers.asia/index.php/2022/03/06/ms-merle-balicao-mernels/",
  rt2: "https://rising-tigers.asia/index.php/2022/03/14/mer-nels-famous-chocolate-cake-is-love/",
};

export const facts: Fact[] = [
  {
    id: "founded",
    statement: "Mer-Nel's Cake House was established in January 1996 in Los Baños, Laguna.",
    status: "brief",
    sources: [S.philstar, S.bm, S.bn],
  },
  {
    id: "founders",
    statement: "It was founded by Merle Mendoza Balicao and Nelson Balicao.",
    status: "brief",
    sources: [S.philstar, S.rt1, S.ala],
  },
  {
    id: "name",
    statement: "The name Mer-Nel's combines Merle and Nelson.",
    status: "brief",
    sources: [S.bm, S.rt2],
  },
  {
    id: "experience",
    statement: "Both founders worked in food service before starting the business.",
    status: "conflict",
    sources: [S.philstar, S.hicaps, S.bn],
    note: "Published accounts differ on early employers and roles. Copy states only that both had food-service experience.",
  },
  {
    id: "three-a-day",
    statement: "In a 2011 Philippine Star interview, Merle recalled an early goal of three cake orders a day.",
    status: "brief",
    sources: [S.philstar],
  },
  {
    id: "chocolate",
    statement: "Mer-Nel's is known for its chocolate cakes, especially decorated celebration cakes.",
    status: "brief",
    sources: [S.bm, S.bn, S.rt2],
  },
  {
    id: "occasions",
    statement: "The cakes are bought for birthdays, graduations, family gatherings, gifts and pasalubong.",
    status: "brief",
    sources: [S.bm, S.hicaps],
  },
  {
    id: "25th",
    statement: "Mer-Nel's marked its 25th anniversary in 2021.",
    status: "brief",
    sources: [S.bm],
  },
  {
    id: "30th",
    statement: "2026 is the 30th year since the documented founding in 1996.",
    status: "brief",
    sources: ["Arithmetic from the founding date"],
  },
];

export const factById = (id: string) => {
  const f = facts.find((x) => x.id === id);
  if (!f) throw new Error(`Unregistered fact: ${id}`);
  return f;
};
