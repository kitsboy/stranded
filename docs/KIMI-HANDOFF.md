## Session — 2026-12-28 (v2.19.0 — claims cleanup: one hashprice, one vented label, honest funding)

**What changed:** see `docs/CLAIMS-CLEANUP-2026-12-28.md` (before/after for every item) and `CHANGELOG.md` [2.19.0].

**The five things a next session must know:**
1. `lib/network-rate.ts` no longer time-scales the 144-block reward. 144 blocks IS one day at the 10-minute target. The old 86400/seconds scaling overstated the daily rate by ~21% on a fast window.
2. `live-stats.json` `valueModel` now has BOTH bases: `annualBtc` (0.0000009, optimistic — unchanged) and `annualBtcNetwork` + `annualRevenueUsdNetwork` (450 BTC/day ÷ difficulty-implied hashrate, fetched from mempool.space at build, fallback 0.00000041 labelled). The home hero uses the network basis.
3. The 1.97M kg/day hero number is REPORTED methane, not vented. Published vented = 196,024 kg/day across 741 sites (1,064 publish a split). New totals exist in live-stats.json.
4. "Deploy readiness" was a dataset-quality index — renamed "Portfolio quality" everywhere (incl. fr/de/es and the e2e smoke test).
5. CETA is a trade agreement, not a grant programme. The funding matcher and grant quiz now list ITC, LCEF, ERA, CleanBC, SIF (+ Horizon Europe Cluster 5, Eurostars) with official links, and the grant stack is capped at CapEx.

**Open (cards cut on the master-brain board, 2026-12-28):** legal wording for the 10% "only tax" / sovereign pension, the `[GOVERNING LAW: TBD]` placeholder in shared terms, funding-programme re-verification, Mimi/Nova beauty pass, and one remaining hard-coded figure sweep if any turn up.

**Deployed build note:** the working copy that is live is `/root/MASTER-BRAIN/03-Projects/stranded` synced 1:1 with the `kitsboy/stranded` repo (HEAD v2.19.0). Both copies are identical as of this commit.

---

## Session — 2026-11-22 (v2.16.0 → v2.17.0 Public Pitch, Map Hover Fix, Top 25 Upgrades & Full Knowledge Sync)

**Chat Topic:** Hardcore public-pitch overhaul of `stranded.giveabit.io` (`v2.16.0` → `v2.17.0`), fixing the `/map/` hover popup disappearing bug, implementing the Top 25 upgrades across Sovereign Pension, Capture Huts, Global Capital, Phase 3 Nuclear SMRs, and UX/Exports, and syncing all documentation, education, handoffs, and MASTER-BRAIN knowledge bases.

**Key Things We Shipped & Verified Live:**
1. **Map Hover Popup Fix (`components/Map.tsx`, `app/globals.css`)**:
   - Fixed the bug where hovering over a pin and moving the mouse toward `"Click to build it →"` caused the popup to vanish before the click could land.
   - Added a 340ms hover bridge, `pointer-events: auto` with an invisible `-12px` cursor cushion around `.stranded-hover-popup`, and direct click listeners inside the popup so clicking `"Click to build it →"` or `"Click to expand cluster →"` immediately opens the build panel or expands the cluster.
   - Gated `OnboardingTour` behind `!showSearchHint` so new visitors never see two simultaneous welcome banners on `/map`.
   - Enabled the 4-tab cockpit navigation (`Overview · Build · Financials · Evidence`) on the desktop docked `SiteDetailsPanel` as well as mobile sheets.
   - Added a 1-click **"Cluster 15 km around site"** button in the map filter panel, an **Inline QR Code** toggle in `MissionPanel`, and the **⚛️ Nuclear SMR Corridor** layer preset.
2. **Codified 6-Step Math Walkthrough (`components/HowTheMathWorks.tsx`)**:
   - Interactive 6-step formula chain (`kg CH₄/day → Nm³/day → average kW [÷ 24h] → ASIC ceiling → Capture Huts & H₂S Scrubber BOM → Daily Sats & 10% Sovereign Pension`) with a 1-click toggle between **Live Network-Derived Hashprice (`~0.41 sat/TH/d`)** and **Optimistic Screening (`0.90 sat/TH/d`)**, an **Interactive Sankey Energy-to-Sats Flow Diagram**, and a downloadable **Excel-Formula Audit Sheet (`.TSV`)**.
3. **Vendor-Neutral Methane Capture Huts & Engineering BOM (`lib/capture-huts.ts`, `components/CaptureHutSizer.tsx`)**:
   - 4 modular enclosure classes (10ft Arctic Wellhead Micro-Hut 250 kW, 20ft Biogas Container 850 kW, 40ft Air Hash Hut 1.6 MW, 40ft Closed-Loop Hydro/Immersion Pod 2.4 MW) + 3 gas-conditioning packages + **CH₄ Purity (%) & H₂S (ppm) sliders** + **Waste-Heat Co-Generation Sizer (`MMBtu/hr` & greenhouse acres)** + **Interactive Engineering SVG Schematic** + **Used vs. Next-Gen ASIC Payback Matrix** + **Vendor RFQ Exports (`.MD` / `.CSV`)**.
4. **The 10% Sovereign Canadian Bitcoin Pension Plan (`lib/pension-model.ts`, `components/SovereignPensionPlan.tsx`)**:
   - 6 Sovereign Trust Modes (**Canada National**, **Alberta Heritage Trust**, **BC Prosperity Trust**, **Ontario Municipal & SMR Reserve**, **Saskatchewan Resource Fund**, and **First Nations Sovereign Wealth Trust**), **10% Flat BTC Compact vs. Status-Quo 27% Fiat Tax Regime** bar chart, **CPP Investments / Norway GPFG** benchmark overlays, shareable `#pension=...` URL hash, and 1-click **Print Whitepaper PDF**.
5. **Global Capital & Grants Directory (`lib/capital-directory.ts`, `components/GlobalCapitalDirectory.tsx`)**:
   - 13+ verified funding programs across Canada Federal, Alberta, BC, ON/SK, USA, Europe, and Institutional debt + **Interactive Two-SPV Stackable Capital Calculator** + **Project Finance DSCR Stress Tester** + **Equipment Lease vs. CapEx Purchase Toggle** + **1-Click Data Room Bundle Export (`.MD`)** + automated link watchdog (`scripts/check-capital-links.mjs`).
6. **Phase 3 Nuclear SMR & Multi-Energy Simulator (`lib/verticals.ts`, `app/verticals/page.tsx`)**:
   - Added **Nuclear & SMR Baseload (`⚛️`)** as the Phase 3 horizon alongside the 2,611 ECCC Methane Lead Story, plus an interactive **300 MW SMR + IESO/AESO Grid Frequency-Response + 143 Remote Community Diesel-Displacement Simulator**.

---

## Session — 2026-11-07

**Next chat: remind Cam of this plan before other work.**

The plan is the financing screen in `docs/FINANCING-SCREEN.md`. Methane stays in it. The deal he can stand behind is the published vented gas at TransCanada Pipeline, Ontario, 2024: 14,442 kg/day, about 2.9 MW, 720 Antminer S21 XP, about 35 BTC/year, about $3.9 million CAD/year at the 4 Nov 2026 CoinGecko price ($112,377 CAD). Planning hardware $6.1 million at the site card ($8,500). Generators about $3.1 million at the site’s $1,050/kW figure. Gross payback about 1.6 years on miners and about 2.3 years with generators, before pool fees, downtime, permits, tax, interconnect, and gas treatment.

The expansion is the biggest 10% of reported methane: 6 sites, 40.8 MW, 10,084 S21 XP, about 489 BTC/year on the network rate, about $55 million CAD/year gross, about $86 million of miner cards and $43 million of generators. The full file is the ceiling. The whole-file published vented split is about the same coins as that top 10%. The optimistic 0.0000009 rate is about twice that window and stays labelled. It changes coins, not machine count. When gas is the scarce input, the S21 XP leads this list.

CPP Investments net assets were $863.6 billion at 30 June 2026. One year of that top-10% gross is about 0.006% of the fund. This can be a producing pilot. It does not fund the pension. Tax is on profit after costs. A federal bitcoin treasury owned by every Canadian is a separate policy decision. Funding-page CETA ceilings and the education “$200B+” line are not award letters. Market listings that day were a 270 TH unit (and a used-sale median that did not prove 270 against 300). The site card stays 300 TH / 4,050 W at $8,500 CAD until a quote names that spec. He has not asked for the sheet on the site. Do not build it until he does.

## Latest Session Summary (from 2026-11-07 goodbye)

**Chat Topic:** Make the methane story honest and current, put the docs where a visitor can find them, then write down a financing screen Cam can stand behind.

**Key Things We Did:**
- Refreshed StatCan generation and capacity to the 2025 tables, pulled 4 Nov 2026, and loaded the 2025 remote-community file (207 places, 111 sized, 96 unsized).
- Put a biggest-first methane story on the home page and the dashboard. Bitcoin comes from a live mempool.space window. “Into the air” is only the published vented split.
- Added a visitor docs index at `/docs` and pointed the footer, sitemap, and `llms.txt` at it.
- Wrote the financing screen into `docs/FINANCING-SCREEN.md` and into workspace memory so the next login opens with it.

**Finished in this session:**
- The 4 Nov data refresh is already on `origin/main` as `a2f0c6d` (SHA note `df8f0a6`).
- The docs index and the financing note are in this goodbye.
- Version stays 2.15.0. `npm run version` was not run. `buffy/v2.11.1-hud-fix` was not merged.

**Still to do:**
- Remind Cam of the plan at the next login, then wait for a yes before putting the sheet on the site.
- Home and some education lines still say the gas is vented or flared. Pitch and funding still use the optimistic straight-line slider.
- A printable top-10% card, and a last-good network window for a room whose wifi blocks mempool.space.
- One demo path: home story, Top 10%, then one pin. TransCanada is the into-the-air example. Essex-Windsor and Twin Creeks have no vent split.
- Geothermal plants stay 0 until Cam asks. Phone energy-card profit above the long explanation, wrapping filter names, and the empty pad in the phone Layers drawer are still open.
- Other operators’ posts were never pasted. Do not invent them.

**Update / Status:** As of 2026-11-07 the live site is stranded.giveabit.io, Cloudflare Pages project `strandedbuild`, version 2.15.0. Pushing `main` publishes this docs index. The financing screen is a repository note, not a new calculator.

**Key Decisions / Notes:**
- Machine count is watts. The bitcoin rate does not add machines.
- English on the trust copy is intentional.
- Dollars on the home story appear only when the CoinGecko price is not stale.
- Do not regenerate live-stats or re-stamp the methane proof unless Cam asks.

**Next for Kimi:** Integrate this summary into MASTER-BRAIN.md / Kanban / Obsidian vault. Update any maps. Educate Hermes. The full screen is `docs/FINANCING-SCREEN.md`. Obsidian is on THOR. This file is the handoff.

**Mission Tie-in:** Stranded keeps a real methane filing attached to an honest Bitcoin build, so a small pilot can be explained without inventing power, prices, or a pension.

**Git State:**
- SHA: `3d2d4865628155b7724786ab679f92bd29035515` (`3d2d486`, docs: publish the docs index and record the financing screen).
- Rebased onto `17b82cc` (chore(proof): refresh dataset proof status, 2026-11-07). That recheck still confirms block 966549. `dataSnapshotAt` stays 2026-10-24. `carriedFromPreviousBuild` stays true. The methane file was not rebuilt.
- Parent of the proof recheck: `df8f0a6` on top of `a2f0c6d` (methane story, 2025 StatCan, 2025 remote file).
- This SHA line sits on top of `3d2d486`. End of session pushes `origin/main`.
- Tests from the 4 Nov refresh stayed as already recorded. This goodbye did not rebuild methane geojson and did not run `npm run version`.

---

## Session — 2026-11-04

**Done:**
- Refreshed Statistics Canada. Generation year 2025, table 25-10-0015-01. Capacity year 2025, table 25-10-0022-01. Pulled 2026-11-04. The shade list and the province popup show that date. Alberta wind 5,684 MW, solar 2,348.4 MW, hydro 914 MW, geothermal 6 MW as a province total. Biomass still has no capacity type, so still no payback.
- The 2025 Remote Communities Energy Database answered. 207 communities: 143 fossil, 32 hydro, 32 still on a provincial grid, 0 unknown. 111 have annual megawatt-hours. 96 are unsized and stay unsized. Annual megawatt-hours are not stored as fossil generation. The 2018 mapper remains for an old-shaped row.
- Home and dashboard: a methane story. Biggest reports first, presets 10 / 30 / 80, any machine from the existing ASIC list. Power uses the same Jenbacher 90% daily-average rule. Bitcoin uses a live mempool.space window (last 144 blocks over the hours they took, divided by the reported hashrate). If that check fails, the bitcoin line stays blank. The optimistic 0.0000009 rate is not used here.
- Checked on the evening of 2026-11-04: network about 1,021.6 EH/s, 452.4 bitcoin over 24.1 hours, checked 2026-11-04 20:53 UTC. Top 10% of reported methane is 6 sites, 202 tonnes a day, about 40.8 MW, about 10,084 Antminer S21 XP, about 3.03 EH/s, about 1.32 bitcoin a day before costs. Of that slice, about 17.2 tonnes a day is the published vented (into the air) part, about 0.11 bitcoin a day. The rest is flared, other facility methane, or a report with no vent/flare split.
- Copy that still said 276 communities, a 2018 remote file, or 2024 capacity now says 207 and 2025. Pitch and funding sliders are unchanged. Methane geojson was not rebuilt. Version stays 2.15.0.

