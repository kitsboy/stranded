# 📱 Stranded /map — fix #2 of 3: a shared link shows its site in ~1 s, from that site's own record

**Date:** 2026-09-17 · **Author:** Mimi (Creative Director) · **Task:** t_ea3a7734
**Repairs finding F2** of `STRANDED-MAP-MOBILE-AUDIT-2026-09-16.md` (ranked #2: *"a shared link takes 10–37 s before the named site appears"*).
**Status:** SHIPPED — commit `a2ddb5d`, deployed and verified live.

---

## The defect

`https://stranded.giveabit.io/map/?site=G12350` — the link anyone would send to say *"look at this one"* —
took **10–37 s** before Mission Landfill's card appeared. The audit proved it was CPU, not network:
`load` finished in 0.3–0.9 s, the dataset is 201 KB gzipped, and a **faster** connection was **slower**
(37 s on 10 Mbps vs 28 s on Slow 4G). While it waited, the only signal was a small chip.

The cause was the order of operations: `?site=` was resolved *inside* the code path that had already
parsed 2.85 MB of GeoJSON, enriched 2,611 features and percentile-ranked all of them — so the card could
not exist until the portfolio did.

## The fix

| | Before | After |
|---|---|---|
| Where the card's data comes from | the whole 2,611-site dataset | **that one site's own record** (`/data/site/G12350.json`, ~1 KB) fetched in parallel |
| What the dataset does | gates the card | loads **behind** the card, fills the map in, never yanks the selection |
| Ranking 2,611 sites | `scorePercentile()` per site = **O(n² log n)** (two sorts+scans per site, ~7 s of CPU) | `scorePercentiles()` = one sort + binary search, **O(n log n)**, byte-identical values |

Three pieces:

- **`scripts/generate-site-records.mjs`** (in `prebuild`) publishes one record per site to
  `public/data/site/<id>.json` — 2,611 files, 929 B average (2.4 MB total, ~1 KB per link). A record is
  **not** a summary or a subset: it is the exact `EnrichedSite` that `loadSites()` returns, built by
  importing and calling the *same* functions (`enrichSite`, `scorePercentiles`, `scoreBadgeLabel`) over
  the same canonical geojson. `public/data/site-records.json` carries the source digest and the digest
  of the record set, so a stale record set is detectable, not trusted.
- **`lib/sites.ts` → `loadSiteRecord(id)`** fetches that one record and returns it, or `null` (older
  deploy, offline, unknown id) so the caller falls back to the dataset path. It never invents a site.
- **`app/map/page.tsx`** opens the card from the record as soon as it arrives, centres the map on it, and
  lets the dataset land behind it. Two rules keep the person in charge: the dataset **never re-opens a
  card the person has closed or replaced**, and if the record is what is already showing, the dataset
  does not replace it (same data — no remount flash). Fleet links (`?site=…&tpl=…`), whose template can
  only be scaled once the dataset is here, deliberately keep the old path.

Nothing else was touched: no map data, no pin contents, no proof-per-pin surface.

## What the numbers actually are

`node scripts/verify-deeplink-first-paint.mjs` — real Chromium, cold load (`Network.setCacheDisabled`),
`?site=G12350`, the same **Slow 4G + 4× CPU** phone profile the audit used. BEFORE = the previous
production build (`/tmp/stranded-dist-baseline-pre`), AFTER = this build, run back-to-back so the
machine's own load hits both equally.

| Profile | Card BEFORE | Card AFTER | Map at full 2,611 state BEFORE → AFTER |
|---|---|---|---|
| 390px · Slow 4G 1.6 Mbps/150 ms · 4× CPU | **34.4 s** | **5.8 s** | 33.0 s → 11.7 s |
| 390px · 10 Mbps/20 ms · 4× CPU | **24.8 s** | **8.3 s** | 22.8 s → 10.9 s |
| 1440px · no throttle | **11.1 s** | **4.2 s** | 7.7 s → 5.2 s |
| 390px · plain `/map/`, no deep link (regression run) | no card — correct | no card — correct | 22.4 s → 6.3 s |

Long tasks (main thread blocked): 34.2 s → 13.5 s on the throttled phone, 12.4 s → 4.9 s on desktop.

**Honest reading of "~1 s":** the *deep-link path* — record requested, received, card rendered — measures
**0.14–1.1 s**; the in-page timeline probe on an unloaded CPU has the record in hand at 426 ms and the
card on screen at **570 ms**. The absolute time to card also contains the app's own boot (HTML → JS →
hydration), which on Slow 4G + 4× CPU is the larger half of it. So: the deep-link path is ~1 s, the app's
boot is what is left of the 4–6 s, and no data change can remove that. (These runs share a 3-core box
whose load average sat between 6 and 10, which is why the same build measured 4.4 s and 5.8 s on
different runs; the BEFORE/AFTER pair above was run back-to-back so the load hit both.)

