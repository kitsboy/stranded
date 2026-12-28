'use client'

import { useEffect, useMemo, useState, Suspense, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  MapPin,
  Flame,
  Cloud,
  BarChart3,
  Bitcoin,
  DollarSign,
  Presentation,
  Link2,
  Check,
  Download,
} from 'lucide-react'
import type { LiveStats } from '@/types/live-stats'
import { useBtcUsd } from '@/components/BtcPriceProvider'
import { useLocale } from '@/lib/useLocale'
import { tf } from '@/lib/i18n'
import { OFFICIAL_PLANT_COUNT, OFFICIAL_REMOTE_COUNT } from '@/lib/energy-build'
import { SENSITIVITY_PRESETS, type SensitivityPresetId, applyPresetRevenueBand } from '@/lib/sensitivity-presets'
import { formatCompactNumber } from '@/lib/format-number'
import { provinceOpportunities, scoreHistogramToScores } from '@/lib/pitch-metrics'
import PitchStatCard from '@/components/pitch/PitchStatCard'
import PitchCaptureSimulator from '@/components/pitch/PitchCaptureSimulator'
import PitchProvinceRank from '@/components/pitch/PitchProvinceRank'
import ScoreHistogram from '@/components/ScoreHistogram'
import { useReducedMotion } from '@/lib/useReducedMotion'
import { buildNostrShareUrl } from '@/lib/nostr-share'
import { markPageReady } from '@/lib/performance'
import PitchSpeakerNotes from '@/components/PitchSpeakerNotes'
import HowTheMathWorks from '@/components/HowTheMathWorks'
import CaptureHutSizer from '@/components/CaptureHutSizer'
import SovereignPensionPlan from '@/components/SovereignPensionPlan'
import GlobalCapitalDirectory from '@/components/GlobalCapitalDirectory'

const PROD_URL = 'https://stranded.giveabit.io'

const SOURCE_TYPE_LABELS: Record<string, string> = {
  landfill_waste: 'Landfill & Municipal Waste',
  oil_gas_extraction: 'Oil & Gas Wellheads',
  oil_sands: 'Oil Sands Operations',
  coal_mining: 'Coal Mining Venting',
  gas_processing: 'Gas Processing Plants',
  pipeline_transmission: 'Pipeline & Transmission',
  industrial_other: 'Industrial Facilities',
  power_generation: 'Power Generation',
  pulp_paper: 'Pulp & Paper Mills',
  refinery: 'Refineries',
  oil_gas_support: 'Oil & Gas Support',
}

const GENSET_LABELS: Record<string, string> = {
  mobile250: 'Mobile 250 kW Skid',
  jenbacher316: 'INNIO Jenbacher J316 (850 kW)',
  cat3520: 'Caterpillar G3520H (2.0 MW)',
  man: 'MAN 20V35/44G (10.5 MW)',
  cummins1500: 'Cummins QSK60G (1.5 MW)',
  capstone200: 'Capstone C200 (200 kW)',
  wartsila34sg: 'Wärtsilä 20V34SG (9.5 MW)',
  fuelcell500: 'Solid Oxide Fuel Cell (500 kW)',
}

const PROVINCE_SHORT_NAMES: Record<string, string> = {
  'British Columbia': 'B.C.',
  'Nova Scotia': 'Nova Scotia',
  'New Brunswick': 'New Brunswick',
  'Newfoundland and Labrador': 'Nfld & Lab.',
  'Northwest Territories': 'N.W.T.',
  'Prince Edward Island': 'P.E.I.',
}

const COLORS = ['#FF8C00', '#5BC0BE', '#A78BFA', '#34D399', '#F472B6', '#60A5FA', '#FBBF24', '#FB7185', '#4ADE80', '#C084FC', '#38BDF8', '#F97316', '#2DD4BF']

function fmt(n: number) {
  return n.toLocaleString('en-CA')
}