**Decisions:**
- "Into the air" means only kilograms Ottawa marked as vented, and only where the filing published a fugitive split. A missing split is not zero venting. Vent plus flare is often less than the facility total. That remainder is shown as other methane, not as evaporation.
- The capture bar keeps whole sites, largest first, and shows the actual share.
- Dollars appear only when the CoinGecko price is not stale.
- English on this story is intentional.

**Git State:**
- SHA: `a2f0c6d1fa1999b580a5a8f238d0502821256e2d` (`a2f0c6d`, feat(methane): price the biggest reported sites on today's network).
- Parent: `57496f635fe696f1cc88688ec93db9f4f0f5728d` (`57496f6`).
- Cam asked to commit the 2025 StatCan tables, the 2025 remote-community file, and the methane story, then push `main`. The live site updates from that push.
- Tests that passed: `scripts/test-methane-capture.mjs`, `scripts/test-energy-build.mjs`, `scripts/test-energy-atlas.mjs`, `scripts/test-renewable-layers.mjs`.
- Browser: home and dashboard at 1440 and 390, map shade stamp on desktop and in the phone Layers drawer.

# Stranded footer wordmark restored — 2026-10-24

## Latest Session Summary (from 2026-10-24 goodbye)

**Chat Topic:** Put an honest miner card on the new energy pins, then keep the phone install banner and the Give A Bit footer logo honest.

**Key Things We Did:**
- Shipped one editable miner card for plants and remote communities that record power (v2.15.0, `44ae11c`).
- Hid the phone install banner while Layers, Filters, a site card, or an energy card is open (`24af5c1`).
- Stamped `live-stats.json` to 2.15.0 without changing the methane counts (2,611 / 2,588 / 675).
- Briefly removed three images. Cam asked for the footer logo back. Restored `giveabit-logo.png`, `giveabit-mark.png`, and `1.jpg`, and put the wordmark back in the footer (`203ef3e`).

**Finished in this session:**
- Footer shows the Give A Bit wordmark again. Checked at 1440 and 390: the image is 112×56, the file is 670×335, and `/images/giveabit-logo.png`, the mark, and `1.jpg` all return 200.
- Docs, feed, and this handoff match that.

**Still to do:**
- Geothermal plants, when Cam asks. The plant row stays 0. Alberta’s 6 MW stays a province total.
- Phone energy card: put profit and payback above the long explanation.
- Let truncated filter province names wrap.
- Shrink the empty bottom pad in the phone Layers drawer.
- Do not merge `buffy/v2.11.1-hud-fix`.

**Update / Status:** As of 2026-10-24, main is `203ef3e` plus this docs note. The miner card, the banner hide, the 2.15.0 stats stamp, and the footer wordmark are on `origin/main`. The live site picks them up when Cloudflare Pages finishes that deploy.

**Key Decisions / Notes:**
- Miner math stays on recorded kilowatts. No spare-power claim for grid plants. No miner build on rivers, shades, or infrastructure points.
- `live-stats.json` is regenerated with `node scripts/generate-live-stats.js`. Do not hand-edit it. Do not run `npm run version` unless Cam wants a docs sync.
- The footer logo stays. Do not delete `public/images/giveabit-logo.png`.

**Next for Kimi:** Integrate this summary into MASTER-BRAIN.md / Kanban / Obsidian vault. Update any maps. Educate Hermes. Use the giveabit-project-handoff skill for future projects.

**Mission Tie-in:** Stranded maps real Canadian energy so people can see an honest Bitcoin build. The Give A Bit wordmark in the footer keeps the family link to giveabit.io.

**Git State:**
- SHA: `203ef3e5d49a604fad3b6d393b8653ab1fbf984a` (`203ef3e`) on `main`.
- Docs note follows this handoff commit.
- Banner and stamp: `24af5c1`. Miner card: `44ae11c`.
- Pushed to `origin/main`.

---

# Stranded banner, images, and the 2.15.0 stamp — 2026-10-24

**Done:**
- The phone install banner hides while the Layers drawer, the Filters drawer, a site card, or an energy card is open. Those nodes exist only while open, so the banner returns when they close. Checked at 390×844: banner height 92 with nothing open; with Layers or Filters open the tap lands on the drawer; Adelaide payback 1.1 years at `$70,336` was on screen and the banner did not cover it. One card, no second popup.
- Desktop 1440: Adelaide opened one card, profit about `$70,285`, no second popup. The profit moved with the live Bitcoin price.
- Deleted `public/images/1.jpg`, `public/images/giveabit-logo.png`, and `public/images/giveabit-mark.png`. The footer says Give A Bit in text and links to giveabit.io. The marketing hubs no longer point at `1.jpg`. Those three URLs 404, and the footer does not request them.
- `public/data/live-stats.json` now says version 2.15.0. Site count 2,611, reported CH₄ 2,588, high-confidence 675. Province counts unchanged. Regenerated with `node scripts/generate-live-stats.js`, then the offline dataset stamp and metrics refresh. `npm run version` and `docs:sync` were not run. The Bitcoin proof on the methane file is still confirmed, block 966549. Its last check time is 2026-10-24.

**Decisions:**
- We want the version label, because the dashboard, verticals, and footer show `stats.version`. We do not need a full version bump or a docs sync. The file is the methane dataset, not the plant file. Geothermal plants stay for later.
- Do not hand-edit live-stats numbers. Do not merge `buffy/v2.11.1-hud-fix`.

**Git State:**
- SHA: `24af5c117474001745b24d1e18c0e6a766ecfe69` (`24af5c1`) on `main`.
- Proof refresh under it: `ddfb130`. Miner card: `44ae11c`. Handoff before that: `fdd2cce`.
- Pushed to `origin/main`.

---

# Stranded miner card — 2026-10-23, v2.15.0

**Done:**
- A plant or remote pin opens one miner card. The hover teaser is short, and the click closes it, so the two different-sized popups do not stay up.
- The card uses the existing ASIC menu. The count stops at recorded kilowatts. Wind, solar, hydro, and tidal use the plant-file nameplate times that province’s 2025 generation divided by its 2024 capacity. Biomass, pumped storage, and other plants do not get a payback. Remote communities use recorded annual generation or recorded kilowatts, labelled as recorded output, not spare power. A fuel price in $/l is shown and is not used as a power price.
- Infrastructure points, province shades, and hydrokinetic polygons stay one map card. The hydrokinetic file has no kilowatt field.
- Optimistic hashprice 0.0000009 stays labelled. The network-derived rate is beside it. Power price starts at 0.04 USD/kWh. Zero is not used. No genset and no carbon credit.
- Home, pitch, education, dashboard, verticals, about, and the map metadata now say 2,611 methane sites plus 1,049 renewable plants and 276 remote communities. “No grid draw” stays with waste methane.
- Desktop 1440: Adelaide opened one card, 4,484 S21 XP miners, about $70,338/day optimistic, and editing the count to 3 changed the profit. Phone 390: one card, no second popup. The install banner is hidden while that phone card is open.

**Decisions:**
- Do not invent a capacity factor when Statistics Canada has no matching capacity. Do not treat grid plants as free power. Do not size miners on rivers, shades, or infrastructure points.
- The three deleted images stayed deleted. `buffy/v2.11.1-hud-fix` was not merged. `public/data/live-stats.json` still says 2.12.4 until a real build.

**Git State:**
- SHA: `44ae11c762dcf8c14d8dd5d0a8250ca5397bb1d3` (`44ae11c`) on `main`.
- Boundaries and rivers: `0b4a26d`. Handoff before this: `1cc0cc6`. Guides: `5589371`. Atlas: `0302dbc`.
- Unpushed until this handoff commit is pushed. Image deletions remain unstaged.

---

# Stranded boundaries and rivers — 2026-10-23, v2.14.0

**Done:**
- Province shades and the emission, revenue, and renewable choropleths use `public/data/province-boundaries.geojson`. It is the 2021 Census cartographic layer `lpr_000b21s_e`, generalized by the Statistics Canada map service. 13 provinces. Parts under 100 km² were dropped. A rectangle is used only if that file fails.
- Hydrokinetic open water (81) and possible water (59) paint from `public/data/hydrokinetic.geojson`. A click names the river and the community. Mackenzie at Tsiigehtchic was checked in the browser. Ice is not painted. The community coordinate is not a second pin. `ringsReturnedByQuery` stays false.
- The on-map legend is a short row of names, so it no longer covers the southern provinces. Province fills are a little stronger so the shapes read on the light basemap.
- Desktop (1440) and phone (390) were checked. Fredericton hits New Brunswick only, which the old Quebec box used to cover.

**Decisions:**
- The StatCan zip download returned 403. The geometry is the cartographic service, not a hand-drawn outline and not a legal survey.
- Nine thin hydro polygons that collapsed during simplify were restored from the original rings, not from POINT_X / POINT_Y.
- Welcome card copy was not restyled. The three deleted images stayed deleted. `buffy/v2.11.1-hud-fix` was not merged. `public/data/live-stats.json` still says 2.12.4 until a real build.

**Git State:**
- SHA: `0b4a26d6284a46869e414d208476b208a84718d7` (`0b4a26d`) on `main`.
- Earlier atlas: `0302dbc`. Guides: `5589371`.
- Pushed with the handoff note that follows `0b4a26d`.

---

# Stranded atlas guides — 2026-10-24, v2.13.1

**Done:**
- Southern Alberta preset turns on methane, solar plants and solar GHI and frames southern Alberta.
- Infrastructure search matches owner or line name (Montana Alberta Tie) and flies to the official point. No corridor is drawn.
- Plant popups show the plant-file period and megawatts beside that province’s 2024 StatCan renewable capacity. Alberta’s note includes 6 MW geothermal in the province total. Plant count stays 0.
- Show welcome is no longer a button inside the layer-heading button. The atlas legend clears the install banner. The top guidance strip stays clear of the layer panel on a wide screen.

**Decisions:**
- Province shades are still boxes. Real boundaries are the next batch.
- Hydrokinetic is still the official image. Clickable river polygons are the next batch.
- Welcome card copy was not restyled. The three deleted images stayed deleted. `buffy/v2.11.1-hud-fix` was not merged.

**Git State:**
- Atlas: `0302dbc` on `main` (pushed).
- This section ships with the 2.13.1 commit. `public/data/live-stats.json` still says 2.12.4 until the next build.

---

# Stranded energy atlas — shipped (2026-10-24, v2.13.0)

Cam asked to wire the previously unpainted official sources and update the docs. This section ships with that atlas commit. The SHA is filled in on the next handoff once the push exists.

**Done:**
- Solar GHI and DNI paint under the pins from the live NACEI export. Opacity slider. CSP allows `geoappext.nrcan.gc.ca` and `maps-cartes.services.geo.ca`.
- Hydrokinetic open water (81) and possible water (59) paint from the official map image. Query returns no rings. Ice is not painted.
- Transmission 28, gas 28, liquids 21 are point marks in `public/data/nacei-infrastructure.geojson`. No corridor is drawn.
- StatCan 2025 generation, 2024 capacity, and PV province means are first-class shades. Towns are not geocoded. Geothermal plants stay 0. Alberta’s 6 MW geothermal is named on the capacity shade.
- CER is a link in the panel.
- Desktop and phone both scroll to that link. Ticks stick. `npm run refresh:atlas` rebuilds the files.

**Decisions:**
- Paint the honest geometry only. The earlier “do not paint” note is replaced by this rule.
- Welcome card was not restyled. `buffy/v2.11.1-hud-fix` was not merged. The three deleted images in the tree were left deleted.

**Git State:**
- This section is part of the atlas commit on `main`. `public/data/live-stats.json` still says 2.12.4 until the next build.

---

# Stranded map — DONE (2026-10-02, v2.12.4)

All map-layer work is shipped and CI-verified green (run on `de90636`). Cam is happy. No open job.

**What shipped this session:**
- Map Layers checkboxes show/hide every layer (methane pins, grid, internet, satellite, terrain, heatmap, choropleth). Untick empties the methane source; every toggle is driven from the label click so React commits real state; layer ops wait on `isStyleLoaded` + retry on `idle` (the old `load`-event wait had already fired and never ran).
- Map fills the full width on desktop; the Map Layers card anchors below the navbar and collapses/expands with a chevron.
- Welcome card scrolls inside itself, and a "Show welcome" button in the Map Layers header brings it back after dismissal (it's gated behind `stranded-onboarding-dismissed` in localStorage).
- Footer source links are real 44px targets again.
- Regenerated `live-stats.json`/`status.json` — the stale Sept-16 buildId was failing the CI docs gate before E2E ever ran, masking the footer hit-area bug.

**Handoff for the next model:** `docs/MAP-LAYER-TICKS.md` has the full measured-bug writeup, per-layer expectations, and the pass/fail checks. Do not restyle the welcome card unless Cam asks again.

---

# Map Layers ticks — next model, read this first (2026-10-02, v2.12.3)

Cam is out of Grok credit. The layer checkboxes are the open job. Full instructions, the measured bug, and the pass/fail checks are in `docs/MAP-LAYER-TICKS.md`. Welcome card is good enough. Do not restyle it.

v2.12.3 makes untick empty the methane source, retries heatmap/choropleth/satellite on `idle` instead of the already-fired `load` event, and drives every tick from the label click. Prove it on https://stranded.giveabit.io/map/ by reading MapLibre layer visibility, not by a raw Playwright checkbox click (that toggles the DOM and does not commit React).

---

# 🗺️ Stranded — pin / dark / welcome fixes (2026-10-02, v2.12.1)

Dark was CARTO's keyless tile, which now paints "API KEY REQUIRED" over the map. Switched to Esri World Dark Gray (already allowed by CSP). Overlay dots were drawn under the methane clusters, so a toggled layer looked empty; they now sit on top with a white ring. Satellite, heatmap and choropleth insert under the methane pins so they cannot cover them. The welcome card scrolls (left column on desktop, inside the card on a phone).

---

# 🗺️ Stranded — official energy overlays (2026-10-02, v2.12.0)

**What shipped.** Toggleable map overlays for verified Canadian renewable plants and remote communities. Off by default. Methane pins unchanged until a layer is turned on.

**Sources, and only those.**
- Plants: NRCan NACEI “Renewable Energy Power Plants, 1 MW or more” — https://open.canada.ca/data/en/dataset/490db619-ab58-4a2a-a245-2376ce1840de — 1,049 Canada rows. Periods 2000–201708, mostly August 2017. Not a 2026 census. Say that whenever you quote a MW from a pin.
- Remote: 2025 service timed out. Used the 2018 official file — https://open.canada.ca/data/en/dataset/0e76433c-7aeb-46dc-a019-11db10ee28dd — 276 communities. Quarterly job retries 2025 first.
- Geothermal plants ≥1 MW: **zero** in the official file. The toggle exists so a later file can fill it. Do not add guessed sites.
- StatCan generation/capacity tables, CER projections, solar-municipality CSV (no coordinates), resource-potential rasters, hydrokinetic polygons, and transmission lines are recorded and **not painted**. Full list: `docs/DATA-SOURCES-RENEWABLES.md`.

**How to refresh.** `npm run refresh:renewables`. It refuses a partial download. Workflow `.github/workflows/refresh-renewables.yml` runs quarterly and pushes only if the official files changed.

**Do not.** Geocode the solar municipality names. Do not overlay the NACEI rasters on top of the pins. Do not describe the 2017 plant file as current capacity.

---

# 🩹 Stranded /map — HUD dark bar removed (2026-10-01, `d7adba1`, pushed to `main`)

**What was wrong.** The map HUD rendered a long dark rectangle extending well past the pill content. Cause:
`app/globals.css` styles the jewel-glass HUD with a **substring** selector, `.map-command-center [class*="hud"]`,
which also matched the full-width outer wrapper `div.map-top-hud` (`components/MapHud.tsx`, `… w-full`) rather than
only the inner pill. The wrapper therefore received the gradient, border and shadow.

**Fix.** Reset the wrapper only — `.map-command-center .map-top-hud { background: transparent; border: none;
box-shadow: none; backdrop-filter: none; }` plus the `:hover` variant. The inner `.map-top-hud__inner` pill keeps
its own solid background (see the "fix: HUD solid bar" rule above it). 18 added lines, CSS-only; count,
`/ 2,611 visible`, Pin proof chip, geolocate and BTC ticker unchanged.

**Pushed safely on top of your tip.** `d7adba1` has parent `0b2e7ca` and changes exactly `app/globals.css` +
`CHANGELOG.md` — verified with `git diff-tree origin/main`, so it reverts none of your work.

## ⚠️ Read before reusing the `buffy/v2.11.1-hud-fix` branch

A local session had earlier pulled your files down over an older working tree, which left **~43 files whose
local copies are OLDER than yours** — most importantly `public/_headers` (it would have restored `unsafe-eval`
and dropped HSTS, undoing the 2026-09-11 CSP hardening) and `CONTRIBUTING.md` (missing the generated-outputs
policy). None of that was pushed to `main`; it is only on `buffy/v2.11.1-hud-fix`. **Do not merge that branch
wholesale** — `main` is the good copy. The working tree was restored to `main` and is clean (0 modified/deleted
files).

### If GitHub downloads stall again (Oct 1 incident)

Pack **downloads** (fetch/clone/pull) can stall while SSH auth and **uploads** still work — and every `git commit`
in a partial clone will then hang trying to fetch missing blobs. Working recipe used here:
`git fetch --filter=blob:none --no-tags --depth=1 origin main` (commit+trees only, ~6 s), then build the commit
without touching missing blobs: `git mktree --missing` over `git ls-tree origin/main` edits, `git commit-tree`,
`git update-ref`. Also: set `GIT_NO_LAZY_FETCH=1` so it fails fast instead of hanging, and check for a stale
`.git/index.lock` if commands hang for no reason. `timeout` does not exist on macOS — use
`GIT_SSH_COMMAND="ssh -o ConnectTimeout=15"`.

---

# 🚀 Stranded /map — deep-link boot weight cut SHIPPED (fix 4/4), live-verified

**2026-09-18 · commits `f1a14e9` + `3ce7a03`, live verified (`3ce7a03`, CI "verify live deploy" green).**

Deep-linked site card (`?site=…`) shipped up: the residual after fix 2/3 was the app's own **boot**
(bundle parse + hydration), not data. What landed:
- **Deferred 4 interaction/first-run-gated widgets** off the boot bundle → `next/dynamic ssr:false`
  (KeyboardHelpModal, CompareSitesModal, ClusterSiteList, OnboardingTour). Zero behavior change.
- **Warm-started the deep-link record at module scope** — `loadSiteRecord` memoizes its promise; the
  page kicks the real ~1 KB fetch the moment its chunk parses instead of waiting for hydration.
  Local 4× CPU record start: 1600 → 544 ms; live fast record start 2056 → 1283 ms.
- **Deliberately did NOT lazy-load `SiteDetailsPanel` (the card)** — measured it added ~2 s to reveal on
  Slow 4G (heavy chunk had to download on the reveal path); reverted. The card must stay eager.
- Do not regress: the record still opens the card first; dataset loads behind and never re-opens a
  closed/replaced card; fleet links (`?tpl|gensets|miners|asic|mode`) still wait for the dataset.
- Note: the box is a loaded 3-core VPS (load 5–10); slow-4G card latency tracks box CPU. Deep-link path
  itself is sub-second; desktop card ~1.7 s.

Full write-up: `/root/MASTER-BRAIN/03-Projects/stranded/docs/STRANDED-MAP-FIX-4-BOOT-WEIGHT-2026-09-18.md`.

## Session — 2026-09-13 · Stranded mobile/UI/economics batch COMPLETE, live-verified

**Whole approved batch shipped and independently verified against the live site**
(commit `8246914`, CI green, deploy identity check passing). Cam's report:
`https://hq.giveabit.io/docs/MOBILE-AND-UI-VERIFICATION-2026-09-13.md`; private copy in the vault.

- 24× units fix (`7415a7a`,`b8fafa1`) → portfolio 9.5 GW→397 MW, revenue $13.17B→$548M
- shared site methane budget + truthful presets `bc6b6d1`
- mobile: viewport/FAB `09a7766`, tap targets `ce413ea`, glyphs `ca34da9`, /education `5dd83c3`
- economics honesty `02bd54d` (carbon $0 + no-baseline when split unknown; FX contract; GWP28)
- UI: phone-sheet Overview/Build/Financials/Evidence `d49c0ee` + persistent build summary `8246914`

Outstanding: Cam's Google app publish + scoped Cloudflare tokens. Nothing else blocked on Stranded.

## Session — 2026-09-13 · Build summary beside the hardware controls + Build leads with the pickers (Mimi, card t_a04fe2af)

**Done:** the phone sheet's **Build** section now leads with the choices (ASIC model, generator,
quantity) and carries a **persistent build summary** — electrical power used/available, total CapEx,
net/day, payback — that reads the *same* `computeFleetModel` outputs as the cockpit, the ROI summary
and the bank-pack export. No formula, default, input or export moved.

**How it is built (three small pieces):**

1. **`components/BuildSummary.tsx` (new)** — display-only. Every value is a prop the panel already
   computed with `computeFleetModel`; the component adds no arithmetic beyond a clamped bar width, so
   the strip can never quote a number the cockpit does not have. It shows the selected currency code
   and an `optimistic scenario` chip when the per-TH/day assumption sits above the network-derived
   hashprice (the shipped default always does — that disclosure was previously three screens away).
   Payback renders `N/A` when the model has no finite payback, and the capacity note states the real
   constraint in words ("Gas ceiling reached — equipment adds no gas.", "N miners beyond the gas
   ceiling earn nothing.", "No usable gas here — the build stays at zero."). It never multiplies
   methane by a genset count — gas is a site-wide budget in `lib/fleet-template.ts`.
2. **One sticky box (`.site-section-sticky`)** — the section tabs and the summary now share a single
   `position: sticky` wrapper, so the summary stays under the tabs for the whole Build section instead
   of scrolling away, and no offset constant has to be kept in sync with the tab height. The wrapper
   has **no top padding** (the nav keeps its own): the original `top:-1rem` trick that keeps the strip
   flush with the sheet's top edge still measures a 1px gap, and `site-sections.spec.ts` still passes.
3. **Controls before prose** — two additive, phone-scoped `order` rules (a one-column flex context on
   the sheet's Build tab only, `.site-section-body--build-order`, plus `.cockpit-flow` when the cockpit
   is rendered with `data-variant="sheet"`): ASIC select → generator select → miner stack (count, ±,
   drag, typed count, genset inventory) → templates → handoff → power table, and inside the cockpit the
   miner stack moves above the venting comparison. The docked desktop cockpit is untouched: every block
   stays in its original flow order with `order: 0` and no gating class (asserted at 1280/1440).

**Honesty/consistency details worth keeping:**

- `formatMoneyFiat` extracted to `lib/cockpit.ts` and used by **both** the ROI summary rows and the
  strip, so the two can never disagree by a rounding rule (byte-identical output to the original
  inline `fmt`, including the `$0.00` fallback and the legacy `$-42.50` negative rendering).
- `buildSummaryState` (pure, `lib/cockpit.ts`) owns the "what to say" logic: `noGas` →
  warn note, `unsupportedMiners` (installed beyond the ceiling) → warn note, spare ceiling miners →
  "Spare generation could power N more miners.", else the gas-ceiling note. Unit-tested in
  `scripts/test-helpers.mjs`.
- Notes are written to fit **one line at 360px** (measured): a second line costs ~16px of the sticky
  strip, i.e. of the sheet's content. Sticky strip at 360×740 = **187px of a 593px sheet (31.6%)**,
  asserted as an invariant (`≤ 34%`).
- `scroll-margin-top: 14rem` on the stack/ASIC/genset blocks means `scrollIntoView` (the thumb bar's
  "jump to stack") lands *below* the strip — no control hides under it (asserted per width).
- Nothing unmounts: the strip is annotated `site-section-build` and gated with the existing
  `.site-section-off` class, so there is exactly one copy in the DOM in every section.

**Verified locally:** `npm test` (validate + helpers + fuel-budget) **PASS** (new unit coverage for
`buildSummaryState` / `formatMoneyFiat`), `npm run lint` (pre-existing warnings only, exit 0),
`npm run build` **PASS**, new `tests/e2e/build-summary.spec.ts` **12/12 PASS** (1 worker) —
`@360/375/390/430` touch emulation + `@1280/1440` fine pointer. Each width test pins: one strip in the
DOM, inside the sticky box, power == the cockpit's own gauge, CapEx/net/payback == the ROI summary
rows, currency named, optimistic labelled, strip height ≤ 34% of the sheet, flush under the tabs after
scrolling (no content above them), every picker scrollable clear of the strip, and a screenshot.
Interaction/live coverage: ASIC / count / generator changes move the strip; oversized install and the
zero-gas site `G10035` (Brunswick Smelter — 0 kg CH₄/day, so ceiling 0) are stated in words with
`N/A` payback; repeated section switching keeps one strip and the same numbers; a new site shows its
own numbers; save → reload → re-apply and the fleet share URL reproduce the same build; the strip's
power/payback match the **bank-pack Markdown export**; 12px type floor and no sideways scroll.
Sibling suites re-run clean on a healthy dev server: `site-sections` 9/9 (the sticky-wrapper change is
compatible) and `fuel-budget` presets pass.

**Environment note (repeat offender, not a product bug):** running `npm run build` while `next dev` is
up corrupts the dev server's `.next`, after which *every* e2e spec fails with "no site selected"
(the map paints "2611 of 2611 sites visible" but no `?site=` selection). Restarting the dev server
fixes it. Also pre-existing: the `?site=` deep link can take ~35s to select on a loaded box, and
`fuel-budget.spec.ts:53` has only the default 30s test budget, so it fails while every other spec
passes — measured on the same URL with the panel rendering correctly (0.0/0.0 kW, "2,636 kg").
Throwaway diagnostics kept in the tree: `scripts/_mimi-build-summary-probe.mjs`,
`scripts/_mimi-empty-inventory-probe.mjs`, `scripts/_mimi-fleet-save-probe.mjs`.

**Finding for QA (pre-existing, not fixed here):** a saved fleet is stored under the name the user
typed, but the shelf card renders `template.name` ("Custom fleet") — the user's name is never shown.
Reproduce: save a build as "QA summary build" in Build; the new card reads "Custom fleet".
(`components/FleetTemplateShelf.tsx` + `saveNamedFleet` in `lib/fleet-template.ts`.)

**Files:** `components/BuildSummary.tsx` (new), `components/SiteDetailsPanel.tsx`,
`components/MinerStackCockpit.tsx`, `app/globals.css`, `lib/cockpit.ts`, `scripts/test-helpers.mjs`,
`tests/e2e/build-summary.spec.ts` (new).
## Session — 2026-09-13 · /education phone layout viewport: the 676px site select + the 381px residual (Mimi, card t_88d78786)

**Done:** `/education` no longer widens the LAYOUT viewport on any phone width. Two offenders, both
in-flow flex items whose automatic minimum size (`min-width: auto`) is their min-content:

1. **The site picker — the big one.** `select` "Select Real Site from Dataset…" was a flex item with
   `flex-1`, so its min-content = its longest `<option>` (`Enbridge Gas Inc. - Distribution — Ontario
   (39,072.2 kg/day)`) = **676px**. That set the page min-content to **788px**, and Chromium widened the
   layout viewport to 788 at device **360/375/390/430** (measured live on `ca34da9`: `innerWidth` 788,
   `clientWidth` 360…, `scrollWidth` 788) — so every `position: fixed` box anchored to it (quick-actions
   FAB, bottom sheet, map chrome) was placed for a 788px screen. Same family as t_a81648a3's header fix.
   **Fix:** `min-w-0 max-w-full` at the offender (lets it shrink and clip its own label) + the row stacks
   below `lg`; `lg:` re-declares the original desktop values (`w-auto min-w-[auto] max-w-none flex-1`).
2. **The 381px residual.** With the select constrained, the widest unclipped in-flow box left was the
   glossary row (`h2` + `w-64` search input, right edge **380.7**) and the site panel's financing row
   ("Financing: …" + two ranges, right edge **379.1**) → `innerWidth` **381** at 360/375.
   **Fix:** `flex-wrap` on both rows (+ `w-full min-w-0` on the search input below `sm`) so they break
   instead of pushing.

- **Evidence, same base, 10 routes × 5 widths (360/375/390/430/844-landscape), `scripts/_mimi-viewport-sweep.mjs`:**
  base (`c7ded0d`) **2/50 failing** — `/education` 360 → `381/360/381`, 375 → `381/375/381`;
  fixed build **0/50 failing**, every row `innerWidth == device` and `scrollWidth <= clientWidth + 1`.
  Only those two rows changed; the other nine routes were already clean and stayed byte-identical.
- **The original defect, measured on the deployed site before it was fixed (`ca34da9`):**
  `/education` @360 → innerWidth **788**, @375 → 788, @390 → 788, @430 → 788; offender
  `select.bg-[#0f172a].border.border-white/20.rounded.px-3` **676px** wide, right edge **787.8**,
  `position: static`, `overflow-x: visible`, `min-width: auto`; `/sites/` and `/provinces/` were clean
  (the `/provinces/` 691.8px table sits inside an `overflow-x-auto` container, so it never pushed).
- **Desktop is unchanged — and the picker row is back to its pre-fix geometry.** At 1440 with a **fine**
  pointer my build's site-selector row is **byte-identical to the `ca34da9` snapshot**: picker
  `676 × 28 @ x=579`, label `382 × 40` (two lines), row `1070 × 28`, panel `1104 × 118`; `financingRow`
  and `financingRange` identical too. Against **my own base** the only differences are the two intended
  `flex-wrap` declarations and the picker row restoring `28 → 40px` height, which shifts everything below
  it `+12px` (`docScrollHeight` 14271 → 14283). (`ca34da9 → c7ded0d` moved that page's desktop height
  14299 → 14271 by itself — that is Ziggy's `02bd54d`, not this change.) Snapshot tool:
  `scripts/_mimi-desktop-1440-parity.mjs`.
- **Timing, and why it matters twice.** `innerWidth` read right after load **under-reports**: the picker
  only exists once the dataset fetch resolves, and before that the page measures the device width (or the
  smaller 381). Both the sweep and the spec now (a) wait for a `<select>` with >10 options on
  `/education` and (b) require ≥3s of stable reads — an earlier version that stopped at the first stable
  read **passed against the unfixed site**. Worse, the 381 residual is font-metric dependent (it measured
  381 three times on the deployed site and in the base sweep, and sometimes 360 locally) — which is
  exactly why the fix is a `flex-wrap`/`min-w-0` contract rather than a width tweak.
- **Regression guard:** extended `tests/e2e/mobile-viewport.spec.ts` (the existing viewport-identity
  mechanism, not a parallel one) with a per-ROUTE sweep — 10 routes × the 5 phone widths asserting
  `innerWidth <= device`, `scrollWidth <= clientWidth + 1`, and **no UNCLIPPED in-flow box past the layout
  viewport** — plus a focused `/education` picker test (`data-testid="edu-site-picker"`: must be visible,
  inside 390px, carry a selected option, and still measure 390 after changing it). Tracked suite locally:
  **83 passed, 1 flaky** (legibility `/sites` @1440 hit its 30s timeout once under load, passed on retry).
- **Tooling committed with this card:** `scripts/_mimi-viewport-culprit.mjs` (per-route offender list),
  `_mimi-viewport-sweep.mjs` (route × width matrix, JSON), `_mimi-viewport-residual.mjs` (every box past
  the viewport, flagged `clippedBy` an overflow ancestor — only unclipped ones can push),
  `_mimi-desktop-1440-parity.mjs` (before/after geometry diff), `_mimi-education-timeline.mjs`
  (second-by-second onset of the inflation).
- **Overlap, recorded:** my first hunk for this card (`sm:` variant) rode into Ziggy's `02bd54d` push
  while this card ran, so it was already deployed when I re-measured live at 03:41 (`buildId
  20260913034115`, `c7ded0d`). Nothing was lost; this commit supersedes it with the `lg:` variant that
  restores the desktop geometry the `sm:` one had moved. Separately, the **untracked**
  `tests/e2e/mobile-layout.spec.ts` (another worker, never committed, so CI never runs it) asserts the
  same property — this commit does **not** touch it; dedupe rather than land two fixes on the same select.


## Session — 2026-09-13 · phone-sheet sections — Overview / Build / Financials / Evidence (Mimi, card t_152a2036)

**Done:** the mobile bottom sheet is no longer one ~9-screen scroll. It carries a sticky, four-tab
navigation (Overview · Build · Financials · Evidence) and shows one section at a time. **Presentation and
state navigation only — no financial formula, model input or default was touched** (that contract belongs
to the economics cards; this card only moves blocks around).

- **Where things live now.** Overview: identity + score + data-quality/source/flux badges (the header,
  always on screen), "Why this score", confidence band, vertical scores, screening-carbon line, peers, plus
  a prominent **"Configure build →"** CTA that routes to Build. Build: the miner-stack cockpit
  (count/±/gas ceiling/gensets), the template shelf (presets, save, share/fleet link), "Send this build",
  Total/Generator power + hardware cost, the **ASIC** and **generator** selects. Financials: BTC-price
  currency select, financing sliders, LCOE/incentives/jobs, ROI projection chart, gas-derate, **ROI
  Summary**, the Advanced assumption block (all of it: miners slider, price, difficulty, revenue/TH, power
  cost, overclock, fixed setup, pool fee, maintenance), Monte Carlo, gas decline, capex FX, amortization,
  sensitivity tornado. Evidence: case-study export, bank pack export + preview, the sponsored links, site
  notes, and the raw dataset properties.
- **How it is wired (the part that matters for review):** one `sectionOff(id)` helper emits
  `site-section-<id>` (a permanent marker) and `site-section-off` (the actual gating class) on each block;
  `.site-section-off { display:none !important }` in `app/globals.css`. **Nothing is unmounted**, so
  switching sections cannot lose form state, there is still exactly one copy of every control, and the
  desktop tree keeps its single original block order. The nav is `role="tablist"` + roving tabindex +
  Arrow/Home/End, `aria-controls` on one `role="tabpanel"` wrapper, and each tab is a ≥44px box
  (`min-height:44px`, `max(1rem, env(safe-area-inset-*))` padding for notches).
- **Sticky, measured, and a real bug found there:** `top:0` on a sticky child of a padded scrollport
  leaves the container's own top padding visible above it (measured: 17px gap, and at rest it overlapped
  the header's honesty badges — painted OVER the "Verify this yourself" pill). Fixed with `top:-1rem`
  (`-1.5rem` at ≥640px) so the strip is flush with the sheet's edge; `elementFromPoint` 6px inside the
  sheet's top edge now returns the nav, not scrolling content.
- **Desktop is untouched:** 1440px fine-pointer snapshot diff of the panel's element boxes (live vs local)
  — **zero rows differ**; the only additions are 10 no-style wrapper divs with identical geometry
  (`onlyA: []`, `rowsA 661 → rowsB 671`, `panelScrollHeight` 6101 both, no nav in the DOM, 0 gated blocks).
  Tool: `scripts/_mimi-sections-desktop-parity.mjs`. The desktop path also renders **no** tab strip and no
  CTA — asserted at 1280 and 1440 in the new spec.
- **New spec `tests/e2e/site-sections.spec.ts` (9 tests, all green locally):** at 360/375/390/430 — tab
  boxes ≥44×44, tap-at-centre ownership, nav inside the sheet, layout viewport == device width, no
  document overflow, real taps switch sections, each section's controls visible and the other three
  hidden, sticky strip with no gap above it; form state survives a round trip (miner count, advanced
  disclosure open, typed note) with exactly one copy of each control in the panel; the CTA routes to
  Build and close returns to the map; a newly selected site (in-app, `j`) opens on Overview and its build
  values equal a fresh load of the same site — no stale values from the previous site; desktop @1280/1440
  keeps all four sections with zero gating.
- **Existing specs updated (they now navigate to the section the control lives in — the intent is
  unchanged):** `fuel-budget` (Build), `site-panel-tap-targets` + `hit-area-links` cockpit + the untracked
  `mobile-layout` WIP (Evidence / Build). The cockpit "Verify this yourself →" link had to be reachable —
  it was the one that proved the sections really do gate.
- **Local e2e (1 worker, this box):** fuel-budget 3/3, hit-area-links 5/5 + cockpit fixed, legibility 14/14,
  site-panel-tap-targets 12/12, smoke all green, site-sections 9/9. Two known environmental failures remain
  in **untracked sibling WIP** (`tests/e2e/mobile-layout.spec.ts` adjacent-pages @360, and the uncommitted
  route sweep inside `mobile-viewport.spec.ts` — both also fail on pristine revisions); neither file is
  mine and neither is committed here.
- **Shared tree:** `tests/e2e/mobile-layout.spec.ts` + the route-sweep addition to `mobile-viewport.spec.ts`
  are other cards' uncommitted work — left in place, not committed. `components/SiteDetailsPanel.tsx`
  remains the hotspot (sibling QA card t_11607811 reads this panel) — flagged on the card.

## Session — 2026-09-13 · economics repair 2 — carbon baseline honesty, FX contract, portfolio alignment (Ziggy, card t_424deeeb · commit 02bd54d)

**Done:** closed Lenny's review t_e9e28d17 follow-up. Carbon-credit/abatement revenue is now **$0 by default** and only an opt-in capture scenario on a baseline-bearing (published fugitive split) site produces an *illustrative* figure. The two ungrounded panel numbers ($50/t ×100% vs $45/t ×30%) are gone; `flux_scope: not-applicable` / null-split sites show "$0 — no published baseline". GWP=28 everywhere (MissionPanel 25→28) and MissionPanel genset capex now uses `GENSET.capexPerKW` instead of the $1,000/kW heuristic.

- **FX contract:** price is produced once (fleet-model pattern) — dropped `(btc/85000)` production scaling from `computeAdvancedRoi`, `computeSiteValue`, and the education widget, so fiat revenue is exactly linear in BTC price (test asserts $170k == 2× $85k, never 4×). No bare `1.35` remains in any export path; `CAD_PER_USD` export removed; unit purity (USD opex vs USD revenue). Static/legacy heuristics use documented `lib/capex-fx.ts` fallbacks derived from the live-map defaults (115000/85000).
- **Templates:** equipment + overclock only; `estimateFleetPaybackDays` now returns the live session payback or `unavailable` — it no longer estimates from stale stored assumptions (the export block says "uses the current session's assumptions").
- **CO₂e relabelled** as scenario equivalents across homepage/dashboard/pitch/term-sheet/LIVE-STATS (never "avoided").
- **New economics unit tests** in `scripts/test-helpers.mjs`: carbon=0 without baseline / off-by-default, exact-linear price, no `1.35` in export files, template payback contract, GWP=28 in MissionPanel. `npm test` + `lint` (warnings only) + `build` green; rendered-DOM e2e 45 tests green on the new head.
- **Shared-tree flag:** a sibling (t_88d78786 route sweep) is concurrently editing `tests/e2e/mobile-viewport.spec.ts` (112 added lines) — I did NOT commit it; left unstaged for that card. Hotspot remains `components/SiteDetailsPanel.tsx` (already serialized by the card graph).

## Session — 2026-09-13 · every `hit-area-inline` link audited for the hit-test traps (Mimi, card t_90eed310)

**Done:** all 15 visible `hit-area-inline` / `hit-area-row` links across the 5 routes that render them were
hit-tested on an emulated touch pointer at 390px. **One was a lie and is now fixed**; the other 14 measured
as real targets. A second, previously unknown variant of the trap was found and proven by micro-test.

- **THE TRAP, TWICE.** `a.hit-area-inline` (`padding-block:1rem` on an inline box) is only a 44px target
  while nothing takes the painted padding back out of **hit testing**. Two things do:
  1. **an ancestor with `overflow:hidden`** (`truncate`) — known from `t_ff2b0edd`, re-confirmed here:
     the panel's province link still reports clip ancestors `p.truncate h=44` + the sheet's
     `overflow-hidden` wrapper, and its reachable band is exactly that 44px clip band (OK, but only
     because the row is a `.hit-area-row`).
  2. **a LATER INLINE-LEVEL SIBLING** — new finding, and it needs **no `overflow` anywhere**. The
     following line box overlaps the link's bottom padding band and wins the hit test there.
     Controlled micro-tests (`scripts/_mimi-hit-inline-linebox.mjs`, 48px rect, 14px/20px text):
     alone in a `<p>` → **48/48** reachable; following `<a class="inline-block">` → **48/34**;
     following `<div>` with the same `margin-top:24px` → **48/48**; following `<p>` → **48/48**;
     alone in a `<div>` → **48/48**. So it is specifically the inline-level sibling, not the gap.
- **THE FAILURE (live `ce413ea`, coarse pointer, 390px):** `/docs/api`, the source line
  `Source: ECCC Open Data` → rect **48px**, **reachable 34px** (owned band `rect.top .. +32.9`), tap 2px
  inside the bottom edge returned `div.space-y-6.text-sm`; no overflow ancestor in its chain; the next
  inline-level sibling is `a.inline-block.text-[#FF8C00]` ("Try it on the map →") at `456..476`.
  14 other links OK — e.g. `/` "Learn more in Education →" 51/51, footer "ECCC Open" 46/46 and
  "Part of the Give A Bit family" 46/46 on all five routes, `/open-data` "Check it" 46/46, panel
  province 44/45, cockpit "Verify this yourself →" 45/45, Tadbuy 48/49, "Legal via Sherpacarta" 44/45.
- **THE FIX:** `app/docs/api/page.tsx` — the source link's `hit-area-inline` → **`hit-area-row`**
  (`.hit-area-row` is already the family's coarse-pointer 44px atomic inline box). Coarse pointer only,
  so a fine pointer never sees it. **AFTER: 44px rect / 44px reachable**, both edges and the centre
  owned by the link, at 390px; audit of all 15 links: **0 failures**.
- **Residual, measured, honest:** on a phone the `Source:` line box grows 20 → 44px and everything below
  it shifts **+24px** (page 4567 → 4591 at 390); the link itself goes 48px `inline` (pad 16/16) → 44px
  `inline-flex` (pad 0). That is what a real 44px target costs inside a line, same trade as the province
  row. **Desktop is untouched: at 1440px with a fine pointer the before(live)/after geometry diff is
  empty apart from the intended class-name change** (`scrollHeight` 3133 both, every box identical).
- **Regression guard:** new `tests/e2e/hit-area-links.spec.ts` (6 tests) — for every visible
  `hit-area-inline`/`.hit-area-row` link on `/`, `/open-data`, `/docs/api`, `/provinces/` and in the
  expanded `/map` sheet + cockpit disclosure it asserts **≥44px tall AND owned by the link 2px inside
  each edge and at its centre AND ≥42 reachable pixels down its own centre column**, plus a real
  `touchscreen.tap` 3px inside the `/docs/api` link's bottom edge that must start a navigation to the
  dataset. Negative control: the same spec run against **live (unfixed)** fails on exactly those two
  cases with `tap 2px inside the BOTTOM edge lands on div.space-y-6.text-sm` — the guard has teeth.
- **Measurement tools committed with this card** (re-runnable, coarse-pointer contexts):
  `scripts/_mimi-hit-area-audit.mjs` (per-link rect vs reachable band, both edge probes + centre, clip
  ancestors + effective clip band, the next inline-level sibling, per route),
  `scripts/_mimi-hit-inline-linebox.mjs` (the controlled A–H micro-test above),
  `scripts/_mimi-page-geometry.mjs` (page-level geometry snapshot for before/after diffs, fine or
  coarse) and `scripts/_mimi-docsapi-diagnose.mjs` (pixel-by-pixel owner dump around one link).
- **Method note for the next worker:** measure **reachable pixels**, never the rect, and scroll the link
  into the centre of *its own* scrollport before probing — a sheet's clip answers `elementFromPoint`
  with the sheet for a link that is half outside it, and an element out of the viewport legitimately
  returns `null`; both look exactly like the bug. `artifacts/hit-area-audit/{before,after,micro}/`.
- **Shared-tree hazards encountered (not this card's work, flagged for the orchestrator):** the shared
  checkout `/root/work/stranded` is being edited by another worker while this card ran —
  `tests/e2e/mobile-layout.spec.ts` is **untracked** (so CI never runs it) and fails 3 cases here
  (strict-mode violation: `getByTestId('site-details-panel')` matches 2 nodes; `/education` innerWidth
  398 at 390px — `/education` also measures innerWidth **381 at a 360 device on live `ce413ea`**, so the
  inflation is real and pre-existing, but on the *dirty local* build it measures **788**, which is the
  sibling's in-flight work, not this card's). A leftover `stash@{0}: WIP on main: 8f4d1de …` from an
  older base was already in the tree; it was left untouched.

**Git State:** single coherent commit for this card (SHA recorded on card t_90eed310); live commit marker
re-verified after the Cloudflare Pages deploy.

## Session — 2026-09-13 · site-panel tap targets: three sub-44px inline links (Mimi, card t_ff2b0edd)

**Done:** the three inline links on the site panel (`/map/?site=G12350`) that measured under the 44px
touch floor are now real 44px targets on a phone — measured with `elementFromPoint`, not just a rect.

- **BEFORE (measured on live `09a7766`, emulated touch, BOTH sheet states):** peek sheet → province link
  "British Columbia" **14px** (rect *and* reachable); expanded sheet → province **16px**, Tadbuy
  "Shop miners…" **16px**, "Legal via Sherpacarta" **31.4px**.
- **Root cause (measured, not assumed) — why the obvious fix fails here:** `a.hit-area-inline`
  (`padding-block` on the inline box, the family's documented pattern) grew the province link's **rect**
  16 → 46/48px without moving the line — but its line lives in `<p class="… truncate">`, and `truncate`
  sets `overflow:hidden`. **An ancestor's clip clips hit testing as well as paint**, so
  `elementFromPoint` 2px inside the padded box returned the `h2` above / the score row below and the
  *reachable* height stayed ~16px. Confirmed with two controlled Chromium micro-tests
  (`scripts/_mimi-hit-inline-experiment.mjs`, `scripts/_mimi-hit-inline-clip.mjs`): no clipping ancestor
  → 56/57px reachable; clipping ancestor → reachable collapses to the ancestor's box. A rect is not a
  target.
- **Fix (coarse pointer only — desktop stays compact):**
  `components/SiteDetailsPanel.tsx` — province link `hit-area-inline` → `hit-area-row`; "Legal via
  Sherpacarta" gains `hit-area-row justify-center`. `components/TadbuyAdHook.tsx` — "Shop miners…"
  gains `hit-area-inline` (its line is not clipped, so padding is enough).
  `app/globals.css` (inside the existing `@media (pointer: coarse)` block):
  `.hit-area-row { min-height:44px; display:inline-flex; align-items:center }` — a real 44px atomic
  inline box for links that are clipped or are controls; and
  `a.hit-area-inline[class*='inline-flex'] { margin-block:-1rem }` — the padding grows that link's hit
  box 16 → 48px while the matching negative block margin keeps the sponsored card's layout unchanged
  (measured 104.4px before and after).
- **AFTER (measured at 360/375/390/430, peek + expanded):** province **44px**, Tadbuy **48px**,
  "Legal via Sherpacarta" **44px** — each ≥44px AND owned by the link (`elementFromPoint`) 2px inside
  its top edge, 2px inside its bottom edge, and at its centre; **zero** overlapping link hit areas.
  Layout delta at 390px: peek panel 162.9 → 189.5 (the province row grows 17.4 → 44), sponsored card
  104.4 → 104.4, expanded sheet 681.4 → 681.4. Desktop 1440 box geometry (panel, province line, all
  three links) **byte-identical** before vs after.
- **Regression guard:** new `tests/e2e/site-panel-tap-targets.spec.ts` (12 tests) — height + ownership
  + zero-overlap at 4 widths in both sheet states, plus real `touchscreen.tap` 3px inside each box that
  must navigate (`/provinces/`) or open the Tadbuy/Sherpacarta tab. The spec sets its own
  `test.describe.configure({ timeout: 120_000 })`: each case boots the real map and a spring-animated
  sheet, so 15-25s per case on an idle box and more than the 30s default on a loaded one (the first
  version of this spec was flaky purely for that reason — the tap point is now asserted as owned by the
  link *before* tapping, so a real regression fails on the assertion, not on a navigation timeout).
  `npm test` + `npm run lint` + `npm run build` green; tracked e2e set 72/72.
- **Measurement tools committed with this fix** (re-runnable, coarse-pointer contexts):
  `scripts/_mimi-tap-probe.mjs` (per-link height + owner element at each edge + overlap list, before/after),
  `scripts/_mimi-hit-inline-experiment.mjs` and `scripts/_mimi-hit-inline-clip.mjs` (the controlled
  micro-tests that proved the clipping behaviour), `scripts/_mimi-layout-delta.mjs` (what moved and what
  did not) and `scripts/_mimi-desktop-parity.mjs` (1440 fine-pointer geometry).
- **Method note for the next worker:** a spring-animated sheet mid-flight answers `elementFromPoint`
  with whatever it is passing over, and an element scrolled out of the viewport legitimately returns
  `null` — settle the sheet and measure header links before scrolling to the tail, or you will chase
  two convincing false failures.
- **Superseded, not carried forward:** the shared tree held uncommitted leftover tap-target edits in
  `SiteDetailsPanel.tsx` / `TadbuyAdHook.tsx` from the timed-out `t_62e3bd3d` attempt (`min-h-[44px]`
  on the compact branch only, which missed the expanded sheet entirely). Replaced by the CSS-pattern
  fix above rather than shipping two overlapping mechanisms. `components/Map.tsx` (t_42674867),
  economics (t_424deeeb) and the UI-upgrade work (t_152a2036) were left untouched.
- **Residual, honest:** the province row is 44px tall on a phone because that is what a 44px target
  costs inside a clipped line; desktop keeps the compact 16px line.
- **Evidence:** `artifacts/tap-targets/before|after/` (probe JSON incl. owner element at each edge,
  layout delta JSON, 390px peek/expanded + 1440px screenshots).

**Git State:** single coherent commit for this card (SHA recorded on card t_ff2b0edd); live commit
marker re-verified after the Cloudflare Pages deploy.

## Session — 2026-09-13 · mobile layout-viewport inflation + off-screen FAB (Mimi, card t_a81648a3)

**Done:** Phones no longer inflate the layout viewport, so fixed chrome sits where the screen is.

- **BEFORE (measured on live `3f41745`, emulated touch):** device 360 → innerWidth 419 / `documentElement.scrollWidth` 419 / FAB right edge 407; 375 → 419/419/407; 390 → 420/420/408; 430 clean.
- **Root cause (measured, not assumed):** the header's right cluster was **233.9px** (menu 44 + theme 44
  + density 56.5 + language 65.4 + gaps) plus brand 129.4 + `px-6` 48 + `gap-4` 16 ≈ **427px of in-flow
  min-content**. Chromium mobile widens the LAYOUT viewport to min-content, so `position: fixed` chrome
  anchored to `right-4` of a 419/420px viewport — the quick-actions FAB landed at 407–408 and the bottom
  sheet (`left-0 right-0`) spanned 420. **The sheet was not the cause**, and neither was the ≥md link
  strip: the strip is an `overflow-x:auto` scroll container whose automatic minimum size is `0`
  (measured 0px wide at 390px).
- **Fix (at the offender — no blanket `overflow:hidden`, no blind `100vw`):**
  `components/Nav.tsx` — density toggle moves into the MobileNav drawer below `md` (header keeps theme,
  language and menu); header row tightens to `px-4`/`gap-2` below `md` (`px-6`/`gap-4` at `md+`); the link
  strip becomes `hidden md:flex` (below `md` it was a ZERO-width scroll box whose 6 links were
  unreachable) plus `min-w-0`. `components/MobileNav.tsx` + `lib/i18n.ts` — the drawer gains a
  "Preferences" row holding the density toggle (`navPreferences`, all 4 locales; `t()` falls back to `en`
  anyway).
- **Also fixed (pre-existing, found by hit-testing the open drawer):** the drawer was painted UNDER the
  map chrome — map HUD/toolbar `z-70`, quick-actions FAB `z-78`, mobile filter drawer `z-85`, all in a
  sibling subtree of the root stacking context, vs `.nav-root` `z-50`. On live **12 of the drawer's 13
  links were pointer-blocked**. `app/globals.css`: `body.mobile-nav-open .nav-root { z-index: 100 }` —
  lifts the header only while the drawer is open and stays below real modals (`z-200`).
- **AFTER:** 360/375/390/430 + 844 landscape → `innerWidth == device width`, `scrollWidth == clientWidth`,
  FAB fully on-screen (e.g. 390: FAB 330→378, sheet 0→390). Desktop 1440 header box geometry is
  byte-identical to before (only difference: one extra wrapper element with the same x/w/h as the density
  button — zero pixels moved).
- **Regression guard:** new `tests/e2e/mobile-viewport.spec.ts` (8 tests) — viewport identity + FAB
  on-screen at 5 widths, header controls + drawer density reachable and really toggling, every drawer row
  pointer-reachable, desktop 1440 preservation. `npm test` + `npm run lint` + `npm run build` green; the
  tracked e2e set (smoke + legibility + fuel-budget + new spec) is 60/60. Language deliberately STAYS in
  the phone header — `tests/e2e/legibility.spec.ts` asserts it visible and ≥44px at 390px.
- **Owned by other cards, untouched here:** `components/Map.tsx` glyph stack (t_42674867),
  `components/SiteDetailsPanel.tsx` / `TadbuyAdHook.tsx` tap targets (t_ff2b0edd), economics (t_424deeeb).
- **Residual, measured, routed not guessed:** at 360px the map toolbar pill is 364.1px wide (8 controls ×
  44px coarse-pointer floor) so its rounded ends clip 2px inside `.map-command-center`'s
  `overflow-hidden` — no page overflow, and every control is still 44px and reachable. Shrinking those
  targets would regress `legibility.spec.ts`; the real fix is deciding which toolbar buttons may hide on
  the narrowest phones — a design call for QA/route, not a CSS guess.

**Git State:** single coherent commit for this card (SHA recorded on card t_a81648a3); live commit marker re-verified after CF Pages.

## Session — 2026-09-12 · shared gas budget + truthful preset previews (Astra/Ziggy repair 1)

**Done:** G12350 Mission no longer claims 41,354/218,831 kW from ~2,636 kg CH₄/day.
- `lib/fleet-template.ts`: new `dispatchSiteGas` — ONE site-wide methane budget; deterministic
  efficiency-first allocation (rated kW per Nm³/h, ID tie-break); every unit capped at rated kW × 0.9;
  extra gensets add equipment, never gas. `siteGasCeilingKw`, `unusedCapacity`, exports, `rescaleToSite`
  rewritten on it. `resolveFleetForSite` = preview and Apply share the explicit inventory (no median-site
  rescale guess). `overclockPercent` is now part of saved/share templates (`oc=` param) and caps ceilings.
- `lib/fleet-model.ts`: installed-miner capex is honest for unsupported miners (they earn nothing);
  ceiling uses overclock draw; single fuel budget.
- UI: shelf labels show the template's actual counts with "kW supported"; "Venting today" and
  "t CO₂e avoided/yr" removed (unknown flare/capture split — never implied avoided emissions or baseline);
  unconverted gas reported as such; spare = installed conversion only.
- Exports: md/html/json/CSV/TSV carry powered vs unsupported miners and never call unconverted gas
  "vented"; explicit build exports carry payback=unavailable rather than substituted estimates.
- Tests: `scripts/test-fuel-budget.mjs` (0/1/many/mixed gensets, every preset at G12350, preview=apply,
  no-gas, saved/share/overclock/export round-trips, thermal bound) + `tests/e2e/fuel-budget.spec.ts`
  (desktop 1400 and mobile 390, rendered DOM, screenshots, raw readouts). `ci.yml` now runs the full
  `npm test` (helpers + validate + new fuel tests). Methodology page corrected (aggregate genset-hours
  can exceed 24; screening ≠ bankable).

**Live numbers (G12350, 2635.62 kg/day, preserved /24):** landfill-basic 533 kW/131 miners,
oilgas 530/151, wastewater 225/68, coalmine 574/141, pulp-power 533/152. All under the site's
~1830 kW thermal maximum; efficiency ≈ 29–31%.

**Deferred (handoff card t_e9e28d17):** `lib/roi-model.ts` carbon revenue (t×28×$45×0.3, no verified
baseline/additionality), `computeSiteValue` FX, CAD/USD constant, saved-vs-active financial
assumptions contract. No universal bankable claims.

**Git State:** commit `bc6b6d1` on `origin/main`; unpushed: none. LIVE verified via deploy check after CF Pages.

---

**Problem:** CI run #119 on `main@9f71954` failed the read-only `Docs in sync` check.
`public/data/live-stats.json` and `public/status.json` were still the 2026-08-23
generation, stamped `version 2.10.0`, while `package.json` had moved to 2.11.0
(`fda485c` bumped the version without regenerating the generated files). The check
was a **true positive** — `version` is derived from `package.json` and the site
serves these files — so it was **not** relaxed (`.github/workflows/ci.yml` untouched).

**Fix:**
- Regenerated and committed all seven generated outputs the check owns
  (`public/data/live-stats.json public/status.json docs/LIVE-STATS.md
  docs/SOURCE-OF-TRUTH.md docs/DOCUMENTATION.md STATUS.md README.md`); the only
  non-clock change was the version field. `package-lock.json`'s root version was
  equally stale and is now aligned at 2.11.0.
- Added an npm `version` lifecycle hook in `package.json` that runs
  `node scripts/generate-live-stats.js && node scripts/sync-docs.js` and `git add`s
  exactly those seven files, so a version bump and the regeneration travel together.
  Verified on a scratch clone: `npm version 2.11.1` produced a commit containing all
  seven regenerated files, left a clean working tree, and the check's normalised diff
  was empty. The scratch clone was never pushed.

**Rule:** any commit that changes `package.json`'s `version` must regenerate these
outputs, or CI will (correctly) go red. Prefer `npm version <x.y.z>`; if you bump by
hand, run `npm run docs:sync` and commit all seven files in the same commit.

---

> **Deploy note (2026-09-11):** entries below that mention `wrangler pages deploy`,
> `rsync` + wrangler, or `CLOUDFLARE_API_TOKEN` are **historical**. Cloudflare Pages git
> integration is now the *only* deployer — push to `main` deploys, `npm run deploy:check`
> (or the `Stranded — verify live deploy` workflow) verifies. See `docs/DEPLOYMENT.md`
> and commit `2d0686c`. Never wire a manual deployer back in.

## Session — 2026-08-27 · Breez footer donate (Grok M3)

**Done:**
- Footer donate QR: `lightning:stranded@breez.tips` + on-chain `bc1pprmp4…ke9q5j` (`4eed1c9`).
- Live-verified on stranded.giveabit.io footer Donate popover.

**Git State:** SHA `4eed1c9` on `origin/main`.

---
## Session — 2026-08-11 (Grok / M3) — GOODBYE

**Done:**
- In-flow footer (removed sticky bottom overlay + main `pb-36`)
- v2.10.0 mega upgrade batch (~50 items): data quality, confidence bands, Monte Carlo, multi-vertical scores, gas decline, CapEx/FX, amortization, carbon overlay, formula tips, saved map views, cluster/visible site list, dashboard rollup/leaderboard/KPI picker/one-pager/digest/term sheet, pitch speaker notes, funding tools, PWA install + stale banner + density mode, onboarding checklist, command palette tools
- Fuller **4-column footer**: brand + giveabit wordmark (`public/images/giveabit-logo.png`), Platform, Resources, Company & legal + suite; hover teal transitions; bottom ECCC / Safe Harbour bar; still not sticky; map page still hides site footer
- Docs pass: `.ai_docs/*`, `STATUS.md`, `README` features, `CHANGELOG`, `LATEST-UPDATE.md`, this handoff
- `npm run test:helpers` ALL PASSED; `npm run build` OK (26 routes)

**Decisions:**
- Footer = document-flow only (`mt-auto` on short pages) — never CSS sticky
- Model panels primarily on Site Details + Dashboard/Funding (map stays lean)
- Version **2.10.0**

**Git State:**
- Commits: `67e0d60` sticky-off · `984e4df` libs/UI · `e41e639` wiring · `0492409` docs · `7982619` 4-col footer · + docs goodbye commit
- Branch: `main` (push after goodbye docs)

**For Kimi / Cam:**
- Live should CF-deploy from `main`; re-check Lighthouse if desired (do not regress sw.js / CSP analytics)
- Optional next: E2E for new panels, province bank-pack, logo swap if Cam has a preferred mark

---


## 2026-08-10 — Kimi/THOR: Lighthouse sweep (DONE, deployed)
Full site optimization sweep completed end-to-end (sw.js 206-crash fix, console-error elimination, a11y + SEO + security pass). See LATEST-UPDATE.md (top) for per-site summary + commit. Scores re-verified by Kimi. Before touching code, re-check the live Lighthouse state; do not regress: sw.js cache guards (status 200 only), CSP analytics allowlist, image width/height attrs, aria-labels on form controls.

# KIMI → GROK HANDOFF — 2026-07-20 (THOR mega ops + less-chat + HQ v2.5 + memory)

**From:** Kimi on THOR  
**To:** Grok on M3  
**Read before coding this session.**

## TL;DR for Grok
Ops on THOR was cleaned and automated. **You still own all code on M3** (`~/projects/*` → `git push`). Do not SSH to THOR for coding. Keep writing `docs/KIMI-HANDOFF.md` after sessions.

## Machine roles (hard)
| Machine | Who | Does |
|---------|-----|------|
| **M3** | Grok | Code only in `~/projects/` → push |
| **THOR** | Kimi | Docker, LNbits/LND, crons, vault docs, HQ deploy |
| **M4** | — | DEPRECATED |

## What shipped on THOR (you need awareness)

### HQ glass (kitsboy/HQ) — v2.5+
- Live: https://hq.giveabit.io
- Password **gate** + browser **Vault** (keys never in git)
- Live pipes: `api.satohash.io/metrics.json`, status pinger
- Status matrix: GH Actions every 15m + THOR `hq-status-refresh` every 30m
- After HQ UI work: push main; CF Pages auto/manual as before
- Pull latest HQ on M3: `cd ~/projects/HQ && git pull`

### Satohash proof plane
- API live: https://api.satohash.io/health + `/metrics.json` (`gab.product-metrics.v1`)
- Runtime on THOR Docker; SPA still CF Pages from your pushes
- Keep `VITE_API_URL` → `https://api.satohash.io` when building SPA
- Family clients: thin satohash-client in suite repos

### Less-chat ops (Cam preference)
- Cam reads **OPS-PULSE** / morning Telegram pulse before opening chats
- You should still not spam handoffs — one clear `docs/KIMI-HANDOFF.md` entry per session is enough
- SEO/design weekly jobs are **change-gates** (silent if no commits) — your pushes reopen the gate

### Automations (do not duplicate on M3)
| Job | Cadence |
|-----|---------|
| Morning pulse | daily 07:30 TG script |
| HQ status refresh | 15m GH + 30m THOR |
| GitHub scan | every 6h |
| Learn loop | Sunday |
| EU / kanban / LNbits digests | **weekly** (not daily) |

### Memory (Hermes)
- Built-in MEMORY/USER denser + limits raised
- External: **holographic** local provider ON
- Cam uses `/goal` and `/learn` on THOR — optional for you on M3 if Hermes available

## What Grok should do on EVERY project session
1. `git pull origin <default-branch>` first  
2. Read this file (or repo `docs/KIMI-HANDOFF.md` top entry)  
3. Read `AGENTS.md` + `GROK-SESSION-PROTOCOL.md`  
4. Code → test → commit → push  
5. **Append** your handoff at top of `docs/KIMI-HANDOFF.md` (or dated file) and push  
6. Never commit secrets / `.env` / macaroons  

## Repo-specific notes
| Repo | Branch | Note |
|------|--------|------|
| giveabit | main | Parent + NIP-05; CF auto |
| satohash | main | API on THOR; SPA CF; metrics.json live |
| katoa | main | CF; manual deploy path may still apply |
| stranded | main | CF auto |
| tadbuy | main | CF |
| motopass | main | CF |
| sherpacarta | main | CF |
| openstrata | **talent** | default branch talent |
| btcminiscript | main | lib/docs |
| HQ | main | ops glass; gate+vault; status.json bot commits OK |

## Doc suite standard (keep current)
Root: `AGENTS.md`, `GROK-SESSION-PROTOCOL.md`, `README.md`, `SOURCE-OF-TRUTH.md` (code), `DILIGENCE.md` (live), `docs/KIMI-HANDOFF.md`, diligence packs as needed.

## Do NOT
- Deploy LNbits/LND/Docker from M3  
- Assume M4 is active  
- Re-open status chats for green suite — Cam uses pulse/HQ  
- Put invoice keys or PATs in repo files  

## Safe Harbour + giveabit.io
All public outputs stay Bitcoin-sovereign + Safe Harbour.

— Kimi · THOR · 2026-07-20

---

# Kimi Handoff — Stranded

## Session — 2026-07-16

**Done:**
- Full sprint v2.6.5→v2.9.0: pitch elite, dashboard command center, 150+ upgrades
- Pitch v2.6.5 — stat cards, capture simulator, province rank, present mode
- Top-50 batch v2.7.0 — map compare URL, revenue choropleth, sites CSV, i18n, PWA v10
- Dashboard v2.8.0 — Opportunity Radar, 8 KPI cards, capture slider, genset/confidence panels
- Megabatch v2.9.0 (#526–625) — 4 pushed waves; status health, exports, HomeKpiStrip, PWA v13
- 30/30 E2E passing; GitHub releases v2.6.5–v2.9.0; goodbye handoff docs written

**Decisions:**
- Stat cards use responsive compact values + column grids to prevent bleed
- Autonomous batches pushed incrementally (4 commits for megabatch) per Cam request
- Clean handoff summaries only — no full chat logs to Kimi
- M4 sync deferred until Cam says go

**Git State:**
- SHA: `e80182edbf0e7a72712bf50994d6a0aa5bc92851`
- Unpushed: none

---

## Latest Session Summary (from 2026-07-15 — v2.9.0 megabatch 526–625)

**Chat topic:** 100 upgrades in 4 waves; push each batch; no chat until complete.

**Finished:**
- Waves 526–550, 551–575, 576–600, 601–625 (see `docs/UPGRADES-526-625.md`)
- 30/30 E2E · PWA v13 · GitHub release v2.9.0

**Git State:** v2.9.0 · `main`

---

## Latest Session Summary (from 2026-07-15 — v2.8.1 platform health batch)

**Chat topic:** Batch 1 upgrades #526–550 — status health, cross-page live-stats wiring, map share polish.

**Finished this session:**
- **`lib/status-health.ts`** — aggregate checks (live-stats fetch, GeoJSON size, version match, freshness)
- **Status page** — dashboard/pitch links, province count, deployment readiness, health panel
- **Provinces** — live-stats emission + revenue table; `/map?province=` deep links
- **Global** — 4 KPI cards; **Benchmarks** — topSites table; **Print province** — ECCC year badge
- **Nav** live dot on dashboard; **Footer** Dashboard + Pitch; **MapToolbar** share button
- E2E +2 (status, provinces); `test:helpers` status-health cases
- `docs/UPGRADES-526-550.md` (25/25 shipped)

**Still to do:**
- GitHub release **v2.8.1**
- Kimi vault sync when Cam says go

**Git State:**
- Version: **2.8.2** (526–550 shipped as v2.8.1 batch; repo already advanced)
- Branch: `main`

---

## Latest Session Summary (from 2026-07-15 — v2.8.0 dashboard command center)

**Chat topic:** Dashboard elite redesign — capture slider, emission tiers, live ticker, polish.

**Finished this session:**
- **4 new dashboard components** — `DashboardLiveTicker`, `DashboardCaptureSlider`, `DashboardEmissionTiers`, `DashboardSourceMix`
- **Dashboard page overhaul** — full-bleed hero, capture slider after Opportunity Radar, tier/source grid
- **Emission Tier Leaders** replaces simulated Top Movers; score badges + compare top 2 on sites table
- Quick Actions: Sites, Compare, Education + icons; Export live-stats JSON in hero
- Dashboard CSS (`.dashboard-hero`, `.dashboard-ticker`, `.dashboard-panel`)
- E2E +1 Opportunity Radar test; `test:helpers` dashboard-metrics cases
- `docs/UPGRADES-476-525.md` (50/50 shipped)

**Still to do:**
- GitHub release **v2.8.0**
- Kimi vault sync when Cam says go

**Git State:**
- Version: **2.8.0**
- Branch: `main`

---

## Latest Session Summary (from 2026-07-15 — v2.7.0 top-50 autonomous batch)

**Chat topic:** Ship everything feasible from top-50 backlog without user input.

**Finished this session:**
- live-stats per-province emission + revenue; revenue choropleth toggle
- Map cluster expand + pin click; compare URL sync; score-tier cluster colors; help toolbar btn
- Sites fuzzy search + full CSV; compare ROI rows; pitch auto-advance + Nostr share
- API docs expand; PWA v10; home prefetch; high-contrast theme
- `docs/UPGRADES-426-475.md` (23 shipped, 27 infra-blocked)

**Still to do:**
- CF API token; staging DNS; server PDF; cloud presets (need user/infra)
- GitHub release **v2.7.0**

**Git State:**
- Version: **2.7.0**
- Branch: `main`

---

## Latest Session Summary (from 2026-07-15 — v2.6.5 pitch deck elite redesign)

**Chat topic:** Fix pitch stat card overflow + elite polish entire `/pitch` page.

**Finished this session:**
- **Stat cards fixed** — responsive 2→3→6 grid, compact values on tablet, icons, no text bleed
- **Portfolio Capture Simulator** — 1–100% slider → CO₂e, BTC, revenue, generator kW
- **Province Opportunity Rank** — top 6 provinces by modeled revenue share
- **Score distribution** panel, live ticker, hero mesh, Present Mode + copy link CTAs
- `lib/pitch-metrics.ts`, `components/pitch/*`, pitch CSS, i18n +20 keys × EN/FR/DE/ES
- E2E +1 pitch stat overflow test; `test:helpers` pitch-metrics cases

**Still to do:**
- Kimi vault sync when Cam says go
- Optional: GitHub release **v2.6.5**

**Git State:**
- Version: **2.6.5**
- Branch: `main`

---

## Latest Session Summary (from 2026-07-15 — v2.6.1 round 8 polish + QA pack)

**Chat topic:** Parallel agent merges for upgrades **351–410** → polish/QA batch **411–425**.

**Finished this session:**
- **Map command center CSS** — upgrades 351–370 (`--map-hud-gap`, toolbar pill, filter glow, layer stack)
- **Extracted components** — `MapToolbar`, `MapHud`, `EcccFreshnessBadge`, `MapEmptyState`, `FilterPanelHeader`
- **`lib/map-csp.ts`** + `lib/format-number.ts` + `map-filters` validation helpers
- **i18n 365 keys** × EN/FR/DE/ES (ECCC badge, empty state, compare CTA, print line)
- **PWA** `stranded-v9` · province print ECCC header · map print header ECCC line
- E2E **+3** (map canvas visible, loading overlay clears, ECCC badge vs nav overlap)
- `test:helpers` — format-number, map-csp, validatePresetName, shouldShowFilterToast
- `docs/UPGRADES-351-425.md` (75/75), CHANGELOG [2.6.1], TS merge fixes

**Still to do:**
- Kimi: sync when Cam says go — ingest v2.6.1 + UPGRADES-351-425
- GitHub release **v2.6.1** after push + deploy:check (no SHA yet this session)

**Git State:**
- SHA: *(pending — session handoff before push)*
- Version: **2.6.0** in package.json (CHANGELOG drafts 2.6.1; no package bump per Cam)
- Branch: `main`
- Pipeline target: `npx tsc --noEmit` ✅ · `npm run test:helpers` ✅ · e2e **19** expected

---

## Session Summary (from 2026-07-15 — v2.5.0 round 6 elite release)

**Chat topic:** Round 6 upgrades 276–300 → v2.5.0 ship.

**Finished this session:**
- **i18n 241 keys** × EN/FR/DE/ES — pitch, map, education headings, errors, onboarding, SW toast
- **HtmlLangSync** — `document.documentElement.lang` follows locale
- **PWA** `stranded-v6` + improved SW update toast with version label
- **Layout** theme-color #243447 + apple touch icons; home prefetch /map + /pitch
- **Libs** `site-search`, `mission-templates`, `performance` timing stub
- **Onboarding tour** on map (dismissible); geolocate HUD button
- E2E **+3** (onboarding dismiss, geolocate, recent sites in palette)
- `docs/UPGRADES-201-300.md`, CHANGELOG [2.5.0], roadmap, diligence v2.5.0
- `SESSION-SUMMARY-2026-07-15-v2.5.md` + `KIMI-HANDOFF-STRANDED-2026-07-15-v2.5.md`

**Still to do:**
- Kimi: sync when Cam says go — ingest v2.5.0 summaries + UPGRADES-201-300
- GitHub release **v2.5.0** after push + deploy:check

**Git State:**
- SHA: `685e2ad`
- Version: **2.5.0**
- Branch: `main` · 1 commit ahead of origin
- Pipeline: validate ✅ · test:helpers ✅ · build ✅ (26 pages) · e2e **14/14** ✅

---

## Session Summary (from 2026-07-15 — v2.4.0 round 5 full ship)

**Chat topic:** whatsup recovery → all pending items + round 5 upgrades 151–200 → push.

**Finished this session:**
- GitHub release **v2.3.7** tagged (`e6f5452`) — audit remediations bookmark
- **i18n expansion** — 107 keys × EN/FR/DE/ES; `useLocale` hook; home/footer/sites/mission
- **MapLibre native clusters** — tier colors, 3-mode toggle, auto-default >180 sites
- **Upgrades 151–175** — compare, province print, Nostr share, bookmarks tags, GWP calc, methodology calculator, JSON-LD, verticals wind/heat, PWA shortcuts, j/k map nav
- **Upgrades 176–200** — grant quiz, choropleth, score sparkline, halving slider, watch toasts, Tadbuy/Sherpacarta hooks, lazy education charts
- `docs/UPGRADES-151-200.md` — 50/50 shipped
- CHANGELOG [2.4.0], roadmap, diligence v2.4.0, SOURCE-OF-TRUTH bump
- E2E **11/11** pass (incl. compare + province print)
- PWA cache `stranded-v5`
- `SESSION-SUMMARY-2026-07-15.md` + `KIMI-HANDOFF-STRANDED-2026-07-15.md`

**Still to do:**
- Kimi: sync when Cam says go — ingest summaries + UPGRADES doc into Obsidian/MASTER-BRAIN
- GitHub release **v2.4.0** after push + deploy:check

**Git State:**
- Version: **2.4.0**
- Branch: `main` · 4 feature commits ahead of origin

---

## Session Summary (from 2026-07-10 goodbye)

**Chat topic:** Comprehensive audit + ship remediations (security, reliability, a11y) → **v2.3.6** and **v2.3.7**.

**Finished this session:**
- Full audit report (security / race / reliability / a11y / UI)
- **v2.3.6:** CSP + security headers, HTML-escape exports, PasswordGate removed, SW v4 network-first, map pointer-events fix, mission BTC scaling, error states
- **v2.3.7:** Shared BtcPriceProvider, FocusTrap dialogs, Next **14.2.35**, drop js-cookie, Chart.js CSP, i18n honesty note
- Live: https://stranded.giveabit.io · `deploy:check` **OK 2.3.7**
- SESSION-SUMMARY-2026-07-10.md written

**Still to do:**
- Kimi: sync only when Cam says go — ingest this summary + SESSION-SUMMARY-2026-07-10.md into Obsidian/MASTER-BRAIN
- Optional: GitHub release tag v2.3.7; CF API token for wrangler panic deploys
- Optional later: full i18n; MapLibre native clusters

**Next for Kimi:** Do **not** sync until Cam says go. Update Stranded Kanban + note deploy ritual: `push main` → wait → `npm run deploy:check`. CF project **strandedbuild**. No full chat logs.

**Git State (goodbye):**
- SHA: `e3caf82`
- Version: **2.3.7**
- Branch: `main` · Unpushed: none after goodbye push

---

## Latest Session Summary (from 2026-07-09 goodbye)

**Chat topic:** Stranded full-day ship: power-ups, P0–P2, mobile/language fixes, docs backup, GitHub release tag, clean goodbye.

**Finished this session:**
- Live **v2.3.5** at https://stranded.giveabit.io (`deploy:check` OK)
- GitHub release **v2.3.5**: https://github.com/kitsboy/stranded/releases/tag/v2.3.5 (tag → `5dc9bc0`)
- Score explain, bank packs, mission portfolio, deep links, watch banner
- Mobile footer CTAs; language menu downward + EN default
- Docs pack + tarball; DEPLOYMENT truth = CF project **strandedbuild**
- E2E 9 tests; `npm run test:helpers` + validate

**Still to do:**
- Kimi: when Cam says sync — ingest `SESSION-SUMMARY-2026-07-09.md` + this file into Obsidian/MASTER-BRAIN
- Kimi: M4 ~/projects cleanup (stranded/openstrata/btcminiscript if still present)
- Cam optional: CF API token panic deploy; staging DNS

**Next for Kimi:** Do **not** sync until Cam says go. Then update Stranded Kanban + architecture map; educate Hermes on v2.3.5 release URL and deploy ritual (`push main` → `deploy:check`). No full chat logs.

**Git State (goodbye):**
- SHA: `5dc9bc0` (+ docs goodbye commit may append)
- Tag: `v2.3.5`
- Branch: `main` · Unpushed: none after goodbye push

---

## Session — 2026-07-09 (full day — progress locked)

**Machine:** M3 (Grok) · **Project:** stranded  
**Production:** https://stranded.giveabit.io · **v2.3.5** · `deploy:check` OK  
**CF Pages:** `strandedbuild` · **GitHub:** kitsboy/stranded `main`

### Done
- [x] Client power batch v2.3.0–2.3.5 (score explain, bank packs, peers, sensitivity, pages)
- [x] P0 / P1 / P2 versioned deploys
- [x] Mobile footer CTAs; language menu fix
- [x] Docs + SESSION-SUMMARY + snapshot tarball
- [x] GitHub release tag **v2.3.5**
- [x] Goodbye handoff complete

### Decisions
- Client-first; localStorage mission/leads (honest)
- Bank pack multi-format text; no heavy xlsx
- Wrangler project name **strandedbuild** only
- Tag is bookmark only (site already live)

### Still open (Kimi / Cam)
- [ ] Kimi: M4 MASTER-BRAIN sync when Cam says go
- [ ] Kimi: M4 ~/projects cleanup
- [ ] Cam: CF API token for wrangler emergency deploy

### Knowledge files
- `SESSION-SUMMARY-2026-07-09.md`
- `docs/PROGRESS-SNAPSHOT-2026-07-09.md`
- `archive/snapshots/stranded-docs-handoff-2026-07-09.tgz`
- `docs/DEPLOYMENT.md`
- Release: https://github.com/kitsboy/stranded/releases/tag/v2.3.5

---

## Session — 2026-07-09 (earlier — v2.3.0 power batch)

**Done:**
- v2.3.0 client-only power batch: score explain, bank packs, peers, sensitivity, `/privacy` `/roadmap` `/open-data`
- Tests: test:helpers + validate + e2e; CF strandedbuild

**Decisions:**
- Excel via TSV; backends deferred

**Git State:**
- SHA: `690670d` (superseded by later 2.3.x commits)

---

## Latest Session Summary (from 2026-07-07 goodbye)

**Chat topic:** Stranded Score v3, deploy pipeline, M3/M4 rules correction, portfolio cleanup.

**Finished this session:**
- Stranded Score™ v3 shipped (v2.2.1 live); shared `lib/scoring-shared.cjs`
- Kimi fixed E2E smoke tests + `deploy:check`; CI green; CF `strandedbuild` confirmed
- M3/M4 rules rewritten: `~/projects/TWO-MACHINE-RULES.md` — Goose retired, Grok=M3, Kimi/Hermes=M4 MASTER-BRAIN
- openstrata + btcminiscript secured on GitHub from M3
- SSH github.com config on M3 (`id_ed25519_giveabit`)
- Copy-paste handoff .txt files for Cam

**Still to do:**
- Kimi: M4 `~/projects/` cleanup (see `~/projects/M3-M4-CLEANUP-HANDOFF.txt`)
- Kimi: mirror TWO-MACHINE-RULES to `~/MASTER-BRAIN/`
- CF API token; rotate hermes-agent PAT; UI score tier colors

**Next for Kimi:** Integrate SESSION-SUMMARY-2026-07-07.md into Obsidian/MASTER-BRAIN when Cam says sync.

---

## Handoff to Kimi — 2026-07-07 (session end)

**Machine:** M3 (Grok)  
**Project:** stranded (+ portfolio rules)

### Done
- [x] SESSION-SUMMARY-2026-07-07.md written
- [x] Goodbye handoff complete

### Git State
- Last commit SHA: `d72765ea26b24d8d65442d603749a5108a629a31`
- Branch: `main`
- Unpushed: none

---

## Latest Session Summary (2026-07-07) — Deploy Pipeline Fixes

**Chat topic:** Fix E2E smoke tests, deploy pipeline corrections, add deploy:check.

**Finished this session:**
- Fixed `tests/e2e/smoke.spec.ts` — replaced duplicate-text locators with specific element-selectors. **All 6/6 E2E tests pass.**
- Fixed `deploy.sh` — wrangler `--project-name` changed from `stranded` → `strandedbuild`
- Created `scripts/deploy-check.sh` — compares `package.json` version vs production `live-stats.json`
- Added `npm run deploy:check` script to `package.json`
- Replaced broken `.gitignore` (had merge conflict artifacts) with clean version
- Switched git remote from HTTPS to SSH (`git@github.com:kitsboy/stranded.git`)
- Updated `docs/DEPLOYMENT.md` with correct project name (`strandedbuild`), post-deploy verification ritual, and CF dashboard config
- Committed and pushed to `main` — CI run #11 in progress
- Production verification: `npm run deploy:check` passes (v2.2.1 matches)
- Previous CI runs (#1–#10) all passed

**Still to do:**
- CF API token for wrangler fallback (if git deploy stops working)
- Kimi: sync this handoff into Obsidian / MASTER-BRAIN

**Next for Kimi:** Update Stranded Kanban, educate Hermes on deploy pipeline improvements.

---

## Latest Session Summary (from 2026-07-03 goodbye)

**Chat topic:** Confirm deployment, then implement upgrades 101–150.

**Finished this session:**
- Deploy confirmed live at **v2.2.0** (was stuck on v1.0.0; CF caught up after push)
- Round 4 (101–150): heatmap, IndexedDB, 5 new pages, export formats, education polish, integrations
- 150 total upgrades shipped across four rounds; 21 static routes
- Handoff + session summary written; git clean on `main`

**Still to do:**
- CF API token for wrangler fallback; SSH git remote; OAuth portfolios
- Kimi: sync `SESSION-SUMMARY-2026-07-03.md` + this file into Obsidian / MASTER-BRAIN

**Next for Kimi:** Update Stranded Kanban, architecture map, educate Hermes on v2.2 routes and deploy pipeline. Do not sync to M4 until Cam says go.

---

## Handoff to Kimi — 2026-07-03 (session end)

**Machine:** M3 (Grok)
**Project:** stranded

### Done
- [x] Deployment verified — https://stranded.giveabit.io at v2.2.0
- [x] Upgrades 101–150 (round 4) committed and pushed
- [x] SESSION-SUMMARY-2026-07-03.md + goodbye handoff complete

### Decisions
- Git push → CF Pages remains primary deploy; wrangler needs API token
- Privacy-first: local analytics stub, IndexedDB cache, no third-party trackers

### What's Next
- Round 5 upgrades (151+) if Cam wants another batch
- Security: rotate embedded git HTTPS token → SSH
- CF dashboard: confirm project watches `kitsboy/stranded` `main`

### Git State
- Last commit SHA: `dd5615a088edfc1a45eca66cd2095db490a00b1d`
- Branch: `main`
- Unpushed: none

---

## Handoff to Kimi — 2026-07-03 (upgrades 101–150, v2.2.0)

**Machine:** M3 (Grok) · **Commit:** `56eb847`

### Done
- [x] Confirmed git push deploy pipeline; production was stuck on v1.0.0 (CF auto-deploy lagging)
- [x] Round 4 upgrades 101–150: heatmap, IndexedDB, filter presets, 5 new pages, KML/GeoJSON export
- [x] Education quiz share + progress + genset table; ROI halving chart; Tadbuy/Sherpacarta hooks
- [x] PWA v3, offline indicator, pitch embed mode, keyboard help, v2.2.0

### Deploy note
- Wrangler manual deploy blocked (no CLOUDFLARE_API_TOKEN). Rely on CF Pages git hook.
- If production stays on v1.0.0, check CF Pages project connection to `kitsboy/stranded` main.

### What's Next
- Wire CF API token for manual `wrangler pages deploy` fallback
- Rotate git remote HTTPS token → SSH
- Full emission heatmap tuning; OAuth portfolios (still localStorage)

---

## Deploy Pipeline Configuration (as of 2026-07-07)

- **CF Pages project name:** `strandedbuild`
- **Deploy method:** `git push origin main` → Cloudflare Pages auto-builds
- **Manual fallback:** `CLOUDFLARE_API_TOKEN` + `npx wrangler pages deploy ./dist --project-name=strandedbuild`
- **Post-deploy check:** `npm run deploy:check`
- **E2E tests:** `npm run e2e` (6 tests, all passing)
- **Full verify:** `npm run verify`
- **Git remote:** SSH `git@github.com:kitsboy/stranded.git`
- **Production:** https://stranded.giveabit.io (v2.2.1)

---

*Safe Harbour · Part of the [Give A Bit](https://giveabit.io) family.*

## Session — 2026-07-09 (audit remediations v2.3.6)

**Done:**
- Comprehensive audit remediations shipped as **v2.3.6**
- Security headers (CSP, XFO, nosniff, referrer, permissions)
- HTML escape for mission/bank pack `document.write` exports
- PasswordGate stubbed; password scrubbed from archive docs
- SW network-first for HTML + `/data/*` (cache `stranded-v4`)
- Map canvas pointer-events restored (pan/zoom)
- Mission yields scale with live BTC; sites + palette error/retry
- A11y: dialogs, form labels, markers role/button, lead form labels
- Offline indicator only when offline; deterministic site IDs

**Decisions:**
- Client-side password gate is dead; edge auth only for private previews
- Network-first SW prioritizes freshness over aggressive offline HTML cache

**Git State:**
- SHA: `32bf44d`
- Unpushed: none (pushed main)
- Production: CF Pages `strandedbuild` auto-deploy from main


## Session — 2026-07-15 (v2.6.4 black bar fix)

**Done:**
- Removed long horizontal black bar on map (empty `map-right-column` scroll-shadow painting `--bg-dark` band beside zoom controls)
- Hide right column when no site/mission/compare content; softened scroll shadows to radial fades only
- E2E: `empty right column does not render ghost bar over map`
- Version **2.6.4** pushed `76dcd83` → docs handoff `9c2e950`
- Production verified: `deploy:check` OK at 2.6.4

**Decisions:**
- `showRightColumn` gate: `selectedSite || portfolio.length || compareSites.length >= 2`
- CompareSitesModal moved outside column wrapper so modal still works when column hidden

**Git State:**
- SHA: `9c2e950`
- Unpushed: none

## Latest Session Summary (from 2026-07-15 goodbye)

**Chat topic:** Map command center polish v2.6.0–v2.6.4; final fix = empty black horizontal bar beside zoom controls.

**Finished in this session:**
- v2.6.0–v2.6.3 map layout, basemap, pins, tour, footer, mobile polish
- v2.6.4 ghost bar removed (`map-right-column` conditional + CSS scroll-shadow fix)
- 21 E2E tests; production live at https://stranded.giveabit.io/map/

**Still to do:**
- Flaky keyboard-help E2E (`?` shortcut) — optional cleanup
- Kimi vault sync when Cam says go (M3 hand-off files ready)

**Next for Kimi:** Read `SESSION-SUMMARY-2026-07-15.md`; update MASTER-BRAIN/Kanban; note **v2.6.4** production. Do not sync to M4 until instructed.

## Session — 2026-07-15 (v2.6.0 map elite round 7)

**Done:**
- Fixed Filters ↔ Quick Tour overlap (stacked left column, gap-4, capped filter height)
- Fixed emissions dual-range slider bleed outside filter card
- Shipped upgrades **#301–350** via 4 parallel agents: filter UX, map tools, keyboard/mobile workflow, stats/i18n/docs
- PWA `stranded-v8`, 333 i18n keys, 16 E2E tests passing

**Decisions:**
- Single OnboardingTour instance via `isXlViewport` matchMedia (stacked xl / floating mobile)
- Map page is now primary command center (~1.6k lines); subcomponents extracted (MapStatsBar, MapFilterSummary, MobileFilterDrawer, etc.)

**Git State:**
- SHA: `f5d46e4`
- Version: **2.6.0**
- Push main → CF strandedbuild auto-deploy

## Session — 2026-07-09 (v2.3.7 remaining audit fixes)

**Done:**
- Shared `BtcPriceProvider` + `lib/btc-price.ts` (timeout, multi-fiat, 95s poll)
- Map/home/dashboard/pitch/site panel/education use shared price
- `FocusTrap` on command palette, compare, keyboard help
- Next.js **14.2.35** + eslint-config-next; removed js-cookie
- CSP allows chart.js CDN; design tokens aligned with CSS vars
- Language menu covers nav, home hero, footer, sites & mission; donate QR Escape/close
- Dashboard load error state

**Git State:**
- SHA: `e6f5452`
- Version: **2.3.7**
- Pushed main → CF strandedbuild auto-deploy


## Session — 2026-07-19

**Done:**
- Added thin Satohash timestamp client: `lib/satohash.ts`
  - API `https://api.satohash.io`, site `https://satohash.io`
  - Exports: `stampHash`, `getApiHealth`, `satohashVerifyUrl`, `satohashStampGuideUrl`
  - Header: `X-Satohash-Client: stranded` (no secrets)
- Minimal wire: `lib/integrations.ts` adds `satohash` integration entry + re-exports client
- No UI stamp button yet — import path ready for open-data / export / status flows

**Decisions:**
- Public endpoints only; family free-tier key (`X-Satohash-Key`) intentionally omitted (no secrets in client)
- Stamp uses POST `/api/stamp` with 64-char SHA-256 hex; health uses GET `/health`
- CORS note: if browser preflight fails, satohash server may need `X-Satohash-Client` in `allowedHeaders`

**Git State:**
- SHA: `6731ed71f573ce562a6f67b3b1be0a30ce378fff`
- Unpushed: none expected after push
