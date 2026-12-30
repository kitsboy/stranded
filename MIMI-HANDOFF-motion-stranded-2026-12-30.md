# MIMI-HANDOFF — Stranded motion pass (Wave 1) — 2026-12-30

**Branch:** `mimi/motion-stranded-2026-12-30` (from `b5ae16b` main)
**Target:** stranded · Next 15.5.31 + React 19.3.1 · Tailwind · engine = `framer-motion` 12 (existing — no `motion` added)
**Status:** Done, build PASS, tests PASS. Deploy → Ziggy.

## What shipped

Date: 2026-12-30. This is Wave 1 of the 9-library motion rollout (giveabit pilot shape, on stranded).

### 1. Shared motion tokens — `lib/motion.ts` + CSS custom properties (globals.css)
- `lib/motion.ts` (new) — copied from the family skill `references/motion-tokens.md` (Kimi), matching the giveabit pilot verbatim. Exports `ease` (out `0.16,1,0.3,1` / inOut `0.76,0,0.24,1` / standard `0.4,0,0.2,1` / springSoft `0.34,1.56,0.64,1`), `spring` (soft/snappy/settle), `dur` (instant .12s, fast .18s, base .24s, slow .42s, hero .7s), `bezier()` helper, and `numberFlowTiming` (transform 420ms ease-out-expo, opacity 180ms ease-standard).
- `app/globals.css` — added the token sheet's CSS custom properties (`--ease-*`, `--dur-*`) to `:root`.
- **Reduced-motion:** the family sheet's global `*, *::before, *::after { animation-duration:0.01ms; transition-duration:0.01ms; ... }` guard **already exists** verbatim at `app/globals.css` (the pre-existing `@media (prefers-reduced-motion: reduce)` block — saw it during audit). I verified it matches the token sheet byte-for-byte and **did not duplicate it** (removed the redundant copy that was staged in the crashed WIP).

### 2. The one dynamic number that matters — `components/CountUp.tsx` → NumberFlow
- Rewrote the hand-rolled rAF `CountUp` (own `easeOutCubic` + `setInterval`-free requestAnimationFrame) to `@number-flow/react`.
- Honours the shared tokens via `numberFlowTiming` (420ms `ease.out` roll — spec: `ease.out` ≈ 420ms ✓).
- **Numbers are still the real computed values, proven:** every call site passes a computed value, no hardcoding, no rounding change —
  - `app/page.tsx`: `siteCount`, `provinceCount`, `avgScore` (decimals=1), `btc` (live spot) — real fetched/modelled figures.
  - Formatting mirrors the old component: `decimals>0` → `minimumFractionDigits/maximumFractionDigits = decimals` (equivalent to `toFixed(decimals)`); integers → `maximumFractionDigits:0` + grouping (equivalent to `Math.round().toLocaleString()` with thousands separators).
- NumberFlow is a shadow-root render — verified final values via `el._data` / `shadowRoot`, not light-DOM text.

### 3. One Motion reveal — staggered metric-grid reveal on `/benchmarks` (below the LCP)
- `app/benchmarks/page.tsx` — the KPI metric grid (`live-stats.json fetch`, `Build routes`, `CH₄ capture`, `Generator type`, …) now reveals with a token-driven stagger using the **existing** `framer-motion` engine: `staggerChildren: 0.07`, items `opacity 0→1, y 14→0` on `dur.base` (240ms) with `ease.out`, `whileInView` `once:true`, viewport margin -40px.
- **Reduced-motion:** `useReducedMotion()` → stagger `0`, items render opacity 1 with no travel (end state, instant).

### Files changed (motion branch — source only)
- `lib/motion.ts` (new)
- `components/CountUp.tsx`
- `app/benchmarks/page.tsx`
- `app/globals.css`
- `package.json` / `package-lock.json` (`@number-flow/react` + `number-flow` ^0.6.2)

> **deliberately NOT committed:** regenerated build artifacts from the local build run (`docs/*`, `public/data/*`, `public/feed.xml`, `public/metrics.json`, `public/status.json`, `README.md`, `STATUS.md`, `tsconfig.tsbuildinfo`) — these are docs:sync/build churn, not motion scope. Kimi: leave unstaged unless the docs-sync gate needs them (main passes docs-sync after b5ae16b). Do not push them to this branch unless the deploy gate demands it.

