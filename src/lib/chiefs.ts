/** Known State 2217 Chief IDs for instant in-page profile cards. */
export const PRESIDENT_CHIEF_ID = "293961257";

export const R5_CHIEF_IDS: Record<string, string> = {
  ZOE: "347456568",
  ZOA: "318504288",
  ASS: "342323209",
  DWN: "321199342",
  TP1: "340701314",
};

const PRESIDENT_ID_MATCHERS: Array<{ pattern: RegExp; chiefId: string }> = [
  { pattern: /wooju|우주/i, chiefId: "293961257" },
  { pattern: /\bpan\b|팬pan/i, chiefId: "280255484" },
  { pattern: /\bbp\b/i, chiefId: "330238636" },
  { pattern: /pooh|판다짱/i, chiefId: "328736442" },
  { pattern: /minje|민제/i, chiefId: "421766209" },
];

export function findPresidentChiefId(name: string): string | null {
  for (const m of PRESIDENT_ID_MATCHERS) {
    if (m.pattern.test(name)) return m.chiefId;
  }
  return null;
}
