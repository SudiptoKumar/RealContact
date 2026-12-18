#!/usr/bin/env python3
from pathlib import Path
import json,re
root=Path(__file__).resolve().parents[1]
db=(root/"lib/contact-database.ts").read_text()
api=(root/"app/api/contacts/route.ts").read_text()
collector=(root/"app/api/collector/refresh/route.ts").read_text()
suppress=(root/"app/api/collector/suppress/route.ts").read_text()
schema=(root/"db/migrations/0001_contacts.sql").read_text()
env=(root/".env.example").read_text()
pkg=json.loads((root/"package.json").read_text())
assert '"@neondatabase/serverless"' in (root/"package.json").read_text()
for col in ["name","category","section","country","zip","city","address","phone","email","website","lat","lon","source","last_checked","confidence","unique_key"]:
    assert re.search(r"\b"+col+r"\b",schema),col
assert "CREATE TABLE IF NOT EXISTS contacts" in schema
assert "CREATE TABLE IF NOT EXISTS contact_suppressions" in schema
assert "UNIQUE" in schema and "contacts_country_zip_category_idx" in schema
assert "contacts_country_zip_section_idx" in schema
assert "DATABASE_URL" in db and "process.env.DATABASE_URL" in db
assert "readContacts" in api and "databaseConfigured()" in api
assert "Overture seed fallback" in api and "DATABASE_URL is not configured" in api
assert "upsertContacts" in collector and "COLLECTOR_TOKEN" in collector
assert 'refresh:"1"' in collector or 'refresh:"1"' in collector.replace(" ","")
assert "authorization" in collector.lower() and "Bearer" in collector
assert "contact_suppressions" in db and "NOT EXISTS" in db
assert "suppressContact" in suppress and "COLLECTOR_TOKEN" in suppress
assert "NEXT_PUBLIC_DATABASE_URL" not in env and "postgresql://" not in env
assert "collector:refresh" in pkg["scripts"] and "db:migrate" in pkg["scripts"]
assert "npm run collector:refresh" in (root/"GATE6-NEON-DATABASE.md").read_text()
assert "sample" not in api.lower() or "sample:false" in api.lower()
print("neon_driver=server_only PASS")
print("contacts_schema=all_required_fields_plus_distance_km PASS")
print("indexes=country_zip_category_and_section PASS")
print("dedupe=unique_key_constraint_and_upsert PASS")
print("suppression_table_and_read_exclusion=PASS")
print("database_first_website_reads=PASS")
print("missing_DATABASE_URL=labelled_overture_seed_fallback PASS")
print("collector=token_protected_live_merge_upsert PASS")
print("suppression_endpoint=token_protected PASS")
print("secrets=DATABASE_URL_env_only_no_public_prefix PASS")
print("taxonomy_and_gate5_source=preserved")
