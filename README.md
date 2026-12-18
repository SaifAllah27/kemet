# KEMET

A bilingual atlas and journey planner for Egypt. English is the default. Language and trip preferences stay in this browser. Estimates use local planning allowances and exclude unknown amounts.

## Local use

Use a current Node release compatible with Vite 8 and npm. From the repository root in PowerShell run

```powershell
npm.cmd ci
npm.cmd run dev -- --host 127.0.0.1
```

Open the printed address. Try `/explore?view=list`, `/explore?place=giza`, `/destinations/alexandria` and `/journeys/nubian-temples`. Switch language without leaving the selection. Use Map info for source credits and the Egypt–Sudan boundary explanation. The atlas is an overview for discovery.

## Local checks

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run preview -- --host 127.0.0.1
```

With Microsoft Edge installed, stop preview and run the optional browser checks against the build. These start their own loopback previews and write screenshots.

```powershell
New-Item -ItemType Directory -Force node_modules/geo06
foreach ($suite in 'browser','home','map','places','expansion','bilingual','final','arrival') {
  node "tests/$suite.js"
  if ($LASTEXITCODE) { throw "$suite failed" }
}
```

## Maintenance

React Router serves the pages. The static build lives in `dist`. On a static host resolve real files first and return index.html for client routes. Keep missing images and geographic files as 404s. The included route rewrites require no server code.

- `src/data` holds guides, visits, suggested experiences, journeys and pricing. Keep IDs stable. Activities may reference a parent but never create separate map pins. Add translations in `src/i18n/ar.json` and paired text fields.
- `src/trip/budget.js` is the shared pricing and stored-state validator. The UI distinguishes unknown prices from free visits.
- MapLibre loads on demand. [Map notes](docs/MAP.md) cover data provenance. [Photo audit](docs/PHOTOGRAPHY.md), [image register](src/data/photoCredits.json) and the homepage credits identify photographers, source pages and individual reuse terms. Retain attribution and share-alike terms on derivatives.
- [Brand](public/brand) ([concept comparison](docs/identity.svg)) uses a rising sun reflected in two flowing bands of water. Use the symbol alone at small sizes. Dark, light and single-color lockups share the same silhouette.
- [Progress](docs/PROGRESS.md) records verification and limitations. [Creative review](docs/studio) and [earlier browser captures](docs/final) are internal.

## Motion and rendering

Run `node tests/motion.js` after building for the Edge motion and resize check. The optional `--record` capture tool uses the local Sharp utility in node_modules/.tools, outside runtime dependencies. View [the browser recording](docs/studio/motion.webp) directly. The home strip uses native vertical scrolling and sticky positioning above 979 × 649 CSS pixels with a fine pointer and motion enabled. Tab through all four links. The mobile and reduced-motion versions run vertically.

Run `node tests/profile.js` for the SwiftShader comparison. The first number of each selection tuple measures time to observe the new controls, followed by sampled frames and the largest frame interval in milliseconds. In Chrome, check WebGL and WebGL2 in chrome://gpu, then record a Performance trace on /explore. Try Egypt → Sinai → Dahab → Blue Hole, reset, drag and zoom. Compare the first visit with a reload, keeping the viewport and throttling unchanged.