function fmtUsd(n: number) {
  if (n >= 1_000_000_000) return `$${(n / 1_000_000_000).toFixed(2)}B`
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}K`
  return `$${fmt(n)}`
}

function BarChart({ items, maxBars = 8 }: { items: { label: string; value: number; pct?: number }[]; maxBars?: number }) {
  const slice = items.slice(0, maxBars)
  const max = Math.max(...slice.map(i => i.value), 1)
  return (
    <div className="space-y-3">
      {slice.map((item, i) => (
        <div key={item.label} className="group">
          <div className="mb-1.5 flex justify-between gap-2 text-xs">
            <span className="truncate pr-2 text-gray-300">{item.label}</span>
            <span className="shrink-0 tabular-nums text-gray-400">
              {fmt(item.value)}
              {item.pct != null && <span className="ml-1 text-gray-400">({item.pct}%)</span>}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white/5">
            <motion.div
              initial={{ width: 0 }}
              whileInView={{ width: `${(item.value / max) * 100}%` }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: i * 0.05 }}
              className="h-full rounded-full"
              style={{ background: `linear-gradient(90deg, ${COLORS[i % COLORS.length]}, ${COLORS[(i + 1) % COLORS.length]}88)` }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

function DonutRing({ segments }: { segments: { label: string; value: number; color: string }[] }) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1
  let offset = 0
  const r = 42
  const c = 2 * Math.PI * r
  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row">
      <svg viewBox="0 0 100 100" className="h-36 w-36 shrink-0 -rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="14" />
        {segments.map(seg => {
          const pct = seg.value / total
          const dash = pct * c
          const el = (
            <circle
              key={seg.label}
              cx="50" cy="50" r={r}
              fill="none"
              stroke={seg.color}
              strokeWidth="14"
              strokeDasharray={`${dash} ${c - dash}`}
              strokeDashoffset={-offset}
              strokeLinecap="butt"
            />
          )
          offset += dash
          return el
        })}
      </svg>
      <div className="w-full flex-1 space-y-2 text-xs">
        {segments.map(seg => (
          <div key={seg.label} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: seg.color }} />
            <span className="min-w-0 flex-1 truncate text-gray-300">{seg.label.replace(/_/g, ' ')}</span>
            <span className="shrink-0 tabular-nums text-gray-400">{fmt(seg.value)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function PitchContent() {
  const searchParams = useSearchParams()
  const { locale, t } = useLocale()
  const embedParam = searchParams.get('embed')
  const present = searchParams.get('present') === '1'
  const embed = embedParam === '1' || embedParam === '2' || present
  const embedMinimal = embedParam === '2' || present
  const autoAdvance = present || embedParam === '2'
  const reducedMotion = useReducedMotion()
  const [stats, setStats] = useState<LiveStats | null>(null)
  const btc = useBtcUsd()
  const [error, setError] = useState('')
  const [btcSensitivity, setBtcSensitivity] = useState(100)
  const [activePreset, setActivePreset] = useState<SensitivityPresetId>('base')
  const [capturePct, setCapturePct] = useState(5)
  const [linkCopied, setLinkCopied] = useState(false)

  useEffect(() => {
    if (embed) document.documentElement.classList.add('pitch-embed')
    if (embedMinimal) document.documentElement.classList.add('pitch-embed-2')
    if (present) document.documentElement.classList.add('pitch-present')
    return () => {
      document.documentElement.classList.remove('pitch-embed')
      document.documentElement.classList.remove('pitch-embed-2')
      document.documentElement.classList.remove('pitch-present')
    }
  }, [embed, embedMinimal, present])

  useEffect(() => {
    if (!autoAdvance || reducedMotion || !stats) return
    const sections = Array.from(document.querySelectorAll('[data-pitch-section]')) as HTMLElement[]
    if (sections.length < 2) return
    let idx = 0
    const timer = window.setInterval(() => {
      idx = (idx + 1) % sections.length
      sections[idx].scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 8000)
    return () => window.clearInterval(timer)
  }, [autoAdvance, reducedMotion, stats])

  useEffect(() => {
    fetch('/data/live-stats.json')
      .then(r => { if (!r.ok) throw new Error('stats missing'); return r.json() })
      .then(s => { setStats(s); markPageReady('pitch') })
      .catch(() => setError(t('pitchStatsError')))
  }, [t])

  useEffect(() => {
    if (!stats) return
    let cancelled = false
    const script = document.createElement('script')
    script.src = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js'
    script.async = true
    script.onload = () => {
      if (cancelled) return
      const canvas = document.getElementById('pitch-province-chart') as HTMLCanvasElement
      if (!canvas || !(window as any).Chart) return
      const Chart = (window as any).Chart
      if ((canvas as any)._chart) (canvas as any)._chart.destroy()
      const chart = new Chart(canvas, {
        type: 'bar',
        data: {
          labels: stats.provinces.slice(0, 10).map(p => PROVINCE_SHORT_NAMES[p.name] || p.name),
          datasets: [{
            label: 'Sites',
            data: stats.provinces.slice(0, 10).map(p => p.count),
            backgroundColor: COLORS.slice(0, 10),
            borderRadius: 8,
          }],
        },
        options: {
          responsive: true,
          plugins: { legend: { display: false } },
          scales: {
            y: { ticks: { color: '#94a3b8' }, grid: { color: '#334155' } },
            x: { ticks: { color: '#94a3b8' } },
          },
        },
      })
      ;(canvas as any)._chart = chart
    }
    script.onerror = () => { /* BarChart fallback still renders */ }
    document.head.appendChild(script)
    return () => {
      cancelled = true
      script.remove()
    }
  }, [stats])

  const adjustedBtc = useMemo(() => btc * (btcSensitivity / 100), [btc, btcSensitivity])

  const liveRevenue = useMemo(() => {
    if (!stats) return 0
    return Math.round(stats.valueModel.annualBtc * adjustedBtc)
  }, [stats, adjustedBtc])

  const monteCarlo = useMemo(() => {
    if (!stats) return { low: 0, mid: 0, high: 0 }
    const base = Math.round(stats.valueModel.annualBtc * btc)
    return {
      low: applyPresetRevenueBand(base, SENSITIVITY_PRESETS.bear),
      mid: applyPresetRevenueBand(base, SENSITIVITY_PRESETS.base),
      high: applyPresetRevenueBand(base, SENSITIVITY_PRESETS.bull),
    }
  }, [stats, btc])

  const applySensitivityPreset = (id: SensitivityPresetId) => {
    const preset = SENSITIVITY_PRESETS[id]
    setActivePreset(id)
    setBtcSensitivity(Math.round(preset.btcMultiplier * 100))
  }

  const tierItems = useMemo(() => {
    if (!stats) return []
    const labels: Record<string, string> = {
      mega: 'Mega (≥20k kg/day)',
      large: 'Large (5k–20k)',
      medium: 'Medium (1k–5k)',
      small: 'Small (100–1k)',
      micro: 'Micro (<100)',
    }
    return Object.entries(stats.emissionTiers)
      .map(([k, v]) => ({ label: labels[k] || k, value: v }))
      .sort((a, b) => b.value - a.value)
  }, [stats])

  const provinceRank = useMemo(() => (stats ? provinceOpportunities(stats, adjustedBtc) : []), [stats, adjustedBtc])

  const histogramScores = useMemo(() => {
    if (!stats?.scoreHistogram?.length) return []
    return scoreHistogramToScores(stats.scoreHistogram)
  }, [stats])

  const copyPitchLink = useCallback(() => {
    const url = `${typeof window !== 'undefined' ? window.location.origin : PROD_URL}/pitch?present=1`
    navigator.clipboard?.writeText(url).then(() => {
      setLinkCopied(true)
      setTimeout(() => setLinkCopied(false), 2000)
    })
  }, [])

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 text-center text-gray-400">
        <p>{error}</p>
        <Link href="/" className="text-[#5BC0BE] hover:underline mt-4 inline-block">← Home</Link>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="pitch-loading-pulse text-gray-400">{t('pitchLoading')}</div>
      </div>
    )
  }

  const totals = stats.totals
  const i = stats.impact

  return (
    <div className="pitch-page min-h-[calc(100vh-3.5rem)] overflow-x-hidden">
      <PitchSpeakerNotes present={present} />
      {/* Hero */}
      <section data-pitch-section className="pitch-hero relative px-6 pb-12 pt-14 text-center">
        <div className="pitch-hero-mesh pointer-events-none absolute inset-0" />
        <div className="relative mx-auto max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#FF8C00]/25 bg-[#FF8C00]/10 px-4 py-1.5 text-xs tracking-widest text-[#FF8C00]"
          >
            <span className="pitch-live-dot h-2 w-2 rounded-full bg-[#FF8C00]" />
            {t('pitchLiveBadge')} · {new Date(stats.generatedAt).toLocaleDateString('en-CA')}
            {stats.ecccReportingYear && (
              <span className="text-[#FF8C00]/70">· {t('pitchEcccYear')} {stats.ecccReportingYear}</span>
            )}
          </motion.div>
          <h1 className="mb-4 text-5xl font-bold tracking-tighter md:text-7xl">
            <span className="bg-gradient-to-r from-[#FF8C00] via-[#FFB347] to-[#5BC0BE] bg-clip-text text-transparent">
              {t('pitchTitle')}
            </span>
            <br />
            <span className="text-3xl font-medium text-gray-300 md:text-4xl">{t('pitchSubtitle')}</span>
          </h1>
          <p className="mx-auto mb-8 max-w-2xl text-lg text-gray-400">
            {tf(locale, 'pitchHeroDesc', { count: fmt(stats.siteCount), provinces: String(stats.provinceCount) })}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/map" className="pitch-cta-primary px-6 py-3 rounded-xl bg-[#FF8C00] font-semibold text-[#1e293b] transition hover:bg-[#FF8C00]/90">
              {t('pitchOpenMap')}
            </Link>
            <Link href="/Marketing-Hub.html" className="px-6 py-3 rounded-xl border border-[#5BC0BE]/50 text-[#5BC0BE] transition hover:bg-[#5BC0BE]/10">
              {t('pitchMarketingHub')}
            </Link>
            <Link href="/pitch?present=1" className="no-print inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-white/25 transition hover:bg-white/10">
              <Presentation className="h-4 w-4" />
              {t('pitchPresentMode')}
            </Link>
            <button type="button" onClick={copyPitchLink} className="no-print inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-white/25 transition hover:bg-white/10">
              {linkCopied ? <Check className="h-4 w-4 text-green-400" /> : <Link2 className="h-4 w-4" />}
              {linkCopied ? t('pitchLinkCopied') : t('pitchShareLink')}
            </button>
            <button type="button" onClick={() => window.print()} className="no-print px-6 py-3 rounded-xl border border-white/25 transition hover:bg-white/10">
              {t('pitchPrintPdf')}
            </button>
            <a
              href="/docs/stranded-eu-funding-board-deck.pdf"
              download
              className="no-print inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-[#FF8C00]/60 bg-[#FF8C00]/10 text-[#FFB347] font-semibold transition hover:bg-[#FF8C00]/20"
            >
              <Download className="h-4 w-4" />
              {t('pitchDownloadDeck')}
            </a>
          </div>
        </div>
      </section>

      {/* Live ticker */}
      <div className="pitch-ticker border-y border-white/10 bg-black/30 py-2.5">
        <div className="pitch-ticker-track flex gap-10 whitespace-nowrap text-xs text-gray-400">
          {[...Array(2)].map((_, dup) => (
            <span key={dup} className="inline-flex shrink-0 items-center gap-10">
              <span><strong className="text-[#FF8C00]">{fmt(stats.siteCount)}</strong> mapped sites</span>
              <span><strong className="text-[#5BC0BE]">{formatCompactNumber(totals.emissionKgDay, 2)}</strong> kg CH₄/day</span>
              <span><strong className="text-[#A78BFA]">{formatCompactNumber(totals.ch4TonnesYear, 1)} t</strong> CH₄/yr</span>
              <span><strong className="text-[#34D399]">{totals.avgStrandedScore}</strong> avg score</span>
              <span><strong className="text-[#FBBF24]">{fmtUsd(btc)}</strong> live BTC</span>
              <span><strong className="text-[#F472B6]">{fmtUsd(liveRevenue)}</strong> model revenue</span>
            </span>
          ))}
        </div>
      </div>

      {/* Headline stats — fixed grid */}
      <section data-pitch-section className="border-b border-white/10 bg-black/25 px-6 py-10 pitch-print">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-6">
          <PitchStatCard
            label={t('pitchVerifiedSites')}
            value={fmt(stats.siteCount)}
            sub={`${fmt(stats.withReportedCh4 ?? 2588)} w/ CH₄ · ${fmt(stats.highConfidenceWithEmission ?? 675)} high-conf`}
            icon={MapPin}
            accent="#FF8C00"
            delay={0}
          />
          <PitchStatCard
            label={t('pitchDailyMethane')}
            value={`${fmt(totals.emissionKgDay)} kg`}
            compactValue={`${formatCompactNumber(totals.emissionKgDay, 2)} kg`}
            sub={t('pitchDailyMethaneSub')}
            icon={Flame}
            accent="#5BC0BE"
            delay={0.05}
          />
          <PitchStatCard
            label={t('pitchCh4Year')}
            value={`${fmt(totals.ch4TonnesYear)} t`}
            compactValue={`${formatCompactNumber(totals.ch4TonnesYear, 1)} t`}
            icon={Cloud}
            accent="#A78BFA"
            delay={0.1}
          />
          <PitchStatCard
            label={t('pitchAvgScore')}
            value={String(totals.avgStrandedScore)}
            sub={tf(locale, 'pitchAvgScoreSub', { count: String(totals.highScoreSites) })}
            icon={BarChart3}
            accent="#34D399"
            delay={0.15}
          />
          <PitchStatCard
            label={t('pitchLiveBtc')}
            value={fmtUsd(btc)}
            sub={t('pitchLiveBtcSub')}
            icon={Bitcoin}
            accent="#FBBF24"
            delay={0.2}
          />
          <PitchStatCard
            label={t('pitchModelRevenue')}
            value={fmtUsd(liveRevenue)}
            compactValue={fmtUsd(liveRevenue)}
            sub={t('pitchModelRevenueSub')}
            icon={DollarSign}
            accent="#F472B6"
            delay={0.25}
          />
        </div>
      </section>

      {/* Province density */}
      <section data-pitch-section className="pitch-print mx-auto max-w-6xl px-6 py-10">
        <h2 className="mb-4 text-xl font-bold">{t('pitchSiteDensity')}</h2>
        <div className="grid grid-cols-4 gap-2 md:grid-cols-7 md:gap-3">
          {stats.provinces.map((p, idx) => (
            <motion.div
              key={p.name}
              whileHover={{ scale: 1.04 }}
              className="rounded-xl border p-2.5 text-center transition md:p-3"
              style={{ backgroundColor: `${COLORS[idx % COLORS.length]}22`, borderColor: `${COLORS[idx % COLORS.length]}66` }}
            >
              <div className="text-base font-bold tabular-nums md:text-lg">{p.count}</div>
              <div className="truncate text-label text-gray-300 md:text-label" title={p.name}>{PROVINCE_SHORT_NAMES[p.name] || p.name}</div>
              <div className="text-label text-gray-400 md:text-label">{p.pct}%</div>
            </motion.div>
          ))}
        </div>
        <canvas id="pitch-province-chart" className="no-print mt-6 w-full max-h-64" height={200} />
      </section>

      {/* NEW: Portfolio Capture Simulator */}
      <PitchCaptureSimulator
        stats={stats}
        capturePct={capturePct}
        onCaptureChange={setCapturePct}
        liveRevenueUsd={liveRevenue}
        title={t('pitchCaptureTitle')}
        desc={t('pitchCaptureDesc')}
        sitesLabel={t('pitchCaptureSites')}
        co2eLabel={t('pitchCaptureCo2e')}
        btcLabel={t('pitchCaptureBtc')}
        revenueLabel={t('pitchCaptureRevenue')}
        powerLabel={t('pitchCapturePower')}
      />

      {/* Codified 6-Step Math Walkthrough */}
      <section data-pitch-section className="mx-auto max-w-6xl px-6 py-8">
        <HowTheMathWorks />
      </section>

      {/* Methane Capture Huts & Turnkey ASIC BOM */}
      <section data-pitch-section className="mx-auto max-w-6xl px-6 py-8">
        <CaptureHutSizer />
      </section>

      {/* Sovereign Canadian Bitcoin Pension Plan (10% Flat Tax Compact) */}
      <section data-pitch-section className="mx-auto max-w-6xl px-6 py-8">
        <SovereignPensionPlan fullPortfolioAnnualBtc={stats.valueModel.annualBtc} />
      </section>

      {/* Global Capital & Grants Directory */}
      <section data-pitch-section className="mx-auto max-w-6xl px-6 py-8">
        <GlobalCapitalDirectory />
      </section>

      {/* NEW: Province Opportunity Rank */}
      <PitchProvinceRank
        provinces={provinceRank}
        title={t('pitchProvinceRankTitle')}
        desc={t('pitchProvinceRankDesc')}
      />

      {/* Charts row 1 */}
      <section data-pitch-section className="mx-auto max-w-6xl px-6 py-10">
        <h2 className="mb-2 text-2xl font-bold">{t('pitchGeographyScale')}</h2>
        <p className="mb-8 text-sm text-gray-400">{t('pitchGeoDesc')}</p>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="pitch-panel rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#5BC0BE]">{t('pitchSitesByProvince')}</h3>
            <BarChart items={stats.provinces.map(p => ({ label: p.name, value: p.count, pct: p.pct }))} />
          </div>
          <div className="pitch-panel rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#FF8C00]">{t('pitchEmissionTiers')}</h3>
            <BarChart items={tierItems} />
          </div>
        </div>
      </section>

      {/* Score distribution + charts row 2 */}
      <section data-pitch-section className="mx-auto max-w-6xl px-6 pb-14">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {histogramScores.length > 0 && (
            <div className="pitch-panel rounded-2xl border border-white/10 bg-white/[0.03] p-6 lg:col-span-1">
              <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#34D399]">{t('pitchScoreDist')}</h3>
              <ScoreHistogram scores={histogramScores} />
            </div>
          )}
          <div className="pitch-panel rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#A78BFA]">{t('pitchSourceTypes')}</h3>
            <DonutRing segments={stats.sourceTypes.slice(0, 6).map((s, idx) => ({
              label: SOURCE_TYPE_LABELS[s.name] || s.name.replace(/_/g, ' '),
              value: s.count,
              color: COLORS[idx % COLORS.length],
            }))} />
          </div>
          <div className="pitch-panel rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#34D399]">{t('pitchRecommendedGensets')}</h3>
            <BarChart items={stats.gensetRecommendations.map(g => ({
              label: GENSET_LABELS[g.id] || g.id,
              value: g.count,
              pct: g.pct,
            }))} maxBars={5} />
          </div>
        </div>
      </section>

      {/* BTC Sensitivity */}
      <section data-pitch-section className="pitch-print mx-auto max-w-4xl px-6 py-10">
        <h2 className="mb-4 text-xl font-bold">{t('pitchSensitivity')}</h2>
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
          <div className="mb-4 flex flex-wrap gap-2">
            {(Object.keys(SENSITIVITY_PRESETS) as SensitivityPresetId[]).map(id => (
              <button
                key={id}
                type="button"
                onClick={() => applySensitivityPreset(id)}
                className={`rounded-full border px-3 py-1.5 text-xs transition ${activePreset === id ? 'border-[#FF8C00] bg-[#FF8C00]/15 text-[#FF8C00]' : 'border-white/15 text-gray-400 hover:border-white/30'}`}
              >
                {SENSITIVITY_PRESETS[id].label}
              </button>
            ))}
          </div>
          <p className="mb-2 text-label text-gray-400">{SENSITIVITY_PRESETS[activePreset].description}</p>
          <label className="text-xs text-gray-400">
            {tf(locale, 'pitchBtcScenario', { pct: String(btcSensitivity), price: adjustedBtc.toLocaleString() })}
          </label>
          <input
            type="range"
            min={40}
            max={200}
            value={btcSensitivity}
            onChange={e => setBtcSensitivity(+e.target.value)}
            className="pitch-range mt-2 w-full accent-[#FBBF24]"
          />
          <div className="mt-6 grid grid-cols-1 gap-4 text-center text-sm sm:grid-cols-3">
            <div className="rounded-xl border border-red-500/30 bg-red-500/5 p-4">
              <div className="text-gray-400">{t('pitchBear')}</div>
              <div className="text-lg font-bold text-red-400 sm:text-xl">{fmtUsd(monteCarlo.low)}</div>
            </div>
            <div className="rounded-xl border border-[#FF8C00]/30 bg-[#FF8C00]/5 p-4">
              <div className="text-gray-400">{t('pitchBase')}</div>
              <div className="text-lg font-bold text-[#FF8C00] sm:text-xl">{fmtUsd(monteCarlo.mid)}</div>
            </div>
            <div className="rounded-xl border border-green-500/30 bg-green-500/5 p-4">
              <div className="text-gray-400">{t('pitchBull')}</div>
              <div className="text-lg font-bold text-green-400 sm:text-xl">{fmtUsd(monteCarlo.high)}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Impact + Value */}
      <section data-pitch-section className="pitch-print border-y border-white/10 bg-gradient-to-r from-[#FF8C00]/08 via-transparent to-[#5BC0BE]/08 px-6 py-14">
        <div className="mx-auto max-w-6xl">
          <h2 className="mb-8 text-center text-2xl font-bold">{t('pitchClimateImpact')}</h2>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-[#5BC0BE]/30 bg-[#5BC0BE]/5 p-6 text-center">
              <div className="text-3xl font-bold tabular-nums text-[#5BC0BE] sm:text-4xl">{fmt(i.co2eAvoided5PctTonnes)}</div>
              <div className="mt-2 text-sm text-gray-400">{t('pitchCo2e5')}</div>
              <div className="mt-1 text-xs text-gray-400">~{i.sitesAt5Pct} sites · GWP {i.methaneGwp}×</div>
            </div>
            <div className="rounded-2xl border border-[#FF8C00]/30 bg-[#FF8C00]/5 p-6 text-center">
              <div className="text-3xl font-bold tabular-nums text-[#FF8C00] sm:text-4xl">{fmt(i.co2eAvoided100PctTonnes)}</div>
              <div className="mt-2 text-sm text-gray-400">{t('pitchCo2eFull')}</div>
            </div>
            <div className="rounded-2xl border border-[#FBBF24]/30 bg-[#FBBF24]/5 p-6 text-center">
              <div className="text-3xl font-bold tabular-nums text-[#FBBF24] sm:text-4xl">{stats.valueModel.annualBtc.toFixed(1)}</div>
              <div className="mt-2 text-sm text-gray-400">{t('pitchBtcYr')}</div>
              <div className="mt-1 text-xs text-[#FBBF24]/80">{fmtUsd(liveRevenue)} @ live price</div>
            </div>
          </div>
          <div className="mt-8 grid gap-4 text-sm text-gray-400 md:grid-cols-2">
            <div className="rounded-xl border border-[#FBBF24]/20 bg-[#FBBF24]/5 p-4 md:col-span-2" data-testid="batten-validation-line">
              <span className="font-semibold text-white">The site class the industry is moving on:</span>{' '}
              1 Canadian facility reports venting at or above 1.5 t CH₄/hour — and our largest landfill by reported CH₄ (Essex-Windsor, 32,544 kg/day ≈ 1.36 t/hr) sits within ~10% of that 1.5 t/hr class that public reporting (@DSBatten, 2026-09-10) says landed a Bitcoin-mining deal. ECCC publishes no venting/flaring split for landfill gas (filed under &quot;Waste&quot;), so we make no venting claim about that landfill — we rank it purely on reported CH₄. Third-party context only — no partnership, endorsement, or use of our data is implied.
            </div>
            <div className="rounded-xl border border-white/10 p-4">
              <span className="font-medium text-white">{t('pitchGenCapacity')}:</span>{' '}
              {fmt(totals.totalGeneratorKW)} kW estimated across portfolio (Jenbacher-class derate model)
            </div>
            <div className="rounded-xl border border-white/10 p-4">
              <span className="font-medium text-white">{t('pitchDataConfidence')}:</span>{' '}
              High {stats.confidenceCounts.high || 0} · Medium {stats.confidenceCounts.medium || 0} · Low {stats.confidenceCounts.low || 0}
            </div>
          </div>
        </div>
      </section>

      {/* Top sites */}
      <section data-pitch-section className="mx-auto max-w-6xl px-6 py-14">
        <h2 className="mb-2 text-2xl font-bold">{t('pitchTopOpportunities')}</h2>
        <p className="mb-6 text-sm text-gray-400">{t('pitchTopDesc')}</p>
        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.04] text-left text-xs uppercase tracking-wider text-gray-400">
                <th className="px-4 py-3 w-8">#</th>
                <th className="px-4 py-3">Site</th>
                <th className="px-4 py-3">Province</th>
                <th className="px-4 py-3 text-right">kg/day</th>
                <th className="px-4 py-3 text-right">Score</th>
                <th className="px-4 py-3">Genset</th>
              </tr>
            </thead>
            <tbody>
              {stats.topSites.slice(0, 10).map((site, idx) => (
                <tr key={site.id} className="border-b border-white/5 transition hover:bg-white/[0.03]">
                  <td className="px-4 py-3 text-gray-400 tabular-nums">{idx + 1}</td>
                  <td className="px-4 py-3">
                    <Link href={`/map?site=${site.id}`} className="text-[#5BC0BE] hover:underline">
                      {site.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-gray-400">{site.province}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-[#FF8C00]">{fmt(site.emissionKgDay)}</td>
                  <td className="px-4 py-3 text-right">
                    <span className={`inline-flex min-w-[2.5rem] justify-center rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${site.score >= 80 ? 'bg-green-500/20 text-green-400' : 'bg-white/10 text-gray-300'}`}>
                      {site.score}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-300">{GENSET_LABELS[site.genset] || site.genset}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Codified Terminology & Sound Money Lexicon */}
      <section data-pitch-section className="mx-auto max-w-6xl px-6 pb-14" data-testid="pitch-terminology-lexicon">
        <div className="rounded-3xl border border-[#5BC0BE]/30 bg-gradient-to-br from-[#0f172a] via-[#111c2d] to-[#0b111f] p-6 md:p-8">
          <div className="mb-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#5BC0BE]/35 bg-[#5BC0BE]/10 px-3 py-1 text-xs font-semibold tracking-wider text-[#5BC0BE]">
              CODIFIED TERMINOLOGY · HONEST DEFINITIONS
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white">
              Sound Money, Sovereign Wealth &amp; Environmental Abatement — Key Terms Defined
            </h2>
            <p className="mt-1 text-sm text-gray-300 max-w-3xl">
              To align energy operators, fiscal conservatives, environmental engineers, and institutional capital, every term on this platform follows strict physical and financial definitions:
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 text-xs">
            <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
              <div className="font-semibold text-[#FF8C00] mb-1">Sound Money &amp; Hard-Asset Treasury</div>
              <p className="text-gray-300 leading-relaxed">
                Bitcoin has a mathematically fixed supply of 21,000,000 coins secured by thermodynamic Proof-of-Work. Converting vented waste methane into Bitcoin turns a decaying environmental liability into an un-debaseable sovereign reserve asset.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
              <div className="font-semibold text-[#5BC0BE] mb-1">Sovereign Wealth Fund (10% Flat Royalty)</div>
              <p className="text-gray-300 leading-relaxed">
                Modeled on Norway&apos;s Government Pension Fund Global and the Alberta Heritage Savings Trust Fund: a proposed 10% flat production royalty in native BTC on off-grid stranded mining (0 kW grid draw), held long-term for Canadian citizens.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
              <div className="font-semibold text-[#34D399] mb-1">GWP₁₀₀ (28×) vs. GWP₂₀ (80×) Methane Destruction</div>
              <p className="text-gray-300 leading-relaxed">
                Methane traps ~28× more heat than CO₂ over 100 years and ~80× over 20 years (IPCC AR5). Combusting CH₄ in a reciprocating generator converts it to CO₂ + H₂O — never &quot;zero emissions&quot;, but a ~28–80× warming reduction per molecule vs. raw venting.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
              <div className="font-semibold text-[#FBBF24] mb-1">Live Network vs. Optimistic Hashprice</div>
              <p className="text-gray-300 leading-relaxed">
                <strong>Network-derived (~0.41–0.50 sat/TH/d)</strong> is strictly derived from the Bitcoin blockchain (daily block issuance ÷ global hashrate; the 0.41 figure is the frozen 1.1 ZH/s reference, the live figure is on the home page). <strong>Optimistic Model (0.90 sat/TH/d)</strong> models a higher hashprice cycle or co-product uplift and is always explicitly labelled.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
              <div className="font-semibold text-[#A78BFA] mb-1">Two-SPV Ring-Fenced Capital Stack</div>
              <p className="text-gray-300 leading-relaxed">
                Most federal/provincial grants and 30% Clean Tech ITCs exclude ASIC miners. <strong>SPV 1 (Clean Abatement Power Co.)</strong> owns the scrubber, genset, and co-gen heat loop (grant-eligible); <strong>SPV 2 (Compute Offtaker Co.)</strong> owns the ASIC capture huts and signs a behind-the-meter PPA.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
              <div className="font-semibold text-[#F472B6] mb-1">ECCC GHGRP Open Data &amp; Flux Split</div>
              <p className="text-gray-300 leading-relaxed">
                Of 2,611 mapped ECCC facilities, 2,588 report CH₄ and 675 are high-confidence. Only 1,064 sites publish a venting vs. flaring split (800 flaring, 747 venting); for the remaining 1,547 (mostly landfills filed under &quot;Waste&quot;), we never invent a split.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section data-pitch-section className="mx-auto max-w-4xl px-6 pb-20 text-center">
        <h2 className="mb-4 text-3xl font-bold">{t('pitchCtaTitle')}</h2>
        <p className="mb-8 text-gray-400">
          {tf(locale, 'pitchCtaDesc', {
            count: fmt(stats.siteCount),
            plants: OFFICIAL_PLANT_COUNT.toLocaleString(),
            remote: OFFICIAL_REMOTE_COUNT.toLocaleString(),
          })}
          {' '}Production: <a href={PROD_URL} className="text-[#5BC0BE] hover:underline">{PROD_URL}</a>
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link href="/education" className="rounded-xl border border-white/20 bg-white/10 px-6 py-3 transition hover:bg-white/15">{t('pitchEducation')}</Link>
                    <Link href="/sites" className="rounded-xl border border-white/20 bg-white/10 px-6 py-3 transition hover:bg-white/15">{t('pitchAllSites')}</Link>
                    <Link href="/investors" className="rounded-xl border border-[#FF8C00]/50 px-6 py-3 text-[#FFB347] transition hover:bg-[#FF8C00]/10">Investor &amp; Partner Materials</Link>
          <a
            href={buildNostrShareUrl(
              `Stranded Value — ${fmt(stats.siteCount)} methane sites, ${OFFICIAL_PLANT_COUNT.toLocaleString()} renewable plants, ${OFFICIAL_REMOTE_COUNT.toLocaleString()} remote communities. Miner math only where power is recorded.`,
              `${PROD_URL}/pitch`,
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl border border-[#A78BFA]/50 px-6 py-3 text-[#A78BFA] transition hover:bg-[#A78BFA]/10"
          >
            Share on Nostr
          </a>
          <a href="https://sherpacarta.org?ref=stranded&ctx=pitch" target="_blank" rel="noopener noreferrer" className="rounded-xl border border-[#5BC0BE]/40 px-6 py-3 text-[#5BC0BE] transition hover:bg-[#5BC0BE]/10">{t('pitchSherpacarta')}</a>
          <a href={stats.urls.dataSource} target="_blank" rel="noopener noreferrer" className="rounded-xl border border-[#5BC0BE]/40 px-6 py-3 text-[#5BC0BE] transition hover:bg-[#5BC0BE]/10">{t('pitchEccc')}</a>
        </div>
        <p className="mt-10 text-label text-gray-600">
          Stats generated {new Date(stats.generatedAt).toLocaleString('en-CA')} · Not financial advice
        </p>
        <p className="mt-3 text-label text-gray-500">
          The map can also show official NRCan renewable plants and remote communities. Those dots are government locations, not Stranded Scores. The plant file is mostly August 2017. <Link href="/map" className="text-[#5BC0BE] hover:underline">Open the map</Link> and turn on Official energy overlays.
        </p>
      </section>
    </div>
  )
}

export default function PitchPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-gray-400">Loading pitch deck…</div>}>
      <PitchContent />
    </Suspense>
  )
}