# Changelog

## [2.20.0] — 2026-12-28 · Home hero full-bleed + 60-second film

- **Hero background now spans the viewport.** The `::after` landscape and the `::before` glow mesh bleed `100vw` edge to edge (they were clipped to the centred `max-w-5xl` column, leaving a visible seam). Hero block has `min-height: calc(100vh − 3.5rem)` so the backdrop fills the first screen; the Ken Burns drift (28s, 1.06–1.08 scale) is unchanged and still respects `prefers-reduced-motion`.
- **Hero/KPI boundary tidy.** Background ends at the hero edge (was bleeding ~34px behind the KPI strip). KPI cards now sit in a responsive grid (5 / 3 / 2 columns) so all five fit without horizontal clipping.
- **New 60-second film** replaces the 1:54 cut: `public/videos/stranded-film.mp4` (62.7s, 1920×1080, 30 fps, same voice) + new poster. Seven scenes, real ECCC site dot-map, the 40.8 MW → 10,084 ASIC → 3.03 EH/s → ≈674 BTC/yr chain, 10/90 donut labelled *proposed*, source lines on every data scene. Built in `/root/projects/giveabit/video/stranded-v2/` (v1 kept untouched in `stranded-brag/`). Drops the unsupported "$20 Billion USD/yr" figure; "one of the most energy-endowed"; "reported methane" not "vented".
- **v2.19.1** (unpushed batch before this): JSON-LD "portfolio quality", Rosa's funding flags applied (FNCEBF cap, LCEF match, CleanBC/SIF intake notes, "high-confidence" never "verified"), difficulty-implied hashprice, marketing-doc CETA sweep.

## [2.19.0] — 2026-12-28 · One hashprice, one vented label, honest funding

Full before/after record: `docs/CLAIMS-CLEANUP-2026-12-28.md`.

- **Network rate fixed.** `lib/network-rate.ts` no longer scales the 144-block reward by 86400/seconds — 144 blocks IS one day of blocks at the 10-minute target, so the reward is the daily issuance. On 2026-12-28 the old formula overstated the daily rate by ~21% (544.7 vs 451.62 BTC/day). Caption now says so plainly. 18,320 → ~15,000 sats per S21 XP per day at current difficulty.
- **One basis on the hero.** `live-stats.json` `valueModel` now carries `annualBtcNetwork` / `annualRevenueUsdNetwork` (450 BTC/day ÷ difficulty-implied hashrate, read from mempool.space at build) beside the untouched optimistic `annualBtc` (0.0000009). The home KPI "Model revenue" uses the network basis.
- **"CH₄ vented" → "CH₄ reported".** The 1.97M kg/day hero number is total reported methane. Published vented is 196,024 kg/day across 741 sites (1,064 publish a split). New totals in live-stats.json: `ch4VentedKgDay`, `ch4FlaredKgDay`, `sitesWithVented`, `sitesWithFlared`, `sitesWithSplit`; `impact.methaneGwp20` = 80. Tooltip GWP 25× → 28× (100-yr) / 80× (20-yr).
- **Education page reads the live model.** Hard-coded ~2,100 BTC/yr, ~11.5M t and 25× removed; shows network basis beside the optimistic figure. CETA glossary entry corrected; the illustrative case study labelled as a model (no pilot built).
- **"Deploy readiness" → "Portfolio quality".** It is a dataset-quality index, not a readiness count. Renamed on the home badge, dashboard radar, status page and fr/de/es; tooltip states the real formula. e2e smoke updated.
- **Funding: CETA is not a grant programme.** Invented programmes removed from the funding matcher and grant quiz; replaced with ITC, LCEF, ERA, CleanBC, SIF (+ Horizon Europe Cluster 5, Eurostars), each linked to its official page. Grant stack capped at CapEx. CETA swept from FAQ JSON-LD, keywords, partnerships, methodology, home step 04 and the government persona.
- **Testimonials** now read as illustrative perspectives with a disclosure line, not anonymous endorsements.
- **Status page**: the freshness check is now *Dataset recency* (ECCC reporting year 2024), so the page no longer says "Degraded" a week after every deploy.
- **Pilot ladder** (`components/PilotLadder.tsx`) on the home page: published vented (741 sites) → top 10% (6 sites) → first pilot (TransCanada vented split).
- Cleanups: JSON-LD typo "ratusan" → "hundreds"; SMR framed as a later roadmap phase; step 6 10% line says "proposed policy"; the frozen 1.1 ZH/s reference labelled as frozen everywhere it appears.

## [2.18.0] — 2026-11-22 · Live BTC Pegging Across Whole Site, Pitch Terminology & Honesty Overhaul, Marketing Hub 10m Chain Sync, Header Gentle Motion, SEO & Careers/Email Upgrade

- **`/pitch/` Terminology & Honesty Overhaul (`app/pitch/page.tsx`, `lib/pitch-metrics.ts`)**:
  - Replaced truncated `p.name.split(' ')[0]` labels (`"British"`, `"Nova"`, `"New"`, `"Northwest"`, `"Prince"`) in the Canada Site Density grid and Chart.js bar chart with proper province/territory names (`B.C.`, `Nova Scotia`, `New Brunswick`, `Nfld & Lab.`, `N.W.T.`, `P.E.I.`).
  - Mapped raw internal source and generator codes (`landfill_waste`, `man`, `cat3520`, `jenbacher316`, `mobile250`) to full human-readable engineering labels (`Landfill & Municipal Waste`, `MAN 20V35/44G (10.5 MW)`, `Caterpillar G3520H (2.0 MW)`, `INNIO Jenbacher J316 (850 kW)`, `Mobile 250 kW Skid`).
  - Added the honest ECCC split subtitle (`2,588 w/ CH₄ · 675 high-conf`) on the headline Mapped Sites card and added a dedicated **Codified Terminology & Sound Money Lexicon** section defining Sound Money, Sovereign Wealth Fund (10% Flat Royalty), GWP₁₀₀ (28×) vs. GWP₂₀ (80×), Live Network vs. Optimistic Hashprice, Two-SPV Capital Stack, and ECCC Flux Split.
