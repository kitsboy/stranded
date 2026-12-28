# 📱 Stranded /map — mobile audit (360 / 390 / 430 px)

**Date:** 2026-09-16 · **Author:** Mimi (Creative Director) · **Task:** t_050344bd
**Scope:** `https://stranded.giveabit.io/map/?site=G12350` + the routes it leads into
**Status:** AUDIT ONLY — nothing was changed. Repairs are a separate card, scoped per fix.

---

## 1. If you read nothing else (Cam's page, phone edition)

The desktop page is good. On a phone the same page has **one structural problem that explains
most of what you are seeing**, plus a second one about waiting:

> **A. The layers panel (the "SCORE V3 / Satellite imagery / performance mode" box) floats on top
> of the map and covers 44% of it — 49% of the width, 89% of the height. It also swallows the
> taps and the drags.** So when you tap a pin that sits under it, nothing happens — not a "wrong
> site", nothing; and you cannot pan the map from that half of the screen either. The page even
> opens your link with the site centred *underneath that panel*, so the very pin your link is about
> cannot be tapped. 22 of the panel's own 28 controls are also unreachable (covered by the
> HUD/toolbar), its top 195 px are off the top of the screen, and the visible zoom buttons are
> painted under the HUD (pinch and double-tap still work).
>
> **B. A shared link takes 10–37 seconds before the site appears.** `load` is done in 0.3–0.9 s and
> the data file is only 201 KB — the wait is the phone's processor chewing through the 2,611-site
> dataset, not the network. On a phone profile it was **28 s**; with a *faster* connection it was
> **37 s** (proof that it is the CPU, not the download). The whole time the only signal is a small
> chip: *Loading site G12350…*.

Everything else is real but smaller: pins are 25×25 px targets (guideline is 44), a missed tap
copies coordinates to your clipboard, the phone's Back button leaves the map instead of closing
the site card, and 81% of the text on the page is 11–12 px.

### If we only fix three things
1. **Give the layers panel a phone form** (a "Layers" button + drawer, exactly like Filters) and
   stop it floating over the map. → *biggest single win, ~half a day.*
2. **Open the deep-linked site first, from its own record** — show the card in ~1 s and let the
   full dataset finish loading behind it. → *~half a day.*
3. **Make pins tappable, and stop the accidental copy** — an invisible 44 px hit circle per pin,
   and coordinates copied only from the explicit copy control, never by tapping the map. →
   *~2 hours, both together.*

Nothing here needs the map's data, the pin contents, or the proof-per-pin work touched.

---

## 2. How this was measured (so anyone can re-run or challenge it)

| | |
|---|---|
| Target | live production `stranded.giveabit.io` (Cloudflare Pages build), Cloudflare service worker `stranded-v14` |
| Browser | Playwright 1.61.1 / headless Chromium, iPhone UA, `isMobile: true`, `hasTouch: true` (so all `@media (pointer: coarse)` rules apply), deviceScaleFactor 2 |
| Viewports | 360×844, 390×844, 430×844, each with a **fresh browser context** (no cookies, no localStorage, no stale SW) |
| Freshness | every measurement is a cold first visit; one extra run measured warm SW reloads (13–18 s, data identical to network → no staleness) |
| Touch | real CDP touch events (`Input.dispatchTouchEvent`), i.e. touchStart/touchMove/touchEnd — never synthetic mouse clicks |
| Measurements | `getBoundingClientRect`, `elementFromPoint` (occlusion), maplibre's own `queryRenderedFeatures` (the identical call the app's click handler makes), `PerformanceObserver` (FCP/LCP/CLS/long tasks), CDP `Emulation.setCPUThrottlingRate` 4× + `Network.emulateNetworkConditions` |
| Deep link probe | the site's coordinates come from the app's own `public/data/stranded-sites.geojson` (`ghgrp_id: G12350` → Mission Landfill, `[-122.33839, 49.22849]`), projected with the app's own maplibre instance (reached by walking the React fiber tree — read-only, no app changes) |
| Raw evidence | `docs/evidence/map-mobile-audit-2026-09-16/` (screenshots + `RAW-MEASUREMENTS.md` with the full logs) |

