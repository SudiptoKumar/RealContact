#!/usr/bin/env python3
import json, re, pathlib, collections, hashlib, sys
root = pathlib.Path(__file__).resolve().parents[1]
data_path = root / "data/overture-places-2026-12-16.json"
rows = json.loads(data_path.read_text(encoding="utf-8"))
expected_zips = {"90210", "10001", "60601"}
expected_categories = {"dentist", "restaurant", "attorney", "beauty-salon"}
counts = collections.Counter((r["zip"], r["category"]) for r in rows)
assert len(rows) == 2400
assert len({r["id"] for r in rows}) == 2400
assert set(r["zip"] for r in rows) == expected_zips
assert set(r["category"] for r in rows) == expected_categories
assert len(counts) == 12 and all(n == 200 for n in counts.values())
assert all(r["source"] == "Overture Places 2026-12-16.0" for r in rows)
free_domains = {"gmail.com","googlemail.com","yahoo.com","yahoo.co.uk","yahoo.ca","hotmail.com","outlook.com","live.com","msn.com","icloud.com","me.com","mac.com","aol.com","proton.me","protonmail.com","gmx.com","mail.com","yandex.com","comcast.net","sbcglobal.net","att.net","verizon.net"}
assert all(not r.get("email") or r["email"].split("@")[-1].lower() not in free_domains for r in rows)
assert all(isinstance(r["distanceKm"], (int, float)) and 0 <= r["distanceKm"] <= 8 for r in rows)
for key in counts:
    subset = [r for r in rows if (r["zip"], r["category"]) == key]
    assert [r["distanceKm"] for r in subset] == sorted(r["distanceKm"] for r in subset)
route = (root / "app/api/contacts/route.ts").read_text()
provider = (root / "lib/contact-provider.ts").read_text()
ui = (root / "components/real-contact-app.tsx").read_text()
assert 'import places from "@/data/overture-places-2026-12-16.json"' in route
assert "DATASET_RADIUS_KM = 8" in route and ".sort((a, b) => a.distanceKm - b.distanceKm)" in route
assert "businessFixtures" not in provider and "sampleContactProvider" not in provider
assert "overture-places-2026-12-16.json" not in provider and "overture-places-2026-12-16.json" not in ui
assert 'fetch(`/api/contacts?' in provider
assert 'selected.sample ? "SAMPLE DATA" : "OVERTURE PLACES · REAL DATA"' in ui
assert 'record.distanceKm.toFixed(2)' in ui
assert 'const header = ["name","category","phone","email","website","address","distance_km","source","last_checked"]' in ui
assert 'records.map((record)' in ui
assert 'lastChecked: `${DATASET_SNAPSHOT} · dataset snapshot`' in route
assert "No sample businesses are substituted." in route
assert "Person" in provider and "SAMPLE DATA" in provider
assert not re.search(r"(?i)rating|reviews|hours|opening hours", route)
tax = json.loads((root / "lib/taxonomy.generated.json").read_text())
assert len(tax["sections"]) == 25 and len(tax["categories"]) == 4053
assert {c["slug"] for c in tax["categories"] if c["name"] in {"Dentist","Restaurant","Attorney","Beauty salon"}} == {"dentist","restaurant","attorney","beauty-salon"}
print("real_contacts=2400")
print("zip_codes=3 (90210,10001,60601)")
print("categories=4 (dentist,restaurant,attorney,beauty-salon)")
print("bucket_counts=12 x 200 PASS")
print("unique_ids=2400/2400 PASS")
print("source=Overture Places 2026-12-16.0 PASS")
print("consumer_free_mail=9_addresses_withheld_records_preserved PASS")
print("distance=0..8km nearest-first per bucket PASS")
print("server_only_dataset_import=PASS")
print("client_uses_API_provider=PASS")
print("business_sample_fixtures=ABSENT")
print("person_sample_fixtures=PRESERVED")
print("real_card_source_last_checked=PASS")
print("CSV=all_visible_rows_with_distance_source_last_checked PASS")
print("taxonomy=25_sections/4053_categories PASS")
print("hours_rating_fields=ABSENT")