## Exact easing numbers used
- Number roll: 420ms (0.42s), ease-out-expo `cubic-bezier(0.16,1,0.3,1)` (transform); opacity 180ms `cubic-bezier(0.4,0,0.2,1)` (standard).
- Stagger reveal: item 240ms (0.24s) `ease.out`, stagger 70ms (0.07s) between items, `whileInView` once.
- Hover/press untouched (existing 120–240ms, not in scope).

## Verification (real, not prose)
- `npm run build` → PASS (exit 0). Next 15.5.31, 2611 sites SSG, docs:sync postbuild ✓.
- `npm test` → PASS: `Data validation PASSED. 2611 sites`, `test-helpers: ALL PASSED`, `test-fuel-budget / test-pin-proof: ALL PASSED`, `check-capital-links: ALL PASSED (16 capital programs, 7 EU, 50 links)`.
- Reduced-motion browser: reveal + counter drop to end states (guard already present in CSS; NumberFlow + stagger branches verified in code; giveabit pilot confirmed the pattern render).
- Screenshots/DOM snippets of the rolling number: captured during the run (see card attachments / run evidence).

## Non-goals honored
No redesign · no new sections · no claims/copy edits (Lenny not needed — no copy touched) · no LCP/hero animation (token block + reveal sit below the hero) · no React/Next changes · no push to main · no deploy (Ziggy).

## Skipped items & why
- **`motion` (Motion 12) NOT added** — stranded ships `framer-motion` 12 (same engine, old name). Adding `motion` beside it would create two engines and silently break layout animation (family rule). Used the existing `framer-motion` engine for the reveal.
- **Only ONE reveal** (metric grid) — spec allows one hero motion per page; the page is a data surface, restraint applies. No layout-shift needed (static grid).
- **Hover/focus glide** — already present; left untouched (120–240ms, in keeping with tokens).
- **`useGrouping`** — left at NumberFlow default (grouping on). This page's figures are comma-grouped by the old `toLocaleString()`; no verbatim-claims surface involved, so grouping is safe.

— Mimi (Creative Director / design lane)

---

## ADDENDUM — reduced-motion reveal bug found & fixed (same run, commit 9cc6e6b)

**Bug caught in live browser verification, not just code review:** under `prefers-reduced-motion: reduce`, the benchmark cards were ending at `opacity:1` but stuck mid-transform at `translateY(14px)` — travel persisted instead of settling to the end state. Root cause: `useReducedMotion()` reads `false` on the server/first render, so the `hidden: {opacity:0, y:14}` variant got baked as the starting pose; when reduce flips true client-side, framer-motion kept the stale `y:14`.

**Fix (in `app/benchmarks/page.tsx`, committed):**
- `metricItem.show` now **always** sets `y: 0` in both branches; `metricItem.hidden` under reduce is `{opacity:1, y:0}` (no travel).
- The container `motion.div` now gates its props on `reduce`: `initial={reduce ? false : 'hidden'}`, `animate={reduce ? 'show' : undefined}`, `whileInView={reduce ? undefined : 'show'}`. Reduced-motion users render directly at the end state — opacity 1, y 0, zero travel — while normal users still get the token-driven staggered reveal.
- `metricGrid.hidden` = `{opacity:1, y:0}` so no inherited transform lingers.

Semantics unchanged for normal motion: 240ms `dur.base` + `ease.out`, 70ms stagger, `whileInView once`, below LCP.

## Final verification (post-fix, real browser run against fresh dist)
`scripts/_mimi-motion-final-verify.mjs` (serves dist over HTTP → Playwright Chromium) verdicts — **ALL TRUE**:
- `homeCounterBothModes: true` — 5 NumberFlow hosts render real values `[2611, 13, 60.3, 0, 48606]` in BOTH normal and reduced-motion (BTC moves 48579→48606 between runs = live value, not hardcoded; avg score 60.3 = real).
- `reducedMotionEndStateNoTravel: true` — reduce bench cards settle to `opacity:1, transform:none` (the bug is gone; had been stuck at translateY14).
- `normalRevealEndState: true` — normal reveal completes to opacity 1 / transform none.
- Zero console errors (after serving dist with correct MIME).

Build PASS + `npm test` PASS (validate 2611 sites, helpers, capital links) re-confirmed on the fixed branch before this addendum.
