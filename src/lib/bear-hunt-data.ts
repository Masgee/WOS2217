export type TroopType = "Infantry" | "Lancer" | "Marksman";

export type HeroPick = {
  name: string;
  troop: TroopType;
  /** File inside /public/heroes/ (e.g. "jeronimo.png"). Falls back to styled initials if missing. */
  image: string;
};

export type GenRecommendation = {
  gen: number;
  label: string;
  age: string;
  whale: {
    ratio: string;
    ratioNote: string;
    heroes: [HeroPick, HeroPick, HeroPick];
  };
  f2p: {
    ratio: string;
    ratioNote: string;
    heroes: [HeroPick, HeroPick, HeroPick];
  };
};

const h = (name: string, troop: TroopType, file?: string): HeroPick => ({
  name,
  troop,
  image: `/heroes/${file ?? `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.jpeg`}`,
});

/**
 * Bear Hunt Rally Leader recommendations (Gen 1 – Gen 12).
 * Edit hero names, image filenames, or troop ratios here anytime.
 */
export const BEAR_HUNT_GENS: GenRecommendation[] = [
  {
    gen: 1,
    label: "GEN 1",
    age: "Day 1–40",
    whale: {
      ratio: "1 : 1 : 8",
      ratioNote: "10% Infantry · 10% Lancer · 80% Marksman",
      heroes: [h("Jeronimo", "Infantry"), h("Molly", "Lancer"), h("Bahiti", "Marksman")],
    },
    f2p: {
      ratio: "1 : 2 : 7",
      ratioNote: "10% Infantry · 20% Lancer · 70% Marksman",
      heroes: [h("Sergey", "Infantry"), h("Molly", "Lancer"), h("Bahiti", "Marksman")],
    },
  },
  {
    gen: 2,
    label: "GEN 2",
    age: "Day 40–120",
    whale: {
      ratio: "1 : 1 : 8",
      ratioNote: "10% Infantry · 10% Lancer · 80% Marksman",
      heroes: [h("Jeronimo", "Infantry"), h("Philly", "Lancer", "phily.jpeg"), h("Alonso", "Marksman")],
    },
    f2p: {
      ratio: "1 : 1 : 8",
      ratioNote: "10% Infantry · 10% Lancer · 80% Marksman",
      heroes: [h("Flint", "Infantry"), h("Molly", "Lancer"), h("Bahiti", "Marksman")],
    },
  },
  {
    gen: 3,
    label: "GEN 3",
    age: "Day 120–190",
    whale: {
      ratio: "1 : 1 : 8",
      ratioNote: "10% Infantry · 10% Lancer · 80% Marksman",
      heroes: [h("Natalia", "Infantry"), h("Mia", "Lancer", "mia.png"), h("Alonso", "Marksman")],
    },
    f2p: {
      ratio: "1 : 1 : 8",
      ratioNote: "10% Infantry · 10% Lancer · 80% Marksman",
      heroes: [h("Flint", "Infantry"), h("Mia", "Lancer", "mia.png"), h("Bahiti", "Marksman")],
    },
  },
  {
    gen: 4,
    label: "GEN 4",
    age: "Day 190–270",
    whale: {
      ratio: "1 : 1 : 8",
      ratioNote: "10% Infantry · 10% Lancer · 80% Marksman",
      heroes: [h("Jeronimo", "Infantry"), h("Reina", "Lancer"), h("Alonso", "Marksman")],
    },
    f2p: {
      ratio: "1 : 1 : 8",
      ratioNote: "10% Infantry · 10% Lancer · 80% Marksman",
      heroes: [h("Flint", "Infantry"), h("Mia", "Lancer", "mia.png"), h("Lynn", "Marksman")],
    },
  },
  {
    gen: 5,
    label: "GEN 5",
    age: "Day 270–360",
    whale: {
      ratio: "1 : 1 : 8",
      ratioNote: "10% Infantry · 10% Lancer · 80% Marksman",
      heroes: [h("Jeronimo", "Infantry"), h("Reina", "Lancer"), h("Gwen", "Marksman")],
    },
    f2p: {
      ratio: "1 : 1 : 8",
      ratioNote: "10% Infantry · 10% Lancer · 80% Marksman",
      heroes: [h("Hector", "Infantry"), h("Mia", "Lancer", "mia.png"), h("Lynn", "Marksman")],
    },
  },
  {
    gen: 6,
    label: "GEN 6",
    age: "Day 360–440",
    whale: {
      ratio: "1 : 1 : 8",
      ratioNote: "10% Infantry · 10% Lancer · 80% Marksman",
      heroes: [h("Jeronimo", "Infantry"), h("Reina", "Lancer"), h("Wayne", "Marksman")],
    },
    f2p: {
      ratio: "1 : 1 : 8",
      ratioNote: "10% Infantry · 10% Lancer · 80% Marksman",
      heroes: [h("Hector", "Infantry"), h("Renee", "Lancer", "rene.jpeg"), h("Lynn", "Marksman")],
    },
  },
  {
    gen: 7,
    label: "GEN 7",
    age: "Day 440–520",
    whale: {
      ratio: "1 : 1 : 8",
      ratioNote: "10% Infantry · 10% Lancer · 80% Marksman",
      heroes: [h("Jeronimo", "Infantry"), h("Mia", "Lancer", "mia.png"), h("Bradley", "Marksman")],
    },
    f2p: {
      ratio: "1 : 1 : 8",
      ratioNote: "10% Infantry · 10% Lancer · 80% Marksman",
      heroes: [h("Hector", "Infantry"), h("Mia", "Lancer", "mia.png"), h("Bradley", "Marksman")],
    },
  },
  {
    gen: 8,
    label: "GEN 8",
    age: "Day 520–600",
    whale: {
      ratio: "1 : 1 : 8",
      ratioNote: "10% Infantry · 10% Lancer · 80% Marksman",
      heroes: [h("Jeronimo", "Infantry"), h("Mia", "Lancer", "mia.png"), h("Bradley", "Marksman")],
    },
    f2p: {
      ratio: "1 : 1 : 8",
      ratioNote: "10% Infantry · 10% Lancer · 80% Marksman",
      heroes: [h("Hector", "Infantry"), h("Mia", "Lancer", "mia.png"), h("Bradley", "Marksman")],
    },
  },
  {
    gen: 9,
    label: "GEN 9",
    age: "Day 600–680",
    whale: {
      ratio: "1 : 1 : 8",
      ratioNote: "10% Infantry · 10% Lancer · 80% Marksman",
      heroes: [h("Jeronimo", "Infantry"), h("Mia", "Lancer", "mia.png"), h("Bradley", "Marksman")],
    },
    f2p: {
      ratio: "1 : 1 : 8",
      ratioNote: "10% Infantry · 10% Lancer · 80% Marksman",
      heroes: [h("Hector", "Infantry"), h("Mia", "Lancer", "mia.png"), h("Bradley", "Marksman")],
    },
  },
  {
    gen: 10,
    label: "GEN 10",
    age: "Day 680+ (S2217)",
    whale: {
      ratio: "1 : 1 : 8",
      ratioNote: "10% Infantry · 10% Lancer · 80% Marksman",
      heroes: [h("Jeronimo", "Infantry"), h("Mia", "Lancer", "mia.png"), h("Blanchette", "Marksman")],
    },
    f2p: {
      ratio: "1 : 1 : 8",
      ratioNote: "10% Infantry · 10% Lancer · 80% Marksman",
      heroes: [h("Hector", "Infantry"), h("Mia", "Lancer", "mia.png"), h("Blanchette", "Marksman")],
    },
  },
  {
    gen: 11,
    label: "GEN 11",
    age: "Day 760+",
    whale: {
      ratio: "1 : 1 : 8",
      ratioNote: "10% Infantry · 10% Lancer · 80% Marksman",
      heroes: [h("Jeronimo", "Infantry"), h("Mia", "Lancer", "mia.png"), h("Rufus", "Marksman")],
    },
    f2p: {
      ratio: "1 : 1 : 8",
      ratioNote: "10% Infantry · 10% Lancer · 80% Marksman",
      heroes: [h("Hector", "Infantry"), h("Mia", "Lancer", "mia.png"), h("Blanchette", "Marksman")],
    },
  },
  {
    gen: 12,
    label: "GEN 12",
    age: "Day 840+",
    whale: {
      ratio: "1 : 1 : 8",
      ratioNote: "10% Infantry · 10% Lancer · 80% Marksman",
      heroes: [h("Jeronimo", "Infantry"), h("Mia", "Lancer", "mia.png"), h("Rufus", "Marksman")],
    },
    f2p: {
      ratio: "1 : 1 : 8",
      ratioNote: "10% Infantry · 10% Lancer · 80% Marksman",
      heroes: [h("Hector", "Infantry"), h("Mia", "Lancer", "mia.png"), h("Blanchette", "Marksman")],
    },
  },
];
