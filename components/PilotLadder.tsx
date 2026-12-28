'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { computeGeneratorPower } from '@/lib/sites'
import { sliceTopMethane, type CaptureRow } from '@/lib/methane-capture'
import { fetchNetworkWindow, networkRate, type NetworkRate, type NetworkWindow } from '@/lib/network-rate'
import type { LiveStats } from '@/types/live-stats'

type CaptureFile = {
  rows?: CaptureRow[]
  newestReferenceYear?: number | null
  sitesWithMethane?: number
}

const PILOT = {
  name: 'TransCanada Pipeline (Ontario)',
  ventedKgDay: 14442.03,
  reportedKgDay: 34342,
  source: 'ECCC 2024 filing, fugitive vented split',
}

function fmtKg(kg: number): string {
  if (kg >= 1_000_000) return `${(kg / 1_000_000).toLocaleString('en-CA', { maximumFractionDigits: 2 })}M kg/day`
  if (kg >= 1_000) return `${Math.round(kg).toLocaleString('en-CA')} kg/day`
  return `${kg.toLocaleString('en-CA')} kg/day`
}

function fmtMw(kw: number): string {
  return kw >= 1000 ? `${(kw / 1000).toLocaleString('en-CA', { maximumFractionDigits: 1 })} MW` : `${Math.round(kw).toLocaleString('en-CA')} kW`
}

