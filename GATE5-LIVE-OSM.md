# RealContact Gate 5 — Live OSM Layer

## Status
Candidate implementation on top of Gate 4. No deployment, repository creation, Google scraping, proxy evasion, or scraping of personal/free-mail contact sources.

## Live lookup architecture
- Server route: `app/api/contacts/route.ts`.
- Primary live provider: Overpass API, using two public endpoints in sequence.
- Fallback live provider: Nominatim Search API when both Overpass endpoints fail.
- Request timeout: 14 seconds per Overpass endpoint (Overpass query timeout 12 seconds); 10 seconds for Nominatim.
- Short in-memory response cache: 120 seconds.
- Per-process IP rate bucket: 12 searches per 60 seconds, with HTTP 429 and Retry-After.
- Nominatim requests are spaced at least one second apart within the running process.
- Radius: user-selected radius, capped at 50 km for public OSM queries. Overture fallback data remains capped at the supplied 8 km export.
- ZIP centers are the three supplied Gate 4 centers: 90210, 10001, 60601.
- OSM query uses node/way/relation tags and `out center tags` so ways/relations can be mapped to a coordinate.

## Category mapping
- Dentist: `amenity=dentist`
- Restaurant: `amenity=restaurant`, plus `fast_food` and `food_court`
- Attorney: `office=lawyer` / `office=legal`
- Beauty salon: `shop=beauty`, `shop=hairdresser`, `craft=beautician`
- Additional generic section mappings cover supported health, food, beauty, legal, education, automotive, travel, retail, fitness, finance, and veterinary OSM tags.
- When no OSM mapping exists, the API does not invent a query; it returns the Overture snapshot where the exact Gate 4 category is supported, otherwise an honest empty state.

## Merge and fields
- Live OSM rows and Overture snapshot rows are merged, deduplicated by name/phone/distance heuristics, and sorted nearest-first.
- Each row includes name, business type, category, phone, email, website, address, distance, source and last-checked value.
- Missing values are `Not provided`.
- OSM email values from common consumer mailbox domains are withheld to avoid personal free-mail harvesting; business phone numbers and other published fields are not hidden.
- Person mode contains no sample fixtures and returns an honest empty state because no professionally published person dataset was provided.
- Individual field copy, Copy All, and CSV of all visible rows are retained.
- OSM copyright attribution is shown when Live OSM records appear.

## Free public service limits
Overpass and Nominatim are community-run public services, not an unlimited commercial API or uptime-guaranteed service. This implementation uses timeouts, a short cache, and rate controls. The rate limiter/cache are process-local and are not a globally shared quota across multiple server instances. For a deployed multi-instance service, use a shared rate-limit/cache store and a single controlled Nominatim request queue before production.

## Verification
Static/structural checks:
- `python3 scripts/verify-gate5.py`: PASS.
- `python3 scripts/verify-taxonomy.py`: PASS; 25 sections / 4,053 categories unchanged.
- `python3 scripts/audit-gate2.py`: PASS; CSP and Gate 2 invariants.
- `python3 scripts/verify-gate3.py`: PASS; premium UI, icon, label, scrollbar, route and interaction invariants.
- TypeScript/TSX syntax transpilation: PASS, zero syntax diagnostics for the API route, provider and UI component.

Live external test:
- The requested 90210 Dentist real-response count could not be obtained in this execution environment. Direct `curl` to `overpass-api.de` failed at DNS resolution (`Could not resolve host: overpass-api.de`); opening the exact Overpass interpreter URL through the available web retrieval also returned inaccessible.
- No live result count is fabricated. See `evidence/LIVE-QUERY-90210-DENTIST.md`. Run `npm ci`, `npm run dev`, then `bash scripts/test-live-90210-dentist.sh` from a network-enabled machine. The script prints total records, per-source counts, live status, checked timestamp and cache status.
- Dependency-backed typecheck, lint and production build remain pending because `node_modules` is not installed in this environment. A global `tsc --noEmit` is not considered a valid check without the declared dependencies.

Candidate only. Muse must run the live smoke test and dependency-backed build before recommending acceptance. Karn retains final acceptance.