- **Whole-Site Live Bitcoin Market Pegging + Zero-CPU 10-Minute Refresh (`lib/btc-price.ts`, `components/BtcPriceProvider.tsx`, `app/pitch/page.tsx`, `app/dashboard/page.tsx`, `app/provinces/page.tsx`, `app/sites/page.tsx`, `app/compare/page.tsx`, `components/EducationContent.tsx`)**:
  - Upgraded `fetchBtcPrices` to a resilient 3-tier chain (`mempool.space/api/v1/prices` → `CoinGecko` → `blockchain.info/ticker` → last-known `localStorage` cache) so the site never gets stuck on a stale static fallback when a single API rate-limits.
  - Pegged every remaining static `$85,000` revenue/payback calculation on `/pitch` (Bear/Base/Bull sensitivity & Province Opportunity Rank), `/dashboard` (Opportunity Radar & Term Sheet), `/provinces` (`Est. revenue`), `/sites` (`Potential daily USD`), `/compare` (`Daily profit`, `Annual BTC`, `Payback days`), and `/education` (`Stranded Value in Numbers`) to the live Bitcoin market price on every page refresh and every 10 minutes (`600,000ms`), pausing automatically when a browser tab is hidden (`document.visibilityState === 'hidden'`) for zero background CPU usage.
- **Marketing Hub Live Blockchain Sync (`public/Marketing-Hub.html`)**:
  - Added a 6-card Live Blockchain & Portfolio Strip (`Mapped Sites`, `Live BTC USD/CAD (10m sync)`, `Model Rev @ Live BTC`, `10% Sovereign Pension/yr`, `Bitcoin Block Height`, and `16+ Capital Pools`) that fetches live Bitcoin price & block height from `mempool.space` + `/data/live-stats.json` on load and every 10 minutes. Fixed canonical & OG URLs to `/Marketing-Hub.html`.
- **Home Header Background Gentle Motion (`app/globals.css`)**:
  - Added a GPU-composited (`translate3d` + `scale`) 28-second Ken Burns gentle drift (`@keyframes hero-bg-gentle-drift`) on `.hero-mesh::after` (`/images/header-bg.jpg`), automatically disabled under `prefers-reduced-motion: reduce`.
- **Comprehensive SEO & JSON-LD Structured Data (`app/layout.tsx`, `app/ page.tsx`, route layouts)**:
  - Added comprehensive keyword coverage and `FAQPage` + `WebSite` + `Dataset` JSON-LD across **"Sovereign wealth fund"**, **"Sound Money"**, **"Hard Money"**, **"Strategic Bitcoin Reserve"**, **"Canadian Bitcoin Pension Plan"**, **"Methane abatement"**, **"GWP 28x 80x"**, **"Flare gas Bitcoin mining"**, **"Free-market environmentalism"**, **"CETA Horizon Europe grants"**, and **"Nuclear SMR baseload"**, plus a new **Unified National Thesis** section on `/`.
- **Email Correspondence (`hello@giveabit.io` + `kimi@giveabit.io`) & Intelligent Engineering Job Board (`components/CertifiedLeadForm.tsx`, `functions/api/contact.js`, `app/partnerships/page.tsx`, `app/thank-you/page.tsx`)**:
  - Verified Cloudflare MX & Formspree relay (`xpqgopvd`), added `kimi@giveabit.io` as `CONTACT_CC` / `_cc` across the server relay, mailto fallbacks, and copy buttons, and added a 6-role **Careers & Field Engineering Job Board** on `/partnerships` with 1-click role presets in `CertifiedLeadForm`.

## [2.17.0] — 2026-11-22 · Top 25 Public Pitch Upgrades, Map Hover Fix & Full Knowledge Sync

- **Map Hover Popup Fix (`components/Map.tsx`, `app/globals.css`)**: Fixed the hover tooltip disappearing before the user could click `"Click to build it →"`. Added a 340ms hover bridge, `pointer-events: auto` with a `-12px` invisible cursor cushion, and interactive click handlers inside the popup so clicking `"Click to build it →"` or `"Click to expand cluster →"` opens the build panel or expands the cluster immediately.
- **Map Workflow & Clutter Polish (`app/map/page.tsx`, `components/SiteDetailsPanel.tsx`, `components/LayerControls.tsx`, `components/MissionPanel.tsx`)**:
  - Gated `OnboardingTour` so it no longer renders simultaneously with `FirstRunStrip` on initial map load.
  - Enabled the 4-tab cockpit navigation (`Overview · Build · Financials · Evidence`) on the desktop docked `SiteDetailsPanel` as well as mobile sheets.
  - Added a 1-click **"Cluster 15 km around site"** button in the map filter panel and an **Inline QR Code** toggle in `MissionPanel`.
  - Added the **⚛️ Nuclear SMR Corridor** preset to `LayerControls`.
- **Top 5 Sovereign Pension & Policy Upgrades (`lib/pension-model.ts`, `components/SovereignPensionPlan.tsx`)**:
  - Added 6 Sovereign Trust Modes: **Canada National**, **Alberta Heritage Trust**, **BC Prosperity Trust**, **Ontario Municipal & SMR Reserve**, **Saskatchewan Resource Fund**, and **First Nations Sovereign Wealth Trust**.
  - Added the **10% Flat BTC Compact vs. Status-Quo 27% Fiat Tax Regime** comparison bar and **CPP Investments / Norway GPFG** benchmark overlays.
  - Added shareable `#pension=...` URL hash state and a 1-click **Print Whitepaper PDF** handout generator.
- **Top 5 Capture Huts & Engineering BOM Upgrades (`components/CaptureHutSizer.tsx`)**:
  - Added an interactive **Engineering SVG Schematic** (Gas Scrubber → Prime Genset → Capture Hut & Co-Gen).
  - Added **Waste-Heat Co-Generation Sizer** (`MMBtu/hr`, `kWth`, and winter greenhouse acres supported).
  - Added **CH₄ Purity (%) & H₂S (ppm) Gas Composition Sliders** with calorific derate and scrubber media OpEx.
  - Added **Used / Budget vs. Next-Gen ASIC Payback Matrix** and **Vendor RFQ Spec-Sheet Exports (`.MD` / `.CSV`)**.
- **Top 5 Global Capital & Institutional Diligence Upgrades (`components/GlobalCapitalDirectory.tsx`)**:
  - Added the **Interactive Two-SPV Stackable Capital Calculator** (SPV 1 Clean Power Plant vs. SPV 2 ASIC Offtaker).
  - Added **Project Finance DSCR Stress Tester** (computing DSCR and breakeven BTC price for a 1.35× bank covenant) and **Equipment Lease vs. CapEx Purchase Toggle**.
  - Added **1-Click Institutional Data Room Bundle Export (`.MD`)** and `scripts/check-capital-links.mjs` link watchdog.
