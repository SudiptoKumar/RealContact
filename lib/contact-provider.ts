import type { TaxonomyCategory } from "./taxonomy-types";

export type ContactKind = "Business" | "Person";
export type ZipLocation = { zip: string; city: string; state: string; latitude: number; longitude: number; country: "US" };
export type Contact = {
  id: string; name: string; category: string; businessType?: string; subtitle: string; phone: string; email: string;
  website: string; address: string; source: string; lastChecked: string;
  latitude?: number; longitude?: number; distanceKm?: number; sample: boolean;
};
export type SearchRequest = { zip: ZipLocation; category: TaxonomyCategory; kind: ContactKind; radiusMiles: number };
export type SearchResult = {
  records: Contact[];
  provenance: "Live OSM" | "Overture snapshot" | "NO DATA";
  mappingLabel: string;
  mappingDetail: string;
  coverageNote?: string;
  emptyReason?: string;
};

export interface ContactDataProvider {
  resolveZip(zip: string, country: string): ZipLocation | null;
  search(request: SearchRequest): Promise<SearchResult>;
}

const ZIP_FIXTURES: Record<string, ZipLocation> = {
  "90210": { zip: "90210", city: "Beverly Hills", state: "CA", latitude: 34.0901, longitude: -118.4065, country: "US" },
  "10001": { zip: "10001", city: "New York", state: "NY", latitude: 40.7506, longitude: -73.9972, country: "US" },
  "60601": { zip: "60601", city: "Chicago", state: "IL", latitude: 41.8864, longitude: -87.6231, country: "US" },
};

function distanceMiles(aLat: number, aLon: number, bLat: number, bLon: number) {
  const radians = (degrees: number) => degrees * Math.PI / 180;
  const dLat = radians(bLat - aLat), dLon = radians(bLon - aLon);
  const value = Math.sin(dLat / 2) ** 2 + Math.cos(radians(aLat)) * Math.cos(radians(bLat)) * Math.sin(dLon / 2) ** 2;
  return 3958.8 * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value));
}

function mappingPresentation(category: TaxonomyCategory) {
  const overtureName = category.overtureCategory.split("_").map((part) => part ? part[0].toUpperCase() + part.slice(1) : "").join(" ");
  if (category.mappingTier === "fuzzy") return { allowed: false, label: "Mapping held for review", detail: "This category has no safe exact match in the current Overture mapping." };
  if (category.mappingTier === "parent" || category.mappingTier === "child") return { allowed: true, label: "Broader category match", detail: `Mapped to Overture category: ${overtureName} (${category.overtureCategory}).` };
  if (category.mappingTier === "section") return { allowed: true, label: "Section-level broader results", detail: `Mapped only to Overture section: ${overtureName} (${category.overtureCategory}).` };
  return { allowed: true, label: category.mappingTier === "manual" ? "Manual mapping" : "Exact category match", detail: `Overture category: ${overtureName} (${category.overtureCategory}).` };
}

/** One client-facing provider. Business records are fetched from the server-only Overture data route. */
export const contactProvider: ContactDataProvider = {
  resolveZip(zip, country) {
    if (country !== "US") return null;
    return ZIP_FIXTURES[zip] ?? null;
  },
  async search(request) {
    const mapping = mappingPresentation(request.category);
    const params = new URLSearchParams({
      zip: request.zip.zip,
      category: request.category.slug,
      radiusMiles: String(request.radiusMiles),
      kind: request.kind,
      section: request.category.sectionSlug,
    });
    const response = await fetch(`/api/contacts?${params.toString()}`, { method: "GET", cache: "no-store" });
    if (!response.ok) throw new Error("Real contact data service is temporarily unavailable.");
    const payload = await response.json() as { records: Contact[]; liveStatus?: string; coverageNote?: string; emptyReason?: string };
    return {
      records: payload.records,
      provenance: payload.records.some((r) => r.source === "Live OSM") ? "Live OSM" : payload.records.length ? "Overture snapshot" : "NO DATA",
      mappingLabel: mapping.label,
      mappingDetail: mapping.detail,
      coverageNote: payload.coverageNote,
      emptyReason: payload.emptyReason,
    };
  },
};
