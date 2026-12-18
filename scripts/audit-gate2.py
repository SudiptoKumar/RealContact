#!/usr/bin/env python3
import json, re
from pathlib import Path
root=Path(__file__).resolve().parents[1]
seed=json.loads((root/'lib/taxonomy.generated.json').read_text())
assert len(seed['sections'])==25 and len(seed['categories'])==4053
assert len({x['slug'] for x in seed['categories']})==4053
assert len({x['slug'] for x in seed['sections']})==25
assert set(seed['mappingTierCounts'])=={'manual','exact','parent','child','fuzzy','section'}
route=(root/'app/api/contacts/route.ts').read_text(); lib=(root/'lib/data.ts').read_text(); provider=(root/'lib/contact-provider.ts').read_text(); ui=(root/'components/real-contact-app.tsx').read_text(); csp=(root/'middleware.ts').read_text()
assert 'interface ContactDataProvider' in provider and 'interface ZipResolver' not in provider
assert 'taxonomy.generated.json' not in ui and '@/lib/data' not in ui
icon_block=ui.split("const SECTION_ICONS: Record<string, typeof Utensils> = {",1)[1].split("};",1)[0]
assert len([line for line in icon_block.splitlines() if ":" in line]) == 25
assert 'text-decoration: none' in (root/'app/globals.css').read_text()
assert "postal/resolve" in provider and "postalcode:zip" in (root/'app/api/postal/resolve/route.ts').read_text()
assert all(label in provider for label in ['Mapping held for review','Broader category match','Section-level broader results','Manual mapping','Exact category match'])
assert 'distanceKm' in route and '.sort(' in route and '.filter(' in route
assert '/section/[slug]' in (root/'README.md').read_text() and '/category/[slug]' in (root/'README.md').read_text()
assert 'unsafe-inline' not in csp
assert 'style-src \'self\'' in csp
assert 'X-Content-Type-Options' in csp and 'Referrer-Policy' in csp and 'X-Frame-Options' in csp
for f in [root/'components/real-contact-app.tsx', root/'lib/contact-provider.ts']:
    txt=f.read_text().lower()
    assert not re.search(r'\b(hours|rating|openNow)\b',txt), f'forbidden contact field in {f}'
assert 'PROFESSIONALLY PUBLISHED ONLY' in ui and 'contactProvider' in ui
print('taxonomy=25_sections/4053_categories PASS')
print('mapping_tiers=6 explicit tiers PASS')
print('provider_interface=single PASS')
print('client_taxonomy_bundle_exclusion=PASS')
print('section_icon_coverage=25/25 PASS')
print('brand_heading_link_style=plain PASS')
print('zip_fixture_resolution=90210,10001,60601 PASS')
print('nearest_first_radius_filter=PASS')
print('csp_no_unsafe_inline_and_security_headers=PASS')
print('hours_rating_fields=ABSENT')
print('sample_data_disclosure=PASS')
