# Verification — All Sections Short Labels

```text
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
sections=25
categories=4053
home_section_tiles=16_exact_counts
all_sections_short_labels=25/25_exact
section_page_heading=official_full_name
key_icons=Legal_Scale,Fitness_Dumbbell,Repair_Wrench
home_category_chips=Dentist_772103,Restaurant_1745821,Attorney_560381,Salon_1248506
mapping_tiers={child:99, exact:711, fuzzy:83, manual:62, parent:987, section:2111}
routes=/,/sections,/section/[slug],/category/[slug]
provider=sample_only_person_and_business
copy_call_download=present
strict_csp_no_unsafe_inline=PASS
logo_svg=PASS
design_tokens_no_gradients=PASS
```

Dependency-backed `npm run typecheck`, `npm run lint`, `npm run build` and real 393px screenshot inspection were not rerun here. See `GATE3-LABEL-CORRECTION.md`.
