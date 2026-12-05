# romehta — personal site & One Sip

My personal site, **One Sip** (a map of every coffee shop I've rated, out of ten), and **Shortlist** (my apartment
hunt).

- Site: https://rohit9mehta.github.io/personal-site/
- One Sip: https://rohit9mehta.github.io/personal-site/onesip/
- Shortlist: https://rohit9mehta.github.io/personal-site/apartments/ (linked from the homepage, kept out of search engines)

## Logging a coffee

All the ratings live in one file: [`data/coffee.csv`](data/coffee.csv). Add a line, commit to `main`, and the site
updates itself in a couple of minutes. No coordinates, no addresses — just:

```csv
name,city,score,date,note
Sightglass Coffee,San Francisco,8.5,2026-10-21,
```

- `name`, `city`, `score` (0–10, decimals fine) are required. `date` (YYYY-MM-DD, or just YYYY-MM or YYYY for an old
  visit you only roughly remember) and `note` are optional — leave them off entirely if you like:
  `Sightglass Coffee,San Francisco,8.5`. "Most recent" goes by the date, so a remembered old visit doesn't jump to the
  top.
- If a value contains a comma, wrap it in double quotes: `"Coffee, Etc.","Portland, OR",7`
- Went back? Add another line with the same name and city. The newest line is the current score; the map shows the
  history.

**Three easy ways to make that commit:**

1. **On GitHub** (works on a phone): open [`data/coffee.csv`](data/coffee.csv), tap ✏️, add a line at the bottom,
   _Commit changes_.
2. **Fill in a form**: [Log a coffee](../../issues/new?template=log-coffee.yml) opens a three-field form; submitting
   it adds the line, commits, redeploys, and replies with a link to the new pin. (Only works for issues you open.)
   Bookmark it on your phone's home screen.
3. **Ask Claude**: "log Sightglass in San Francisco, 8.5" — see [CLAUDE.md](CLAUDE.md).

### What happens after you push

The [Deploy workflow](.github/workflows/deploy.yml) checks the CSV (a typo fails the run with the exact line and
problem), looks up any new café on OpenStreetMap, saves what it found to
[`data/places.json`](data/places.json), builds the site and publishes it to GitHub Pages. The run's summary page
lists each newly located café with a map link so you can sanity-check it.

### When a pin is in the wrong place

The lookup uses the café name and city. For chains, or cafés OpenStreetMap doesn't know, it may pick the wrong branch
or fall back to the city center (shown as a hollow pin, "approximate"). To fix one, find its entry in
`data/places.json` and either:

- add the street address and delete `lat`/`lng` — the next deploy re-locates it from the address:
  `"address": "66 Mint St"`; or
- set `lat`/`lng` yourself (right-click → "What's here?" in Google Maps) and `"source": "manual"`.

To re-try every approximate café (OpenStreetMap keeps improving), run the Deploy workflow by hand from the Actions tab
with **Retry cafés that are only placed at their city center** ticked.

## Shortlist: the apartment hunt

New StreetEasy listings, each checked the way I'd check it by hand before asking for a tour: does it fit my filters,
how long is the subway-or-walk trip (no buses) to the places I go, has the city recorded mice, rats, roaches or bedbugs
in the building, and what do Openigloo's reviews say. Only the ones that pass everything make the shortlist.

```
StreetEasy saved-search alert emails
  → Gmail → Apps Script relay (apps-script/, runs every 10 min in my Google account)
  → Apartments workflow (.github/workflows/apartments.yml, repository_dispatch)
      scripts/apartments/scan.ts: parse listings, locate buildings (NYC GeoSearch),
      pull pest records (NYC Open Data), keep history
  → scan.json on the apartments-data branch
  → /apartments/ reads it straight from raw.githubusercontent.com and, in the browser,
    applies the filters, works out commutes and the pest rules, and keeps my Openigloo notes
```

- **Why email alerts:** StreetEasy blocks automated access, and its saved-search alerts are the supported way to hear
  about new listings. They arrive up to three times a day per search; the relay picks them up within ten minutes. For
  a listing spotted in the app, _Check a listing_ on the page runs every check on the spot.
