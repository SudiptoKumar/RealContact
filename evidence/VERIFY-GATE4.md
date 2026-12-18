# Gate 4 verification

```text
$ python3 scripts/verify-gate4.py
EXIT 0
real_contacts=2400
zip_codes=3 (90210,10001,60601)
categories=4 (dentist,restaurant,attorney,beauty-salon)
bucket_counts=12 x 200 PASS
unique_ids=2400/2400 PASS
source=Overture Places 2026-12-16.0 PASS
consumer_free_mail=9_addresses_withheld_records_preserved PASS
distance=0..8km nearest-first per bucket PASS
server_only_dataset_import=PASS
client_uses_API_provider=PASS
business_sample_fixtures=ABSENT
person_sample_fixtures=PRESERVED
real_card_source_last_checked=PASS
CSV=all_visible_rows_with_distance_source_last_checked PASS
taxonomy=25_sections/4053_categories PASS
hours_rating_fields=ABSENT

$ python3 scripts/verify-taxonomy.py
EXIT 0
sections=25
categories=4053
mapping_tiers={child:99, exact:711, fuzzy:83, manual:62, parent:987, section:2111}
unique_gcid=4053/4053
deterministic_seed=PASS
routes=section,category
zip_fixtures=90210,10001,60601

$ python3 scripts/audit-gate2.py
EXIT 0
taxonomy=25_sections/4053_categories PASS
mapping_tiers=6 explicit tiers PASS
provider_interface=single PASS
client_taxonomy_bundle_exclusion=PASS
section_icon_coverage=25/25 PASS
brand_heading_link_style=plain PASS
zip_fixture_resolution=90210,10001,60601 PASS
nearest_first_radius_filter=PASS
csp_no_unsafe_inline_and_security_headers=PASS
hours_rating_fields=ABSENT
sample_data_disclosure=PASS

$ python3 scripts/verify-gate3.py
EXIT 0
section_icons=25_unique_lucide_symbols
all_section_icon_geometry=22px_stroke_1.9_centered
scrollbars=hidden_chrome_native_scroll_preserved
sections=25
categories=4053
all_sections_short_labels=25/25_exact
section_page_heading=official_full_name
provider=single_interface_real_business_API_person_sample
strict_csp_no_unsafe_inline=PASS
```

Dependency-backed typecheck/lint/build and browser screenshot verification remain pending; see `GATE4-REAL-DATA-INTEGRATION.md`.

```text
$ node syntax-transpile-check
EXIT 0
app/api/contacts/route.ts syntax_diagnostics=0
lib/contact-provider.ts syntax_diagnostics=0
components/real-contact-app.tsx syntax_diagnostics=0

$ tsc --noEmit
EXIT 2
Reason: node_modules absent; Next.js, React, and Lucide type packages unavailable.
npm run lint / npm run build: NOT RUN (dependencies absent).
```
