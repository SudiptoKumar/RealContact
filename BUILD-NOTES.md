# RealContact Gate 2 — Build Notes

## Implemented
- Taxonomy generator and deterministic generated seed from the two attached input files.
- 25 section routes and 4,053 category records with unique slugs and explicit mapping tiers.
- Home uses real section/category names and source counts; section totals are category counts, category counts are world business counts.
- `/section/[slug]` and `/category/[slug]` route pages.
- Unified sample provider interface with ZIP resolver for 90210, 10001, 60601 and radius-first search contract.
- Nearest-first sample ordering; Person remains sample-only.
- Exact/manual, parent/child, fuzzy-held, and section-fallback mapping disclosure.
- Gate 1 contact card/copy/download retained; hours and ratings absent.

## Taxonomy audit
- Source rows: 4,053.
- Mapping rows: 4,053.
- Sections: 25.
- Categories: 4,053.
- Tier counts: manual 62; exact 711; parent 987; child 99; fuzzy 83; section 2,111.
- World counts absent in supplied input for 30 category rows; these are represented as `null` / `—`, not fabricated.

## Runtime verification blocker
- `npm install --ignore-scripts --no-audit --no-fund` timed out in this environment.
- `npm run typecheck`: exit 2 (Next/React/Lucide and Node typings unavailable because dependencies were not installed).
- `npm run lint`: exit 127 (`eslint: not found`).
- `npm run build`: exit 127 (`next: not found`).
- `npm run taxonomy:verify`: exit 0.
- Chromium static visual harness: 20 screenshots rendered. These are not Next.js runtime screenshots.

## Candidate status
Package is supplied for source and taxonomy review. Do not claim a successful Next build, live ZIP geocoding, live contact lookup, or production readiness. Next action is to install dependencies in a network-enabled environment, resolve any real compiler/lint/build findings, then regenerate all screenshots from the running application.


## Visual/bundle correction
See `GATE2-VISUAL-CORRECTION.md`. Brand link styling is explicitly neutralized, all 25 sections have distinct Lucide icons, and the generated taxonomy JSON is removed from the client module graph through server-side route props. Re-run dependency-backed typecheck, lint and production build in Muse's environment.


## Gate 3 premium redesign
See `GATE3-REPORT.md`. The supplied C Pin SVG is in `public/logo.svg`; the app has Home, All Sections, Category List, Results, Contact Card and Empty State surfaces. Taxonomy and static audits pass. npm dependency installation is unavailable in this environment; actual typecheck/lint/build and real-app screenshots remain blocked and are not claimed.


## Gate 3 short-label correction
All Sections tiles now use the exact 25 approved short labels. Section page headings continue to show full official names. Icon geometry is unified at 22px / 1.9 stroke and centered. See `GATE3-LABEL-CORRECTION.md`.


## Global scrollbar correction
Added cross-browser global scrollbar hiding without disabling native scrolling. Light and dark themes share the rule. See `GATE3-SCROLLBAR-CORRECTION.md`.


## Gate 4 — real data integration
Added a server-only Overture Places snapshot and a single provider path through `/api/contacts`. Business sample fixtures were removed; Person sample fixtures remain labelled. CSV exports all visible result rows. See `GATE4-REAL-DATA-INTEGRATION.md`.


## Gate 5
Added live Overpass + Nominatim fallback, nearest-first live/snapshot merge, per-row provenance and checked time, no sample Person records, 120-second in-process cache, 12/minute in-process rate limit, and a live smoke test script. Live external response count remains unverified because DNS is unavailable in the build environment. See `GATE5-LIVE-OSM.md`.
