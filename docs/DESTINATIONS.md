# Phase 04 | Destination and attraction guide

## Phase 06 update · 17 December 2026

The current catalog spans nine regions, 41 destinations, 82 mapped visits and 76 optional activity ideas. The latter share destination or site context and are independently selectable, not additional landmarks or scheduled services. The two guide activities for each new destination refer to the same experience records. No double counting. The source fields in destinations.json, guides.json and attractions.json identify geographic and background references. Editorial durations and pricing.json allowances are planning assumptions. Check actual access, guides, fees and transport locally.

The 34 new WebP files in public/images/atlas are resized Wikimedia Commons works. src/data/photoCredits.json records their asset keys, source URLs, authors and CC BY or BY-SA license versions. Share-alike derivatives retain the original terms. Other covers reuse credited home assets. Captions identify regional views when the image is contextual. Earlier phase notes follow.

> The expansion backlog below now belongs to Phase 06. The previous absence of fees remains true for verified admissions. Phase 05 adds explicitly illustrative allowances, bilingual content and the shared trip toggle in every attraction panel. See [Phase 05](PHASE05.md). Earlier notes below describe the original phase.

Reviewed 17 December 2026. The sample includes three towns and six places. A description of a place does not imply access, a confirmed activity, a price or a safe route. Suggested stays, durations, timing and budgeting prompts are editorial planning allowances. Verify access and terms directly before a visit. Numeric fees are intentionally absent because no reviewed comparable visitor category, price basis and validity period were established. A null priceRuleId means unknown, never free.

## Data and expansion

Use a stable unique id and slug in src/data/destinations.json, a regionId present in regions.json, a GeoNames ID, longitude first coordinate pair and tags. Add the corresponding keyed guides.json entry with image stems, alt text, accent token, headline, story, activities, practical notes and a visitor source. Add editorial theme matches to interests.js. Attraction entries join to a destination by ID. Each includes a description, activity, suggested duration, advice, source URL, GeoNames ID, map point, photo stem, alt text and a visible caption. Add credits in photoCredits.json. The generic directory and guide do not need new page components. The map catalog groups destinations by region. For newly activated regions also supply the regional marker and source metadata in editions.js. The current region view uses the first example town as the anchor. Review camera fit and label density before multi-town publication.

The Phase 07 backlog remains the full master list in §7, including Sharm El Sheikh, Nuweiba, Taba, Saint Catherine, Hurghada, El Gouna, Marsa Alam, Alexandria, Marsa Matrouh, North Coast / Sahel, El Alamein, Aswan, Cairo, Giza and the other specified regions and places. No unreviewed entries have been published. The current geography smoke test imposes a 15 km proximity check on these samples. Reassess that check for larger regions, offshore points and outlying sites.

## Visitor evidence and point register

Points come from the [GeoNames Egypt export](https://download.geonames.org/export/dump/EG.zip), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [MAP.md](MAP.md) for the Natural Earth public domain overview, limitations and border treatment. Local maps retain the zoom 9 ceiling and use numbered offsets for close points. They cannot resolve precise banks, reef edges, lake contours, roads or entrances. The optional map loads near the viewport. List controls stay available on WebGL failure.

- [Experience Egypt on Dahab](https://www.experienceegypt.eg/en/City/33/dahab) covers coastal activities, the Blue Hole (7669164) and mountain landscapes. [Desert Divers](https://desert-divers.com/tour/guided-rock-climbing/) confirms climbing at Wadi Qnai (350462, Wadi Qunay al Atshan). No provider affiliation. The Blue Hole visit is described from shore.
- [Experience Egypt on Siwa](https://www.experienceegypt.eg/en/city/15/siwa-oasis), [Aghurmi visitor reference](https://egypttravel.com/siwa-oasis/tickets-and-tips/) and [Siwa transport](https://www.theegyptguides.com/city/siwa/) cover the setting, Temple of Amun (12196745) and overland connection. [Travel2Egypt](https://travel2egypt.org/guide/siwa-oasis/salt-lakes) distinguishes Lake Siwa (347862, Birkat Siwah) from the smaller pools. Its point is on the water.
- [Experience Egypt on Luxor](https://www.experienceegypt.eg/en/City/22/luxor-) and Ministry listings for [Karnak](https://egymonuments.gov.eg/archaeological-sites/karnak/) (8259935) and [Luxor Temple](https://egymonuments.gov.eg/en/monuments/luxor-temple) (8224875) inform the east-bank story and visitor links.

## Photography

Both new images were resized and converted to WebP under the [Unsplash License](https://unsplash.com/license). [Thomas K, Luxor Temple](https://unsplash.com/photos/palm-tree-stands-before-ancient-egyptian-temple-entrance-6mJk9uV_fHI) is public/images/u31.webp. [Mo willy, Siwa salt lakes](https://unsplash.com/photos/a-body-of-water-with-rocks-and-a-beach-in-the-background-vpWV_lTAnp8) is public/images/u50.webp. The latter illustrates the regional salt lakes, not an identified viewpoint on Birket Siwa.

Existing sources in [HOMEPAGE.md](HOMEPAGE.md) and [MAP.md](MAP.md) cover Raimond Klavins's Dahab and Blue Hole Road coastline, Rawan Yasser's Siwa view, Vyacheslav Argenberg's Siwa landscape, Joe deSousa's Luxor balloons and Tim Adams's Karnak columns. The Blue Hole, Wadi Qnai and Amun panels use captioned geographic context rather than identifiable close-ups. Credits are accessible through the directory and guide footer links.

## Interaction contract

AttractionProvider exposes one open action. Search, Explorer, local markers and local lists use the same native modal. Native focus restoration, Escape and independently scrolling sheets preserve the invoking context. Phase 05 can supply onAdd with the attraction ID. Without this callback there is no add button. The planning entry opens the existing empty My Trip interface.

Use npm.cmd run build then node tests/places.js for the production browser checks. See tests/browser.js, tests/map.js, tests/home.js and tests/geography.test.js for related regressions.