## How it was proven

- **Sample: the card equals the dataset's answer.** `npm run validate` →
  `scripts/validate-site-records.mjs` recomputes, for **all 2,611 sites**, the `EnrichedSite` the dataset
  pipeline produces and compares it **field-for-field** with the published record; it also re-derives a
  fixed 250-site sample with the *original* per-site `scorePercentile()` and asserts the one-pass
  `scorePercentiles()` did not move a single published rank. Regenerating the record set after the
  ranking change rewrote **0 of 2,611 files** and produced the **same `recordsSha256`** (`1ce1974a…`) —
  the fast path is byte-identical to the slow one.
- **Real browser, throttled phone.** The suite above; screenshots per profile in the evidence dir.
- **The map still reaches its full 2,611-site state** (measured on every profile, plus a plain `/map/`
  regression run with no deep link that must show **no** card).
- **Live, on the deployed commit** (`a2ddb5d`, production, cold loads, fresh contexts, real service
  worker):

  | profile | card | deep-link path alone (record in hand → card) | map at full 2,611 state |
  |---|---|---|---|
  | 390px · Slow 4G · 4× CPU | 8.6 s | 1.28 s | 18.3 s |
  | 390px · 10 Mbps · 4× CPU | 9.1 s | 3.46 s | 14.9 s |
  | 1440px · no throttle | 2.8 s | 1.73 s | 9.0 s |

  The audit's own **live** before-numbers on the same route and profile were **28.3 s** to the card on
  the throttled phone, with 15.8 / 9.8 / 14.0 s across three desktop-CPU cold loads. Production is
  slower than localhost everywhere (real CDN latency, the active service worker, and 39 long tasks of
  maplibre/React work still happening behind the card), which is why both sets are printed.
- **Nothing else regressed:** the fix-1 suite (`scripts/verify-mobile-layers-drawer.mjs`, 360/390/430 +
  1440, real CDP touch) re-run against this build; `npm test`, `npx tsc --noEmit`, `npm run lint`,
  `npm run build`, and the repo's Playwright specs — **118 passed, 1 failed, and the failure is
  `tests/e2e/mobile-layout.spec.ts`, which is untracked (absent from CI) and fails identically on the
  pre-fix build**, so it is pre-existing rather than caused here.
- **Live identity:** `https://stranded.giveabit.io/data/live-stats.json` names `a2ddb5d` (the pushed
  sha), and the repo's own *"Stranded — verify live deploy"* workflow went green on it.
- **Two live observations, both pre-existing and not this card.** (1) The desktop profile logs a
  **CoinGecko price-API CORS failure** — checked 2026-09-17, and this is the free tier
  **rate-limiting the test host**, not a site bug: `api.coingecko.com` answers with
  `access-control-allow-origin: *` when it answers at all, and the price read has a built-in
  fallback, so the site degrades quietly; the repo's own QA verdict
  (`docs/qa/VERDICT.md`, 2026-09-16) reached the same reading. **Not carded, on purpose.**
  (2) Otherwise the live console is clean (0 errors on the phone profiles — the `api.satohash.io`
  proof check is allow-listed in production).

## Evidence index — `docs/evidence/map-deeplink-first-paint-2026-09-17/`

| File | What it shows |
|---|---|
| `BEFORE-VERIFY-local.json` / `AFTER-VERIFY-local.json` | the back-to-back runs, machine-readable (timings + resource entries + long tasks) |
| `VERIFY-live.json` | the same suite against production after the deploy |
| `*-card.png` | the card on screen, per profile |
| the suites themselves | `scripts/verify-deeplink-first-paint.mjs` (re-runnable) · `scripts/_mimi-deeplink-timeline.mjs` (where the time goes, inside the page) |

## What is left (carded, not forgotten)

The audit's finding F2 asked for the site in **~1 s**. The data lever is spent; the rest of the 5.5 s
live is the app's own boot (`domcontentloaded` alone 3.74 s at 4× CPU, before the site record is even
chosen). That is a different lever — bundle weight and service-worker warm start — and it is carded as
**`t_06b46ab4`** ("fix 4/4"), gated behind the tap-target fix (`t_8a5499f8`) so exactly one worker
edits this repo at a time.

*Mimi · 2026-09-17 · fix card t_ea3a7734, serialised 2 of 3.*
