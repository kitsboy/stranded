# Pilot page — product scope note — 2026-12-28

Scope: does the pilot rung of the home-page PilotLadder become its own `/pilot`
page, and what is the honest ask? Written by Nova (product). All numbers below
come only from `public/data/live-stats.json` and `docs/FINANCING-SCREEN.md`.

## 1. Ladder number check (against live-stats.json + FINANCING-SCREEN.md)

| Rung | Shown | Source value | OK? |
| --- | --- | --- | --- |
| Data ceiling — sites | 741 | `totals.sitesWithVented` = 741 | ✓ |
| Data ceiling — kg/day | 196,024 | `totals.ch4VentedKgDay` = 196,024 | ✓ |
| Data ceiling — power | ~39.6 MW | finance screen whole-file 39.61 MW; `computeGeneratorPower` gives 39.61 | ✓ |
| Expansion — sites | 6 | finance screen top-10% = 6 | ✓ |
| Expansion — kg/day | 202,119 | finance screen top-10% = 202,119 | ✓ |
| Expansion — power | ~40.8 MW | finance screen 40.84 | ✓ |
| Pilot — site | TransCanada Pipeline | finance screen pilot | ✓ |
| Pilot — vented kg/day | 14,442 | finance screen 14,442.03 | ✓ |
| Pilot — power | 2,918 kW | finance screen 2,918.3 | ✓ |
| Pilot — S21 XP | 720 | finance screen 720 | ✓ |
| Pilot — gross BTC/yr | 35–39 | finance screen 34.89 (4 Nov), live valueModel ~39.1, live mempool today ~40.0 | ✓ * |

* The pilot's gross figure is the live network rate (mempool.space) per the
financing screen ("home story uses the live window"). The "35–39" band spans the
4 Nov 2026 rate (34.89 BTC/yr) up to today's higher hashrate. We fixed one real
inconsistency: `PilotLadder.tsx` multiplied gross BTC by a 0.95 factor that
FINANCING-SCREEN.md does not apply (screen's 34.89 = machines × rate × 365, no
0.95). Removed in this commit so the component reads the financing-screen gross
as documented.

No rung needs to read differently. Every number on the ladder is present in
live-stats.json or the financing screen. Nothing new was published.

## 2. Should the pilot get its own page? — YES, gated on Cam

Recommendation: **build one `/pilot` page**, but **do not ship it until Cam gives
the go** — FINANCING-SCREEN line 9: *"He was offered a sheet on the site that
would use only these labelled rates and the site's own machine cards. He has not
said yes. Do not build that page until he asks."* This task scopes the page; the
scope is the gate.

Why yes: the home ladder already names a specific single site and calls the rung
"Start here", but that CTA dead-ends at the generic `/pitch`. A dedicated `/pilot`
page is the natural destination — it turns the map's ceiling into one honest,
buildable deal, which is exactly the financing screen's "the deal is one site"
thesis.

### Page contents (honest ladder)
- **Site:** TransCanada Pipeline, Ontario, 2024 ECCC filing.
- **Gas basis:** 14,442.03 kg/day published as vented; 34,342 kg/day reported
  (fugitive filing, vented split). **Reported is not built.**
- **Power:** ~2,918 kW average, Jenbacher-class 90% daily rule (the site's card
  rule, `computeGeneratorPower`).
- **Miners:** 720 Antminer S21 XP (300 TH/s, 4,050 W). Count is watts.
- **Gross BTC:** live network rate only via mempool.space; blank if check fails
  (no 0.0000009 fallback).
- **NOT signed (must be explicit):** host agreement, permit, generator quote,
  landowner agreement. None exists.
- **No pilot exists.** Community: this is decision-support, not a funded project.

### Non-goals for v1
- No dollar ask, no term sheet, no equity framing.
- No new numbers beyond live-stats + financing screen.
- No `/pilot` in nav/pitch until Cam releases the build.

## 3. The ask — recommend "not raising yet" with a staged milestone

Today the Investors page says only *"energy data partners, mining operators, and
EU consortium / grant collaborators."* No figure, no milestone. That undersells.

**Recommendation: replace with a "not raising yet" line that names the milestone
and the planning envelope.**

> We are not raising capital yet. No pilot exists and nothing on the first site
> is signed — no host, no permit, no generator quote, no landowner agreement.
> The milestone is closing those four items on TransCanada Pipeline (Ontario).
> At planning prices (card S21 XP $8,500 CAD; generators $1,050/kW) that one
> site is roughly a $9.2M CAD capex envelope against ~$3.9M CAD/yr gross at the
> 4 Nov 2026 network rate — none of it quoted or committed. First we build the
> pilot; then a raise is real.

Why "not raising yet" over a number+stage headline: the capital figure would be
a claim the family cannot stand behind until a host, permit and quote exist
(honesty rule + financing-screen discipline). The planning envelope is quoted
because it lives in the financing screen (~$6.12M miners + ~$3.06M generators;
~$3.92M gross/yr) and is labelled planning, not an offer.

Partner asks stay concrete and non-capital:
- A generator vendor quote (500 kW class or J316) on this site.
- Gas-stream / landowner introduction for the TransCanada vent.
- An EU consortium or grant co-applicant for feasibility/pre-construction work.

## 4. Yes / No on building it now

**No — not in this commit.** This note scopes the page. The build is one small
Next route (`app/pilot/page.tsx`) reusing `PilotLadder`'s honest framing and only
live-stats + financing-screen numbers, but it is gated on Cam's explicit release
per FINANCING-SCREEN. When he says go, the page contents above are ready to ship.

## Deliverables in this commit
- `docs/PILOT-PAGE-SCOPE-2026-12-28.md` (this note).
- `components/PilotLadder.tsx` — removed the undocumented 0.95 derate so gross
  BTC matches FINANCING-SCREEN (the ladder now reads 34.89 at the 4 Nov rate,
  ~39 BTC/yr at the live valueModel rate).