**Not a physical device.** Emulated touch + coarse-pointer CSS is faithful for layout, hit-testing
and occlusion, but this cannot see iOS's dynamic browser toolbar, real pinch gestures, or iOS's
own focus-zoom (finding 9 is derived from the documented iOS rule *"zoom on focus when the input's
font-size < 16 px"*, not reproduced). Perf numbers are order-of-magnitude, not a Lighthouse score.

---

## 3. The findings (route · viewport · symptom · evidence · class · recommendation)

Class: **FIXABLE (S/M)** = keep the pattern, fix it · **REPLACEABLE** = the pattern itself should go.

### F1 — 🔴 The layers panel covers half the map and eats every tap under it
*Route `/map/` (any) · all three widths · REPLACEABLE on phones (FIXABLE: hide below xl)*

- Measured at 390 px: `.map-layer-stack` = **192 × 950 px at x=186, y=−195** inside a 390×788 map
  stage. The part inside the stage is 192 × 698 px = **44% of the stage area, 49% of its width,
  89% of its height**. Same shape at 360 (x=156) and 430 (x=226) — 192 px wide because that is its
  content width, so on a narrower phone it simply owns more of the screen.
- **Tap ownership grid** over the stage (1,292 sample points, 10 px × 20 px steps): layers panel
  **421 (33%)**, map canvas 371 (29%), other chrome 500 (38%).
- **The deep-linked pin is under it.** The link's site projects to page **(195, 450)**;
  `elementFromPoint(195,450)` = the panel (`div.bg-[#1e293b]/95` inside `.map-layer-panel-unified`).
  Tapping there → **0 maplibre click events, no site card**. Control: pan the *same pin* to
  page (60, 450) → `elementFromPoint` = map canvas → tap → **1 maplibre click, feature returned =
  “Mission Landfill”, site card opens**. So the map logic works; the touch surface is what fails.
- **The panel is also unusable itself**: of its **28 controls**, 1 is entirely off-screen
  (“Mission rings ON” at y=−98), **22 are in view but painted over** by higher-z chrome (top stack
  z-70, status bar z-60, FAB z-78), and only **5 respond** (Terrain, Site labels, Performance mode
  and their checkboxes). Because it is bottom-anchored with no max-height and no scroll, its
  950 px grow past the 788 px stage — the top 195 px (score legend + first rows) can never be seen.
- There is **no on-screen way to hide it**: the only toggle is the keyboard shortcut `L`
  (`app/map/page.tsx:968`), plus Escape via `closeAllPanels`.
- **It also blocks panning.** A 120 px single-finger drag from x=100 (bare map) pans the map
  (centre lng −95.50 → −104.68); *the same drag from x=300 does not move the map at all*.
- **Recommendation:** REPLACE the floating panel on phones. Reuse the pattern that already works
  on this page: a **“Layers” button next to “Filters”** (both 84×44, top-left) opening the same
  controls in the side drawer. Cheaper alternative if we want it today: render the layer stack at
  `min-width: 1280px` only (`hidden xl:flex`) and keep the layer controls inside the Filters drawer
  (they are already there — `MapFiltersPanel` receives `onToggleGridLayer`). Effort: **M** (replace)
  / **S** (hide-only).

### F1b — 🟠 The on-screen zoom buttons are 44×44 but unreachable
*Route `/map/` · 390 px · FIXABLE (S)*

- The three maplibre controls (zoom in, zoom out, compass) each measure **44 × 44 px** — the size
  is right — but all three fail `elementFromPoint` at their own centre: zoom-in/zoom-out are painted
  **under the top HUD** (`.maplibregl-ctrl-top-right` has z-index 2, the HUD stack z-70) and the
  compass under the toolbar pill. On a phone they are decoration: the user taps a visible button and
  hits the HUD.
- The map is still zoomable — **double-tap** (measured 3.2 → 4.2) and **two-finger pinch**
  (4.2 → 6.07) both work — so this is a "looks broken" defect rather than a lost capability.
- **Recommendation:** move the control group below the HUD stack (or into the toolbar pill, which is
  where the working map buttons already are), or hide it on coarse pointers since pinch/double-tap
  covers it. Effort: **S**.

### F2 — 🔴 A shared link takes 10–37 s before the named site appears
*Route `/map/?site=G12350` · 390 px · FIXABLE (M)*

- Three cold loads, unthrottled desktop CPU, on a fast host: site card visible at **15,849 / 9,822 /
  13,979 ms**, while the `load` event fired at 862 / 676 / 331 ms and
  `stranded-sites.geojson` (201 KB transferred, 2.85 MB raw) took 277–448 ms. Every other resource
  was < 700 ms.
- Phone profile (4× CPU + Slow 4G 1.6 Mbps/150 ms): card at **28,294 ms**, FCP 1,624 ms, LCP 5,160 ms,
  CLS 0.123, **34 long tasks totalling 23,022 ms** of blocked main thread, 622 KB transferred.
- **CPU-bound, not network-bound:** with a 10 Mbps / 20 ms link (fast-network control, same 4× CPU),
  the card appeared *later*: **36,767 ms**.
- Service worker makes no difference: cold 16.1 s vs warm reloads 18.0 s / 13.2 s, and the cached
  dataset is byte-identical to the live one (`generated 2026-09-11`, 2,611 features) — no staleness.
- During the whole wait the only feedback is the chip `Loading site G12350…`
  (`data-testid="map-deeplink-loading"`, no percentage). The map canvas is already up at 3 s
  (`shots/390-perf-3s.png`) — the *map* is ready, the *site card* is not.
- **Recommendation:** on a deep link, open the card from the single site's own record as soon as it
  resolves (a per-site JSON or a width-limited slice), and let the portfolio load behind it; also
  show the load percentage in the chip (the component already has a `loadProgress` value). Bigger
  version: move `loadSites()` enrichment off the interaction path (idle callback / worker). Effort: **M**.
  ⚠️ Do not touch the pin data or the proof-per-pin pipeline — the fix is when *the card* opens,
  not what the pins contain.

### F3 — 🟠 On a phone the map is only 11–19% of the screen
*Route `/map/` · 360/390/430 · FIXABLE (S–M), with a REPLACEABLE option for the bottom bars*

- Bare map (sample point owned by the canvas) over the stage: **11% @360, 15% @390, 19% @430**.
- Chrome stack at 390: nav 56 px · top stack (HUD 111 + toolbar 72) · status bar 120 px at y=672 ·
  footer bar 98 px at y=746 · FAB 48 px. **The bottom 172 px of an 844 px screen (20%) is the status
  bar plus the data-credit footer**, and the footer bar measures 98 px tall at phone widths because
  the credit text wraps (one line would be ~28 px).
- **Recommendation:** make the footer one line at ≤640 px (it is a one-sentence credit) or fold it
  into the status bar (REPLACEABLE: one bottom bar instead of two). Effort: **S** (footer) / **M** (merge).

### F4 — 🟠 Pins are 25×25 px tap targets (guideline: 44×44)
*Route `/map/` · 390 px · FIXABLE (S)*

- Measured with maplibre's own hit call (the exact `queryRenderedFeatures(e.point, {layers:[...]})`
  the click handler uses) on a ±22 px grid around the deep-linked pin: **479 of 2,025 probes hit →
  25 × 25 px**.
