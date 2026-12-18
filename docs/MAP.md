# Explorer decision record | Phase 02, 16 December 2026

## Phase 06 · National coverage

GeoNames Egypt data (CC BY 4.0), Wikipedia and English/German Wikivoyage geographic facts are linked at record level. The Wadi El Hitan interpretation point uses [OpenStreetMap node 927749497](https://www.openstreetmap.org/node/927749497) under ODbL. Regional anchors use actual destination points. The North Coast starts at Marina. General area markers indicate context, not entrances or navigation. The disputed-boundary geometry and explanation are unchanged.

Camera fits use town or stop bounds. Dense labels yield to keyboard focus and hover. The geography tests enumerate offshore, lagoon and generalized shoreline exceptions. The 15 km review radius uses longitude scaling at local latitude, with separate limits of 22 km for Ras Muhammad and 19 km for Burullus. These are QA distances, not access or travel guidance.

> Phase 05 localizes controls and HTML markers without changing map projection, sources, orientation or camera. Switching language keeps the chosen place and filters. Search accepts both languages. Labels use native browser shaping. Attribution and license names remain in their original form. See [Phase 05](PHASE05.md). Earlier notes below describe the original phase.

## Phase 02.1 | Art direction and data changes

The current Explorer pairs an editorial field guide with a north-up atlas. Numbered landscape entries open region, destination and attraction previews. Region symbols represent coast, desert and river heritage. Target shapes indicate towns and diamonds indicate sites. The region anchor is the sample town, never a claim about the region's centroid or boundary. The illustrated region name Nile Valley abbreviates the existing product region. The national label uses Natural Earth's Egypt LABEL_X and LABEL_Y. The same limestone fill applies throughout the Egyptian polygon including Halayeb. Neutral dashed disputed-area lines remain above it. Comparing the regenerated and prior GeoJSON showed identical Egypt and dispute geometries. The vector crop now spans 18–44° E and 12–42° N. Only peripheral coverage was cut.

The local [Natural Earth shaded relief](https://www.naturalearthdata.com/downloads/50m-raster-data/50m-shaded-relief/) is SR_50M v3.2.0, public domain. This grayscale land shading derives from SRTM Plus. It gives broad geographic context only. scripts/relief.cjs samples its 30-pixel-per-degree grid into Web Mercator rows for a MapLibre image overlay spanning 12–49° E and 12–42° N. The source midtone becomes transparent. Warm shadow and pale highlight ink follow the source brightness. The image is deferred until map load and fades with zoom to prevent implying close-scale detail. No elevation values, invented contours, 3D or new services.

For optional regeneration, download [the archive](https://naturalearth.s3.amazonaws.com/50m_raster/SR_50M.zip), extract SR_50M.tif into node_modules/relief, run npm.cmd install --prefix node_modules/.tools sharp and node scripts/relief.cjs. Normal builds need only the committed WebP. Sharp is a local offline preparation tool, absent from the runtime bundle.

### Photographs

The following Wikimedia Commons images are served locally as 320 and 960 maximum-side WebP derivatives. They are re-encoded, resized and cropped in layout. Source and license links are in Map Info. A town photograph supplies surrounding context for attractions and bears the town caption. It does not purport to show a specific attraction unless identified in the alt text.

- [Dahab coastline](https://commons.wikimedia.org/wiki/File:Turquoise_sea_and_coastal_mountains,_Dahab,_South_Sinai,_Egypt,_2025.jpg) by Middle East Minorities, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- [Siwa Oasis](https://commons.wikimedia.org/wiki/File:Siwa_Oasis,_Sahara_Desert,_Libyan_Desert,_Egypt.jpg) by Vyacheslav Argenberg, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- [Karnak columns, Luxor](https://commons.wikimedia.org/wiki/File:Columns_at_Hypostyle_hall_of_Karnak_Temple_in_Luxor_Egypt.jpg) by Tim Adams, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).

### Motion and review

GSAP controls the masked heading, controls, image wipes, preview title and breadcrumbs. Existing useMotion reverts the scoped timeline on changes. The sheet has native scrolling. ScrollTrigger remains registered centrally without a pinned or scrubbed sequence in this workspace. Marker stagger lives on the marker children so MapLibre retains the parent transform. Camera changes use native easing or immediate moves under reduced motion. No independent animation loop. The second visual pass softened coastline joins, reduced overscale relief, prioritized the selected mobile preview and action, and stopped duplicate marker reveals at camera completion.

### Startup study

Run node tests/startup.js after the production build. Same local Vite preview, 1440 × 840 Edge with SwiftShader, one browser per version. Each pair uses a new isolated page context followed by another visit on that page. Browser process and OS disk caches persist between pairs. The earlier 14.156 s observation measured Playwright visibility, with no stage instrumentation. These trials timed both DOM insertion and Playwright visibility from navigation. All numbers below are milliseconds.

| Marker insertion | Fresh contexts | Repeat visits | Fresh median | Repeat median |
|---|---|---|---|---|
| Phase 02 | 8168, 2414, 2574 | 2343, 2022, 2313 | 2574 | 2313 |
| Phase 02.1 | 5440, 2499, 2226 | 2683, 1482, 2128 | 2499 | 2128 |

Playwright visibility readings were 8455, 2685, 3034 fresh and 2708, 2408, 2608 warm before, then 6122, 3049, 2292 fresh and 2801, 2127, 2507 warm after. Median fresh visibility was essentially unchanged. First-run variability dominates. These samples do not establish a statistically reliable speedup.

The first baseline visit had Atlas JS response end at 1200, WebGL creation from 2569 to 4706 and a further 3462 before DOM markers. The first redesigned visit gave 544, 2049–2907 and 2533 respectively. Later fresh WebGL creation took 117–124 ms before and 125–159 ms after. A slower first graphics initialization contributed substantially. The remaining interval includes worker startup, source loading, tiling, drawing and React updates. The main document performance timeline does not isolate the worker GeoJSON request. Zero in that column means missing data. Local Node parse checks averaged 18.3 vs 8.2 ms over 25 iterations, excluding transfer and MapLibre processing. The 14 s case was not reproduced or definitively diagnosed.

Vector payload dropped from 703773 to 546614 bytes (gzip 246629 to 188317). Atlas JS rose from 275.07 to 275.56 kB gzip. The three thumbnails total 41542 bytes and deferred relief adds 334074 bytes. Full visual weight increased. The renderer import starts when the Explorer module evaluates, initial bounds are set at construction, pixel ratio is capped at 1.5, and fewer coast passes and redundant marker recreations are needed. The engine remains a large optional chunk. Validate on real mobile hardware and throttled networks before making a performance guarantee.

## Recommendation

Retain MapLibre GL JS 5.24.2 (BSD 3-Clause, see public/maps/MapLibre-LICENSE.txt) for the proof. A dynamically imported renderer draws a static local GeoJSON file with a local style. No service URL, token, tile server, glyph service, remote sprite, third-party metrics or camera animation plugin is needed. DOM markers use the shared fonts and keyboard-operable buttons. The list and preview use the same catalog. Map errors, WebGL initialization failure or context loss select the list. The route keeps selection and interest in the query and retains the latest destination return view in memory.

MapLibre supplies bounded pan, touch zoom, scale and cancellable easing. Native movement owns the camera. Scoped GSAP handles the surrounding panel and breadcrumbs, CSS handles marker entry. Reduced motion removes the authored durations. Unmount removes the observer, timer, map and markers. No Lenis. A projected SVG with D3 zoom would avoid the WebGL requirement and could reduce startup cost for this sparse view. It would still require the same data rights, plus manual bounds, scale and label management. No second renderer was built. Revisit if real-device measurements find the lazy chunk or software rendering prohibitive.

## Source register

- [Natural Earth 1:10m](https://github.com/nvkelso/natural-earth-vector/tree/master/geojson) vector layers, [public domain](https://www.naturalearthdata.com/about/terms-of-use/). This is the small-scale 1:10,000,000 overview product. The checked-in output is the snapshot. Upstream master may change. For a refresh, stage the corresponding .geojson files as JSON in node_modules after npm ci. Keep ne_10m_admin_0_countries and ne_10m_rivers_lake_centerlines basenames, rename ne_10m_lakes to lakes and ne_10m_admin_0_disputed_areas to disputes. Use .json extensions for all four. Run node scripts/prepare-map.js and review geographic diffs and tests before replacing the snapshot. Ordinary builds need no downloads beyond npm ci.
- The preparation script clips longitude/latitude GeoJSON to a regional rectangle, strips unused attributes and empty polygon pieces, separates Egypt, neighboring land, water, selected river and canal lines, Halayib Triangle and Bir Tawil. No handmade boundary or elevation. Water-edge bands are stylistic strokes. A coordinate comparison against ne_10m_coastline matched 1,692 of 1,934 Egyptian polygon vertices exactly. The polygon includes inland borders. The two files share a source, so this checks consistency rather than independent precision.
- [GeoNames Egypt export](https://download.geonames.org/export/dump/EG.zip), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Selected records, adjusted English display names, reversed source latitude/longitude into longitude/latitude. Dahab 358245, Siwah 347863, Luxor 360502, Blue Hole 7669164, Ma‘bad Amun 12196745, Karnak Temple Complex 8259935, Hala'ib 374290, Shalateen 8555994, Cairo 360630, Alexandria 361058, Aswan 359792. These identify geographic features, not entrances or routes. Catalog regions are anchored by their sample towns and carry no claimed boundary. No access, suitability or price inferred.
- [Egyptian General Authority for Survey, English map](https://www.esa.gov.eg/files/maps/EGY_2m_Eng_final1-2-6-2024.pdf). Compared published names including Halayib, Shalatin, Siwah, Dahab and Luxor for the Egyptian reference. No reproduction, tracing or survey-grade alignment. [UK PCGN Egypt factfile, p. 6](https://assets.publishing.service.gov.uk/media/69285cc0ce50d215cae96149/Egypt_Toponymic_Factfile.pdf#page=6) provides administrative context. Natural Earth’s Egypt polygon includes Halayeb. Egypt administers the triangle and Sudan claims it. The separate dashed geometry distinguishes it from undisputed land. Shalateen is north of it. Bir Tawil is claimed by neither state. Marking both outlines does not imply identical legal status.

## Limits and verification

The map deliberately stops at zoom 9. River widths and coast strokes are symbolic. The data are unsuited to navigation, precise shoreline placement or detailed local mapping. Higher-resolution licensed hydrography, site entrances, additional media and visitor guidance require further review. Dense clustering is unnecessary for one destination per sample region. No trip actions are available.

Run npm.cmd run build, node --test tests/data.test.js tests/geography.test.js, node tests/browser.js and node tests/map.js from the project root. Map checks use a local Vite preview and installed Edge with SwiftShader, simulated touch and a forced WebGL failure. They refresh the PNGs in docs. These are lab observations only. No hardware or other browser is implied.
