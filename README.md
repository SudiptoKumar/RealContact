<p align="center">
  <img src="public/logo.svg" alt="RealContact logo" width="96" height="96">
</p>

<h1 align="center">RealContact</h1>

<p align="center"><strong>Find real local business contacts by ZIP code.</strong></p>

<p align="center">
  Type a ZIP code, tap a category, get real phone numbers, emails, websites and addresses — everything shown free, nothing hidden.
</p>

<p align="center">
  <a href="https://findrealcontact.vercel.app"><img src="https://img.shields.io/badge/Live-findrealcontact.vercel.app-a3e635?style=flat-square" alt="Live site"></a>
  <img src="https://img.shields.io/badge/Sections-25-111827?style=flat-square" alt="25 sections">
  <img src="https://img.shields.io/badge/Categories-4%2C053-111827?style=flat-square" alt="4,053 categories">
  <img src="https://img.shields.io/badge/Next.js-15-black?style=flat-square" alt="Next.js 15">
  <img src="https://img.shields.io/badge/License-MIT-blue?style=flat-square" alt="MIT license">
</p>

<p align="center">
  <a href="https://findrealcontact.vercel.app"><strong>Open RealContact</strong></a>
</p>

## Screenshots

| Phone | Desktop |
| --- | --- |
| <img src="docs/screenshots/phone-home.svg" alt="RealContact phone home" width="320"> | <img src="docs/screenshots/desktop-home.svg" alt="RealContact desktop home" width="560"> |

## Features

- **ZIP search first** — type any ZIP or postal code, tap a category, results come directly. No extra steps.
- **25 sections, 4,053 categories** — Food, Health, Retail, Auto, Legal, Beauty, Travel, Study, Home, Tech, Pets, Fitness and more, each with its exact category count.
- **Everything shown free** — name, business type, phone, email, website, address, distance, source and last checked. Missing fields say "Not provided", never invented.
- **Business and Person** — one tap switches between business contacts and professional people.
- **One-tap copy** — copy any field, Copy All, or download the whole result list as CSV.
- **Realtime data** — live OpenStreetMap search at search time, merged with the Overture Places snapshot, nearest first, radius widens automatically before showing empty.
- **Clean premium UI** — Apple-style, no clutter text, Lucide icons only, light and dark mode, no visible scrollbar, symmetrical layout.
- **Exact numbers** — category world counts come from the source taxonomy file, never padded.

## How it works

1. Enter a ZIP code and country.
2. Tap a category chip, a section tile, or the search button.
3. RealContact resolves the ZIP live, searches live OpenStreetMap plus the Overture Places base, removes duplicates and personal free-mail addresses, and shows nearest contacts first.
4. Tap any field to copy it, call directly, open the website, or download all results as CSV.

## Privacy and safety

- Only publicly published professional and business contact information from open data (OpenStreetMap, Overture Places) and businesses' own published details.
- No Google Maps or Google Search bulk scraping. No proxy rotation or anti-bot evasion.
- No personal free-mail harvesting — Gmail, Yahoo, Outlook and similar personal addresses are removed.
- No invented hours, ratings or reviews. If a source does not provide a field, the card says so.
- Correction and takedown requests are honoured through a suppression list checked on every read.

## Tech stack

- Next.js 15 and React 19, TypeScript
- Lucide icons, design-token CSS, strict CSP with nonce, security headers
- Live OpenStreetMap (Overpass with Nominatim fallback) plus Overture Places snapshot
- Neon Postgres ready — database-first reads with instant updates when `DATABASE_URL` is configured, labelled snapshot fallback otherwise
- Hosted on Vercel

## Setup

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
npm run start
```

Optional database: set `DATABASE_URL` (Neon Postgres) and `COLLECTOR_TOKEN` in your host's environment variables, then run the migration in `db/migrations/`. Never commit secrets.

## Project structure

- `app/` — routes: home, sections, section, category, contact API, collector API
- `components/` — premium UI screens and contact card
- `lib/` — taxonomy, contact provider, live OSM search, database layer
- `data/` — generated taxonomy seed (25 sections, 4,053 categories) and Overture contact snapshot
- `db/` — Neon Postgres migration
- `scripts/` — taxonomy generation and verification

## Data and credits

- OpenStreetMap contributors, ODbL
- Overture Maps Foundation Places data
- Category taxonomy with world counts supplied by the project owner
- PostcodeDog (postcode.dog) postal-code fallback, GeoNames CC BY 4.0

## Author

Built by [Sudipto Kumar (Karn)](https://github.com/SudiptoKumar) — portfolio: [sudiptokumar.vercel.app](https://sudiptokumar.vercel.app)

## License

MIT. See [ATTRIBUTION.md](ATTRIBUTION.md) for third-party notices.