- **Top 5 Multi-Energy, Sankey, Excel & Knowledge Base Sync**:
  - Added the **Phase 3 Nuclear SMR + Grid Frequency-Response + 143 Remote Community Diesel-Displacement Simulator** on `/verticals`.
  - Added the **Interactive Sankey Energy-to-Sats Flow Diagram** and **Excel-Formula Audit Export (`.TSV`)** in `HowTheMathWorks`.
  - Synced `EducationContent.tsx`, `lib/glossary.ts`, `/compare`, `docs/KIMI-HANDOFF.md`, `LATEST-UPDATE.md`, `STATUS.md`, `docs/SOURCE-OF-TRUTH.md`, `docs/DOCUMENTATION.md`, `.ai_docs/current-status.md`, and MASTER-BRAIN Obsidian records.

## [2.16.0] — 2026-11-22 · Public Pitch Overhaul — 6-Step Math, Capture Huts, Global Capital & 10% Sovereign Pension

- Added `HowTheMathWorks`, `CaptureHutSizer`, `SovereignPensionPlan`, `GlobalCapitalDirectory`, and the Phase 3 Nuclear SMR vertical (`6b7ddec`).

## [2026-11-07] — Docs index and the financing screen

Version stays 2.15.0.

- The visitor docs index is `/docs`. The footer, the sitemap, and `llms.txt` point at it.
- A labelled financing screen is in `docs/FINANCING-SCREEN.md`. It uses the 4 Nov 2026 public-chain window and the machine cards already on the site. It is not a calculator on the site, not a vendor invoice, and not a grant award. Reported methane stays in that screen. The one-site example is published vented gas at TransCanada Pipeline, Ontario, 2024. The expansion example is the biggest 10% of reported methane.
- Pitch and funding sliders are unchanged.

## [2026-11-04] — Current tables and the methane story

Version stays 2.15.0. This note is the data refresh on top of that release.

- Statistics Canada generation and capacity are both the 2025 tables (25-10-0015-01 and 25-10-0022-01), pulled 4 Nov 2026. The map shade list and the province popup show that pull date. Alberta wind is 5,684 MW. Biomass still has no capacity type, so still no payback. Geothermal plants stay 0. Alberta’s 6 MW stays a province total.
- The 2025 Remote Communities Energy Database answered: 207 communities (143 fossil, 32 hydro, 32 already on a provincial grid). 111 have annual megawatt-hours and can be sized. 96 stay unsized. That annual total is not stored as fossil generation.
- Home and dashboard: take the biggest reported-methane sites first (10%, 30%, 80%, or any share). Pick a machine from the existing list. Electricity uses the same Jenbacher 90% daily-average rule. Bitcoin uses the public chain that day. The optimistic 0.0000009 rate is not used on this panel. “Into the air” is only the published vented split.
- Docs index: `/docs`. The living source record is `docs/DATA-SOURCES-RENEWABLES.md`.

## [2.15.0] — 2026-10-23 · One miner card on recorded energy

- A plant or remote pin opens one build card. The hover card is a short teaser, so the old pair of different-sized popups does not stay open.
- The card uses the same ASIC menu as a methane site. The count cannot pass the kilowatts the file supports. Optimistic hashprice stays labelled, with the network-derived rate beside it. Power price starts at the site-wide 0.04 USD/kWh and is editable. Zero is not used. No generator and no carbon credit are added.
- A wind, solar, hydro, or tidal plant uses its file nameplate times that province’s 2025 generation divided by its 2024 capacity. The factor is the province total, not a meter on the plant. If 2025 generation exceeded the 2024 capacity, the build uses the nameplate. Biomass, pumped storage, and other plants are not given a payback, because that capacity factor is not in the table.
- A remote community uses recorded annual fossil generation when the file has it, capped by recorded fossil capacity, otherwise recorded renewable or fossil kilowatts. That is recorded output, not spare power. A fuel price in dollars per litre is shown and is not used as a power price.
- Infrastructure points, province shades, and hydrokinetic polygons stay one map card. The hydrokinetic file does not publish kilowatts, so no miner build is sized there.
- The home line now counts 2,611 methane sites, 1,049 renewable plants, and 276 remote communities. “No grid draw” stays with waste methane.
- On a phone, the install banner hides while the Layers drawer, the Filters drawer, a site card, or an energy card is open, and it returns when they close.
- The Give A Bit wordmark is in the footer again (`public/images/giveabit-logo.png`). The mark and the marketing avatar are restored with it.
- `live-stats.json` now reports version 2.15.0. The methane counts are unchanged: 2,611 sites, 2,588 with reported CH₄, 675 high-confidence. The generator wrote the file. `npm run version` was not run.

## [2.14.0] — 2026-10-23 · Province boundaries and river polygons

- Province shades and the emission, revenue, and renewable choropleths use the 2021 Census cartographic boundaries. Statistics Canada generalized them. Parts under 100 km² are dropped. A rectangle is used only if that file fails to load.
- Hydrokinetic open water (81) and possible water (59) are clickable polygons from the official shapefile. A click names the river and the community. Ice is not painted. The community coordinate is not a second pin. The query service still returns no rings.
- Coastlines and river strokes are drawn a little heavier so the shapes read under the pins. The on-map legend is a short row of names, so it no longer covers the southern provinces.

## [2.13.1] — 2026-10-24 · Southern Alberta, line search, plant-file age

- One preset, Southern Alberta, turns on methane sites, solar plants and solar GHI, and frames the map from the border to just north of Calgary.
- The infrastructure group can be searched by owner or line name. Montana Alberta Tie flies to that official point. The corridor is still not drawn.
- A plant popup shows the plant-file megawatts beside that province’s 2024 Statistics Canada renewable capacity. The plant file is not a current-year census. Alberta’s line includes the 6 MW geothermal that sits in the province total. Geothermal plants stay at 0.
- The layer heading and “Show welcome” are separate buttons. The atlas legend sits above the install banner. On a wide screen the top guidance strip no longer covers the layer panel.

## [2.13.0] — 2026-10-24 · Official energy atlas on the map

