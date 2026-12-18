# RealContact Gate 2 — Visual and Bundle Correction

This correction is based on the Muse-audited Gate 2 candidate. It preserves the taxonomy seed, routes, mapping tiers, ZIP fixtures, provider behavior, sample-data disclosure, contact card, copy/download controls, CSP and security headers.

## Changes
1. Brand: explicitly neutralized link states for `.brand` and `.brand-name` so the RealContact wordmark renders as a plain dark heading without underline or link-blue styling.
2. Section icons: replaced the generic folder icon with a section-slug-to-Lucide mapping covering all 25 taxonomy sections. Each section has its own distinct icon.
3. Client bundle: removed the client component's import of `lib/data.ts`, which imported the 1.59 MB generated taxonomy JSON. Taxonomy data is now loaded by server route components and passed as serializable props. The client imports only type definitions and a separate `contact-provider.ts` module that contains fixture/provider behavior, not the taxonomy JSON. Home receives taxonomy as RSC props; section/category routes pass only the relevant categories. This removes the taxonomy JSON from the client JavaScript module graph without changing category search behavior.

## Verification performed in this environment
- Taxonomy generator verification: exit 0; 25 sections, 4,053 categories; tier counts child 99, exact 711, fuzzy 83, manual 62, parent 987, section 2,111.
- Static Gate 2 audit: exit 0.
- TypeScript syntax transpilation: exit 0; 12 TypeScript/TSX files, 0 syntax diagnostics.
- ZIP integrity: verified.
- Full dependency-backed typecheck/lint/Next.js production build: not run here. The prior Muse result applies to the previous candidate; these changes require Muse to rerun all three.
- No measured new first-load JS size is claimed. The source-level bundle improvement is verifiable because the generated taxonomy JSON is no longer imported by the client component; a production build analyzer should measure the final bundle.

## Scope
No taxonomy content, mapping, fixtures, ZIP resolver, routes, contact fields, or provider search semantics were changed. Candidate only; no deployment or repository creation.
