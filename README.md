<div align="center">

<img src=".github/assets/logo.svg" alt="RealContact logo" width="128" height="128" />

# RealContact

**Find real business contacts by ZIP code — organised in 25 sections and 4,053 categories.**

Enter a ZIP code, pick a section or category, and get a clean contact card with phone,
email, website and address — every field one tap to copy. No account, no clutter,
and no invented ratings or opening hours.

[![Live site](https://img.shields.io/badge/Live-realcontact--umber.vercel.app-062a5e?style=for-the-badge)](https://realcontact-umber.vercel.app)
[![Sections](https://img.shields.io/badge/Sections-25-00a99d?style=for-the-badge)](#features)
[![Categories](https://img.shields.io/badge/Categories-4%2C053-00a99d?style=for-the-badge)](#features)
[![Next.js](https://img.shields.io/badge/Next.js-15-111827?style=for-the-badge&logo=nextdotjs&logoColor=white)](#tech-stack)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](#tech-stack)
[![Data](https://img.shields.io/badge/Data-Overture%20%2B%20OpenStreetMap-16a34a?style=for-the-badge)](#data-sources)

[**Try RealContact →**](https://realcontact-umber.vercel.app) · [All sections](https://realcontact-umber.vercel.app/sections)

</div>

---

## Screenshots

<div align="center">

| Desktop | Phone |
| :---: | :---: |
| <img src=".github/assets/screenshot-desktop.png" alt="RealContact home on desktop with ZIP search, Business and Person switch, and section tiles" width="640" /> | <img src=".github/assets/screenshot-phone.png" alt="RealContact home on a phone with ZIP 90210 and category counts" width="220" /> |

</div>

## Why RealContact?

Most directories bury the phone number under ads, fake star ratings and five taps of
navigation. RealContact does the opposite:

- **ZIP first** — the search starts from the place, like a contact book for an area.
- **Everything organised** — 25 sections, 4,053 categories, exact category counts shown.
- **One-tap copy** — phone, email, website, address, or Copy All; CSV download included.
- **Honest data** — no invented hours, ratings or review counts. Sample data is labelled
  `SAMPLE DATA`, and broader category matches are never presented as exact.
- **Clean premium interface** — compact, icon-based, light and dark mode, Lucide icons only.

## Features

| Area | What you get |
| --- | --- |
| **ZIP search** | Enter a ZIP code, choose the country, search Business or Person contacts |
| **Sections** | 25 sections with short labels and exact category counts — Food, Health, Retail, Legal, Tech and more |
| **Categories** | 4,053 categories with exact world counts from the source taxonomy file |
| **Results** | Contact rows with click-to-call links and distance from the searched ZIP |
| **Contact card** | Phone, email, website, address, source and last-checked fields |
| **Copy and download** | One-tap copy on every field, Copy All, and CSV download |
| **Radius control** | Empty results offer a radius control and a Widen Search Radius action |
| **Dark mode** | Full light and dark themes from the header, including the home screen |
| **Live data merge** | Business lookups merge live OpenStreetMap results with the Overture Places snapshot |
| **Instant updates** | With Neon Postgres configured, database changes appear on the next search — no redeploy |

## How it works

1. **Enter a ZIP code** on the home screen and pick Business or Person.
2. **Choose a section or category** — for example Dentist, Restaurant, Attorney or Salon.
3. **Open a contact card** and tap to call, copy a field, copy everything, or download CSV.

Behind the scenes, the category you pick is mapped to open place data. Business results
come from a Neon Postgres database when configured, merged with live OpenStreetMap
lookups and an Overture Places snapshot. Person search stays empty until a professionally
published person-data source is configured — no synthetic person records are used.

## Data sources

| Source | Used for |
| --- | --- |
| **Overture Places** | Business seed dataset and category mapping |
| **OpenStreetMap** | Live business lookups through public Overpass endpoints, Nominatim as fallback |
| **Neon Postgres** | Stored contacts, dedupe, suppression list and instant updates |
| **Category taxonomy** | 25 sections and 4,053 categories with exact world counts |

Mapping honesty is built in: exact, parent, child, fuzzy and section-fallback matches are
labelled by tier, so a broader result is never shown as an exact category match.

## Privacy and safety

- Only publicly published business and professional contact information is shown.
- No personal free-mail harvesting, no bulk scraping of search engines or map services.
- A suppression list lets the operator remove a contact from all future results.
- Server secrets stay server-only and are never exposed to the browser.
- Strict Content Security Policy and security headers; no remote fonts or trackers in the UI.

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 15, React 19 |
| Language | TypeScript (strict) |
| Icons | Lucide React |
| Database | Neon Postgres (serverless driver) |
| Data | Overture Places, OpenStreetMap |
| Hosting | Vercel |

## Run locally

```bash
npm install
npm run dev
```

Verify the project:

```bash
npm run taxonomy:verify
npm run typecheck
npm run lint
npm run build
```

For the database-backed mode, create a Neon project, run the migration in
`db/migrations/`, and set the server environment variables listed in `.env.example`
in your hosting provider — never commit real values. Without a database, the app
serves the bundled Overture seed and labels it as a fallback.

## Project structure

```text
app/          Pages and API routes (home, sections, category, contact search)
components/   RealContact interface components
lib/          Taxonomy, contact provider and database access
data/         Category taxonomy source, mapping and Overture seed
db/           Database migrations
scripts/      Taxonomy generation, collector and verification scripts
public/       Logo and static assets
evidence/     Build and verification reports
```

## Credits

- Place data: [Overture Maps Foundation](https://overturemaps.org) and
  [OpenStreetMap](https://www.openstreetmap.org) contributors.
- Shell reference acknowledged in [ATTRIBUTION.md](ATTRIBUTION.md); the implementation
  is clean-room.

## Author

**Sudipto Kumar (Karn)**

[Portfolio](https://sudiptokumar.vercel.app) · [GitHub](https://github.com/SudiptoKumar) · [LinkedIn](https://www.linkedin.com/in/sudipto-kumar)
