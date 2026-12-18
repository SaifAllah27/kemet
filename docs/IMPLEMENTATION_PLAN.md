# KEMET | Internal project blueprint and implementation plan

Proposed for approval · Phase 00 · 16 December 2026

## Product and editorial direction

A traveler can start with a landscape, a place name or an interest, inspect real experiences, then collect them into an editable EGP estimate. A curated journey shortens that same path. Success means the traveler can return to the same map view and change the trip without losing work. This is a fictional frontend portfolio project. Keep that framing in internal documentation and the eventual README. No sales, availability, booking, fabricated social proof or public development labels.

Lead with “Egypt, beyond the expected.” Keep “Discover places. Find experiences. Create your own journey.” and Explore Egypt readable across every crop. Aim for 40% cinematic exploration, 35% interactive adventure and 25% editorial clarity. A restrained KEMET wordmark and the continuity of landscape edges, geographic labels and paths carry identity. Avoid historic motifs, luxury clichés, glass panels and repetitive tiles.

Use charcoal #202827 for dark scenes and text, deep teal #174B48 for actions, off-white #F7F5EF and limestone #E5DCCB for reading surfaces, warm sand #C9B393 for secondary detail. Retain brief §2 regional palettes. Trial reed green for Nile Valley, fired clay for Cairo, lake blue for Fayoum, leaf green for Delta and slate blue for Suez. Pair accents with names and shapes. Test Fraunces display and Manrope body, prices and map labels against actual long names, contrast and narrow screens. Compose asymmetric photo spreads with quiet reading space. Switch to a single-column flow and reachable controls on phones.

### Reference decisions

Reviewed accessible page text and case studies. These are directions to test, without copying assets or assuming live effects were verified.

