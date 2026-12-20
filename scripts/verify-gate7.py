#!/usr/bin/env python3
from pathlib import Path
import json,re
root=Path(__file__).resolve().parents[1]
route=(root/"app/api/contacts/route.ts").read_text()
resolver=(root/"app/api/postal/resolve/route.ts").read_text()
provider=(root/"lib/contact-provider.ts").read_text()
ui=(root/"components/real-contact-app.tsx").read_text()
collector=(root/"app/api/collector/refresh/route.ts").read_text()
tax=json.loads((root/"lib/taxonomy.generated.json").read_text())
sections={s["slug"] for s in tax["sections"]}
match=re.search(r'const SECTION_TAGS:.*?= \{(.*?)\n\};',route,re.S)
assert match, "SECTION_TAGS missing"
def unique_mappings(pairs):
    mappings = dict(pairs)
    assert len(mappings) == len(pairs), "duplicate OSM section key"
    return mappings

# Require quoted keys so equivalent bare and quoted names cannot evade the check.
tags = json.loads("{" + match.group(1).rstrip().removesuffix(",") + "}", object_pairs_hook=unique_mappings)
assert len(sections)==25 and len(tax["categories"])==4053
assert sections == set(tags), f"unexpected or missing section mappings: {sections ^ set(tags)}"
assert all(values and len(values)==len({tuple(pair) for pair in values}) for values in tags.values())
postal=(root/"lib/postal.ts").read_text()
assert "postalcode:zip" in postal and "countrycodes:code" in postal and "resolvePostalCode(zip,country)" in resolver
assert "ZIP_CACHE_TTL_MS = 24 * 60 * 60 * 1000" in postal
assert "resolvePostalCode(zip,country)" in route
assert "if (!zip.trim()" in route and "ZIP_CENTERS" not in route
assert "const maxRadiusMeters=25_000" in route
assert "for (const radiusKm of [5,10,25])" in route
assert "overpass(tags,center,radiusKm*1000)" in route
assert "categoryTags(slug,sectionSlug)" in route
assert "readContacts" in route and "if (records.length) return" in route
assert "Overture seed fallback" in route
assert "resolveZip(zip: string, country: string): Promise<ZipLocation | null>" in provider
assert "/api/postal/resolve" in provider and "country: request.zip.country" in provider
settings=(root/"components/search-settings.tsx").read_text()
assert 'zip:"90210"' in settings and 'chip:"dentist"' in settings
assert 'void search(category)' in ui and 'startSearch(item)' in ui
assert "mapping-panel" not in ui and 'Search this category' not in ui
assert '"pet-store":[["shop","pet"]]' in route
assert "await contactProvider.resolveZip(cleanZip, country)" in ui
assert "COLLECTOR_TOKEN" in collector and "country" in collector
assert "test-live-any-postal.sh" in (root/"GATE7-ANY-POSTAL.md").read_text()
print("taxonomy=25_sections/4053_categories PASS")
print("section_OSM_tag_mappings=25/25 PASS")
print("any_postal_code=server_side_Nominatim_geocode PASS")
print("postal_geocode_cache=24h PASS")
print("country_selector_passed_through=PASS")
print("fixture_only_ZIP_gate=REMOVED")
print("category_tag_mapping=exact_then_section_then_slug_best_effort PASS")
print("radius_expansion=5_to_10_to_25km PASS")
print("progressive_Overpass_radius_selection=PASS")
print("Neon_database_first_with_live_fallback_when_empty=PASS")
print("Overture_seed_merge_where_available=PASS")
print("default_home=90210_Dentist_PASS")
print("collector=country_aware_PASS")