- Solar GHI and solar DNI from the live NRCan service paint under the pins. A slider sets how strong the wash is. Wind-speed and geothermal-gradient rasters are not in that service, so they are not invented.
- Hydrokinetic open water (81) and possible water (59) paint from the official map image. The query service returns no polygon rings. Ice is not painted.
- Canada transmission (28), gas pipeline (28) and liquids pipeline (21) records paint as point marks. The file has no corridor, so no line is drawn.
- Renewable generation (2025), renewable capacity (2024) and solar PV potential are province shades in the layer list. PV is the mean annual latitude-tilt value. Towns are not geocoded. Alberta’s 6 MW geothermal stays a province total. The plant row stays at 0.
- The Canada Energy Regulator link sits in the panel. It is projections, not locations.
- `npm run refresh:atlas` rebuilds the point file, the PV province file and the atlas manifest.

## [2.12.4] — 2026-10-02 · Map Layers card, footer hit-areas, welcome card reopen

- The Map Layers card anchors below the sticky navbar (it used to slide up under it and clip its own heading) and now collapses/expands with a chevron so the full map is reachable underneath.
- Footer source links (ECCC Open, NRCan plants) are real 44px targets again — they were inline links in a wrapping paragraph, so on a phone the next line stole the tap band.
- The welcome card is gated behind a `stranded-onboarding-dismissed` flag; once dismissed it never returned. A "Show welcome" button in the Map Layers header clears the flag and remounts the tour.
- Regenerated `public/data/live-stats.json` and `public/status.json` (they still named a Sept 16 build, which was failing the CI docs gate before E2E ever ran).

## [2.12.3] — 2026-10-02 · Map layer ticks show and hide

- Unticking Methane Sites empties the pin source and hides the cluster layers. An idle listener keeps them hidden if the style was busy.
- Heatmap, province colour, satellite and terrain no longer wait for the map's one-time load event. That event has already fired, so the old wait never ran.
- Every layer tick calls the toggle from the label click, so the box and the map stay in step.
- Power grid and internet still filter which methane sites remain. They do not draw power lines or fibre. The note under the list says so.
- Site names show as soon as that box is ticked, including at country zoom.

## [2.12.2] — 2026-10-02 · Map layer ticks actually show and hide

- Unticking Methane Sites now removes the pins. Ticking it puts them back. The box used to change and the map ignored it.
- Satellite, terrain, heatmap and the province colours follow their own boxes. Unticking satellite also leaves the street or dark map underneath, instead of a blank screen.
- Heatmap no longer hides the methane pins. Each box is its own layer.
- The welcome card keeps the orange button on screen. The text in the middle scrolls on its own, including on a phone.

## [2.12.1] — 2026-10-02 · Pins stay visible, Dark map is a real map, welcome card scrolls

- Dark basemap no longer uses the CARTO tile that stamps “API KEY REQUIRED” over the map. Dark is now Esri’s public dark-gray canvas, which needs no key.
- Methane pins stay above satellite, heatmap and province fills, so turning a layer on cannot cover them.
- Energy-overlay dots sit on top of the methane clusters, with a white ring, so a toggled layer is actually visible.
- The “Welcome to the Command Center” card can be scrolled. On a desktop the left column scrolls. On a phone the card scrolls inside itself, so the bottom line and the button are reachable.

## [2.12.0] — 2026-10-02 · Official Canadian energy overlays on the map

- Map layer panel gains **Official energy overlays**. Off by default, so the methane pins are unchanged until a layer is turned on.
- 1,049 Canadian renewable plants (1 MW or more) from NRCan NACEI, split into wind, solar, hydro, biomass, tidal, pumped storage, geothermal and other. Geothermal is in the legend with a count of 0 — the official file has no Canadian geothermal plant at that size. We did not invent one.
- 276 remote communities from the NRCan Remote Communities Energy Database. The 2025 service did not answer; the map uses the 2018 official file and says so. Diesel / oil / gas, hydro microgrid, already-on-a-grid, and unstated are separate toggles.
- Filled dots are plants (dark stroke, so they are not methane score pins). Rings are remote communities. A legend sits in the overlay list. Click or hover a dot for the official fields and the source link.
- Plant reference periods run 2000–August 2017. That is the latest geospatial plant file NRCan publishes. It is not a current-year census. The map footer and the overlay note say so.
- Sources that have no coordinates, or that would cover the whole country, are recorded in `docs/DATA-SOURCES-RENEWABLES.md` and in `public/data/renewable-layers.json`. They are not painted.
- Quarterly refresh: `npm run refresh:renewables` and `.github/workflows/refresh-renewables.yml` (1 Jan / Apr / Jul / Oct).

## [2.11.1] — 2026-10-01 · Fix: dark bar behind the map HUD pill
- **The map HUD had a long dark rectangle stretching past the visible-count pill** on `/map/`. Cause: the jewel-glass rule in `app/globals.css` targets `.map-command-center [class*="hud"]`, which also matched the **full-width outer wrapper** `div.map-top-hud`, not just the inner pill — so the wrapper got a gradient + border + shadow painted across the whole strip.
- **Fix:** reset the wrapper only (`.map-command-center .map-top-hud` and its `:hover` → `background: transparent; border: none; box-shadow: none; backdrop-filter: none`). The inner `.map-top-hud__inner` pill keeps its own solid background, so the count, `/ 2,611 visible`, **Pin proof** badge, geolocate button and BTC ticker are untouched.
- CSS-only: 18 added lines in `app/globals.css`, no markup, component or data changes.

## [2.11.0] — 2026-09-11 · Data refresh to the 2024 GHGRP year + honest recency/flux
- **Data is current** — refreshed from ECCC GHGRP's 2024 reporting year (1,745 sites now on 2024 filings, newest `reference_year` 2024); a site's `last_reported_year` is stored and shown so a 2011 figure is never presented as current
- **Never assert venting/flaring we cannot prove** — the venting/flaring split exists only for facilities that report a fugitive source (oil & gas). Landfill gas is filed under "Waste", so for those sites the flux UI says *no claim* instead of a false "not flaring"; `flux_scope: fugitive | not-applicable` records it
- **Vented vs flared per site** — `ch4_vented_kg_day`, `ch4_flared_kg_day`, `flare_share_pct` from the Emissions-by-Source file, so an "already flaring" site (permits + destruction equipment in place → fastest to deploy) is findable
- **Visible recency & flux filters** — Data recency (2024 / 2023 / 2022 or older) and Flux status (already flaring / venting) filters on map, `/sites` and `/provinces`; per-site badges and honest counts with a coverage caveat
- **Silence is now legible** — the 1,547 sites whose reporting category publishes no venting/flaring split (91 of 111 landfills, incl. Essex-Windsor, Ridge, Walker and Vancouver) carry an explicit **"No venting/flaring split"** chip with a plain-English reason, instead of a blank that a reader could mistake for "this site does not flare"; venting-only sites also get a **"Venting"** chip beside "Currently flaring"
- **Honest counts everywhere** — every flux count states its coverage (`208 of 1,064 sites with a fugitive split`, ~12.2% of total CH₄); `/provinces` says *"N report flaring"*, never a bare *"N flaring"*
- `scripts/refresh-eccc-data.js` re-discovers the download URLs at run time (no rotting hard-coded link), parses the CSVs with the Node stdlib (no new deps), never silently drops a site

