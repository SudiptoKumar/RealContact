import taxonomy from "./taxonomy.generated.json";
import type { TaxonomyCategory, TaxonomySection } from "./taxonomy-types";

export type { MappingTier, TaxonomyCategory, TaxonomySection } from "./taxonomy-types";
export const sections = taxonomy.sections as TaxonomySection[];
export const categories = taxonomy.categories as TaxonomyCategory[];
export const mappingTierCounts = taxonomy.mappingTierCounts;

export function categoryBySlug(slug: string) { return categories.find((item) => item.slug === slug); }
export function sectionBySlug(slug: string) { return sections.find((item) => item.slug === slug); }
export function categoriesForSection(slug: string) { return categories.filter((item) => item.sectionSlug === slug); }
export function popularCategories(limit = 8) {
  return [...categories].sort((a, b) => (b.worldCount ?? -1) - (a.worldCount ?? -1)).slice(0, limit);
}
export function formatCount(value: number | null) { return value === null ? "—" : new Intl.NumberFormat("en-US").format(value); }
