/**
 * Static site configuration. Content that changes often lives in the
 * database (see prisma/schema.prisma); this file holds navigation & branding.
 */
export const site = {
  stateNumber: 2217,
  title: "State 2217 · Whiteout Survival",
  shortTitle: "S2217",
  description:
    "Official community hub for Whiteout Survival State 2217 — alliances, NAP rules, SvS schedule, guides, and transfer applications.",
  nav: [
    { href: "/", label: "Home" },
    { href: "/alliances", label: "Alliances" },
    { href: "/rules", label: "Rules & NAP" },
    { href: "/events", label: "Events" },
    { href: "/guides", label: "Guides" },
    { href: "/hall-of-fame", label: "Hall of Fame" },
    { href: "/transfer", label: "Transfer" },
  ],
} as const;

export const ruleCategories: Record<string, string> = {
  general: "General Conduct",
  nap: "Non-Aggression Pact",
  "kill-event": "Kill Event",
  facilities: "Castle & Facilities",
  gathering: "Gathering",
  svs: "State vs State",
};

export const eventCategories: Record<string, { label: string; color: string }> = {
  state: { label: "State", color: "var(--c-ice)" },
  svs: { label: "SvS", color: "var(--c-fire)" },
  alliance: { label: "Alliance", color: "var(--c-violet)" },
  castle: { label: "Sunfire Castle", color: "var(--c-gold)" },
  other: { label: "Other", color: "var(--c-muted)" },
};

export const guideCategories: Record<string, string> = {
  beginner: "Beginner",
  svs: "SvS",
  heroes: "Heroes",
  progression: "Progression",
  events: "Events",
};