## [2.11.0] — 2026-09-11 · Site cockpit: the miner stack explains itself
- **Hover before click** — a pin hover now teaches: name, measured CH₄/day, Stranded Score and *"Gas supports up to 468 miners ≈ $/day"*, computed with the same helpers the cockpit uses (vector pins **and** DOM markers)
- **Click → a cockpit, not a form** — header badges first (data recency `ECCC 2023 · high confidence`, flux when the dataset carries it, "verify this yourself"), then **one big number** (sats/day + $/day), then the miner-stack visual, then the readout strip, then **"How this number is made"** (hashprice used, above/below the network-derived estimate, power-cost assumption, data year)
- **Capacity bar replaces the slider as the primary control** — filled = your miners (blocks drawn to scale, legend always says `1 block = N miners`), amber hatch = *left on the table*; drag it, tap ± (44 px), or type an exact count; a numeric label (`468 / 468 miners · 1,895 kW of 1,895 kW`) means it reads in grayscale
- **Ceiling behaviour** — when the bar is full an inline chip offers `+ Add another <genset>`; adding one raises the ceiling and re-scales the bar (the slider now lives under Advanced)
- **Two modes, human names** — *Fill the gas* (default) and *My build*; the spare-gas figure appears only in *My build* as information, never a scolding
- **Templates as a shelf** — the 5 industry presets + saved templates render as cards with a one-line promise and the **live result at the selected site** (gensets, kW, miners, sats/day); one click applies; own templates tagged `yours`
- **Venting baseline vs your build** — `+$/day net` and `+t CO₂e avoided/yr` next to the big number, with the venting case as the ghost line
- **Send this build to the team** — one obvious next step that opens the certified application with the fleet link, category `Site application` and subject `Stranded Energy — Site application: <site>` pre-filled (the lead form reads `?category=&site=&fleet=` and adds the build link to the email body)
- **Mobile-first** — bottom sheet with drag handle (≤85 vh), sticky thumb-zone bar with ± and the live count, shelf becomes a snap-scroll row, readout collapses to the two numbers that matter with a "show all" expander; every ⓘ tooltip has a tap/focus equivalent
- **Desktop spends the width** — cockpit docked at 480 px (560 px ≥1600 px) beside the map, readouts 4-across, shelf 2–3 cards across, map controls shift clear of the docked panel
- **Accessibility** — the stack control is a focusable `role="slider"` with arrow / PageUp / Home / End keys and an `aria-valuetext` naming the current build; 44 px touch targets; visible focus rings
- **First-run guidance** — dismissible 3-step strip (*Pick a site → See the build → Send it*) plus the ⌘K hint, remembered in guarded localStorage
- `lib/fleet-model.ts` extracts the fleet economics out of the panel (same arithmetic) so the cockpit preview, the readouts and the exports can never disagree; `lib/cockpit.ts` holds the pure presentation helpers (+ 30 new assertions in `scripts/test-helpers.mjs`)

## [2.11.0] — 2026-09-11

### Added — Fleet templates v2 (named, reusable, exportable)
- **Named fleet templates** — save the current miner stack under a name (inline input, no `window.prompt`), listed with Apply + delete; persisted locally in `stranded.fleets.v1`, guarded so a corrupt/stale key never white-screens the page
- **Fleet presets browser** — all 5 `MINER_STACK_PRESETS` visible in the site panel; picking one rescales the genset mix to the selected site's gas
- **Exports carry the fleet block** — bank pack (md/html/json), case study, term sheet and one-pager include the fleet config (gensets, ASIC, miners, kW, gas ceiling, captured vs vented, payback) when a fleet is selected; output is byte-unchanged when none is

## [2.10.0] — 2026-08-11

### Added — Mega upgrade batch (~50 shipped items)
- **Footer** — in-flow (not sticky); fuller **4-column** layout (platform / resources / company-legal / brand); all app routes; suite + donate; giveabit wordmark (`public/images/giveabit-logo.png`); hover color transitions
- **Data quality** — per-site DQ grade A–D + flags (`lib/data-quality`)
- **Score confidence bands** — high/medium/low range around score
- **Monte Carlo ROI** — seeded BTC/uptime/gas shocks (P10/P50/P90)
- **Multi-vertical scores** — mining / heat / H₂ / abatement
- **Gas decline scenarios** — multi-year emission + revenue factor chart
- **CapEx inflation + FX** — USD/CAD scaling controls
- **Debt amortization** — schedule table + CSV export
- **Carbon overlay** — CH₄ → CO₂e value @ carbon price
- **Formula tooltips** — catalog of Score / payback / CO₂e formulas
- **Saved map views** — named filter snapshots in map panel
- **Visible site list** — cluster-style drawer for filtered sites
- **Dashboard** — portfolio rollup, province leaderboard, KPI tile picker, print one-pager, weekly digest.md, term sheet sketch
- **Pitch** — speaker notes panel (present mode)
- **Funding** — term sheet + CapEx/FX + amortization tools
- **Site details** — case study export (md/html), all model panels above
- **PWA install prompt** + **stale data banner** + **density toggle** (comfy/compact)
- **Suite footer links** (GiveAbit / Satohash / HQ)
- **Onboarding checklist** on home
- **Command palette** tools & calculators section
- **API docs** — compare param + changelog/llms endpoints
- Unit tests for new pure helpers

## [2.9.0] — 2026-07-15