- Paint spec: `circle-radius` = interpolate(emission, 10→4 px, 100→7, 1,000→10, 10,000→14) plus a
  1.5–3 px stroke; this site (2,635 kg CH₄/day) → r = 10.7 px. Clusters are fine (18–40 px radius →
  36–80 px across).
- Since an unclustered pin is the only way to open a site, a thumb has ~25 px of accuracy to work
  with — and when it misses, see F5.
- **Recommendation:** add a transparent hit layer (same source, `circle-radius: 22`, opacity 0) for
  the click handler, or query with a ±22 px bounding box around the tap. Visuals unchanged. Effort: **S**.

### F5 — 🟠 Every tap that misses a pin copies coordinates to the clipboard
*Route `/map/` · 390 px · FIXABLE (S)*

- In a 99-tap sweep of the map surface (36 px grid), **31 taps** produced the "Coordinates copied"
  toast and wrote lat/lng to the clipboard; zero sites opened. On a 25 px target, misses are the
  common case, so this fires constantly.
- Source: `components/Map.tsx:789-808` — `map.on('click')` writes to `navigator.clipboard` and
  toasts on *any* click that didn't hit a pin, with no long-press or explicit control.
- **Recommendation:** the copy belongs to the visible coordinate readout / copy chip, not to the
  empty map. Drop it on coarse pointers, or require a long-press. Effort: **S**.

