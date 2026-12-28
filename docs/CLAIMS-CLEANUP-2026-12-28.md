# Claims cleanup — 2026-12-28

Every change run on 2026-12-28 to make the public numbers consistent with each other and with the data.
Nothing was deleted from the knowledge base: the old wording and the reason it changed are recorded here.

## Why

A live sweep of https://stranded.giveabit.io on 2026-12-28 found three different hashprice bases on
the same site, a hero KPI labelled "vented" that was the total reported methane, an Education page on a
stale dataset, a funding matcher quoting programmes that don't exist, three anonymous testimonials,
and a public status page that said "Degraded" because it measured build age instead of data age.

## 1. Network rate (the 23% overstatement)

**Before** `lib/network-rate.ts` computed `btcPerDay = rewardBtc * (86400 / seconds)` — it extrapolated the
144-block window to a full day. On 2026-12-28 the last 144 blocks landed in 19.9 h, so the daily rate was
544.7 BTC/day instead of the 451.62 BTC those 144 blocks actually paid (144 blocks IS one day at the
10-minute target). At the same time `currentHashrate` was 892 EH/s (difficulty 126.67 T → 906.7 EH/s
implied), so the hashprice came out at 61.1 sats/TH/day instead of the difficulty-implied 49.6.

**After** `btcPerDay = rewardBtc` (no time scaling). The caption now says 144 blocks is one day of blocks
at the 10-minute target and shows the wall-clock hours only as context. Effect: 18,320 → ~15,000 sats
per S21 XP per day at the Dec 2026 difficulty.

## 2. One hashprice basis for the hero; the optimistic one stays labelled

`live-stats.json` `valueModel` now carries **both**:

| Field | Basis |
|---|---|
| `annualBtc` / `annualRevenueUsd` | 0.0000009 BTC/TH/day (optimistic, older payback cards) — unchanged |
| `annualBtcNetwork` / `annualRevenueUsdNetwork` | 450 BTC/day ÷ difficulty-implied hashrate (built from mempool.space; fallback 0.00000041 labelled) |

The home hero KPI "Model revenue" now uses the **network** basis. The optimistic number stays in the
JSON, on the pitch page and in the exports, labelled optimistic.

## 3. "CH₄ vented" was reported methane

`lib/home-metrics.ts` labelled the 1.97M kg/day total as "CH₄ vented". Published vented is
**196,024 kg/day across 741 sites** (1,064 sites publish a vent/flare column). New label: "CH₄ reported",
sub "196K vented (published, 1,064 sites)", tooltip explains the split and quotes GWP 28× (100-yr) and
80× (20-yr) instead of the outdated 25×.

`live-stats.json` now also carries `totals.ch4VentedKgDay`, `ch4FlaredKgDay`, `sitesWithVented`,
`sitesWithFlared`, `sitesWithSplit` (1,064) and `impact.methaneGwp20` (80).

## 4. Education page was on an old dataset

Hard-coded `~2,100 BTC/yr` and `~11.5M tonnes` and `25×` contradicted the live model (7,079.73 BTC/yr
optimistic; 3,903.95 BTC/yr network; 20.1M t CO₂e at 28×). The page now reads `live-stats.json` and shows
the network basis with the optimistic figure beside it. `25×` → `28×` (GWP₁₀₀) / `80×` (GWP₂₀).

The glossary entry "CETA Capital — $200B+ in European green funds" was wrong: CETA is a trade agreement,
not a fund. Replaced with an accurate definition and a pointer to named programmes.

The illustrative case study that claimed "Mobile deployment paid back in 14 months. 4.2 BTC generated in
first year" (Keele Valley) is now labelled a modelled example — no pilot has been built. Section subtitle
added: "no pilot has been built yet".

## 5. "Deploy readiness 8/100" was not deploy readiness

The score is a dataset-quality index (35% sites ≥80, 25% mega/large, 20% high-confidence, 20% modelled
capacity). Renamed to **Portfolio quality** on the home badge, dashboard radar, status page and locales
(fr/de/es), with a tooltip that states the actual formula. Labels: Rich data / Strong data / Developing /
Thin data. e2e smoke test updated.