### Added — Megabatch upgrades #526–625 (100 items across 4 waves)
- **Wave 1 (526–550):** status health checks, provinces revenue table, global KPIs, map share URL, benchmarks top sites
- **Wave 2 (551–575):** sites fuzzy+revenue sort, compare CSV export, bookmarks export, funding capture widget, open-data downloads
- **Wave 3 (576–600):** HomeKpiStrip, education sticky nav, methodology/about live banners, changelog accordion, verticals tiers
- **Wave 4 (601–625):** dashboard i18n ×4 langs, skip-to-main, markPageReady, SwUpdateToast version, PWA v13
- **30 E2E tests** all passing; `docs/UPGRADES-526-625.md` master index

## [2.8.4] — 2026-07-15

### Added (upgrades #601–625 — i18n, a11y, perf, PWA polish)
- **Dashboard i18n** — `dashboardOpportunityRadar*` + `dashboardCapture*` keys × EN/FR/DE/ES; wired in `DashboardOpportunityRadar` and `DashboardCaptureSlider`
- **`statusHealthy`** + **`skipToMain`** i18n keys; skip-to-main link as first focusable element in `Nav`
- **Skip-link CSS** — `.skip-link` focus ring + `.sr-only-focusable` utility in `globals.css`
- **`markPageReady`** helper in `lib/performance.ts`; called from dashboard + pitch on stats load
- **CoinGecko preconnect** in `app/layout.tsx` for live BTC fetch
- **SwUpdateToast** — shows version from `live-stats.json` when available
- **Privacy** — last updated line from `package.json` version
- E2E smoke tests for `/funding`, `/bookmarks`, `/partnerships`
- `verify-pipeline.sh` — `dist/dashboard.html` check
- **PWA `stranded-v12`** (cache bump reaffirmed)
- `docs/UPGRADES-601-625.md` + `docs/UPGRADES-526-625.md` master index

## [2.8.3] — 2026-07-15

### Added (marketing pages batch 3, upgrades 576–600)
- **HomeKpiStrip** — compact live KPI bar below hero (sites, emissions, readiness, revenue, CO₂e)
- **Home deploy readiness badge** — mini gauge from `dashboard-metrics`, links to `/dashboard`
- **Featured sites** — emission compact format (`12.4K kg/day`) on home cards
- **WebSite JSON-LD** — enriched with live-stats site count, avg score, deploy readiness
- **Education** — sticky section nav jump links; hero links top site from `live-stats.json`
- **About** — version + build from `live-stats` / `status.json`; changelog link
- **Methodology** — live avg score + site count banner
- **Roadmap** — v2.8.x shipped section; v2.9 backlog
- **Changelog** — accordion sections parsed dynamically from CHANGELOG.md
- **Verticals** — methane emission tier counts; province proxy cards for beta verticals
- `lib/home-metrics.ts` helpers; E2E home dashboard link + education nav tests
- `docs/UPGRADES-576-600.md`; **PWA `stranded-v12`**

## [2.8.2] — 2026-07-15

### Added (satellite pages batch #551–575)
- **Sites:** province revenue hint from live-stats; sort by revenue; sticky table header; `data-testid="sites-search"`
- **Compare:** daily profit winner highlight; export compare CSV; map links for all slots + open-all on map
- **Bookmarks:** bulk open on map; `exportBookmarksCsv`; empty state CTA to map
- **Funding:** live model revenue @ live BTC; capture rate mini widget from live-stats
- **Partnerships:** live site count hero stat from live-stats
- **Site panel:** View on compare link (`/compare?a=id`)
- **Open data:** direct download links with approximate file sizes for GeoJSON + live-stats
- `lib/compare-export.ts`, `lib/bookmarks-export.ts`
- E2E: sites search visible; compare params + profit row
- `test:helpers` compare/bookmarks export cases
- `docs/UPGRADES-551-575.md`

## [2.8.1] — 2026-07-15

### Added (platform health + cross-page polish batch #526–550)
- **`lib/status-health.ts`** — aggregate health checks (live-stats fetch, GeoJSON size, version match, freshness)
- **Status page** — dashboard/pitch quick links, province count, deployment readiness score, health check panel
- **Provinces page** — live-stats `emissionKgDay` + `estRevenueUsd` table; deep links to `/map?province=`
- **Global page** — 4 KPI cards from live-stats (sites, provinces, methane, revenue)
- **Benchmarks** — topSites comparison table wired from live-stats
- **Print province** — ECCC reporting year badge in header from live-stats
- **Nav** — subtle live dot on dashboard link when active
- **Footer** — Dashboard + Pitch in Explore column
- **MapToolbar** — share map URL button via `buildMapShareUrl`; `data-testid="map-site-count"` on HUD
- E2E status + provinces page tests; `test:helpers` status-health cases
- `docs/UPGRADES-526-550.md` (25 upgrades)

## [2.8.0] — 2026-07-15

### Added (dashboard command center elite batch)
- **DashboardLiveTicker** — scrolling KPI strip (sites, emissions, BTC, revenue)
- **DashboardCaptureSlider** — mini 1–100% portfolio capture simulator at live BTC
- **DashboardEmissionTiers** + **DashboardSourceMix** — visual tier and source breakdowns
- **Dashboard hero** full-bleed layout, export live-stats JSON, score badges on top sites
- **Emission Tier Leaders** replaces simulated Top Movers; compare link for top 2 sites
- Quick Actions: Sites, Compare, Education with icons
- Dashboard CSS (`.dashboard-hero`, `.dashboard-ticker`, `.dashboard-panel`)
- E2E dashboard Opportunity Radar test; `test:helpers` dashboard-metrics cases
- `docs/UPGRADES-476-525.md` (50 dashboard upgrades)
- **PWA `stranded-v11`**

## [2.7.0] — 2026-07-15

### Added (top-50 autonomous batch)
- **live-stats** per-province `emissionKgDay`, `ch4TonnesYear`, `estRevenueUsd`
- **Map:** revenue choropleth toggle; cluster expand on click; unclustered pin → site panel; score-tier cluster colors
- **Map URL:** `?compare=id1,id2,id3` sync; compare tray link to `/compare`
- **Sites:** fuzzy `searchSites`; full CSV export
- **Compare:** ROI rows (daily profit, annual BTC, payback)
- **Pitch:** province map deep links; present/embed auto-advance; Nostr share
- **API docs** expanded; **PWA v10**; home prefetch; **high-contrast theme**
- Toolbar **keyboard help** button; `docs/UPGRADES-426-475.md`

## [2.6.5] — 2026-07-15

