# 📱 Stranded /map — fix #1 of 3: the layers panel gets a phone form

**Date:** 2026-09-17 · **Author:** Mimi (Creative Director) · **Task:** t_0b9e6cb1
**Repairs finding F1** of `STRANDED-MAP-MOBILE-AUDIT-2026-09-16.md` (ranked #1: *"the layers panel covers 44% of the map and eats every tap under it"*).
**Status:** SHIPPED — commit `526a3bb` (+ `dcebbb1` test/docs), deployed and verified live.

---

## What changed

| | Before | After |
|---|---|---|
| ≥1280px (desktop) | floating corner panel | **unchanged** — same panel, same place, 27 controls |
| ≤1279px (phone/tablet) | floating panel, 192 × 950 px anchored bottom-right: **44% of the map stage**, 49% of its width, owning **33% of every tap** on the stage and blocking the drag | **"Layers" button beside "Filters"** (top-left, 44 px) opening the **same drawer the Filters panel uses**. The panel is `display:none`; the map is bare |

Reproduced exactly the pattern that already worked on this page — *"implement it the way the Filters drawer already works"* — rather than inventing a second one:

- `components/MobileFilterDrawer.tsx` — the one drawer, now generic (`title` / `icon` / `accentClass` / `closeLabel` / `testId` props). Filters keeps its orange funnel; Layers gets the teal layers glyph, matching the panel's own teal border.
- `app/map/page.tsx` — the mission-ring toggle, the choropleth switch and every `LayerControls` control are defined **once** (`layerQuickToggles` / `layerControls`) and rendered into *both* shells, so the two homes can never drift apart. Closes on backdrop tap, ✕, Escape, or the page's `closeAllPanels`.
- `app/globals.css` — `.map-layer-stack` is `hidden xl:flex`; the dead phone styling for it is gone; the coarse-pointer ≥44 px floor now reaches the drawer's rows/pills (the `.map-layer-stack` rules never could).
- `lib/i18n.ts` — `mapLayersLive` / `mapCloseLayers` in all four locales.

Nothing else was touched: no map data, no pin contents, no proof-per-pin surface (the serialised proof card's work), no other lane's wording.

## How it was proven (live, not local)

`node scripts/verify-mobile-layers-drawer.mjs https://stranded.giveabit.io --live --strict-console`
Playwright + real CDP touch events, fresh contexts, iPhone UA / `isMobile` / `hasTouch` (coarse pointer), service worker live, cache-busted. **All green; zero console errors at 360/390/430.**

| Acceptance | Measurement |
|---|---|
| At 390px the floating panel is gone | `.map-layer-stack` computed `display: none` at 360/390/430; `display: flex` at 1440 |
| …and nothing else took its place | 25 points sampled across the panel's old footprint (x∈[186,378], y∈[0,755]): **20 map canvas, 5 the pre-existing top toolbar pill, 0 unclassified**. `elementFromPoint(195,450)` = the map canvas |
| A pin under the old panel is tappable | Pin located by **projection from the app's own coordinate readout** (two taps → px-per-degree → project G12350): lands on **(195, 450)** — the audit's own pixel. **One touch tap opens the site card** (Mission Landfill, `?site=G12350`). Before: 0 maplibre click events, no card. Then moved to (300,450) — deep inside the footprint — and tapped again: card opens |
| The map pans under where it floated | 120 px drag starting at (300,520), inside the footprint: centre lng **−123.07961 → −122.50576** (drag start owned by the map canvas) |
| The drawer shows the same controls, not covering the map | **26 controls, 26 reachable**, scrollable, surface **320 px of 390**; mission ring + choropleth + style switcher + presets + every layer row + Performance mode present; toggling a layer inside it flips the layer |
| 360/390/430 + desktop | no horizontal overflow at any width; desktop panel still `display:flex` with 27 controls |
| Hard refresh past the service worker | `--live` runs with the real service worker active and a cache-busting param, so a stale cached page would fail the `mobile-layers-btn` check |

Deploy identity is commit-checked, not clock-checked: `https://stranded.giveabit.io/data/live-stats.json` → `commit` = the pushed sha (`526a3bb`, then `dcebbb1`), and the repo's own *"Stranded — verify live deploy"* workflow went green on both.

## Still open (not this card)

- **F13** — the first-visit quick tour (z-75) and the getting-started strip still sit over the map on a first visit. Measured again during this run (tour 320 × 376 at y=376, strip 367 × 231 at y=309) — unchanged, and it is a different card.
- **F1b** — the on-screen zoom buttons are still painted under the top HUD.
- The layer-style pills wrap onto three lines in the 320 px drawer (they do in the desktop panel too). A phone-specific two-column layer list would cut the scrolling — a taste/polish idea, not a defect, and deliberately not done here to keep one pattern for both shells.

## Evidence index — `docs/evidence/layers-drawer-2026-09-17/`

| File | What it shows |
|---|---|
| `VERIFY-live-production.json` | the full live run (every measurement above, machine-readable) |
| `VERIFY-local-390.json` | the same suite against the local production build |
| `390-map-bare-after-fix.png` | 390px: the right side of the map with no panel on it, "Filters" + "Map Layers" top-left |
| `390-pin-tapped-where-panel-was.png` | the pin tapped at (300,450) — where the panel used to float — and the Mission Landfill card it opened |
| `390-layers-drawer-open.png` | the Layers drawer: same controls, same drawer as Filters |
| `desktop-1440-panel-unchanged.png` | desktop parity |
| the suite itself | `scripts/verify-mobile-layers-drawer.mjs` @ `dcebbb1` (re-runnable: `node scripts/verify-mobile-layers-drawer.mjs <url> [--live] [--strict-console]`) |

*Mimi · 2026-09-17 · fix card t_0b9e6cb1, serialised 1 of 3.*
