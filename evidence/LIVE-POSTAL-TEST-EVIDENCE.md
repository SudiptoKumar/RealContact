# Gate 7 live test evidence

## Requested non-fixture cases
- 90211, US — Dentist
- 10002, US — Restaurant
- Default 90210, US — Dentist

## External network attempt from this build environment
The execution environment could not resolve the public OSM hosts:
```text
$ curl -L --max-time 8 'https://nominatim.openstreetmap.org/search?postalcode=90211&countrycodes=us&format=jsonv2&limit=1'
HTTP=000 BYTES=0
curl: (6) Could not resolve host: nominatim.openstreetmap.org

$ curl -L --max-time 8 'https://overpass-api.de/api/interpreter'
HTTP=000 BYTES=0
curl: (6) Could not resolve host: overpass-api.de
```

Consequently, real response counts for 90211 Dentist, 10002 Restaurant and 90210 Dentist are NOT MEASURED here. No counts or live success are fabricated. The app/API live test is packaged as `scripts/test-live-any-postal.sh`; run after installing dependencies and starting Next.js on a network-enabled machine:
```bash
npm install
npm run dev
bash scripts/test-live-any-postal.sh
```
The script prints HTTP status, total records, source counts, live status, checked timestamp, coverage and empty reason for all three cases.

## Structural verification
Gate 7 confirms:
- fixture-only ZIP restriction removed
- server-side postal-code geocoding by selected country
- 24-hour geocode cache
- OSM category mappings for all 25 taxonomy sections
- 25 km Overpass query with nearest-first 5/10/25 km tier selection
- Neon database-first when populated; live search continues when no matching DB rows
- Overture seed merged where available and clearly labelled
- unchanged taxonomy 25 sections / 4,053 categories
- CSP and premium UI audits retained
