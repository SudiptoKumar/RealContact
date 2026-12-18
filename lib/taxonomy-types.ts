export type MappingTier = "manual" | "exact" | "parent" | "child" | "fuzzy" | "section";
export type TaxonomyCategory = {
  gcid: string; name: string; section: string; sectionSlug: string; slug: string;
  worldCount: number | null; overtureCategory: string; mappingTier: MappingTier; overturePath: string[];
};
export type TaxonomySection = { name: string; slug: string; categoryCount: number };
