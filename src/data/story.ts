// Every entry is tied to a source listed in docs/FACT_CHECK_REGISTER.md.
export interface StoryEvent {
  id: string;
  year: string;
  title: string;
  text: string;
  source: string;
  note?: string;
}

export const STORY: StoryEvent[] = [
  {
    id: "1971",
    year: "1971",
    title: "Merle starts work in a campus cafeteria",
    text: "Merle's father died when she was 20. She worked at the University of the Philippines Los Baños student union cafeteria, where she baked, decorated cakes and delivered food.",
    source: "Philstar, 15 Aug 2011",
  },
  {
    id: "1977",
    year: "1977",
    title: "Merle and Nelson marry",
    text: "Philstar reports that Nelson was a baker at the same cafeteria, and that he later worked full time as a baker at the International Rice Research Institute.",
    source: "Philstar, 15 Aug 2011",
    note: "HICAPS describes it differently: Nelson as baker, cake decorator and driver at the UPLB Food Service Unit, and Merle starting with a small home oven. Both accounts are shown.",
  },
  {
    id: "1996",
    year: "January 1996",
    title: "Mer-Nel's Cake House opens in Los Baños",
    text: "Merle and Nelson started the business on The Grove Ave., Los Baños, Laguna. The name combines Merle and Nelson.",
    source: "HICAPS Marketing Corporation",
  },
  {
    id: "goal",
    year: "The goal",
    title: "Three cake orders a day",
    text: "Merle has said she hoped for three cake orders a day when she left her cafeteria job to give the business her full time.",
    source: "Philstar, 15 Aug 2011",
  },
  {
    id: "2011",
    year: "2011",
    title: "A Philstar profile",
    text: "The profile reports three delivery vans, a catering business, and a three-story events venue in Los Baños with a ballroom for 300 guests.",
    source: "Philstar, 15 Aug 2011",
  },
  {
    id: "2021",
    year: "2021",
    title: "25th anniversary",
    text: "Mer-Nel's marked 25 years. BusinessMirror covered the milestone in November 2021.",
    source: "BusinessMirror, 18 Nov 2021 (page not retrievable during build, pending check)",
  },
  {
    id: "2026",
    year: "2026",
    title: "Thirty years",
    text: "Counted from January 1996, 2026 marks thirty years since the cake house opened.",
    source: "Calculated from the documented founding date",
  },
];
