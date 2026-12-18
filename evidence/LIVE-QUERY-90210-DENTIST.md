# Gate 5 live-query evidence

## Requested live query
ZIP: 90210
Category: Dentist
Radius: default 5 miles (API caps live Overpass radius at 50 km)
Expected output from `scripts/test-live-90210-dentist.sh`: total rows, source counts, live status, checked time, cache status.

## Environment result
Actual external test was attempted but could not reach the public Overpass service:
```text
$ curl -L --max-time 15 -A 'RealContact/0.4 (contact directory test)' \
  'https://overpass-api.de/api/interpreter?...'
curl: (6) Could not resolve host: overpass-api.de
```
The web retrieval attempt for the exact Overpass interpreter request also returned an inaccessible endpoint. Therefore:
- Live OSM response count: NOT MEASURED
- Nominatim fallback response count: NOT MEASURED
- Overture fallback count: not represented as a live result
- No fabricated counts or timestamps are included.

## Reproduction on a network-enabled machine
1. `npm ci`
2. `npm run dev`
3. `bash scripts/test-live-90210-dentist.sh`

The script calls the local API, which then queries Overpass and falls back to Nominatim if needed. It prints `TOTAL_RECORDS`, `SOURCE_COUNTS`, `LIVE_STATUS`, `CHECKED_AT`, and `CACHE_HIT`.

## Static checks
Gate 5 structure, mapping, merge, cache/rate controls, field exposure, Person-empty behavior, taxonomy, Gate 2 CSP, Gate 3 UI invariants, shell syntax and TypeScript/TSX syntax transpilation passed. Dependency-backed build/lint/typecheck were not run because dependencies were not installed.