### F6 — 🟠 The phone's Back button exits the map instead of closing the site card
*Route `/map/` → site card · 390 px · FIXABLE (S–M)*

- Reproduced on the user path: nav “Map” link → `/map/` → tap a pin → URL becomes
  `/map/?site=G12350` → press **Back** → you land on **`https://stranded.giveabit.io/`** (home),
  site card gone and the map gone with it.
- Cause: state→URL sync uses `router.replace(buildMapUrl(...))` (`app/map/page.tsx:547`), so
  selecting a site never pushes a history entry, and there is no `popstate` handler to close the
  card.
- **Recommendation:** push an entry when a site is selected and close the sheet on `popstate`
  (Android hardware back, iOS swipe-back). The sheet's own ✕ stays as the mouse/tap path. Effort: **S–M**.

### F7 — 🟠 81% of the text on the phone is 11–12 px
*Route `/map/` · 390 px · FIXABLE (M, systemic)*

- Font-size histogram of visible text nodes: **11 px × 43**, 12 px × 10, 15 px × 1, 16 px × 2, 20 px × 1.
- Nothing is below 11 px — the existing type floor holds (good) — but the page's voice on a phone is
  a dense sheet of 11 px chips: the visible-count numbers, the proof chip, the BTC ticker, the
  toolbar labels, the attribution, the scale bar, the sheet's score/DQ/tier badges.
- **Recommendation:** a phone type scale (chrome labels 12 px, body/JSON detail 14 px) applied at
  the component level, not instance by instance. Effort: **M**.

### F8 — 🟡 The bottom sheet's dismiss gestures are unreliable; its grab handle is 4 px and does nothing
*Route `/map/` → site card · 390 px · FIXABLE (S)*

- Peek state: 390 × 226 px (28% of the viewport) showing name / province / score / DQ / two 44 px
  buttons. Expand works via the 44 px “View full details ↑” → sheet 390 × 717 at y=127.
- Section tabs work: 4 × 86 × 44 px, switching verified **Overview (scrollHeight 1,596) → Build
  (2,825) → Financials (3,366) → Evidence (2,182)**; touch-scrolling the panel works (scrollTop 0 → 155).
- The grab handle is **40 × 4 px and has no tap handler** (tapping it does nothing). A 150–170 px
  downward swipe starting at the sheet's top **did not** dismiss the sheet (the inner scrollport
  takes the gesture). The reliable path is the 44 × 44 ✕ (`aria-label="Close site details"`), which
  closes and rewrites the URL back to `/map/`.
- **Recommendation:** make the handle a 44 px-tall tap zone that toggles peek/expanded, and let the
  sheet drag from its header (not from its scrollable body). Effort: **S**.

### F9 — 🟡 Focusing the filters drawer's text field zooms the whole page on iOS
*Route `/map/` → Filters · 390 px · FIXABLE (S)*

- The mobile filters drawer's “Preset name” input is `type="text"` at **font-size 12 px** (measured).
  iOS Safari zooms the viewport when a focused input's font size is under 16 px, so focusing it
  jumps/zooms the layout.
- Two segmented buttons in the same drawer are also narrow: “All” 32 × 44, “Elite” 42 × 44.
- **Recommendation:** `@media (pointer: coarse) input[type="text"] { font-size: 16px }` (one rule).
  Effort: **S**.

### F10 — 🟡 The first-visit strip tells phone users to press ⌘K
*Route `/map/` · 390/430 px · FIXABLE (S)*