- **Pest records** (`lib/apartments/records.ts`), by the building's BBL: HPD violations and tenant complaints,
  landlords' yearly bedbug reports, Health Department rat inspections, 311 rodent calls. Refreshed weekly. How far back
  to look, how many records rule a building out, and which pests count are settings on the page.
- **Commutes** (`lib/apartments/transit.ts`): walk + subway only, from the MTA's timetable
  (`src/apartments/subway.json`, built by `node scripts/apartments/build-subway.ts`; rebuild when the schedule changes,
  a few times a year). Weekday-rush and evening/weekend frequencies; times assume you leave in time for the train, like
  Google Maps, with transfer waits included.
- **Openigloo** has no public API, so each listing links to its building's page there and keeps your verdict (no pests
  / pests).
- **Privacy:** the places I commute to, my filters and verdicts live in my browser (Settings → _Copy setup link_
  moves them to another device). The scan data on `apartments-data` is public, like the rest of this repo: StreetEasy
  listings and city records.
- **Setup:** [apps-script/README.md](apps-script/README.md).

```bash
VITE_APARTMENTS_SAMPLE=1 npm run dev                       # /apartments/ with made-up sample data
node scripts/apartments/check.ts "212 East 29th Street"    # what the city has on one building
node scripts/apartments/scan.ts --data /tmp/scan --email lib/apartments/fixtures/alert-a.txt
```

The Apartments workflow can also be run by hand from the Actions tab with an address, to check one building.

## Developing

Needs Node 22.18+ (24 recommended).

```bash
npm install
npm run dev                              # http://localhost:5173/ and /onesip/
COFFEE_DATA=fixtures/sample npm run dev  # with made-up sample data
npm run check                            # typecheck + lint + tests
npm run validate                         # check data/coffee.csv
npm run enrich                           # locate new cafés (needs internet)
npm run build                            # static site in dist/
```

### How it's put together

- **The homepage** (`index.html`, `src/home`) is plain TypeScript, no React: the name, an intro, a list of projects and
  links. The name is set big in a variable font; letters get heavier near the cursor (a tap sends a ripple through
  them), and as you scroll it shrinks into the header (`src/home/name.ts`). Two themes, milk (light) and espresso
  (dark); the switch overrides the system setting. Set in Instrument Sans, Instrument Serif and JetBrains Mono.
- **Vite + React + TypeScript**, three pages: `/` (`index.html`, `src/home`), `/onesip/` (`onesip/index.html`,
  `src/coffee`; the old `/coffee/` address redirects there from `public/coffee/`) and `/apartments/`
  (`apartments/index.html`, `src/apartments`, shared logic in `lib/apartments`).
- **Data**: `lib/vite-plugin-coffee.ts` reads the CSV and places file at build time and hands the app a validated
  dataset (`virtual:coffee-data`), so the published site is fully static.
- **Map**: [MapLibre GL](https://maplibre.org/) with a custom paper-toned style (`src/coffee/map/style.ts`) on free
  [OpenFreeMap](https://openfreemap.org/) vector tiles; a bundled Natural Earth outline draws the world instantly.
  Pins are HTML markers clustered with supercluster (`src/coffee/map/markers.ts`).
- **Geocoding**: `lib/geocode.ts` — Nominatim, then Photon, checked against the city's location and the café's name.
  Results are cached in `data/places.json`, so each café is looked up once.
- One Sip uses the homepage's look (`src/shared/brew.css`): the same header, type and paper/ink palette, and the same
  milk/espresso switch, whose choice carries from page to page. Scores are colored on a single latte→espresso ramp
  (`src/coffee/score.ts`), checked for contrast against the map; in espresso it runs dim→crema instead.

### One-time setup

GitHub Pages must be set to deploy from Actions: **Settings → Pages → Build and deployment → Source: GitHub
Actions**. To use a custom domain, point its DNS at GitHub Pages, add it on that page, then re-run the Deploy
workflow: the base path is baked in at build time, and the build picks up the new one automatically.

The 2021 version of this site (a React template) is kept in [`legacy/`](legacy) for reference.