## 6. Funding page: CETA is not a grant programme

Removed the invented programmes from the funding matcher and the grant quiz:

- "CETA Cleantech SME" (not a programme)
- "CETA Indigenous Clean Energy" (not a programme)
- "Methane Reduction Fund" / "Alberta Emissions Reduction" / "Ontario Low-Carbon Fund" (names not
  matched to an official programme page)

Replaced with programmes from `lib/capital-directory.ts`, each linking to its official page: Clean
Technology ITC (30% refundable), Low Carbon Economy Fund, Emissions Reduction Alberta, CleanBC Industry
Fund, Strategic Innovation Fund — Net Zero Accelerator (+ Horizon Europe Cluster 5 and EUREKA/Eurostars
in the quiz). Grant stack is now capped at CapEx (the old default showed $2.5M on a $2M build).

Also swept: JSON-LD FAQ (dropped the CETA grant sentence), metadata keywords, partnerships page,
methodology page ("CETA-style incentives" → provincial incentives), home step 04 and government persona.
CETA stays where it is true: a trade agreement and the Horizon Europe association.

## 7. Testimonials

Three quotes credited to anonymous roles now read as "the operator view / climate-tech view / landholder
view" with a line: "Illustrative voices — the three perspectives this project is built around, not
attributed endorsements. No pilot is running yet and no operator has endorsed this site."

## 8. Status page freshness

`lib/status-health.ts` measured `generatedAt` age: 2 days pass, 7 days fail → the public page said
"Degraded" every week after a deploy while the data was as current as ECCC publishes it. Now the check is
**Dataset recency** driven by `ecccReportingYear` (2024 = latest annual release) with build age as a
soft secondary signal (warn after 90 days). Falls back to build age when the year is missing.

## 9. Pilot ladder

New `components/PilotLadder.tsx` on the home page: published vented split (741 sites, 196 t/day, ~40 MW)
→ top 10% of reported methane (6 sites, 202 t/day, ~41 MW) → the first pilot (TransCanada Pipeline vented
split, 14,442 kg/day, ~2.9 MW, 720 S21 XP). Footnote: reported methane is not a pipe already built; none
of it is signed yet.

## 10. Small cleanups

- JSON-LD FAQ typo "ratusan of millions" → "hundreds of millions"; the SMR sentence now says
  small-modular-reactor baseload is a later roadmap phase, not a current offering.
- `HowTheMathWorks` step 6: the 10% line is prefixed "Proposed policy, not enacted law".
- The frozen 1.1 ZH/s reference is now labelled as a frozen reference everywhere it appears
  (methodology, pitch, investor one-pager, fleet-model comment).

## 11. Lenny's legal ruling applied (same day, card t_ff336e83)

Lenny ruled on the three legal questions and found four residuals plus a public-surface family the
first sweep missed. All applied:

