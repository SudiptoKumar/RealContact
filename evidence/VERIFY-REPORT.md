# Gate 2 Verification Report

| Check | Exit code | Result |
|---|---:|---|
| `npm run taxonomy:verify` | 0 | PASS |
| `npm run audit` | 0 | PASS |
| TypeScript syntax transpilation (9 TS/TSX files) | 0 | PASS (syntax only, not typecheck) |
| `npm run typecheck` | 2 | BLOCKED: Next/React/Lucide and Node typings unavailable |
| `npm run lint` | 127 | BLOCKED: `eslint` executable unavailable |
| `npm run build` | 127 | BLOCKED: `next` executable unavailable |
| Chromium visual harness | 0 | 20 static CSS screenshots; not Next.js runtime |

## Taxonomy counts

```text
sections=25
categories=4053
mapping_tiers={child:99, exact:711, fuzzy:83, manual:62, parent:987, section:2111}
unique_gcid=4053/4053
deterministic_seed=PASS
routes=section,category
zip_fixtures=90210,10001,60601
```

The two supplied inputs each contain 4,053 rows with unique and matching GCIDs. Category names and world-count values were cross-checked between the source and mapping file. Thirty categories have no world count in the supplied source; those values remain `null` / `—` rather than being fabricated.

## Static audit

```text
taxonomy=25_sections/4053_categories PASS
mapping_tiers=6 explicit tiers PASS
provider_interface=single PASS
zip_fixture_resolution=90210,10001,60601 PASS
nearest_first_radius_filter=PASS
csp_no_unsafe_inline_and_security_headers=PASS
hours_rating_fields=ABSENT
sample_data_disclosure=PASS
```

## Runtime limitation

`npm install --ignore-scripts --no-audit --no-fund` timed out in this environment. The global TypeScript command then reported missing `next`, `react`, `lucide-react`, and Node type declarations. ESLint and Next CLI were not installed. No Next.js production build completed. The 20 screenshots are explicitly static visual-harness output, not screenshots from a running Next.js app.


## Visual/bundle correction re-verification

- Taxonomy verification: exit 0 (25 sections; 4,053 categories; tier counts unchanged).
- Static audit: exit 0, including 25 distinct section icon assignments, plain brand link styling, and no taxonomy JSON import in the client component.
- TypeScript syntax transpilation: exit 0 across 12 TS/TSX files with zero syntax diagnostics.
- Full typecheck, ESLint and production build: not run in this environment because project dependencies are not installed. Muse must rerun all three on this exact corrected package.
- First-load JavaScript size: no numeric bundle size claimed without a production build. The generated taxonomy JSON is no longer in the client component's import graph; the server passes required taxonomy as RSC props.