- `FirstRunStrip`'s closing tip renders **“press ⌘K to fuzzy-search 2,611 sites…”** whenever
  `navigator.platform` matches Mac|iPhone|iPad (`app/map/page.tsx:1119`) — so an iPhone is told to
  press a key it does not have. The status bar also shows **“COMMAND PALETTE (⌘K)”**
  (`button.map-status-bar__action`), and the search palette's listener is `⌘K` / `/` (keyboard only).
- **Recommendation:** on coarse pointers say what a thumb can actually do (“Menu → Command palette”),
  or hide the hint. Effort: **S**.

### F11 — 🟡 Taps that hit the layout chrome: nav drawer links are 42 px, toolbar 2 px off-screen at 360
*Route `/map/` · 360/390 px · FIXABLE (S)*

- Nav drawer: 13 links, all in view, drawer 390 × 444, no overlap, navigating works (“All Sites” →
  `/sites/`, h1 “All Sites”) — but the links measure **42 px** tall, 2 px under the 44 px guideline
  (the drawer is inside `nav-root`, so the coarse-pointer rule that lifts `.nav-root button`
  doesn't cover `a`).
- At 360 px the map toolbar pill measures x=−2, width 364 → **2 px off the left edge** (no internal
  clipping; text still fits).
- **Recommendation:** extend the existing coarse-pointer rule to `.nav-root a`; nudge the toolbar
  inset at ≤360 px. Effort: **S** (trivial).

### F12 — 🟡 Content shifts while the user is reaching for the map (CLS 0.10–0.12)
*Route `/map/` · 390 px · FIXABLE (M)*

- 4× CPU phone profile: **CLS 0.123** (deep link) / **0.104** (plain map) — the "good" threshold is
  ≤0.1. LCP 5.16 s / 4.88 s, FCP 1.62 s / 1.66 s, 622 KB, and **31–34 long tasks totalling
  23–33 s** of main-thread blocking.
- **Recommendation:** reserve the chrome's space (the top stack re-flows as the HUD/toolbar/tour
  appear) so the map doesn't jump under the thumb. Effort: **M**.

### F13 — 🟡 First visit: three overlays, no map at all
*Route `/map/?site=` · 390 px · FIXABLE (S) — minor, worth knowing*

- First visit stacks the getting-started strip (**367 × 231** at y=309), the quick tour
  (**320 × 376** at y=376) and the site card (**390 × 226** at y=618, overlapping the tour by
  42,880 px²). The card paints above the tour (z-82 vs z-75) so the site itself stays readable —
  that part is designed correctly — but until the user dismisses both overlays there is no map
  visible. Both dismiss controls are 44 px, so it is escapable; it is just a lot of first
  impression on a 390 px screen.
- **Recommendation:** on phones, show one of the two (the strip), or delay the tour until the map
  has been touched. Effort: **S**.

---

## 4. Ranked top 10 (what breaks a real task first, cosmetic last)

| # | Finding | Why it ranks here | Class | Effort |
|---|---|---|---|---|
| 1 | **F1** Layers panel covers 44% of the map, swallows taps and blocks panning | Tapping a site is *the* task; under the panel it is impossible, and the deep link centres the pin under it | REPLACE (or hide) | M / S |
| 1b | **F1b** The zoom buttons are 44 px but painted under the HUD | A visible control that does nothing reads as "this page is broken" | FIXABLE | S |
| 2 | **F2** Deep link takes 10–37 s to show the site | A shared link reads as broken; the whole reason the link exists | FIXABLE | M |
| 3 | **F4** Pins are 25×25 px | Half the required target; misses are constant | FIXABLE | S |
| 4 | **F5** Missed taps copy the clipboard | A silent, wrong side-effect on the most common gesture | FIXABLE | S |
| 5 | **F6** Back button exits the map | Breaks the phone's universal "back closes the card" instinct; loses the user's view | FIXABLE | S–M |
| 6 | **F3** The map is 11–19% of the screen; 172 px of bottom chrome | The product is a sliver; the credit takes 12% | FIXABLE | S–M |
| 7 | **F7** 11–12 px is 81% of the text | Reading effort on a phone; squint-level for the numbers | FIXABLE | M |
| 8 | **F8** Sheet handle inert, swipe-dismiss unreliable | Users try the handle first; only the ✕ works | FIXABLE | S |
| 9 | **F9** Filters text field zooms the page on iOS | One broken moment in the filter flow | FIXABLE | S |
| 10 | **F10** "press ⌘K" shown to phones | Small honesty/copy crack; desktop instruction on a phone | FIXABLE | S |
| — | F11 42 px nav links · F12 CLS · F13 first-visit overlay stack | Polish, but measurable | FIXABLE | S–M |