- [White Desert](https://www.creerjournal.com/collection/white-desert-website) and [Amarok](https://mateogrubisic.design/case-study/amarok-adventures/) inform expansive opening imagery and human-scale travel details.
- [Visit Iceland](https://www.visiticeland.com/) and [Atlas Obscura](https://www.atlasobscura.com/) suggest pairing region entry with unexpected nearby finds.
- [MapTiler Outdoor](https://www.maptiler.com/maps/outdoor-topo/) informs label priority over terrain. [Travelshift](https://immersive-g.com/projects/travelshift/) inspires continuity between scenes.
- [Black Tomato Egypt](https://www.blacktomato.com/destinations/egypt/) informs journey narratives. [Wanderlog](https://wanderlog.com/) informs quick collection and expense visibility. Omit booking and daily scheduling.

## Frontend and information flow

React, Vite, JavaScript, React Router, CSS Modules and shared CSS tokens. Local JSON and GeoJSON, Context and localStorage. No backend, accounts or paid dependency. Follow brief §4 folders with pages composing domain components, hooks for browser behavior, animations for reusable timelines and utils for validation and pricing. Lazy-load map code and heavy routes. Keep local fonts, images and maps under public.

| Route | Responsibility |
|---|---|
| / | Eight chapters with direct onward actions |
| /explore | Shareable region, interest and selected place via validated query values, synchronized list and map |
| /destinations and /destinations/:slug | Regional index and one reusable editorial template |
| /journeys and /journeys/:slug | Filtered catalog and customization entry |

Logo returns home. Give Explore Egypt, Destinations, Journeys, Search and My Trip with count direct access. Preserve My Trip on compact navigation. Use transparent navigation only over legible imagery and solid navigation on scroll. Handle missing slugs and empty results with recovery links. Search local destination and attraction names. Keep attraction details and My Trip in global overlays. Restore the invoking control and scroll position on close. Avoid stacked focus traps.

### Evidence and data contracts

- Start with candidate Dahab and Siwa to test distant regions, multiple experiences and contrasting crops. Research Blue Hole and Shali Fortress first. These are research leads. Publish only verified records. Keep all nine product regions and the complete place inventory in brief §7 as the expansion checklist.
- Regions carry stable IDs, labels and accents. Destinations reference region IDs, unique slugs, coordinates or bounds, editorial sections, tags and media. Attractions reference destination IDs, verified location, activities, duration, access notes and price rule. Packages reference attraction IDs, slug, duration and defaults. Derive region, tags and totals from records. Validate uniqueness, references, coordinate order/range, price units, media paths and provenance before release.
- Check Ministry of Tourism and Antiquities, Egyptian Environmental Affairs Agency, local site authorities and relevant operator notices for names, visitor restrictions, seasons, transport and safety. Record URL, publisher, date reviewed, scope and uncertainty per claim. Withhold unresolved advice and suppress trip actions for unverified access.
- Prefer owned or individually licensed photographs, including suitable Wikimedia Commons files. Keep creator, source URL, license/version, redistribution and crop permissions, required credit, location evidence, alt text and focal point. Check font redistribution separately. Target 45% landscapes, 35% explorers and 20% local detail. Use responsive local derivatives, reserve dimensions, prioritize first hero only. No production hotlinks or synthetic location evidence.

### Trip integrity

One versioned trip contains unique attraction IDs, travelers, days, lodging preference and optional transport. Validate positive integers, known options and current IDs on load. Recover from malformed storage and keep in-memory editing with notice when saving fails. Group selections by destination. Adding gives inline feedback without opening the drawer. Confirm clear. Keep totals visible and provide a continue action.

One pure calculator sums per-person activities times travelers and shared items once. Lodging uses rounded-up rooms times max(days − 1, 0) times room-night rate if enabled. Propose one optional shared transport allowance per trip. Document assumptions and provenance in pricing data. Avoid double counting bundled items. Show empty state without incidental charges. Round only for display. Show breakdown, total and per-person EGP together with “Illustrative planning estimates. Actual costs may vary. No live prices or booking quotes.”

Preview changes before committing. Empty trips take journey defaults. Merge unions IDs and keeps current preferences. Replace takes journey IDs and defaults. Cancel preserves everything. Use the same calculation for catalog assumptions and personalized totals, labeling each party size.

## Explorer decision for Phase 02

**First trial** — [MapLibre GL JS](https://maplibre.org/maplibre-gl-js/docs/) with a local style and simplified GeoJSON. Native camera, layer visibility, feature picking and clustering suit free exploration. Costs include WebGL availability, startup, label resources and source preparation. Start without remote tiles. Evaluate licensed local vector tiles only if measured detail or payload requires them. Verify glyphs, sprites, fonts and attribution independently. No provider key assumed.

**Alternative** — project the same licensed coordinates and shapes into SVG with D3 geographic projection and zoom. Smaller rendering requirements for sparse layers, with manual collision handling, clustering, zoom thresholds and accessible controls. Choose this if the first trial fails on representative devices or requires an unreliable service. Changing renderer cannot fix missing geographic rights. Restrict zoom to supported detail and report coverage gaps. Keep the HTML list usable throughout loading, unsupported WebGL, context loss and source errors.

**Geography gate** — [Natural Earth terms](https://www.naturalearthdata.com/about/terms-of-use/) permit public-domain base data. Its [country files](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-countries/) default to de facto boundaries. Treat 1:10m as a country overview candidate only. Compare actual polygons, disputed lines, shoreline, Sinai, Nile, islands, Halayeb and Shalateen against Egyptian General Authority for Survey material for Egypt's position. Obtain and log the exact official reference before acceptance. Never trace protected maps. Document Egypt's administration and Sudan's claim to Halayeb in map information. Distinguish dispute styling and visitor access. Check finer licensed coastline and point data independently before close zoom. Log versions, transformations, simplification, perspective, licenses and visible credits. Avoid invented borders for editorial regions. Highlight grouped points and labels where no defensible polygon exists.

**Interaction contract** — a single selection and filter state drives map, breadcrumbs, previews and list. Save viewport in history on move end, restore on Back, prioritize explicit search targets. Mount one active map. Use a lightweight geographic overview on home linking into Explorer. Reuse the renderer on destination routes. Warm land and teal water sit behind labels and shape-coded markers. Reveal regions → destinations → attractions by scale. Allow direct search, free pan/zoom, reset and keyboard list selection at any depth. Fit bounds with panel padding, cancel camera movement on input and cluster dense points. Preview image, description, tags and destination link in a side panel or mobile sheet. Keep controls reachable above safe areas.

**Go/no-go** — run the same country-to-attraction and return flow with touch, pointer and keyboard. Inspect alignment at each scale, label collisions, attribution, rotated viewport and failed data. Record device, browser, transferred bytes, time to usable controls, pan frame times and resource behavior after repeated route changes. Require proven rights, accurate coverage at exposed scales, reliable gestures and accessible parity. Document trade-offs before committing. Exclude 3D, satellite, weather and routing. Decorative contours stay outside geographic layers. Only sourced elevation may represent terrain.

## Motion direction

Reserve roughly 40% for expressive storytelling and 60% for functional feedback. Build each sequence with its feature.

| Moment | Choreography | Reduced or constrained mode |
|---|---|---|
| Hero | Reveal masked lines once over a gently settling landscape. Manual chapter changes wipe the image and update the place label while headline and action stay fixed. Interrupt safely on rapid input. | Immediate swap, stable text |
| Landscape to map | ScrollTrigger follows normal scroll. A landscape edge yields to decorative contour strokes, then the geographic overview. Keep direct entry available throughout. | Static overview and direct link |
| Explorer | Renderer owns camera easing and cancellation. CSS emphasizes marker selection. Sheet follows selection without covering the target. | Jump to bounds and show panel immediately |
| Editorial | Alternate image masks, shallow depth movement and active destination changes. Short route transitions preserve Back and focus behavior. | Natural document flow |
| Controls | CSS focus and press states, restrained fine-pointer magnetic CTA interior, reversible nav and drawer timelines, brief add/remove feedback. Update prices immediately. | No magnetism or travel. Keep text feedback |

Keep access notes, cost breakdowns and dense text still. Register GSAP and ScrollTrigger once. Use scoped useGSAP contexts, contextSafe handlers, labeled timelines and matchMedia for pointer, breakpoint and motion changes. Revert on dependency changes and unmount. Remove listeners, triggers and ticker callbacks. Start from visible HTML, preserve accessible text, refresh measurements after fonts and image layout settle. Prefer transforms and opacity, profile masks, avoid pinning and perpetual loops.

Default to native scroll. Trial Lenis only on editorial routes if it improves measured experience. Use one GSAP ticker driving Lenis with its own automatic loop disabled and notify ScrollTrigger on scroll. Exclude map, sheets and independent scrollers. Suspend for modal locks and destroy on route exit. Drop it on gesture, keyboard, performance or restoration regressions.

## Consolidated gates · 17 December 2026

The original sequence below is retained for traceability. The approved consolidation replaces its numbering and English-only constraint. All existing detailed acceptance checks carry forward to the following gates.

- Phase 05 combines original 05 and 06 with full bilingual content, local EN/AR storage, RTL, map orientation, bilingual search, local Arabic fonts, shared selection, calculator and journeys. Test both languages, stale state, estimates, merge and replace, overlays and responsive navigation through checkpoints 05A–F.
- Phase 06 inherits original 07. Verify both languages, licensing, geography and access across all nine regions, targeting 40+ destinations, 150+ experiences and 12+ journeys.
- Phase 07 inherits original 08–10 including motion, visual polish, performance, accessibility, full QA, README, attribution and static-hosting preparation.
- Deployment is a separate explicit authorization gate. No implicit permission for public hosting or pushes.

## Original phase gates (historical numbering)

Every row requires explicit approval before work, evidence in the log afterward and a stop. For UI phases check 390, 768, 1024 and 1440 px, keyboard, touch where available, reduced motion, console and production build. Track future dependencies explicitly. Omit unavailable actions until connected and retest earlier sections as downstream features land.

| Phase | Deliverable and exit checks |
|---|---|
| 00 Planning | Inspect brief, workspace, skills and references. Verify only three planning documents added. |
| 01 Foundation | Scaffold approved stack, six route patterns, navigation, primitives, type, tokens, initial validated records and motion lifecycle. Build, deep-link, test Back, mobile menu, focus, overflow and repeated mounting. |
| 02 Map proof | Execute Explorer gate above. Test filters, reset, restored viewport, clustering, fallback and credits. Record renderer decision and outstanding geographic limitations. |
| 03 Home | Connect manual six-region hero, map, six interest filters from §5, featured destinations, builder summary, curated journeys, lesser-known stories and closing CTA. Test each chapter and link, slow images, direct entry and rapid scrolling. Track trip and journey integrations through 05–06. |
| 04 Places | Verify regional directory, search, dynamic hero/story, local map/list, attractions, activities, practical advice, trip entry and related places. Test matching and empty searches, shared panel content, Escape, sheet scroll, focus return and orientation. |
| 05 My Trip | Connect add/remove everywhere and home summary. Unit-test empty, one traveler, odd rooms, one day, shared costs, invalid inputs, duplicates and removal. Test clear/cancel, reload, stale storage and immediate recalculation. |
| 06 Journeys | Connect covers, detail and customization. Test region, budget, duration and experience filters together. Verify totals, default import, overlap, merge, replace and cancellation through reload. Recheck all home actions. |
| 07 Expansion | Audit all nine regions against §7. Work toward 40+ destinations, 150+ experiences and 12+ journeys. Validate links, coordinates, rights, access and record completeness. Report verified counts and gaps. |
| 08 Polish | Refine typography, crops, choreography and optional scroll trial. Stress resize, rapid navigation, late media, repeated overlays, disabled animations and cleanup. Reject stuck locks, hidden content or duplicate triggers. |
| 09 QA | Exercise complete discovery-to-customization flows across available browsers and devices. Audit keyboard, contrast, alt text, dialog focus, map accuracy, links, console, assets and overflow. Run data and calculator tests and build. Record measured LCP, CLS and interaction performance with lab versus field limitations. |
| 10 Preparation | Write README, setup, architecture, source credits and appropriate static SPA rewrites. Verify local production preview and direct route reloads. Stop before push or deployment. |