| Item | Change |
|---|---|
| `HowTheMathWorks` step 6 | "Proposed policy, not enacted law: if 10% is the ONLY tax…" → *"Hypothetical, not enacted law — no flat 10% federal tax exists and no "Canadian Sovereign Bitcoin Pension" exists. Illustrative scenario only: if flat production royalties were the ONLY tax, this 10% share would be routed into a proposed Sovereign Bitcoin Pension."* |
| `SovereignPensionPlan` badge | "THE CANADIAN SOVEREIGN BITCOIN PENSION COMPACT" → `PROPOSED — "CANADIAN SOVEREIGN BITCOIN PENSION" (ILLUSTRATIVE)` |
| `SovereignPensionPlan` heading | "What If X% Is the ONLY Tax — and 100% Goes Into a Sovereign Pension?" → "What If X% Were the ONLY Tax — and It Went Into a Proposed Sovereign Pension?" |
| `SovereignPensionPlan` top line | new: "Illustrative policy scenario for discussion. This pension and this tax do not exist; nothing on this page is tax, investment or legal advice." |
| `public/terms/index.html` §10 | `[GOVERNING LAW: TBD — pending naming of a legal entity]` replaced with Lenny's exact "no entity yet" wording (no jurisdiction named — he declined to invent one); §2's pointer to the old `[TBD]` tokens updated to match |
| Testimonial eyebrow | "FROM THE PEOPLE BUILDING IT" → "THREE PERSPECTIVES THIS PROJECT IS BUILT AROUND" (Lenny's recommended tightening; the quotes and disclosure were confirmed acceptable) |
| methodology | "CETA-style incentives" → "provincial incentives" (this had not landed in the first pass) |
| partnerships | "CETA Indigenous Clean Energy program alignment" → "Alignment with Indigenous clean-energy funding programmes (provincial and federal)"; "CETA/EU engineering roles" → "European engineering roles"; job title → "EU (Horizon Europe) Grant & Project Finance Structuring Lead" (also in `CertifiedLeadForm`) |
| EducationContent | "CETA eligible." → "Eligible for provincial and Horizon Europe funding calls."; "surfaces CETA & provincial fast-tracks" → "provincial and Horizon Europe funding fast-tracks"; "Multi-Energy + CETA Capital … $200B+ European green funds" → "Multi-Energy + European capital … named programmes and Horizon Europe consortium calls — not through CETA itself" |
| `public/Marketing-Hub.html` | 14 CETA-as-grant spots rewritten: "$200B+ advantage", "preferred grant programs", "CETA / European Funds — $220M" (×2), "CETA €200B+", "CETA/European Capital Advantage" card, chart labels, stream list, job vocabulary, meta keywords |
| `public/docs/1..5-*.md` + `docs/Marketing/1..5-*.md` | the same family corrected in the served marketing documents (exec summary, one-pager, mission/vision, roadmap) |

**Andrea's independent check (t_47c128b0):** CORRECT. The 144-block basis reproduces from mempool.space
(451.63 BTC / 144 blocks, 0.000000507 BTC/TH/day, 15,209 sats/S21 XP/day; top-10% slice 3.03 EH/s, 0.34%
share). One tightening applied: `fetchNetworkWindow` now uses the **difficulty-implied hashrate**
(difficulty × 2³² / 600 = 907 EH/s) instead of mempool's `currentHashrate` (890.9 EH/s) as the rate
denominator, matching `scripts/generate-live-stats.js` and removing the last ~1.7% optimistic bias
(S21 XP 15,209 → 14,942 sats/day). The caption now says "current difficulty implies about X exahash".

**Rosa's source verification (t_0ad74296):** every programme URL re-hit live 2026-12-28; CETA confirmed as a
trade agreement (EC Canada page); Canada's Horizon Europe Pillar II association confirmed (3 July 2024) and
Canadian entities **can lead** a Cluster 5 consortium; 2024 is still the newest ECCC filing year (2025 expected
~mid-2027); 2,588 with reported CH₄ / 675 high-confidence re-computed from the GeoJSON (675 = confidence flag
high ∧ emission > 0). Applied from her flags: "high-confidence" no longer called "verified" anywhere (home
tooltip, partnerships stat, education modal); FNCEBF "C$500K+" → "C$500K max per applicant" + agency updated
(Ministry of Energy and Climate Solutions); LCEF match 40%–75% → 25%–40% (Indigenous up to 75%); CleanBC
ticket/match made call-dependent and the OBPS-regulated-applicant requirement stated; SIF Net Zero Accelerator
intake-check note added; capital directory now carries a "figures as quoted on 2026-12-28, confirm with the
programme officer" line. Not yet applied (needs a primary doc): ERA $15M ticket vs active methane program
$2M/parent, Eurostars C$600K cap, ITC C$17.8B Budget attribution, FCM ticket figures.

Still open (next pass, not done here): the `docs/Marketing` roadmap/mission copies still carry some
"CETA" framing (the served `public/docs` copies were corrected). The two EU funding PDFs were checked
with `pdftotext` and contain no CETA claim, so they need no rebuild.

## What was intentionally NOT changed

- The optimistic 0.0000009 hashprice remains the default on the per-site payback cards (Cam's call to
  keep published paybacks stable) — it stays labelled optimistic everywhere.
- Every historical number in CHANGELOG / session summaries / docs is left as written.
- `docs/FINANCING-SCREEN.md` is unchanged.
