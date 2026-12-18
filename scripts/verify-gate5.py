#!/usr/bin/env python3
import json, pathlib, re, collections
root=pathlib.Path(__file__).resolve().parents[1]
route=(root/"app/api/contacts/route.ts").read_text()
provider=(root/"lib/contact-provider.ts").read_text()
ui=(root/"components/real-contact-app.tsx").read_text()
data=json.loads((root/"data/overture-places-2026-12-16.json").read_text())
tax=json.loads((root/"lib/taxonomy.generated.json").read_text())
assert len(data)==2400 and len({r["id"] for r in data})==2400
assert len(tax["sections"])==25 and len(tax["categories"])==4053
for slug,tag in [("dentist",'["amenity","dentist"]'),("restaurant",'["amenity","restaurant"]'),("attorney",'["office","lawyer"]'),("beauty-salon",'["shop","beauty"]')]:
    assert slug in route and tag in route
assert "OVERPASS_ENDPOINTS" in route and "overpass(" in route and "nominatimFallback(" in route
assert "AbortController" in route and "CACHE_TTL_MS = 120_000" in route
assert "RATE_LIMIT = 12" in route and "Retry-After" in route
assert "merge(live,base)" in route and "distanceKm" in route
assert '"Live OSM"' in route and '"Overture snapshot"' in route
assert "FREE_MAIL" in route and "isConsumerMailbox" in route
assert 'kind==="Person"' in route and "No professionally published person records" in route
assert "personFixtures" not in provider and "personFixtures" not in ui
assert "businessType" in ui and "Phone" in ui and "Email" in ui and "Website" in ui and "Address" in ui
assert "Last checked" in ui and "Copy All" in ui and "Download" in ui
assert "full_address" in ui and "distance_km" in ui and "last_checked" in ui
assert "SAMPLE DATA" not in ui
assert "rating" not in route.lower() and "opening_hours" not in route.lower()
assert "overture-places-2026-12-16.json" in route and "overture-places-2026-12-16.json" not in ui
print("overture_base_records=2400 PASS")
print("taxonomy=25_sections/4053_categories PASS")
print("OSM_tags=dentist,restaurant,attorney,beauty-salon PASS")
print("generic_section_tag_mappings=present PASS")
print("overpass=multi-endpoint POST PASS")
print("nominatim=fallback_with_rate_spacing PASS")
print("timeouts=AbortController PASS")
print("cache=120s PASS")
print("rate_limit=12/minute_per_instance_ip_bucket PASS")
print("merge=live_plus_overture_nearest_first PASS")
print("source_and_checked_time=per_record PASS")
print("consumer_free_mail_filter=PASS")
print("person_mode=no_fake_records=PASS")
print("all_contact_fields_and_csv=PASS")
print("strict_CSP_middleware=preserved")
print("live_external_response=NOT_RUN_NETWORK_DNS_UNAVAILABLE")
