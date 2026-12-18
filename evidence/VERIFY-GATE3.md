# Gate 3 Verification Output

## Passed checks

```text
$ npm run taxonomy:verify
EXIT 0
sections=25
categories=4053
mapping_tiers={child:99, exact:711, fuzzy:83, manual:62, parent:987, section:2111}
unique_gcid=4053/4053
deterministic_seed=PASS
routes=section,category
zip_fixtures=90210,10001,60601

$ npm run audit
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

$ npm run verify:gate3
EXIT 0
sections=25
categories=4053
home_section_tiles=16_exact_counts
home_category_chips=Dentist_772103,Restaurant_1745821,Attorney_560381,Salon_1248506
mapping_tiers={child:99, exact:711, fuzzy:83, manual:62, parent:987, section:2111}
routes=/,/sections,/section/[slug],/category/[slug]
provider=sample_only_person_and_business
copy_call_download=present
strict_csp_no_unsafe_inline=PASS
logo_svg=PASS
design_tokens_no_gradients=PASS
```

Additional source checks:
- Temporary isolated strict TypeScript check with ambient Next/React/Lucide declarations: EXIT 0. Temporary declarations removed; this is not the project dependency-backed typecheck.
- TypeScript syntax transpilation: EXIT 0; 13 TS/TSX files, zero syntax diagnostics.
- Unused-import AST audit: EXIT 0; 13 source files, zero unused imports.
- CSS parser: EXIT 0; zero parse errors.
- CSS token reference audit: zero undefined tokens.
- Static checks: no emoji, TODO/FIXME/stub in main UI, inline style attributes, remote assets, external font imports, gradients, or unsafe-inline CSP.
- Supplied logo: byte-identical copy verified.

## Dependency-backed commands (not passed)

```text
$ npm install --offline --ignore-scripts --no-audit --no-fund
EXIT 1
npm error code ENOTCACHED
required npm package metadata is not available in local cache

$ npm run typecheck
EXIT 2
Blocked by missing installed Next.js / React / Lucide / Node type dependencies.

$ npm run lint
EXIT 127
sh: eslint: Permission denied (ESLint executable unavailable)

$ npm run build
EXIT 127
sh: next: Permission denied (Next.js executable unavailable)
```

An online `npm install` attempt was interrupted by the environment's 60-second execution limit. There is no successful dependency install in this session.

## Real-app screenshots

Not captured. The app could not be launched without the dependencies. The archived Gate 2 static screenshots are in `evidence/gate2-static-harness-screenshots/` and are not Gate 3 evidence. No screenshot is falsely labelled as a running-app capture.
