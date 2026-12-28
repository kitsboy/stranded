export type LiveStats = {
  generatedAt: string
  version: string
  buildId?: string
  /** Commit this build was produced from — the deploy-verification marker. */
  commit?: string
  commitShort?: string
  siteCount: number
  provinceCount: number
  provinces: {
    name: string
    count: number
    pct: number
    emissionKgDay?: number
    ch4TonnesYear?: number
    estRevenueUsd?: number
  }[]
  sourceTypes: { name: string; count: number; pct: number }[]
  gensetRecommendations: { id: string; count: number; pct: number }[]
  emissionTiers: Record<string, number>
  confidenceCounts: Record<string, number>
  /** Honesty counts — never claim "verified" for the whole dataset. */
  withReportedCh4: number
  highConfidenceWithEmission: number
  totals: {
    emissionKgDay: number
    avgEmissionKgDay: number
    ch4TonnesYear: number
    avgStrandedScore: number
    totalGeneratorKW: number
    highScoreSites: number
    /** Published vented/flared split only (sites that publish it). */
    ch4VentedKgDay?: number
    ch4FlaredKgDay?: number
    sitesWithVented?: number
    sitesWithFlared?: number
    sitesWithSplit?: number
  }
  impact: {
    co2eAvoided5PctTonnes: number
    co2eAvoided100PctTonnes: number
    sitesAt5Pct: number
    methaneGwp: number
    methaneGwp20?: number
  }
  valueModel: {
    defaultBtcUsd: number
    roughDailyBtc: number
    annualBtc: number
    annualRevenueUsd: number
    /** Network-derived basis (subsidy only) — the honest headline. */
    networkBtcPerThDay?: number
    networkBasis?: string
    annualBtcNetwork?: number
    annualRevenueUsdNetwork?: number
    /** Older payback cards' 0.0000009 BTC/TH/day basis — labelled optimistic. */
    optimisticBtcPerThDay?: number
    note: string
  }
  topSites: {
    id: string
    name: string
    province: string
    emissionKgDay: number
    score: number
    genset: string
    ch4TonnesYear: number
  }[]
  routes: Record<string, string>
  urls: {
    production: string
    github: string
    dataSource: string
  }
  /** Max reference_year across ECCC facility records */
  ecccReportingYear?: number
  scoreHistogram?: { bucket: string; count: number }[]
}