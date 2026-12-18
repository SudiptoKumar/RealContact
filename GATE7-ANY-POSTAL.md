# RealContact Gate 7 — Any Postal Code + Live OSM

## Scope
This candidate removes the three-ZIP fixture gate. Postal codes are resolved server-side through Nominatim with country-code filtering and a 24-hour in-memory geocode cache. Live OSM queries are issued around the resolved centre.

## Search behavior
1. Resolve any supplied postal code for the selected country using Nominatim.
2. Query Overpass once at 25 km to avoid three serial network round-trips.
3. Sort candidates by calculated distance and choose the nearest-first radius tier that contains results: 5 km, then 10 km, then 25 km.
4. If Overpass fails, use Nominatim category search and apply the same radius tiers.
5. Merge matching Overture seed records where the ZIP/category exists in the supplied slice.
6. If Neon is configured and contains matching records, return database records first. If no database rows exist for the requested search, run the live path rather than returning a false empty state.
7. If all sources return no records, return an explicit reason stating the postal code, country and final 25 km search radius.

## Country coverage
The resolver supports country codes configured in `COUNTRY_CODES` (US, CA, GB, AU, IN, BD, ID, DE, FR, SG, MY, PH, PK, NL, NZ, IE, IT, ES, BR, MX, ZA, JP and KR). Additional countries can be added to this allowlist without changing the client flow. A postal code is always geocoded within the selected country to reduce ambiguous matches.

## Category mapping
All 25 taxonomy sections have a best-effort OSM tag map. Exact category mappings take precedence, followed by section mappings and conservative slug-derived mappings for common category names. OSM coverage is not guaranteed for every category; unsupported/empty categories are reported honestly. No generic `shop=yes` fallback is used.

## Data sources
- Live OSM records: source `Live OSM`, actual checked timestamp.
- Seed records: source `Overture seed fallback`, snapshot timestamp.
- Neon: database-first when matching rows exist; collector updates remain visible without redeploy.
- Person: remains empty unless a professionally published person source is configured.

## Radius
The API requests a 25 km maximum Overpass area once, then applies 5/10/25 km tiers locally and chooses the smallest tier containing results. This avoids serial 5+10+25 km Overpass requests. The UI's radius value is retained for compatibility but automatic widening now controls the initial empty-state behavior.

## Verification
- `scripts/verify-gate7.py`: checks 25/25 section mappings, 25/4,053 taxonomy, postal geocoding, country pass-through, radius tiers, database precedence, seed merge and default home values.
- `scripts/test-live-any-postal.sh`: live smoke tests for 90210 Dentist, 90211 Dentist and 10002 Restaurant, printing actual response counts and per-source counts.
- Live tests could not be executed in this build environment because DNS resolution for public OSM hosts is unavailable (`curl: (6) Could not resolve host: nominatim.openstreetmap.org`). No live response counts are fabricated. Run the smoke script from a network-enabled host after `npm install` and `npm run dev`.

Candidate only. Muse must run dependency-backed typecheck, lint, production build and all three live searches before acceptance.