---

## 5. What already works (do not churn it)

- **No horizontal overflow anywhere**: `/map/`, `/sites/`, `/open-data/`, `/dashboard/`,
  `/provinces/` all report `scrollWidth == innerWidth` at 360/390/430.
- **The pieces that make this page good already exist and behave**: the site card opens, expands,
  its tabs switch, its body scrolls, and its ✕ closes it (and rewrites the URL); the filters drawer
  opens, scrolls (client 757 / content 1,522), closes via backdrop and Escape; the nav drawer opens,
  fits, and navigates; the mobile Filters button and the quick-actions FAB are 84 × 44 and 48 × 48.
- **Touch gestures work wherever the chrome does not get in the way**: single-finger pan from the
  free strip (centre −95.50 → −104.68 lng on a 120 px drag), double-tap zoom (3.2 → 4.2) and
  two-finger pinch (4.2 → 6.07) all move the map; the toolbar's own buttons are 44 px and reachable.
- **No sub-11 px text** and coarse-pointer 44 px floors are in place for the map chrome — the
  problem in F1 is *stacking*, not missing rules.
- **The proof chip renders on the phone** ("Anchored to Bitcoin · block 966,549 · own node") — it is
  legible and correctly placed; only its 11 px size is F7.
- **The service worker is not the problem**: cache `stranded-v14`, cached dataset identical to live,
  warm reloads no faster.

## 6. Suggested split for the repair card(s)

1. **Layers panel on phones** (F1) — one card: replace the floating panel with a Layers drawer, keep
   desktop untouched. Highest impact, self-contained.
2. **Deep-link first paint** (F2) — one card: open the card from the site's own record; add the %
   to the loading chip. Must not touch pin data or the proof pipeline.
3. **Tap-a-site bundle** (F4 + F5 + F6) — one card: invisible hit layer, no clipboard on empty-map
   taps, push/popstate for the sheet. All three are the "tapping a site" experience.
4. **Phone chrome & type** (F3 + F7 + F12) — one card: bottom bars, type scale, CLS reservations.
5. **Small fixes** (F8 + F9 + F10 + F11) — one card, all trivial, all copy/CSS-level.

---

## 7. Evidence

Location: `docs/evidence/map-mobile-audit-2026-09-16/`

| File | What it shows |
|---|---|
| `390-validate.png` | the layers panel over the map — the tap that lands on the panel instead of the pin (elementFromPoint owner grid) |
| `390-pinprobe.png` | the control pair: the deep-linked pin under the panel (nothing opens), then the same pin clear of it (card opens) |
| `390-layerstack.png` | layer-stack geometry at 390 (192 × 950 px, top 195 px off-screen) |
| `390-overlaymap.png` | chrome inventory + which element owns each screen row at 390 |
| `360-E2-chrome.png` | chrome squeeze at 360 (toolbar 2 px off the left edge) |
| `390-03-sheet-peek.png` | bottom sheet, peek (390 × 226) |
| `390-C5-filters.png` | filters drawer (320 px wide, 12 px “Preset name” field) |
| `390-E3-firstvisit.png` | first visit: getting-started strip + quick tour + site card |
| `390-perf-15s.png` | phone profile (4× CPU, Slow 4G) at 15 s — map up, site card still not |
| `RAW-MEASUREMENTS.md` | the full raw logs behind every number in this document |
| `scripts/` | the 20 Playwright harness scripts, so anyone can re-run every measurement above |
| `SCREENSHOT-INDEX.md` | the index |

*Audited by Mimi · 2026-09-16 · audit only, no code changed.*
