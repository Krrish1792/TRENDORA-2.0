export type TribeKey = "void-collective" | "solar-rebels" | "earth-nomads";

export type TribeDefinition = {
  slug: TribeKey;
  name: string;
  description: string;
  memberCount: string;
  accent: string;
};

export const TRIBES: Record<TribeKey, TribeDefinition> = {
  "void-collective": {
    slug: "void-collective",
    name: "VOID COLLECTIVE",
    description: "Dark / Minimal / Raw",
    memberCount: "247 members",
    accent: "#9B5DE5",
  },
  "solar-rebels": {
    slug: "solar-rebels",
    name: "SOLAR REBELS",
    description: "Vibrant / Street / Bold",
    memberCount: "189 members",
    accent: "#F72585",
  },
  "earth-nomads": {
    slug: "earth-nomads",
    name: "EARTH NOMADS",
    description: "Earthy / Cultural / Real",
    memberCount: "156 members",
    accent: "#4CAF50",
  },
};

export function getTribeBySlug(slug: string): TribeDefinition | null {
  if (slug in TRIBES) {
    return TRIBES[slug as TribeKey];
  }

  return null;
}