### Added
- **Pitch deck elite redesign** — fixed stat card overflow with responsive compact values, icons, and 2→3→6 column grid
- **Portfolio Capture Simulator** — interactive 1–100% deployment slider with live CO₂e, BTC, revenue, and generator kW
- **Province Opportunity Rank** — top provinces by modeled annual revenue share
- **Score distribution** panel on pitch (reuses `ScoreHistogram`)
- **Present Mode** + **Copy pitch link** CTAs; live metrics ticker strip; hero mesh gradient

### Fixed
- Stat cards no longer bleed text outside borders on tablet/mobile breakpoints

## [2.6.4] — 2026-07-15

### Fixed
- **Empty black bar on map** — hide desktop right column when no site/mission/compare content; remove solid `--bg-dark` scroll-shadow bands that painted a ghost horizontal strip beside zoom controls

## [2.6.3] — 2026-07-15

### Fixed
- Quick Tour card nudged up (stacked column padding + mobile safe-area bottom)
- Removed fullscreen toggle from map right column
- Global site footer hidden on `/map` — only map ECCC footer strip remains
- Mobile map: `100dvh` height, no main padding bleed, status/layer/FAB constrained to viewport

## [2.6.2] — 2026-07-15

### Fixed
- **Missing map pins** — sites sync now waits for `mapLoaded`; cluster source primed on style load
- **Black basemap** — default restored to **Light** (OpenStreetMap white map); Dark optional in layers
- **Top-right overlap** — zoom controls pinned `right: 1rem`; ECCC badge moved to left side
- **Bottom cutoff** — footer/status/layer stack spacing (`--map-safe-bottom`, `--map-footer-offset`); right column scrollable with safe max-height

## [2.6.1] — 2026-07-15

### Added (upgrades 351–425, map polish + QA pack)
- **351–370** — Map command center CSS polish: vignette, glass nav/scale, toolbar pill, HUD wrap, filter glow, chip animations, layer stack, status/footer typography
- **371–390** — `MapToolbar`, `MapHud`, `EcccFreshnessBadge`, `MapEmptyState`, `FilterPanelHeader`; `format-number`; split loading overlays; compare CTA; `lib/map-csp.ts`
- **391–410** — **365 i18n keys** × EN/FR/DE/ES; `printEcccLine`; PWA `stranded-v9`; aria/testid audits; TS merge fixes
- **411–425** — E2E map canvas + overlay clear + ECCC badge layout; `test:helpers` CSP/format-number cases; `UPGRADES-351-425.md`; handoff pack

### Fixed
- **Map not showing** — CSP allows CARTO dark tiles + MapLibre glyphs; full-bleed `map-stage` wrapper
- **Loading overlay** — map tiles visible while sites dataset loads separately
- **ECCC badge overlap** — repositioned clear of MapLibre zoom controls
- Map page `map-stage` closing tag + duplicate import merge fixes

## [2.6.0] — 2026-07-15

### Fixed (map layout)
- **Filters + Quick Tour overlap** — stacked left column with `gap-4`; filter panel capped height so tour sits below with tidy buffer
- **Emissions dual-range slider** — thumbs/track inset so handles stay inside the filter card (no bleed onto map)