export default function PilotLadder() {
  const [stats, setStats] = useState<LiveStats | null>(null)
  const [file, setFile] = useState<CaptureFile | null>(null)
  const [network, setNetwork] = useState<NetworkWindow | null>(null)

  useEffect(() => {
    fetch('/data/live-stats.json').then((r) => r.json()).then(setStats).catch(() => {})
    fetch('/data/methane-capture.json').then((r) => r.json()).then(setFile).catch(() => {})
    const ac = new AbortController()
    fetchNetworkWindow(ac.signal).then((w) => { if (!ac.signal.aborted && w) setNetwork(w) }).catch(() => {})
    return () => ac.abort()
  }, [])

  const rate: NetworkRate | null = network ? networkRate(network) : null
  const slice = useMemo(() => sliceTopMethane(file?.rows || [], 10), [file])

  const ventedKg = stats?.totals.ch4VentedKgDay ?? null
  const ventedSites = stats?.totals.sitesWithVented ?? null
  const ventedKw = ventedKg != null ? computeGeneratorPower(ventedKg) : null

  const sliceKw = slice.kg > 0 ? computeGeneratorPower(slice.kg) : null
  const pilotKw = computeGeneratorPower(PILOT.ventedKgDay)
  const pilotAsics = Math.floor((pilotKw * 1000) / 4050)
  const pilotTh = pilotAsics * 300
  // Gross BTC uses the financing-screen definition: machines x the live network
  // rate, no extra derate. PilotLadder previously multiplied by 0.95, which made
  // it read ~5% below FINANCING-SCREEN.md's 34.89 BTC/yr gross at the same rate.
  const pilotBtcYear = rate ? pilotTh * rate.btcPerThDay * 365 : null

  return (
    <section className="mx-auto max-w-5xl px-4 sm:px-6 py-10" data-testid="pilot-ladder" aria-labelledby="pilot-ladder-heading">
      <p className="text-xs font-semibold uppercase tracking-wider text-[#FF8C00]">Start here</p>
      <h2 id="pilot-ladder-heading" className="mt-2 text-2xl font-bold text-white sm:text-3xl">
        From 2,611 reports to one site that can be built
      </h2>
      <p className="mt-3 max-w-3xl text-base leading-relaxed text-gray-300">
        The map is the ceiling. The deal is one site. These are the three rungs — each one is a real number from the ECCC file, and none of them is a pipeline already built.
      </p>

      <div className="mt-8 grid gap-5 md:grid-cols-3 md:items-start md:gap-6">
        {/* Rung 1 */}
        <div className="relative">
          <div className="mb-3 flex items-center gap-2.5" aria-hidden>
            <span className="h-2.5 w-2.5 shrink-0 rounded-full border border-white/30 bg-white/20" />
            <span className="h-px flex-1 bg-gradient-to-r from-white/15 to-white/5" />
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <div className="text-xs uppercase tracking-wider text-gray-400">The data ceiling</div>
            <div className="mt-1 text-2xl font-bold text-white">{ventedSites != null ? ventedSites.toLocaleString('en-CA') : '—'} sites</div>
            <div className="text-sm text-[#5BC0BE]">publish a vented split{ventedKg != null ? ` · ${fmtKg(ventedKg)}` : ''}</div>
            <p className="mt-3 text-xs leading-relaxed text-gray-400">
              That is the gas ECCC itself marks as released, not burned — the whole published vented column for Canada.{ventedKw != null ? ` Modelled generator capacity: ~${fmtMw(ventedKw)}.` : ''} The other 1,547 sites have no published split and we make no claim about them.
            </p>
          </div>
        </div>

        {/* Rung 2 */}
        <div className="relative md:mt-4">
          <div className="mb-3 flex items-center gap-2.5" aria-hidden>
            <span className="h-2.5 w-2.5 shrink-0 rounded-full border border-[#5BC0BE]/50 bg-[#5BC0BE]/40" />
            <span className="h-px flex-1 bg-gradient-to-r from-[#5BC0BE]/30 to-[#5BC0BE]/10" />
          </div>
          <div className="rounded-2xl border border-[#5BC0BE]/30 bg-[#5BC0BE]/5 p-5">
            <div className="text-xs uppercase tracking-wider text-gray-400">The expansion</div>
            <div className="mt-1 text-2xl font-bold text-white">{slice.sites > 0 ? `${slice.sites} sites` : '—'}</div>
            <div className="text-sm text-[#5BC0BE]">
              hold the top 10% of reported methane{slice.kg > 0 ? ` · ${fmtKg(slice.kg)}` : ''}
            </div>
            <p className="mt-3 text-xs leading-relaxed text-gray-400">
              {sliceKw != null ? `~${fmtMw(sliceKw)} of average power` : 'Modelled power'} from {Math.round(slice.actualShare * 100)}% of reported gas.{' '}
              {slice.ventedKg > 0 ? `Only ${fmtKg(slice.ventedKg)} of this slice is published as vented.` : ''}
            </p>
          </div>
        </div>

        {/* Rung 3 */}
        <div className="relative md:mt-8">
          <div className="mb-3 flex items-center gap-2.5" aria-hidden>
            <span className="h-2.5 w-2.5 shrink-0 rounded-full border border-[#FF8C00]/50 bg-[#FF8C00]/40" />
            <span className="h-px flex-1 bg-gradient-to-r from-[#FF8C00]/40 to-transparent" />
          </div>
          <div className="rounded-2xl border border-[#FF8C00]/40 bg-[#FF8C00]/10 p-5">
            <div className="text-xs uppercase tracking-wider text-[#FF8C00]">The first pilot</div>
            <div className="mt-1 text-2xl font-bold text-white">1 site</div>
            <div className="text-sm text-[#FF8C00]">{PILOT.name}</div>
            <p className="mt-3 text-xs leading-relaxed text-gray-300">
              {PILOT.source}: {PILOT.ventedKgDay.toLocaleString('en-CA')} kg/day marked vented of {PILOT.reportedKgDay.toLocaleString('en-CA')} kg/day reported.
              {' '}~{fmtMw(pilotKw)} → {pilotAsics.toLocaleString('en-CA')} S21 XP miners → {pilotBtcYear != null ? `≈${pilotBtcYear.toFixed(0)} BTC/yr gross at today's network rate.` : 'bitcoin figure loads from mempool.space.'}
            </p>
          </div>
        </div>
      </div>

      <p className="mt-4 text-xs leading-relaxed text-gray-500">
        Reported methane is not a pipe already built. Every rung needs a host, a real gas stream, a permit, a generator quote and a grid-free site design — none of which is signed yet. The pilot figures use the same Jenbacher-class 90% daily-average rule as each site card and the live network rate for bitcoin.{' '}
        <Link href="/pitch" className="text-[#5BC0BE] hover:underline">See the full model on the pitch page →</Link>
      </p>
    </section>
  )
}
