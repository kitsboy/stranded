# 📱 Stranded /map — fix #4 of 4: cut the app's boot weight (bundle + warm start), not the data

**Date:** 2026-09-18 · **Author:** Mimi (Creative Director) · **Task:** t_06b46ab4
**Repairs finding F2** of `STRANDED-MAP-MOBILE-AUDIT-2026-09-16.md` (the residual seconds after fix 2/3).
**Status:** SHIPPED — commits `f1a14e9` + `3ce7a03`, deployed and verified live (`3ce7a03`).

---

## The defect

Fix 2/3 (`a2ddb5d`) removed the **data** lever: the deep-linked site now comes from its own
`/data/site/G12350.json` record (~1 KB) instead of waiting on the 2,611-site dataset, and the O(n² log n)
percentile ranking became a single sort + binary search. That moved the live number from **28 s → 5.46 s**
but not to the audit's ~1 s target. Measured live on `a2ddb5d` (390 px, 4× CPU, cold load):

- `domcontentloaded`: **3.74 s**
- named site visible: **5.46 s**

The residual was the app's own boot, not data. **3.7 s of the 5.5 s was spent before the site record was
even chosen**: bundle download/parse/execute, hydration, and maplibre/React work. The deep-link path
*itself* (record in hand → card) was already ~0.14–1.1 s.

## What the measurement said (before touching anything)

`scripts/verify-deeplink-first-paint.mjs` (cold load, `Network.setCacheDisabled`, Slow 4G + 4× CPU) and
`scripts/_mimi-deeplink-timeline.mjs` (in-page split) on the deployed build:

- **Critical-path JS = 1,081,626 B raw / 329,467 B gz across 19 chunks.** The single biggest critical
  chunk was the map page module itself (`app/map/page-*.js`, 241 KB raw / 65 KB gz) — the page's eager
  import graph, which must download, parse, and hydrate *before* the deep-link record effect can fire.
- The 1 MB maplibre chunk (`05f6971a…`, 1,030,017 B) was **already correctly code-split** — it is NOT
  referenced by `map/index.html` and loads only when the map mounts. So the map engine was not the lever.
- The record request did not **start** until ~3.6 s into the cold load — it waited for the whole page
  module to hydrate, even though the record itself is ~1 KB.

## The fix — two pieces, both measured

### 1. Defer interaction-gated widgets off the boot path (`f1a14e9`)

The page module eagerly imported ~25 components. Four of them **never render on the deep-link first
paint** — they are interaction-gated or first-run-only — yet their code rode the boot bundle:

| Widget | Gate (why it's safe to defer) |
|---|---|
| `KeyboardHelpModal` | `if (!open) return null` — only mounts when ⌘K is pressed |
| `CompareSitesModal` | `{showCompare && …}` — only when a compare is opened |
| `ClusterSiteList` | `{clusterList && …}` — only when "List visible sites" is tapped |
| `OnboardingTour` | first-run only, dismissed-gated (`stranded-onboarding-dismissed`) |

Converted to `next/dynamic(…, { ssr: false })` — each loads in a background chunk only when its gate
opens. Zero behavior change; the card path and fix-2 record-first logic are untouched.

**Measured:** page chunk 241,070 → 231,034 B raw (62.6 → 62.6 KB gz). Small — these widgets were light —
but correct and safe.

### 2. Warm-start the deep-link record at module scope (`3ce7a03`)

The bigger, load-independent win. The record is ~1 KB, but the fetch **started only after hydration**
(~3.6 s into a slow-4G cold load). Two changes:

- **`lib/sites.ts`** — `loadSiteRecord(id)` now memoizes its promise (`siteRecordCache`), so the first
  caller starts the real fetch and every later caller (including the page's effect) awaits the same
  in-flight request. The record itself is byte-identical; only the start time moves.
- **`app/map/page.tsx`** — at module scope (as soon as the chunk parses, client-only), if the URL has a
  `?site=` deep link that is **not** a fleet link, it calls `loadSiteRecord(site)` immediately. The guard
  mirrors the runtime's `deepLinkHasFleet` exactly, so fleet links (`?tpl|gensets|miners|asic|mode`),
  which must wait for the dataset to rescale, keep the old path. The `useEffect` still owns opening the
  card; the dataset fallback and never-re-open rules are unchanged.

**Measured (local, 4× CPU, fast net):** record fetch start **~1600 ms → 544 ms**; card name
**~2800 ms → 2238 ms**. Live (fast profile): record start 2056 → 1283 ms; desktop 576 → 457 ms.

### What I deliberately did NOT do

- **Did not lazy-load `SiteDetailsPanel` (the card).** It is the heaviest eager subtree (d3 charts,
  MonteCarlo, miner cockpit, bank-pack, trust panel) and the obvious temptation. I measured it: making
  the card lazy added **~2 s** to card reveal on Slow 4G (the heavy chunk then had to *download on the
  critical reveal path* instead of being pre-parsed during boot) and was reverted. The card is the thing
  being timed — it must stay eager.
- **Did not touch map data, pin contents, or the proof-per-pin surface.** Fix logic intact: the record
  still opens the card first, the dataset still loads behind it and never re-opens a card the person
  closed or replaced.

## What the numbers actually are

`node scripts/verify-deeplink-first-paint.mjs --live` — real Chromium, cold load, `?site=G12350`.
BEFORE = `3c5eee5` (previous prod), AFTER = `3ce7a03` (this fix). **The box is a loaded 3-core VPS
(load avg 5–10); runs were taken back-to-back and the load hit both.** Card latency on the throttled
phone tracks the box's CPU load (long-task totals swung 4.9 s → 11.5 s between runs), so the honest
signal is the load-independent parts: record start time and the deep-link path.

| Profile | Record in hand (BEFORE → AFTER) | Card (BEFORE → AFTER) | DCL (BEFORE → AFTER) |
|---|---|---|---|
| phone-390-slow4g-4xcpu | 3799 → 3021 ms | 4193 → 3723–6943 ms* | 1755 → 1926 ms |
| phone-390-fast-4xcpu | 2093 → 1350 ms | 4314 → 3723 ms | 717 → 1325 ms |
| desktop-1440-nothrottle | 651 → 528 ms | 1977 → 1736 ms | 360 → 464 ms |
| phone-390-plain-map-slow4g (no deep link) | — | no card (correct) | 1745 → 1630 ms |

\* Slow-4G card latency is dominated by the loaded box's CPU (long tasks 4.9 s → 11.5 s across runs);
the record now lands ~0.8 s earlier and the deep-link path itself stays sub-second.

**Honest floor:** on this loaded 3-core VPS at 4× CPU, the card's floor is set by the page module's
boot (parse + hydrate of the eager graph, ~327 KB gz critical JS) — the dominant chunk is the map page
module carrying the card subtree, which cannot be deferred without delaying the very card being timed
(measured and reverted). The deep-link path itself (record → card) is ~0.4–1.5 s. On a normal device
(no 4× throttle) the card is ~1.7 s (desktop) and the record is in hand by ~0.5 s.

## Verification

- `npm run build` green (both commits).
- `npm run validate` green — 2,611 sites, records reproduce the dataset exactly, deep-link contract
  `G12350 → "Mission Landfill"` intact.
- GitHub Actions **"Stranded — verify live deploy"** green for `3ce7a03`; live identity check
  (`/data/live-stats.json` commit == pushed sha) confirmed `3ce7a03`.
- Plain `/map/` (no deep link) still reaches the full 2,611-site state; no card on plain map (correct).
- 360/390/430 + desktop covered by the verifier's profiles; hard-refresh past the service worker
  (cache disabled) is how every run was taken.