### Added (upgrades 301–350, map command center elite)
- **301–315** — Filter badge, collapse/expand, emission presets, province/source bulk actions, chip summary, sticky header, custom scrollbar, fit-to-results, mission-only toggle, log-scale slider, score custom indicator
- **316–332** — Map bookmarks, view history, fit bounds, north arrow, style switcher, site labels, province highlight, heat legend, minimap pan, performance mode, WebGL fallback, screenshot/print export, coordinate copy, radius slider, cluster tooltips, loading skeleton
- **333–342** — Keyboard shortcuts (E/L/[/Esc), mobile filter drawer + swipe, bottom sheet peek, full URL filter sync, recent presets, preset delete, mission ring toggle
- **343–350** — MapStatsBar, province mini bars, site density indicator, map SEO meta, aria-live filter announcements, focus trap, reduced-motion map, `UPGRADES-301-350.md`
- PWA cache `stranded-v8` · **333 i18n keys** × EN/FR/DE/ES · **16 E2E tests**

## [2.5.1] — 2026-07-15

### Fixed (crash hardening)
- **ErrorBoundary** on all pages — isolated failures no longer white-screen the whole app
- Safe **localStorage JSON.parse** in command palette + mission portfolio loaders
- Map **choropleth/heatmap/minimap** wrapped in try/catch (duplicate layer races)
- Education quiz **markEduSection** moved out of render path
- Pitch **Chart.js** pinned CDN URL with onerror fallback
- **trailingSlash: true** + `_redirects` for reliable Cloudflare Pages client navigation
- PWA cache `stranded-v7`

## [2.5.0] — 2026-07-15

### Added (upgrades 276–300, round 6 elite release)
- **276** — i18n expansion to **241 keys** × EN/FR/DE/ES (education intro, pitch CTAs, map controls, errors, onboarding, SW toast)
- **277** — `HtmlLangSync` — `document.documentElement.lang` follows locale
- **278** — Pitch page wired to i18n (hero, stats, charts, CTAs)
- **279** — Map command center labels + toasts i18n; geolocate HUD button
- **280** — Education top 20 section headings i18n
- **281** — `meta theme-color` #243447 in root layout
- **282** — Apple touch icon link tags (`/logo.png`)
- **283** — Home hero prefetch `/map` + `/pitch`
- **284** — PWA cache `stranded-v6`; SW update toast with version + refresh action
- **285** — Non-hero home flywheel image `loading="lazy"`
- **286** — Map dynamic import verified (`ssr: false` on `/map`)
- **287** — `lib/performance.ts` navigation timing marks stub
- **288–290** — E2E: onboarding tour dismiss, geolocate button, recent sites in palette
- **291** — `test:helpers` cases: `scorePercentile`, `site-search`, `mission-templates`
- **292–300** — `UPGRADES-201-300.md`, roadmap round 6, diligence v2.5.0, handoff pack

### New libs
- `lib/site-search.ts` — ranked site search + presets
- `lib/mission-templates.ts` — elite/regional mission templates
- `components/OnboardingTour.tsx` — first-visit map tour (dismissible)

## [2.4.0] — 2026-07-15

### Added (upgrades 151–200, round 5)
- **151–175** — Compare page, province print one-pager, map URL radius, local analytics categories, province codes, bookmark tags, native MapLibre clusters
- **176** — Funding grant matcher quiz (5 questions, localStorage result)
- **177** — Partnerships miner contact CTA block
- **178** — About page contribution / how-to-help section
- **179** — Bookmarks export/import JSON (v2 with tags)
- **180** — Mission portfolio timeline CSV export (halving-adjusted)
- **181** — Score sparkline in site panel (last 7 visits, localStorage)
- **182** — Map emission choropleth by province layer
- **183** — Dashboard top movers section (simulated % labels)
- **184** — Education halving timeline interactive slider
- **185** — Design token contrast fixes (`lib/design-tokens.ts`, `globals.css`)
- **186** — Lazy-loaded Education charts (`EducationCharts` dynamic import)
- **187** — `og:meta` via layout metadata on routes missing Open Graph
- **188** — robots.txt sitemap reference verified (`https://stranded.giveabit.io/sitemap.xml`)
- **189** — Offline indicator shows PWA cache version (`stranded-v5`)
- **190** — Filter preset share via URL hash (`/map#preset=…`)
- **191** — Site watch alerts toast on score/emission threshold
- **192** — Tadbuy ad hook placeholder on site panel
- **193** — Sherpacarta legal template link on pitch page
- **194** — E2E test for `/compare` page
- **195** — E2E test for province print page
- **196** — `docs/UPGRADES-151-200.md` master list
- **197–200** — Roadmap, diligence v2.4.0, Kimi handoff, SOURCE-OF-TRUTH bump

## [2.3.5] — 2026-07-09

### Fixed
- Language menu opens **downward** under the nav (was `bottom-full` → flew off the top of the screen)
- Click-to-toggle + outside click / Escape (works on mobile; no hover trap)
- Default / invalid locale hard-resets to **English**; EN listed first and clearly selectable

## [2.3.4] — 2026-07-09

### Added (P2)
- Glossary hover tips on methodology (`GlossaryTip`)
- Nav labels follow language toggle (EN/FR/DE/ES expanded strings)
- Sites browser: source-type + min-score filters; bulk mission already in P0
- E2E: privacy/roadmap/open-data, methodology, sites filters

## [2.3.3] — 2026-07-09

### Fixed / Enhanced (P1)
- Map deep links: `?province=` alias, robust `site`/`mission` restore, toast on missing site
- Local **watch-site** banner on map open when score ≥ threshold
- Light theme: broader glass/input/panel contrast fixes
- Hook lint cleanups (CommandPalette recent save, SiteDetails site deps, Map terrain note)
- Footer version reads live-stats

## [2.3.2] — 2026-07-09

### Fixed (P0)
- Map grid/internet layers + command palette “Near Grid” use Score v3 **inferred** grid distance / connectivity
- Education + sites **Add to mission** writes real local portfolio (`addSitesToMission`)
- Certified lead form honesty: local-only save, export JSON, email draft (no fake “we’ll respond”)
- Replaced remaining education/site `alert()` with Sonner toasts

## [2.3.1] — 2026-07-09

### Fixed
- **Sensitivity tornado** — index now uses `annualRevenueUsd + carbonRevenueUsd` so Network difficulty (and all levers) produce non-zero swing; previously power+carbon-only made difficulty a no-op

## [2.3.0] — 2026-07-09

### Added (client-only power batch)
- **Score explainability** — factor breakdown (emission, proximity, infra, confidence, source, recency) with inferred flags
- **Bank packs** — CSV / Excel TSV / Markdown / HTML print / JSON for site + mission
- **Peer sites** + emission-similarity helpers
- **Sensitivity tornado** (BTC, derate, difficulty, carbon)
- Map **Score v3 legend** + tier quick filters (All / Med+ / High+ / Elite)
- Pages: `/privacy`, `/roadmap`, `/open-data`
- Glossary lib; footer links; `npm run test:helpers` (real shipped modules via tsx)

## [2.2.2] — 2026-07-09

### Fixed
- **Score tier UI alignment** — all badges/markers now use Score v3 thresholds (elite ≥85, high ≥65, medium ≥45, low &lt;45) via shared `scoreTierClass` / `scoreTierColor`
- Home featured scores, sites browser, command palette, and map markers no longer used legacy cutoffs (72 / 78 / 62)
- Status page shows live version, site count, avg score, and high-score count from `/status.json` + `live-stats.json`

### Enhanced
- Homepage stats pull from live-stats (site count, 13 provinces, avg score, sites ≥80)
- 5% impact calculator uses live impact totals when available
- Methodology page documents score tier color legend
- Command palette presets: Elite (≥85) and High (≥65)

## [2.2.1] — 2026-07-07

### Fixed
- **Stranded Score™ v3** — ECCC data lacks `distance_to_grid_km` and `internet_type`; v2 penalized all 2,611 sites with worst-case defaults (max score ~78, zero sites ≥80). v3 infers proxies from source type, province, emission tier, confidence, and reporting year. Distribution: avg ~60, 108 sites ≥80, 32 elite ≥85.
- Shared scoring module (`lib/scoring-shared.cjs`) keeps app, live-stats, and validation in sync
- Updated methodology and education copy to document v3 formula

## [2.2.0] — 2026-07-03

### Added (upgrades 101–150)
- Emission heatmap layer on map
- IndexedDB offline cache for GeoJSON dataset
- Filter preset save/load UI on map
- Education quiz share, progress tracker, genset comparison table
- Pages: `/bookmarks`, `/methodology`, `/about`, `/global`, `/benchmarks`
- KML + filtered GeoJSON export from map
- Multi-year halving-adjusted ROI projection chart
- Portfolio named profiles, site watch alerts (localStorage)
- Tadbuy/Sherpacarta integration hooks on site panel
- Keyboard shortcuts help (`?`), offline indicator, PWA v3 cache
- Command palette bookmarks + expanded routes
- Dashboard 60s auto-refresh, monthly refresh agent script
- Design tokens lib, local analytics stub

## [2.1.0] — 2026-07-03

### Added (upgrades 51–100)
- Dashboard, provinces, changelog, status, API docs pages
- Bookmarks lib, map URL state, mobile nav, theme toggle
- BTC sensitivity slider on pitch, sitemap, robots.txt

## [2.0.0] — 2026-07-03

### Added (upgrades 1–50)
- Scoring v2, pitch charts, PWA, advanced ROI, verticals/funding/partnerships