import type { LiveStats } from '@/types/live-stats'
import { formatCompactNumber } from '@/lib/format-number'
import { deploymentReadiness, liveModelRevenueNetwork } from '@/lib/dashboard-metrics'

export type HomeKpiItem = {
  key: string
  label: string
  value: string
  sub?: string
  href?: string
  /** Rich ELI16 tooltip copy (design-tokens: data-tip + data-tip-title) */
  tipTitle?: string
  tip?: string
}

export type ReadinessMini = {
  score: number
  label: string
}

function fmtUsd(n: number): string {
  if (n >= 1_000_000_000) return `$${(n / 1_000_000_000).toFixed(2)}B`
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}K`
  return `$${n.toLocaleString('en-CA')}`
}

/** Compact emission label for cards (e.g. 12.4K kg/day). */
export function formatEmissionCompact(kgDay: number, decimals = 1): string {
  return `${formatCompactNumber(kgDay, decimals)} kg/day`
}

export function readinessMini(stats: LiveStats): ReadinessMini {
  const { score, label } = deploymentReadiness(stats)
  return { score, label }
}

/** KPI strip items for home hero area — sourced from live-stats + live BTC. */
export function homeKpiItems(stats: LiveStats, btcUsd: number): HomeKpiItem[] {
  const readiness = deploymentReadiness(stats)
  const revenue = liveModelRevenueNetwork(stats, btcUsd)
  const vented = stats.totals.ch4VentedKgDay
  const splitSites = stats.totals.sitesWithSplit

  return [
    {
      key: 'sites',
      label: 'Mapped sites',
      value: stats.siteCount.toLocaleString(),
      sub: `${(stats.withReportedCh4 ?? 2588).toLocaleString()} with reported CH₄ · ${(stats.highConfidenceWithEmission ?? 675).toLocaleString()} high-confidence`,
      href: '/sites',
      tipTitle: 'Mapped sites — honest split',
      tip: `${stats.siteCount.toLocaleString()} locations mapped from ECCC open data, of which ${(stats.withReportedCh4 ?? 2588).toLocaleString()} carry a reported CH₄ figure and ${(stats.highConfidenceWithEmission ?? 675).toLocaleString()} are flagged high-confidence. High-confidence is a data-quality flag on the ECCC filing record (complete, recent), not a field measurement — we do not call any site verified.`,
    },
    {
      key: 'emissions',
      label: 'CH₄ reported',
      value: formatCompactNumber(stats.totals.emissionKgDay, 2),
      sub: vented != null
        ? `kg/day · ${formatCompactNumber(vented, 0)} vented (published, ${(splitSites ?? 0).toLocaleString()} sites)`
        : 'kg/day',
      href: '/dashboard',
      tipTitle: 'Reported methane daily',
      tip: `Total CH₄ reported to ECCC across these sites. Only part of it is published as vented: ${vented != null ? formatCompactNumber(vented, 0) + ' kg/day' : 'a subset'} across ${(splitSites ?? 0).toLocaleString()} sites publish a vent-or-flare split — the rest is flared, unsplit, or filed without a split and we do not claim which. Methane is ~28× more potent than CO₂ over 100 years (~80× over 20).`,
    },
    {
      key: 'readiness',
      label: 'Portfolio quality',
      value: String(readiness.score),
      sub: readiness.label,
      href: '/dashboard',
      tipTitle: 'Portfolio quality score',
      tip: 'A 0–100 read on the dataset itself: 35% share of sites scoring 80+, 25% mega and large emitters, 20% high-confidence records and 20% modelled generator capacity. It is not a deployment count — no site is operating.',
    },
    {
      key: 'revenue',
      label: 'Model revenue',
      value: fmtUsd(revenue),
      sub: 'annual @ live BTC',
      href: '/pitch',
      tipTitle: 'Modelled revenue — network rate',
      tip: `What the portfolio could earn in a year at today's Bitcoin price, priced at the network-derived hashprice (450 BTC/day subsidy ÷ current difficulty). A modelled ceiling — every reported tonne captured, before costs, never promised. The optimistic 0.0000009 BTC/TH/day basis is shown beside it on the pitch page.`,
    },
    {
      key: 'co2e',
      label: 'CO₂e avoidable',
      value: formatCompactNumber(stats.impact.co2eAvoided100PctTonnes, 1),
      sub: 't/yr @ 100% capture',
      href: '/education',
      tipTitle: 'Avoidable CO₂e',
      tip: 'Tonnes of CO₂-equivalent that stop entering the atmosphere each year if the methane at these sites is captured. 100% capture is the ceiling, not the promise.',
    },
  ]
}

/** WebSite schema enrichment from live-stats. */
export function websiteSchemaExtras(stats: LiveStats) {
  const readiness = deploymentReadiness(stats)
  return {
    numberOfItems: stats.siteCount,
    aggregateRating: undefined,
    potentialAction: {
      '@type': 'SearchAction',
      target: 'https://stranded.giveabit.io/map?site={search_term_string}',
      'query-input': 'required name=search_term_string',
    },
    about: {
      '@type': 'Thing',
      name: 'Canadian stranded methane sites',
      description: `${stats.siteCount} mapped ECCC sites (${(stats.withReportedCh4 ?? 2588)} with reported CH₄, ${(stats.highConfidenceWithEmission ?? 675)} high-confidence) · avg score ${stats.totals.avgStrandedScore} · portfolio quality ${readiness.score}/100`,
    },
  }
}