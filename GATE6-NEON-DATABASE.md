# RealContact Gate 6 — Neon Postgres

## Architecture
- Website read path: `GET /api/contacts` reads Neon first when `DATABASE_URL` exists.
- Collection/write path: `POST /api/collector/refresh` performs the live Overpass → Nominatim fallback lookup, merges Overture seed rows, and upserts the result.
- Fallback path: when `DATABASE_URL` is absent, the bundled Overture JSON is used as a clearly labelled `Overture seed fallback`. It is not represented as live.
- Suppression: `POST /api/collector/suppress` writes a unique-key suppression. Database reads exclude suppressed rows.
- Person: honest empty state; no fabricated or private-person records.

## Environment
Set these only in the server environment:
```bash
DATABASE_URL='postgresql://...'
COLLECTOR_TOKEN='a-long-random-secret'
APP_BASE_URL='https://your-app.example'
```
Never use `NEXT_PUBLIC_DATABASE_URL`. The connection string is not included in client bundles or source files.

Copy `.env.example` to `.env.local` for local development. Keep real values out of Git and ZIP deliveries.

## Schema
Apply `db/migrations/0001_contacts.sql` using Neon SQL Editor or:
```bash
npm install
DATABASE_URL='...' npm run db:migrate
```
The schema contains:
- `contacts`: id, name, category, section, country, ZIP, city, address, phone, email, website, lat, lon, distance_km, source, last_checked, confidence, unique_key, created/updated timestamps.
- `contact_suppressions`: unique_key, reason, created_at.
- Unique constraint on `contacts.unique_key`.
- Indexes on `(country, zip, category)`, `(country, zip, section)`, and `last_checked`.
- Suppressed unique keys are excluded from every database read.

`distance_km` is an additional persisted value to preserve the distance for seed records where coordinates are not present in the supplied snapshot.

## Collector
Start the app, then call:
```bash
curl -X POST "$APP_BASE_URL/api/collector/refresh" \
  -H "Authorization: Bearer $COLLECTOR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"zip":"90210","category":"dentist","section":"health-medical","radiusMiles":5}'
```
The endpoint validates the token, queries the existing live OSM layer, merges Overture snapshot fallback rows, then upserts records. It returns fetched/upserted counts and source status.

To refresh the default ZIP/category matrix:
```bash
DATABASE_URL='...' COLLECTOR_TOKEN='...' APP_BASE_URL='http://127.0.0.1:3000' npm run collector:refresh
```
Schedule that command with GitHub Actions or a cron runner. Database writes are visible on the next website search without redeploying the web app.

Suppression:
```bash
curl -X POST "$APP_BASE_URL/api/collector/suppress" \
  -H "Authorization: Bearer $COLLECTOR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"uniqueKey":"us|90210|dentist|businessname|13105550123","reason":"owner request"}'
```
The key format is normalized country|ZIP|category|name|phone. The suppression API is server-side and requires the same bearer token.

## Operational notes
- Public Overpass/Nominatim services have fair-use limits and no guaranteed uptime. Keep collector cadence conservative; do not run one request per website visitor.
- The collector token is required for writes. The public search route only reads.
- The in-memory Overpass cache/rate limiter remains per process; use a shared queue/cache for a multi-instance high-volume deployment.
- `DATABASE_URL` missing: static seed fallback is labelled.
- `DATABASE_URL` present but no matching rows: the site shows an honest empty state and prompts the operator to run the collector; it does not silently use static data.
- Database changes do not require redeploy. Code and migration changes do.

## Verification
Static checks verify schema columns/indexes, unique key, suppression filtering, server-only env use, database-first reads, collector authentication, upsert flow, no public DB credentials, Gate 5 live provider, unchanged taxonomy and strict CSP. Live Neon integration requires the owner's Neon `DATABASE_URL`; no credentials are supplied in this candidate, so no remote database connection or migration was executed.

Candidate only. Muse must provision a Neon project, apply the migration, set environment variables, run a collector refresh, and verify the first DB-backed website search. Karn retains final approval.
