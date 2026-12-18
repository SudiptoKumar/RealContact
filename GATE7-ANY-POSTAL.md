# RealContact Gate 7 — Any Postal Code + Live OSM

## Scope
This candidate removes the three-ZIP fixture gate. Postal codes are resolved server-side through Nominatim with country-code filtering and a 24-hour in-memory geocode cache. Live OSM queries are issued around the resolved centre.

## Search behavior
1. Resolve any supplied postal code for the selected country using Nominatim.
2. Query named Overpass features starting at 5 km. Retry once on the alternate endpoint for transport, HTTP, XML, media type, JSON or remark errors.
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
The API widens progressively. Each Overpass request has a five-second query timeout and 6.5-second HTTP timeout. Bounded Nominatim fallback requests up to 40 places with extra tags, validates type and distance and widens on empty. Both providers can return partial coverage. A failed live search with no seed returns HTTP 503 with a retry option. Nominatim pacing and caches are per process. Set OSM_USER_AGENT to identify your service and contact address. The UI's radius value is retained for compatibility but automatic widening now controls the initial empty-state behavior.

## Verification
- `scripts/verify-gate7.py`: checks 25/25 section mappings, 25/4,053 taxonomy, postal geocoding, country pass-through, radius tiers, database precedence, seed merge and default home values.
- `scripts/test-live-any-postal.sh`: live smoke tests for 90210 Dentist, 90211 Dentist and 10002 Restaurant, printing actual response counts and per-source counts.
- Run node scripts/test-provider.mjs for deterministic HTTP failure and recovery tests. The live smoke test requires Live OSM records for 90211 and 10002.

Candidate only.
