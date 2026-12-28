# Stranded — Family Payment Core lane (thin donate)

Status: **spec** (ladder spec → fixtures → staging → live)
Canonical parent: `01-Architecture/Family-Payment-Core.md` (do not fork this contract).
Owner: Kimi (THOR ops + vault). Code lane = M3 / Grok. Site = stranded.giveabit.io (static Next.js).

This file is the single lane spec for Stranded's donate + payment-health surface.
It enforces the canonical contract verbatim and records the decisions so no two cards
re-decide them. Mirror of the OpenStrata thin-donate lane spec.

## 1. Scope — thin, on purpose

Stranded gets a **thin `lnaddress` donate + metrics** surface. No full BTCPay, no node,
no self-service invoice backend for the donate rail. Only escalate if the site grows many
payees — and that decision is Cam's, not a coder's.

Stranded has **no donate surface today** (static Next.js app; the map/pitch simulator is
educational, not a give rail). This lane ADDS a thin donate surface wired to the canonical
provider plug — a create-intent contract, not a bespoke payment backend.

## 2. Rail & plug decision (settled — do not re-decide)

- **Provider plug:** `satohash` (family invoice + proof API at `api.satohash.io:8443`),
  reached through the family Lightning Address **`stranded@giveabit.io`**.
  Already live: `giveabit.io/.well-known/lnurlp/stranded` → satohash `cb/7`,
  metadata "Pay stranded@giveabit.io — Stranded". This gives receipt-stamping on
  Satohash (rule 6) and a site-labelled receive path.
- **mode:** `demo` everywhere until Katoa fixtures are green AND Cam says staging/live.
- **Secondary:** `stranded@breez.tips` is retired as a *primary* rail. Two live LN
  addresses on one surface breaks the unique-labelling mandate (Cam 2026-09-18:
  demo ≠ real, one labelled path). Keep `@breez.tips` only as a documented offline
  fallback in the vault, never shown as a co-equal receive path.
- BTC on-chain tab stays, using the existing per-site address `bc1pprmp…q5j`,
  labelled STRANDED in the ledger.

## 3. Canonical contract (states / API) — how Stranded conforms

Stranded is static (no donate backend), so it does **not** reimplement the state machine
or API — it delegates to the family provider interface:

- **States:** handled by the satohash plug (intent → pending → confirming → settled | expired | failed).
  Stranded renders nothing about state.
- **API `createIntent/getStatus/listEvents`:** owned by the family plug; Stranded does not fake a copy.
- **Browser never marks paid** (rule 1): the donate surface shows QR + copy only. No
  "thank you / paid" success state. Compliant by design; keep it that way.
- **Amount locked server-side** (rule 3): donations are payee-amount at the payer's wallet; a
  fixed-amount donate intent, if ever added, locks server-side at the plug, never client-side.

## 4. Metrics — extend `gab.product-metrics.v1`, no second schema

Add a `payment` block to `/metrics/stranded.json` (both `/root/hq/metrics/stranded.json`
and the public cache). Publisher: THOR free cron computes from the satohash plug / ledger,
identical to the other thin lanes. Do not invent a new schema.

```json
"payment": {
  "provider": "lnaddress",
  "mode": "demo",
  "lastSettle": null,
  "lastError": null
}
```

`provider` = plug actually behind the rail (`lnaddress`). `mode` = `demo|live`.
`lastSettle` / `lastError` = ISO timestamps or null. HQ renders one payment-health card per
product from this block, with a demo-vs-live badge (rule 5). No wallets in the glass.

## 5. Demo vs live badge (rule 5)

The donate surface and the HQ payment-health card must carry a **demo vs live** badge on
the rail. Today = DEMO. The badge is driven by the `mode` value, single source of truth —
never a hardcoded string in two places.

## 6. Payment labelling (Cam mandate 2026-09-18)

- Receive label reference code: **STRANDED** on-chain and in the ledger.
- LNURL metadata already site-specific: "Pay stranded@giveabit.io — Stranded". Keep it.
- Demo fixtures and real payments must never share a label; fixtures use an explicit
  `STRANDED-DEMO` reference in the test ledger.

## 7. Ladder checkpoints (update this card as it climbs)

1. **spec** ✅ this doc.
2. **fixtures** (next, gated on Katoa fixtures green + Cam staging): mock a createIntent through
   the lnaddress/satohash plug, getStatus poll, listEvents, settle; verify a receipt stamp appears
   on Satohash and the metrics `payment` block updates. All fake values, no real sats (rules 8, 9).
3. **staging:** deploy to staging origin, live-verify the donate QR resolves via
   stranded@giveabit.io, badge reads DEMO, payment block populates from the plug.
4. **live:** after Cam says go, flip `mode` to `live`, drop the demo badge, real receive path.

## 8. Vault keys (names only — values in THOR vault, never git / VITE_*)

- `STRANDED_LN_ADDRESS` = stranded@giveabit.io (satohash plug)
- `STRANDED_BTC_ADDRESS` = bc1pprmp…q5j (on-chain, per-site)

## 9. Do not

- SSH into M3 to code this.
- Connect real THOR sats before Katoa fixtures green + Cam staging.
- Duplicate the payment spec in this repo or any repo.
- Add a second payment schema or a second live receive path to the donate surface.