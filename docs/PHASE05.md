# Phase 05 | Localized discovery and planning

## Translation and data contract

English is the default. The LocaleProvider owns document language and direction, number and currency formatting and the kemet.language preference. The bundled Arabic subsets are Noto Naskh Arabic variable and IBM Plex Sans Arabic 400 through 700 via Fontsource. See the SIL Open Font License files beside the fonts in public/fonts. English uses the original Fraunces and Manrope assets. Photographs and captions come from the existing destination and home registers. No new imagery was acquired.

Translate each English public string in src/i18n/ar.json, including image descriptions, safety text, region editions, names and advice. Keep shared strings consistent. New planning controls use paired English and Arabic labels. New packages require name, nameAr, description, descriptionAr, id, slug, ordered attractionIds, days, stay and transport. Regions, towns, photographs and experience categories come from the linked places. Filters and URLs retain the existing canonical values. Credits preserve the titles and authors supplied by the source. Coordinate notation and map orientation remain independent of layout direction.

## Collection and allowances

The shared TripProvider is mounted above the routes. Local storage under kemet.trip contains IDs and preferences only. State is sanitized on load, with a session fallback on write failure. Limits are 1–30 travelers and 1–60 days. Clear resets preferences. Merging adds unique IDs and keeps all existing preferences. Replacing adopts the proposed duration, stay and local transport while retaining party size. Cancel or Escape leaves a pending choice unapplied. No cross-tab synchronization or account recovery.

EGP amounts in src/data/pricing.json are design assumptions for comparison, with no claim of verified fees. Activity rules are per person except the single group allowance for Wadi Qnai. Lake Siwa is unknown. Unknown amounts are excluded and marked, with a null total when no known components exist. Room count rounds up at two people per room, multiplied by days less one and the selected room rate. Optional transport is per group per day. Meals, travel between cities and bookings are outside this calculation. The same engine drives package previews at one traveler. Budget ceilings exclude incomplete totals.

## Local checks

### Phase 05 file register

- Project and routing — AGENTS.md, package.json, src/main.jsx and src/App.jsx
- Added localization — src/i18n/{ar.json,locale.css,Locale.jsx,translate.js}, public/fonts/{naskh.woff2,naskh-LICENSE.txt,plex-400.woff2,plex-500.woff2,plex-600.woff2,plex-700.woff2,plex-LICENSE.txt}
- Existing pages — src/pages/{Destination,Directory,Explorer,Home,Page}.jsx
- Components under src/components — attractions/AttractionPanel.jsx, destinations/{catalog.js,LocalMap.jsx,Places.jsx}, hero/{Closing,Discover,HomeAtlas}.jsx, layout/Header.jsx, map/Atlas.jsx and new map/useMapLanguage.js
- Planning — new src/trip/{budget.js,Budget.jsx,trip.css,Trip.jsx}, src/pages/Journeys.jsx, src/styles/journeys.css and updated src/data/{attractions,packages,pricing}.json
- Tests — new tests/{bilingual.js,budget.test.js} and updated tests/{browser,places}.js
- Documentation — docs/{IMPLEMENTATION_PLAN,PROGRESS,MAP,HOMEPAGE,DESTINATIONS,PHASE05}.md
- Browser artifacts — docs/05-*.png, refreshed docs/home-*.png, docs/map-*.png and docs/places-*.png

### Commands

Run npm ci on a fresh checkout, npm run dev for development, npm test for Node tests, npm run build then npm run preview for inspection. Browser checks use the installed Edge channel and start their own Vite previews after a build. Run node tests/browser.js, node tests/home.js, node tests/map.js, node tests/places.js and node tests/bilingual.js separately. Screenshots live under docs. Use /journeys/reef-and-ridge, /journeys/oasis-light and /journeys/the-processional-way to inspect the three selections.
