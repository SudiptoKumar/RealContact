<div align="center">

<img src=".github/assets/logo.svg" alt="RealContact logo" width="112" height="112" />

# RealContact

**Find real business and professional contacts by ZIP, section and category.**

25 sections, 4,053 categories, radius-first ZIP search, one-tap copy and
download. Business data from Overture and OpenStreetMap; no invented hours,
ratings or review counts.

[![Live](https://img.shields.io/badge/Live-realcontact--umber.vercel.app-111111?style=for-the-badge&logo=vercel&logoColor=white)](https://realcontact-umber.vercel.app)

**[Open RealContact](https://realcontact-umber.vercel.app)**

</div>

## Screenshots

| Desktop | Phone |
| :---: | :---: |
| <img src=".github/assets/screenshot-desktop.png" alt="RealContact desktop screenshot" width="640" /> | <img src=".github/assets/screenshot-phone.png" alt="RealContact phone screenshot" width="220" /> |

## Features

- **ZIP-first search** — radius-first results around any ZIP code
- **25 sections, 4,053 categories** — full taxonomy with mapping honesty
- **Contact cards** — phone, email, website, address, source, one-tap copy
- **Download** — CSV export of results
- **Honest data** — sample data labelled, no invented hours or ratings

## How it works

1. Enter a ZIP code and pick a radius.
2. Choose a section and category.
3. Open a contact card, copy fields or download CSV.

## Privacy and safety

- Only publicly published business and professional contact information.
- No personal free-mail harvesting, no scraping behind logins.

## Author

**Sudipto Kumar (Karn)**

[Portfolio](https://sudiptokumar.vercel.app) · [GitHub](https://github.com/SudiptoKumar) · [LinkedIn](https://www.linkedin.com/in/sudipto-kumar) · [Support](https://buymeacoffee.com/sudiptokumar)

---

## Development notes


**Status: candidate only. Not deployed, not live, and not production-approved.** This package is a visual and navigation redesign on top of the Muse-audited Gate 2 Visual Corrected v2 source. Karn's phone test remains the final acceptance gate.

## Gate 3 redesign

- Supplied C Pin logo is installed byte-identically at `public/logo.svg`.
- Six screen surfaces: Home, All Sections, Category List, Results, Contact Card, and Empty State. Dark mode is available from the header, including Home.
- Home shows ZIP `90210`, country selector, Business/Person control, four real taxonomy category chips, 16 section tiles, and the 25-section / 4,053-category footer.
- `/sections` displays all 25 sections.
- `/section/[slug]` displays that section's taxonomy categories and source world counts.
- `/category/[slug]` retains mapping-tier disclosure and category-specific search.
- Results show fixture contact rows, click-to-call links, and distance computed from fixture coordinates.
- Contact Card keeps phone/email/website/address/source/last-checked fields, one-tap copy, Copy All, and CSV download.
- Empty state provides a radius control and Widen Search Radius action.
- Business and Person data remain sample fixtures and are visibly labelled `SAMPLE DATA`. No live-data claim is made.
- No hours, ratings, review counts, or invented business attributes.

## Exact taxonomy values

- 25 sections; 4,053 categories.
- Mapping tiers: child 99, exact 711, fuzzy 83, manual 62, parent 987, section 2,111.
- Home category chips use taxonomy values only: Dentist 772,103; Restaurant 1,745,821; Attorney 560,381; Salon (Beauty salon) 1,248,506.
- Home section tiles use exact section counts: Food 530, Health 297, Retail 463, Auto 205, Legal 176, Beauty 68, Travel 62, Study 259, Home 91, Tech 60, Pets 56, Fitness 207, Property 63, Finance 62, Repair 148, Arts 190.
- Counts shown beside categories are global taxonomy world counts, never local result counts.

## Run and verify

```bash
npm install
npm run taxonomy:verify
npm run audit
npm run verify:gate3
npm run typecheck
npm run lint
npm run build
npm run start
```

The authoring environment could not install packages from the npm registry or its local cache. Therefore, the dependency-backed typecheck, ESLint, Next.js build, and real-app screenshot capture could not be completed here. Exact command exit codes are in `evidence/VERIFY-GATE3.md`. A separate strict source check with temporary framework declarations and a TypeScript syntax transpilation both passed, but they are not substitutes for a real dependency-backed build.

## Security and design

- Existing nonce-based strict CSP and security headers retained; production CSP contains no `unsafe-inline`.
- No inline style attributes, external font imports, remote assets, gradients, glass effects, blobs, or emoji UI.
- Lucide React line icons only; 25 section-specific icons.
- CSS palette is expressed through design tokens; interactive controls have at least 44px target dimensions; blue tap highlight is disabled.
- Home only receives the four featured category objects; full taxonomy remains server-side and section routes pass only their own category data to the client.

## Screenshot status

The requested 393px light/dark real-app screenshots for all six screens are **not included**. The Next.js app could not be launched because dependencies were unavailable, and no static mock screenshot is being represented as a real-app capture. Muse should capture Home (light/dark), All Sections (light/dark), Category List (light/dark), Results (light/dark), Contact Card (light/dark), and Empty State (light/dark) after installing dependencies and launching the production build.

## Inputs and retained evidence

- Taxonomy source files and mapping CSV remain under `data/`.
- Deterministic taxonomy generator and verifier remain under `scripts/`.
- Gate 2 reports and prior Gate 2 screenshot evidence remain in `evidence/`; those older screenshots are not evidence of the Gate 3 redesign.
- The supplied logo is retained at `public/logo.svg`.


## All Sections label correction
All 25 section tiles use the owner-approved short display labels. Full official taxonomy names remain on the section page headings. See `GATE3-LABEL-CORRECTION.md` and `evidence/VERIFY-LABEL-CORRECTION.md`.


## Scrollbar visibility correction
Scrollbar chrome is hidden globally across Chromium/WebKit, Firefox and legacy Microsoft engines; native scrolling remains enabled. See `GATE3-SCROLLBAR-CORRECTION.md`.


## Gate 4 real Overture data
The 2,400-record capped Overture Places slice is served server-side through `/api/contacts`. Only Business searches for ZIPs 90210/10001/60601 and Dentist/Restaurant/Attorney/Beauty salon are backed by this dataset. Person remains sample-labelled. See `GATE4-REAL-DATA-INTEGRATION.md`.


## Gate 5 live OSM lookup
Business lookups query public Overpass endpoints, use Nominatim as a fallback, then merge live OSM with the Gate 4 Overture snapshot. Person mode returns no data unless a professionally published source is configured. See `GATE5-LIVE-OSM.md` and run `bash scripts/test-live-90210-dentist.sh` after starting the app.


## Gate 6 — Neon Postgres live data

- The website reads Business contacts from Neon Postgres whenever `DATABASE_URL` is configured. Database changes are visible on the next search request; changing contact data does not require a Next.js redeploy.
- `DATABASE_URL` is server-only and is never exposed through `NEXT_PUBLIC_*` or embedded in source.
- When `DATABASE_URL` is absent, the API returns the bundled Overture JSON only as an explicitly labelled `Overture seed fallback`.
- Run `db/migrations/0001_contacts.sql` through the Neon SQL editor, or run `npm run db:migrate` after setting `DATABASE_URL`.
- Set `COLLECTOR_TOKEN` to a long random secret. The protected `POST /api/collector/refresh` endpoint fetches the current OSM + Overture merged result and upserts it into Neon.
- `POST /api/collector/suppress` writes an operator suppression key; suppressed rows are excluded from subsequent database reads.
- Run `npm run collector:refresh` on a schedule (GitHub Actions, cron, or another scheduler) with `DATABASE_URL`, `COLLECTOR_TOKEN`, `APP_BASE_URL` and the optional collector ZIP/category/section settings.
- The database has a unique dedupe key, country+ZIP+category and country+ZIP+section indexes, plus a separate suppression table.
- Collector updates do not require a redeploy. Code/schema changes still require a normal deployment.
- Person search remains empty unless a professionally published person-data provider is added. No synthetic person records are used.

See `GATE6-NEON-DATABASE.md` for setup, schema, collector usage, and verification.


## Gate 7 — any postal code search
The three-ZIP fixture restriction is removed. The server geocodes postal codes with Nominatim by selected country, caches geocodes for 24 hours, queries OSM at 25 km, and selects the nearest-first 5/10/25 km tier. All 25 taxonomy sections have best-effort OSM mappings. See `GATE7-ANY-POSTAL.md`.
