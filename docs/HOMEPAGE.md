# KEMET | Phase 03 homepage handoff

> Phase 05 adds EN / AR, a direct My Trip entry and working journey routes. Arabic uses local Naskh and Plex with independent text direction. Landscapes, coordinates and scene IDs remain unchanged. See [Phase 05](PHASE05.md). Earlier notes below describe the original phase.

## Visual structure

The root route loads Home independently of the Explorer renderer. The first scene follows the coastline north of Dahab, then travels to Hurghada, Alexandria, the White Desert, Luxor and Cairo. These are photographic chapters. Only the existing Dahab, Siwa and Luxor records are browseable destinations. No itinerary, booking, price or availability is implied.

1. Cinematic arrival combines a masked two-line headline, a navigation entrance, a restrained zoom, shallow scroll parallax and manual decode-before-swap scene changes. No autoplay.
2. Landscape to atlas draws decorative lines on the teal background and wipes on the map paper. The interactive controls remain available. Rebuild the lightweight projection with node scripts/home-atlas.js after updating the approved Explorer geography. The image is Web Mercator using the Egypt, lake, river and dispute shapes from public/maps/egypt.geojson. The paper mask reuses the existing shaded relief. See [MAP.md](MAP.md) for rights and boundary evidence.
3. Featured destination spreads alternate text and images. ScrollTrigger changes crop, position and type spacing. Pointer feedback and a small desktop-only magnetic response are subordinate to these sequences. useMotion handles reduced motion and cleanup. Native scrolling retains dialog, mobile sheet and map interaction. The page has no continuous smooth-scroll requirement to justify Lenis.

## Editorial interest matches

Interests are editorial starting points for destination discovery. They do not imply confirmed activities at a particular attraction. The trip and journey introductions defer collection, budgets and customization to their assigned phases. Destination and journey detail screens remain at their previously approved scope.

- [Experience Egypt on Dahab](https://www.experienceegypt.eg/en/City/33/dahab) supports assigning coast, diving and mountain interests to Dahab.
- [Siwa Oasis](https://visitegypt.travel/attractions/siwa-oasis.html) informs landscape, cultural and local matches.
- [Luxor souk](https://egypt-info.com/things-to-do/luxor-souk-and-street-food/) and the existing Karnak record inform the local and heritage matches.

## Photography

Reviewed 16 December 2026. Entries are local WebP basenames in public/images/home except for the existing Siwa and Luxor derivatives in public/images. The first scene also uses mobile.webp. Small thumbnail derivatives have a -thumb suffix. Resizing, compression and layout cropping are the changes. Each share-alike adaptation retains the linked license. The footer displays the authors and source links in src/data/photoCredits.json.

| File | Subject and source | Photographer | License |
|---|---|---|---|
| u60 | [Dahab coastline](https://unsplash.com/photos/brown-mountain-near-blue-sea-under-blue-sky-during-daytime-zfeY8HkSAOE) | Raimond Klavins | [Unsplash](https://unsplash.com/license) |
| u10 | [Hurghada](https://unsplash.com/photos/a-birds-eye-view-of-an-island-in-the-middle-of-the-ocean-JQJ2MTtL_TU) | Bahaa Mourad | [Unsplash](https://unsplash.com/license) |
| u00 | [Alexandria harbour](https://unsplash.com/photos/a-group-of-boats-floating-on-top-of-a-body-of-water-cD4Ix4i1HZ8) | abdullah ali | [Unsplash](https://unsplash.com/license) |
| u24 | [White Desert](https://unsplash.com/photos/a-group-of-people-standing-next-to-two-trucks-z3qo_f3B7Mo) | Ahmed Azab | [Unsplash](https://unsplash.com/license) |
| u37 | [Luxor balloons](https://unsplash.com/photos/a-bunch-of-hot-air-balloons-flying-in-the-sky-v4HHLOyNK0k) | Joe deSousa | [Unsplash](https://unsplash.com/license) |
| u40 | [Cairo mosques](https://unsplash.com/photos/mosque-of-rifai-and-sultan-hassan-cairo-pwMbtwA9LRc) | Omar Elsharawy | [Unsplash](https://unsplash.com/license) |
| u61 | [Kitesurfing in Dahab](https://unsplash.com/photos/person-in-black-shirt-standing-on-sea-shore-during-daytime-Qf4voqC8oQY) | Raimond Klavins | [Unsplash](https://unsplash.com/license) |
| u13 | [Hurghada reef](https://unsplash.com/photos/a-school-of-small-orange-fish-swims-near-coral-wJ-MkrNj2NI) | OLIVER SCHWANEBERG | [Unsplash](https://unsplash.com/license) |
| u49 | [Khan el-Khalili](https://unsplash.com/photos/a-narrow-alley-way-with-a-lot-of-items-on-display-MB2eoqiNKiw) | Thales Botelho de Sousa | [Unsplash](https://unsplash.com/license) |
| u08 | [Alexandria coast](https://unsplash.com/photos/city-skyline-along-the-ocean-with-a-man-fishing-RjA78wedFcY) | Fatih Beki | [Unsplash](https://unsplash.com/license) |
| u44 | [Cairo felucca](https://unsplash.com/photos/felucca-on-nile-river-in-cairo-59RY-ykUIAg) | Hatem Ramadan | [Unsplash](https://unsplash.com/license) |
| u53 | [Siwa window](https://unsplash.com/photos/a-view-of-a-village-through-a-hole-in-a-rock-wall-g1TjXJ2vFsg) | Rawan Yasser | [Unsplash](https://unsplash.com/license) |
| 03 | [Mount Sinai hikers](https://commons.wikimedia.org/wiki/File:Hiking_on_Mount_Sinai.jpg) | Florian Prischl | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| 00 | [Mount Sinai sunrise](https://commons.wikimedia.org/wiki/File:Sunrise_from_the_top_of_Mount_Sinai.jpg) | Abdozaghloul | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| siwa | [Siwa Oasis](https://commons.wikimedia.org/wiki/File:Siwa_Oasis,_Sahara_Desert,_Libyan_Desert,_Egypt.jpg) | Vyacheslav Argenberg | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| luxor | [Karnak, Luxor](https://commons.wikimedia.org/wiki/File:Columns_at_Hypostyle_hall_of_Karnak_Temple_in_Luxor_Egypt.jpg) | Tim Adams | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |

## Local checks

Run npm.cmd run build followed by node tests/home.js, node tests/browser.js and node tests/map.js in sequence. The homepage suite uses installed Edge and Playwright Core. It captures complete pages with reduced motion so scroll-linked elements are in their resting positions. Live motion is exercised separately. Run node --test tests/data.test.js tests/geography.test.js for integrity checks.
