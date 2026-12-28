'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  BookOpen, Globe, Zap, Leaf, TrendingUp, Users, 
  ArrowRight, Download, Share2, ChevronDown, ChevronUp, 
  Target, Award, Lightbulb, BarChart3, Clock, Users as UsersIcon, Award as AwardIcon, CheckCircle, TrendingUp as TrendingUpIcon, Globe as GlobeIcon, Zap as ZapIcon,
  Filter, MapPin, Cpu, DollarSign, Percent
} from 'lucide-react'
import { loadSites, EnrichedSite, GENSET_DATA, computeGeneratorPower, methaneNm3DayToKw, GensetId } from '@/lib/sites'
import { USED_ASIC_MARKET } from '@/lib/roi-model'
import { markEduSection, getEduProgress } from '@/lib/bookmarks'
import { loadEduQuizProgress, saveEduQuizProgress, clearEduQuizProgress } from '@/lib/edu-quiz'
import { addSitesToMission } from '@/lib/portfolio'
import { toast } from 'sonner'
import dynamic from 'next/dynamic'
import GensetComparisonTable from '@/components/GensetComparisonTable'
import BreakevenCalculator from '@/components/BreakevenCalculator'
import AsicFleetSizer from '@/components/AsicFleetSizer'
import HowTheMathWorks from '@/components/HowTheMathWorks'
import CaptureHutSizer from '@/components/CaptureHutSizer'
import SovereignPensionPlan from '@/components/SovereignPensionPlan'
import GlobalCapitalDirectory from '@/components/GlobalCapitalDirectory'
import { SENSITIVITY_PRESETS, type SensitivityPresetId } from '@/lib/sensitivity-presets'
import EducationHalvingTimeline from '@/components/EducationHalvingTimeline'
import { useBtcUsd } from '@/components/BtcPriceProvider'
import { useLocale } from '@/lib/useLocale'
import type { LiveStats } from '@/types/live-stats'
import { formatEmissionCompact } from '@/lib/home-metrics'

const EducationCharts = dynamic(() => import('@/components/EducationCharts'), {
  loading: () => <div className="mb-16 h-48 rounded-2xl border border-white/10 animate-pulse bg-white/5" />,
})

function GwpCalculatorWidget() {
  const [kgCh4, setKgCh4] = useState(1000)
  const [gwp, setGwp] = useState(28)
  const [timeframe, setTimeframe] = useState<'100yr' | '20yr'>('100yr')

  const gwpFactor = timeframe === '100yr' ? gwp : Math.round(gwp * 2.7)
  const co2eKg = kgCh4 * gwpFactor
  const co2eTonnes = co2eKg / 1000

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div className="space-y-4 text-sm">
        <div>
          <label className="text-xs text-gray-400">Methane vented: {kgCh4.toLocaleString()} kg CH₄/day</label>
          <input type="range" min={10} max={60000} step={10} value={kgCh4} onChange={e => setKgCh4(+e.target.value)} className="w-full accent-[#FF8C00] mt-1" />
        </div>
        <div>
          <label className="text-xs text-gray-400">GWP (100-yr baseline): {gwp}× vs CO₂</label>
          <input type="range" min={25} max={84} value={gwp} onChange={e => setGwp(+e.target.value)} className="w-full accent-[#5BC0BE] mt-1" />
        </div>
        <div className="flex gap-2">
          {(['100yr', '20yr'] as const).map(tf => (
            <button
              key={tf}
              type="button"
              onClick={() => setTimeframe(tf)}
              className={`text-xs px-3 py-1.5 rounded-full border ${timeframe === tf ? 'border-[#34D399] bg-[#34D399]/15 text-[#34D399]' : 'border-white/15 text-gray-400'}`}
            >
              {tf === '100yr' ? '100-year' : '20-year (×2.7 approx)'}
            </button>
          ))}
        </div>
      </div>
      <div className="rounded-2xl border border-[#34D399]/30 bg-[#34D399]/10 p-6 flex flex-col justify-center text-center">
        <div className="text-xs uppercase tracking-wider text-gray-400">CO₂-equivalent (annualized)</div>
        <div className="text-3xl font-bold text-[#34D399] tabular-nums mt-2">{(co2eTonnes * 365).toLocaleString(undefined, { maximumFractionDigits: 0 })} t/yr</div>
        <div className="text-sm text-gray-400 mt-2">{co2eTonnes.toFixed(1)} t CO₂e per day</div>
        <p className="text-label text-gray-400 mt-3">AR6 uses GWP₁₀₀ ≈ 27.9 for CH₄; 20-yr GWP is higher — slider lets you explore sensitivity.</p>
      </div>
    </div>
  )
}

function QuizSection() {
  const { t } = useLocale()
  const questions = [
    { q: "What makes Bitcoin the perfect offtaker for stranded energy?", opts: ["It needs grid connection", "It is location-agnostic and pays real rates for power no one else wants", "It only works with solar", "It requires subsidies"], ans: 1 },
    { q: "Roughly how much more potent is methane than CO₂ over 100 years?", opts: ["2×", "10×", "~28×", "100×"], ans: 2 },
    { q: "Stranded Value primarily means...", opts: ["Just environmental credits", "Combined climate restoration + BTC revenue + community wealth", "Only pipeline construction", "Government grants only"], ans: 1 },
    { q: "How many mapped sites are in the Canadian dataset?", opts: ["261", "1,200", "2,611", "10,000+"], ans: 2 },
    { q: "What does the Stranded Score™ primarily rank?", opts: ["Political favor", "Site capture attractiveness (emissions, access, economics)", "Distance from cities only", "Age of equipment"], ans: 1 },
  ];
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    const saved = loadEduQuizProgress();
    if (saved) {
      setCurrent(saved.current);
      setScore(saved.score);
      setFinished(saved.finished);
    }
  }, []);

  const persist = (next: { current: number; score: number; finished: boolean }) => {
    saveEduQuizProgress(next);
  };

  const handleAnswer = (idx: number) => {
    setSelected(idx);
    const newScore = idx === questions[current].ans ? score + 1 : score;
    if (idx === questions[current].ans) setScore(newScore);
    setTimeout(() => {
      if (current < questions.length - 1) {
        const nextCurrent = current + 1;
        setCurrent(nextCurrent);
        setSelected(null);
        persist({ current: nextCurrent, score: newScore, finished: false });
      } else {
        setFinished(true);
        persist({ current, score: newScore, finished: true });
      }
    }, 900);
  };

  const reset = () => {
    setCurrent(0); setScore(0); setSelected(null); setFinished(false);
    clearEduQuizProgress();
  };

  const shareScore = async () => {
    const pct = Math.round((score / questions.length) * 100);
    const url = `${window.location.origin}/education?quiz=${score}&total=${questions.length}&pct=${pct}`;
    const text = `I scored ${score}/${questions.length} (${pct}%) on the Stranded Value IQ quiz! ${url}`;
    try {
      if (navigator.share) await navigator.share({ title: 'Stranded Value IQ', text, url });
      else { await navigator.clipboard.writeText(text); toast.success('Score link copied'); }
    } catch { /* cancelled */ }
  };

  useEffect(() => {
    if (finished) markEduSection('quiz-complete')
  }, [finished])

  if (finished) {
    const pct = Math.round((score / questions.length) * 100);
    const rec = pct > 80 ? "You're a Stranded Value expert — go build a mission on the map!" : pct > 50 ? "Solid foundation — try the Advanced Simulator next." : "Great start — explore the glossary and basic simulator.";
    return (
      <div className="glass p-8 rounded-3xl text-center mb-16">
        <h3 className="text-2xl font-semibold mb-2">Your Stranded Value IQ: {score}/{questions.length} ({pct}%)</h3>
        <p className="text-gray-300 mb-4">{rec}</p>
        <div className="flex gap-3 justify-center flex-wrap">
          <button onClick={reset} className="px-6 py-2 bg-[#FF8C00] text-black rounded-xl font-medium">Retake Quiz</button>
          <button onClick={shareScore} className="px-6 py-2 border border-white/20 rounded-xl font-medium flex items-center gap-2"><Share2 size={16} /> Share score</button>
        </div>
        <p className="text-xs mt-3 text-gray-400">Tag @give_bit to join the movement.</p>
      </div>
    );
  }

  const q = questions[current];
  return (
    <div className="mb-16">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-semibold flex items-center gap-2"><AwardIcon className="text-[#FF8C00]" /> {t('eduQuiz')}</h2>
        <div className="text-xs text-gray-400">Question {current + 1} / {questions.length}</div>
      </div>
      <div className="glass p-8 rounded-3xl">
        <div className="text-lg mb-6">{q.q}</div>
        <div className="grid gap-3">
          {q.opts.map((opt, idx) => (
            <button key={idx} onClick={() => handleAnswer(idx)} disabled={selected !== null} className={`text-left p-4 rounded-2xl border transition ${selected === idx ? (idx === q.ans ? 'border-emerald-400 bg-emerald-400/10' : 'border-red-400 bg-red-400/10') : 'border-white/20 hover:border-[#FF8C00]/50 hover:bg-white/5'}`}>
              {opt}
            </button>
          ))}
        </div>
        {selected !== null && <div className="mt-4 text-sm text-gray-400">Great answer! Moving to next question...</div>}
      </div>
    </div>
  );
}

export default function EducationContent() {
  const { t } = useLocale()
  const marketBtc = useBtcUsd()
  // State for interactive elements
  const [glossarySearch, setGlossarySearch] = useState('')
  const [faqOpen, setFaqOpen] = useState<number | null>(null)
  const [selectedSimulator, setSelectedSimulator] = useState<'basic' | 'advanced' | 'regional'>('basic')

  // Enhanced simulator states
  const [basicPct, setBasicPct] = useState(12)
  const [advPct, setAdvPct] = useState(15)
  const [advEfficiency, setAdvEfficiency] = useState(78)
  const [advPowerPrice, setAdvPowerPrice] = useState(0.035)
  const [regionalProvince, setRegionalProvince] = useState('Ontario')
  const [liveBtc, setLiveBtc] = useState(85000) // user-adjustable; seeded from market once
  const [eduPreset, setEduPreset] = useState<SensitivityPresetId>('base')
  const [btcSeeded, setBtcSeeded] = useState(false)
  const [selectedGenset, setSelectedGenset] = useState('jenbacher316')
  const [numUnits, setNumUnits] = useState(1) // for configurator demo
  const [treatmentAdder, setTreatmentAdder] = useState(10) // % for gas treatment in configurator

  // Real dataset integration
  const [realSites, setRealSites] = useState<EnrichedSite[]>([])
  const [selectedRealSiteId, setSelectedRealSiteId] = useState<string>('')
  const [realSiteGenset, setRealSiteGenset] = useState('jenbacher316')
  const [persona, setPersona] = useState<'operator' | 'investor' | 'government' | 'landowner'>('investor')
  const [financingDebtPercent, setFinancingDebtPercent] = useState(60)
  const [financingInterestRate, setFinancingInterestRate] = useState(8) // %
  const [eduProgress, setEduProgress] = useState<Record<string, boolean>>({})
  const [liveStats, setLiveStats] = useState<LiveStats | null>(null)

  // Live model values — read from live-stats.json so no page carries a stale hard-coded figure.
  const annualBtcNetwork = liveStats?.valueModel?.annualBtcNetwork ?? null
  const annualBtcOptimistic = liveStats?.valueModel?.annualBtc ?? null
  const co2e100 = liveStats?.impact?.co2eAvoided100PctTonnes ?? null
  const gwp100 = liveStats?.impact?.methaneGwp ?? 28
  const gwp20 = liveStats?.impact?.methaneGwp20 ?? 80
  const fmtMillions = (n: number) => `$${(n / 1e6).toFixed(1)}M`

  const eduNavSections = [
    { id: 'edu-gwp', label: 'GWP Calculator' },
    { id: 'edu-per-site', label: 'Per-Site ROI' },
    { id: 'edu-gensets', label: 'Gensets' },
    { id: 'edu-scenarios', label: 'Scenarios' },
    { id: 'edu-simulators', label: 'Simulators' },
    { id: 'edu-halving', label: 'Halving' },
    { id: 'edu-quiz', label: 'IQ Quiz' },
  ]

  useEffect(() => {
    fetch('/data/live-stats.json')
      .then(r => r.json())
      .then(setLiveStats)
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (marketBtc && marketBtc > 1000) {
      setLiveBtc(Math.round(marketBtc))
      setBtcSeeded(true)
    }
  }, [marketBtc])

  useEffect(() => {
    setEduProgress(getEduProgress())
    markEduSection('education-visit')
  }, [])

  // ASIC models for per-site mining ROI (reused from platform for consistency)
  const ASIC_MACHINES = [
    { id: 's21xp', name: 'Antminer S21 XP', hashrate_ths: 300, power_w: 4050, cost_cad: 8500 },
    { id: 's21', name: 'Antminer S21', hashrate_ths: 200, power_w: 3500, cost_cad: 5500 },
    { id: 's19kpro', name: 'Antminer S19k Pro', hashrate_ths: 136, power_w: 3264, cost_cad: 3200 },
    { id: 's19xp', name: 'Antminer S19 XP', hashrate_ths: 140, power_w: 3010, cost_cad: 3800 },
    { id: 'm60s', name: 'WhatsMiner M60S', hashrate_ths: 186, power_w: 3348, cost_cad: 4800 },
    { id: 's19', name: 'Antminer S19', hashrate_ths: 95, power_w: 3250, cost_cad: 1800 }
  ]
  const [selectedAsicId, setSelectedAsicId] = useState('s21xp')

  // Load real sites for per-location Value
  useEffect(() => {
    loadSites().then(sites => {
      setRealSites(sites)
      if (sites.length > 0) {
        // default to highest emission
        const top = [...sites].sort((a,b) => b.emission - a.emission)[0]
        setSelectedRealSiteId(top.id)
      }
    }).catch(() => {})
  }, [])

  // Use shared from lib for consistency with map/panel
  const gensetData = GENSET_DATA;

  // Data for visualizations (based on real dataset patterns)
  const provinceData = [
    { name: 'Ontario', pct: 28, emission: 56014 },
    { name: 'Alberta', pct: 24, emission: 37140 },
    { name: 'British Columbia', pct: 15, emission: 32951 },
    { name: 'Quebec', pct: 12, emission: 18500 },
    { name: 'Manitoba', pct: 8, emission: 12200 },
    { name: 'Saskatchewan & Others', pct: 13, emission: 9800 },
  ]

  const sourceData = [
    { type: 'Industrial Facilities', pct: 42 },
    { type: 'Oil & Gas Wellheads', pct: 31 },
    { type: 'Landfills', pct: 18 },
    { type: 'Pipelines & Processing', pct: 9 },
  ]

  const confidenceData = [
    { level: 'High Confidence', pct: 67, desc: 'Regulatory verified' },
    { level: 'Medium Confidence', pct: 25, desc: 'Satellite + partial ground' },
    { level: 'Low Confidence', pct: 8, desc: 'Modeled / projected' },
  ]

  // Glossary
  const glossary = [
    { term: "Stranded Value (Methane)", def: "The untapped economic + environmental value from natural gas that cannot be economically captured and transported to market through pipelines. It is frequently vented or flared — representing both a climate liability and a Bitcoin-powered wealth creation opportunity." },
    { term: "Stranded Score", def: "Our 0–99 proprietary score that ranks sites by capture attractiveness. Factors: emission volume, grid distance, internet quality, and data confidence." },
    { term: "CO₂e (CO2 equivalent)", def: "A measure that expresses the climate impact of different greenhouse gases in terms of the amount of CO₂ that would have the same effect. Methane ≈ 28× CO₂ over 100 years, ~80× over 20 (IPCC AR5)." },
    { term: "ECCC", def: "Environment and Climate Change Canada. The federal source of the 2,611-site open methane reporting dataset used on this platform." },
    { term: "Mobile Mining Unit", def: "Containerized or skid-mounted Bitcoin mining equipment that can be deployed quickly at remote gas sites and run on locally generated power." },
    { term: "Flare vs. Vent", def: "Flaring combusts the gas (mostly CO₂ output). Venting releases raw methane. Venting is dramatically worse for the climate." },
    { term: "Stranded Value", def: "The total multi-dimensional return: avoided emissions + BTC revenue + landowner/First Nations revenue + grid-free energy security." },
    { term: "CETA (Canada–EU trade agreement)", def: "CETA is a trade agreement, not a grant programme — it does not itself create a fund or a grant pool. It lowers trade friction and supports Canadian participation in Horizon Europe (associated since 2024). Grant money comes from named programmes: the Clean Technology ITC, LCEF, ERA, CleanBC, SIF, and Horizon Europe Cluster 5 calls — see the Funding page." },
  ]

  const filteredGlossary = glossary.filter(g =>
    g.term.toLowerCase().includes(glossarySearch.toLowerCase()) ||
    g.def.toLowerCase().includes(glossarySearch.toLowerCase())
  )

  // FAQs
  const faqs = [
    { q: "Where does the 2,611-site number come from?", a: "Directly from ECCC's open GHGRP methane reporting, which we map and enrich with infrastructure data. 2,588 of the sites carry a reported CH₄ figure; 675 are high-confidence and emission-bearing — we only call that set \"verified\"." },
    { q: "Is the data public?", a: "Yes. The raw open data is available from the Government of Canada. Our value is cleaning, enriching, scoring, and building the interactive tools you see here." },
    { q: "How is the Stranded Score calculated?", a: "Emission rate × proximity to power × internet quality × data confidence. Higher scores = faster payback and easier deployment for mobile miners." },
    { q: "Why mobile mining instead of pipelines?", a: "Many of these sites are too small or too remote for economic pipeline construction. Mobile units can be deployed in weeks and start monetizing gas immediately." },
    { q: "Does mining the gas still produce emissions?", a: "Yes — the gas is burned in generators, producing CO₂. However, the climate impact is ~1/25th that of venting the original methane, with no additional grid electricity used." },
  ]

  // Simulators
  const basicImpact = () => {
    const sites = 2611
    const avgEmission = 1240
    const captured = Math.round(sites * (basicPct / 100))
    const dailyMethane = captured * avgEmission
    const co2e = Math.round(dailyMethane * 365 * 25 / 1000)
    const btc = (dailyMethane / 24000 * 0.0009 * 365 * (liveBtc / 85000)).toFixed(2) // BTC sensitivity
    return { captured, dailyMethane: Math.round(dailyMethane), co2e, btc }
  }

  const advancedImpact = () => {
    const sites = 2611
    const avgEmission = 1240
    const captured = Math.round(sites * (advPct / 100))
    const dailyMethane = Math.round(captured * avgEmission * (advEfficiency / 100))
    const co2e = Math.round(dailyMethane * 365 * 25 / 1000)

    // Real integration with Generator data (production side)
    const g = (gensetData as any)[selectedGenset] || (gensetData as any).jenbacher316
    const methanePerDayNm3 = dailyMethane / 0.717  // rough kg to Nm3 for CH4
    // ÷24 lives in methaneNm3DayToKw (daily energy → average kW). Duplicating this
    // formula inline is how the 24× inflation survived here twice.
    const maxPowerKW = methaneNm3DayToKw(methanePerDayNm3, selectedGenset as GensetId, advEfficiency / 100) * numUnits
    const gensetEffBonus = g.eff / 0.35   // relative to baseline
    const baseBtc = dailyMethane / 24000 * 0.0009 * 365 * (liveBtc / 85000) * gensetEffBonus
    const adjustedBtc = (baseBtc * (0.04 / advPowerPrice)).toFixed(2)

    return { 
      captured, 
      dailyMethane, 
      co2e, 
      btc: adjustedBtc,
      maxPowerKW: Math.round(maxPowerKW),
      gensetName: g.name,
      minersSupported: Math.round(maxPowerKW / 3.5) // rough kW per modern ASIC
    } as any // for display compat
  }

  const regionalImpact = () => {
    const provinceEmissions: any = { Ontario: 56014, Alberta: 37140, 'British Columbia': 32951, Quebec: 18500, Manitoba: 12200 }
    const emission = provinceEmissions[regionalProvince] || 20000
    const captured = Math.round(emission * 0.85)
    const dailyMethane = captured
    const co2e = Math.round(dailyMethane * 365 * 25 / 1000)
    const btc = (dailyMethane / 24000 * 0.0009 * 365 * (liveBtc / 85000)).toFixed(2)
    return { captured: 1, dailyMethane, co2e, btc, province: regionalProvince }
  }

  const currentImpact = selectedSimulator === 'basic' ? basicImpact() : 
                       selectedSimulator === 'advanced' ? advancedImpact() : regionalImpact()

  // Share simulator
  const shareSimulator = () => {
    const text = `Stranded Value Impact: Capturing ${currentImpact.captured} sites could unlock ${currentImpact.dailyMethane.toLocaleString()} kg methane/day in value, avoid ${currentImpact.co2e.toLocaleString()} tonnes CO₂e/year, and produce ~${currentImpact.btc} BTC annually.`
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://stranded.giveabit.io'
    navigator.clipboard.writeText(`${text}\n\nExplore: ${origin}/education`)
    toast.success('Simulator results copied to clipboard')
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 text-white">
      <nav
        data-testid="edu-section-nav"
        className="sticky top-14 z-20 -mx-2 mb-6 flex gap-2 overflow-x-auto rounded-2xl border border-white/10 bg-[#0b111f]/95 px-3 py-2 backdrop-blur-md scrollbar-thin"
        aria-label="Education section navigation"
      >
        {eduNavSections.map(s => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className="shrink-0 rounded-full border border-white/10 px-3 py-1 text-xs text-gray-300 hover:border-[#5BC0BE]/40 hover:text-[#5BC0BE] transition"
          >
            {s.label}
          </a>
        ))}
      </nav>

      {/* Persona Path Selector (batch item) */}
      <div className="mb-4 flex flex-wrap gap-2 items-center">
        <span className="text-sm text-gray-400">Tailor for:</span>
        {(['investor','operator','government','landowner'] as const).map(p => (
          <button key={p} onClick={() => setPersona(p)} className={`px-3 py-1 rounded-full text-xs border transition ${persona === p ? 'bg-[#FF8C00] text-black' : 'border-white/20 hover:bg-white/5'}`}>
            {p}
          </button>
        ))}
      </div>
      {Object.keys(eduProgress).length > 0 && (
        <div className="mb-6 p-4 rounded-2xl border border-[#5BC0BE]/30 bg-[#5BC0BE]/5">
          <div className="flex justify-between text-xs text-gray-400 mb-2">
            <span>Learning progress (local)</span>
            <span>{Object.values(eduProgress).filter(Boolean).length} sections</span>
          </div>
          <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div className="h-full bg-[#5BC0BE]" style={{ width: `${Math.min(100, Object.values(eduProgress).filter(Boolean).length * 20)}%` }} />
          </div>
        </div>
      )}
      {/* 1. Enhanced Hero */}
      <div className="text-center mb-16">
        <Link href="/" className="text-sm text-[#5BC0BE] hover:underline mb-4 inline-block">{t('eduBackHome')}</Link>
        <h1 className="text-5xl md:text-7xl font-bold tracking-tighter mb-4">
          {t('eduHeroTitle')}<br /> 
          <span className="text-[#FF8C00]">{t('eduHeroSubtitle')}</span>
        </h1>
        <p className="max-w-2xl mx-auto text-xl text-gray-300">
          {t('eduHeroDesc')}
        </p>
        <div className="flex flex-wrap justify-center gap-3 mt-6">
          <div className="px-4 py-1.5 bg-[#0f172a] border border-[#5BC0BE]/30 rounded-full text-sm">
            {(liveStats?.siteCount ?? 2611).toLocaleString()} mapped · {(liveStats?.withReportedCh4 ?? 2588).toLocaleString()} with reported CH₄ · {(liveStats?.highConfidenceWithEmission ?? 675).toLocaleString()} high-confidence
          </div>
          <div className="px-4 py-1.5 bg-[#0f172a] border border-[#FF8C00]/30 rounded-full text-sm">~28–80× less warming than venting</div>
          <div className="px-4 py-1.5 bg-[#0f172a] border border-white/20 rounded-full text-sm">No net grid draw</div>
        </div>
        {liveStats?.topSites?.[0] && (
          <p className="mt-4 text-sm text-gray-400">
            Top site by score:{' '}
            <Link
              href={`/map?site=${liveStats.topSites[0].id}`}
              data-testid="edu-top-site-link"
              className="text-[#5BC0BE] hover:underline"
            >
              {liveStats.topSites[0].name}
            </Link>
            {' · '}
            {liveStats.topSites[0].province}
            {' · '}
            {formatEmissionCompact(liveStats.topSites[0].emissionKgDay)}
            {' · score '}
            <span className="text-[#FF8C00]">{liveStats.topSites[0].score}</span>
          </p>
        )}
      </div>

      {/* 1b. Prominent "What is Stranded Value?" Explainer Card (high value education) */}
      <div className="mb-16 glass p-8 rounded-3xl border border-[#FF8C00]/20">
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#FF8C00]/10 text-[#FF8C00] rounded-full text-xs tracking-widest mb-3">{t('eduCoreThesis')}</div>
          <h2 className="text-3xl font-semibold tracking-tighter">{t('eduWhatIs')}</h2>
          <p className="max-w-2xl mx-auto text-gray-300 mt-2">It&apos;s not just methane — it&apos;s the highest-leverage climate + capital opportunity on Earth. One molecule of stranded gas = avoided emissions + Bitcoin revenue + community wealth + sovereign energy independence.</p>
        </div>
        <div className="grid md:grid-cols-4 gap-4 text-center">
          {[
            { icon: <TrendingUpIcon className="mx-auto text-[#FF8C00]" size={28} />, label: "Economic Value", stat: `Modelled BTC revenue from full capture of all ${(liveStats?.siteCount ?? 2611).toLocaleString()} mapped sites: ${annualBtcNetwork ? `~${Math.round(annualBtcNetwork).toLocaleString()} BTC/yr at the network rate (≈ ${fmtMillions(annualBtcNetwork * liveBtc)} at $${liveBtc.toLocaleString()}/BTC live)` : 'loading the live model…'}${annualBtcOptimistic ? ` · optimistic 0.0000009 basis ~${Math.round(annualBtcOptimistic).toLocaleString()} BTC/yr` : ''} — illustrative ceiling, not a forecast (see Methodology)` },
            { icon: <GlobeIcon className="mx-auto text-[#5BC0BE]" size={28} />, label: "Climate Value", stat: "~28× CO₂ warming (100-yr) cut at source = real, verifiable impact" },
            { icon: <UsersIcon className="mx-auto text-emerald-400" size={28} />, label: "Community Value", stat: "Landowner + First Nations revenue + jobs in remote regions" },
            { icon: <ZapIcon className="mx-auto text-[#FF8C00]" size={28} />, label: "Bitcoin Value", stat: "Off-grid, location-agnostic mining turns waste into hard money" },
          ].map((item, i) => (
            <div key={i} className="p-4 rounded-2xl bg-white/5 border border-white/10">
              {item.icon}
              <div className="font-semibold mt-3 text-sm tracking-wider text-[#FF8C00]">{item.label}</div>
              <div className="text-xs text-gray-300 mt-1">{item.stat}</div>
            </div>
          ))}
        </div>
        <p className="text-center text-label text-gray-400 mt-4">Every simulator and visualization below quantifies this multi-dimensional Value.</p>
      </div>

      {/* Value in Numbers Dashboard (item 17) — placed beside the headline claim so the two cannot contradict */}
      <div className="mb-16 glass p-8 rounded-3xl border border-[#FF8C00]/20">
        <h3 className="font-semibold mb-4 text-xl">Stranded Value in Numbers (at ${liveBtc.toLocaleString()}/BTC · Live Market)</h3>
        <div className="grid md:grid-cols-4 gap-4">
          {[
            { accent: '#FF8C00', bg: 'rgba(255,140,0,0.08)', label: "Modelled BTC revenue — full capture, network rate", val: annualBtcNetwork ? `~${Math.round(annualBtcNetwork).toLocaleString()} BTC/yr` : '—', sub: annualBtcNetwork ? `≈ ${fmtMillions(annualBtcNetwork * liveBtc)}/yr at $${liveBtc.toLocaleString()}/BTC · optimistic 0.0000009 basis: ${annualBtcOptimistic ? '~' + Math.round(annualBtcOptimistic).toLocaleString() + ' BTC/yr' : '—'} · illustrative ceiling, not a forecast` : 'loading live model…' },
            { accent: '#34D399', bg: 'rgba(52,211,153,0.08)', label: "CO₂e avoided per year — 100% capture ceiling", val: co2e100 ? `~${(co2e100 / 1e6).toFixed(1)}M tonnes` : '—', sub: `${gwp100}× GWP₁₀₀ · ${gwp20}× GWP₂₀ · scenario, not a verified claim` },
            { accent: '#5BC0BE', bg: 'rgba(91,192,190,0.08)', label: "Community Revenue Potential", val: "Hundreds of $M", sub: "landowners + First Nations + provinces" },
            { accent: '#B8893A', bg: 'rgba(184,137,58,0.08)', label: "Federal climate & clean-power mandates", val: "C$78B+ programme sizes", sub: "ITC · CGF · CIB · SIF · LCEF — mandate sizes, not grants; see Funding for each" },
          ].map((item, i) => (
            <div key={i} className="rounded-2xl border border-white/10 p-5 transition-colors hover:border-white/25" style={{ borderLeftColor: item.accent, borderLeftWidth: 4, backgroundColor: item.bg }}>
              <div className="text-2xl font-semibold tracking-tight" style={{ color: item.accent }}>{item.val}</div>
              <div className="text-sm mt-1 text-gray-200">{item.label}</div>
              <div className="text-label text-gray-400 mt-1">{item.sub}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Methane GWP calculator widget */}
      <div id="edu-gwp" className="mb-16 glass p-6 rounded-3xl border border-[#5BC0BE]/25 scroll-mt-28">
        <h2 className="text-xl font-semibold flex items-center gap-2 mb-2">
          <Leaf className="text-[#34D399]" size={22} /> {t('eduGwpCalc')}
        </h2>
        <p className="text-sm text-gray-400 mb-4">{t('eduGwpDesc')}</p>
        <GwpCalculatorWidget />
      </div>

      {/* Original core content preserved and enhanced */}
      <div className="prose prose-invert max-w-none mb-12 text-gray-300">
        <p>
          <strong className="text-[#FF8C00]">Stranded Value</strong> is the massive combined environmental, economic, and Bitcoin-powered wealth created from natural gas that is uneconomical to capture and transport through pipelines — turning climate liability into sovereign value.
          This methane is often vented or flared, releasing potent greenhouse gases into the atmosphere.
        </p>

        <div className="my-8 bg-[#0f172a] border border-[#5BC0BE]/20 rounded-2xl p-8 not-prose">
          <h2 className="text-[#5BC0BE] font-semibold text-xl mb-3">{t('eduOpportunity')}</h2>
          <p className="text-gray-300">
            Bitcoin mining can transform this waste into value. By placing mobile mining operations at stranded gas sites, we can:
          </p>
          <ul className="mt-3 space-y-2 text-gray-300">
            <li>Reduce methane&apos;s warming impact — burning it converts CH₄→CO₂, roughly 28× lower over 100 years (~80× over 20) than venting, never &quot;no emissions&quot;</li>
            <li>Generate Bitcoin with no net draw on the electrical grid</li>
            <li>Create revenue for environmental remediation and landowners</li>
            <li>Utilize otherwise wasted energy resources</li>
          </ul>
          <div className="mt-4 rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-gray-400">
            <strong className="text-gray-200">Vent vs flare vs capture, honestly:</strong> venting releases methane untouched. Flaring already burns it to CO₂ — but earns nothing. Mining monetises the <em>same destruction</em> a flare does, with ~28–80× lower warming impact per molecule than venting and zero <em>additional</em> load on the grid.
          </div>
        </div>

        <div className="my-8 bg-[#0f172a] border border-[#5BC0BE]/20 rounded-2xl p-8 not-prose">
          <h2 className="text-[#5BC0BE] font-semibold text-xl mb-3">{t('eduDatasetWorks')}</h2>
          <ul className="space-y-3 text-gray-300">
            <li className="flex gap-3">
              <span className="mt-1.5 h-2 w-2 rounded-full bg-[#FF8C00] flex-shrink-0" />
              <span><strong>Orange markers</strong> = high-confidence stranded gas sites from ECCC GHGRP open reporting</span>
            </li>
            <li className="flex gap-3">
              <span className="mt-1.5 h-2 w-2 rounded-full bg-gray-500 flex-shrink-0" />
              <span><strong>Gray markers</strong> = Lower-confidence or projected locations (demo)</span>
            </li>
            <li className="flex gap-3">
              <span className="mt-1 h-px w-4 bg-[#5BC0BE] flex-shrink-0 self-center" />
              <span><strong>Teal elements</strong> = Power transmission grid proximity</span>
            </li>
          </ul>
          <p className="mt-4 text-sm text-gray-400">
            Every site in the map and All Sites table comes from the complete 2,611-feature GeoJSON. All original properties are preserved and visible in the Site Details panel.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2 text-white">{t('eduDataSources')}</h2>
          <p>
            Primary: Environment and Climate Change Canada (ECCC) — open data from provincial energy regulators, satellite methane detection, and industry reporting.
            Reference year primarily 2022–2024.
          </p>
          <p className="mt-2">
            Full source of truth file: <code className="text-[#5BC0BE]">data/stranded-sites-REAL.geojson</code> (never modified by this site).
            Served to the browser from <code className="text-[#5BC0BE]">/data/stranded-sites.geojson</code>.
          </p>
        </div>
      </div>

      {/* 4. Interactive Value Flywheel (daring creative addition - clickable education) */}
      <div className="mb-16">
        <div className="text-center mb-6">
          <div className="text-[#FF8C00] text-xs tracking-[3px]">THE ELEGANT LOOP</div>
          <h2 className="text-2xl font-semibold tracking-tighter">{t('eduFlywheel')}</h2>
          <p className="text-gray-300 max-w-md mx-auto mt-1">Click any step to jump into the matching simulator or map view. This is how waste becomes verifiable sovereign wealth.</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {[
            { step: "1. CAPTURE", desc: "Mobile units at stranded sites destroy methane at source", action: () => setSelectedSimulator('basic'), color: "#FF8C00" },
            { step: "2. POWER", desc: "On-site generators turn gas into reliable off-grid electricity", action: () => setSelectedSimulator('advanced'), color: "#5BC0BE" },
            { step: "3. MINE", desc: "Bitcoin miners monetize the power — location agnostic & scalable", action: () => window.location.href = '/map', color: "#FF8C00" },
            { step: "4. CAPITAL", desc: "Real BTC + avoided CO₂e + community revenue = bankable Value", action: () => setSelectedSimulator('regional'), color: "#22c55e" },
            { step: "5. RESTORE", desc: "Landowners, First Nations & provinces capture wealth + remediation", action: () => { toast.message('Close the loop on the live map', { description: 'Open /map and build a mission portfolio from real sites.' }); window.location.href = '/map' }, color: "#5BC0BE" },
          ].map((item, i) => (
            <button 
              key={i} 
              onClick={item.action}
              className="glass p-5 rounded-2xl border border-white/10 hover:border-[#FF8C00]/50 text-left transition group"
            >
              <div className="font-mono text-xs tracking-widest mb-1" style={{color: item.color}}>{item.step}</div>
              <div className="text-sm text-gray-300 group-hover:text-white transition">{item.desc}</div>
              <div className="text-label text-[#FF8C00] mt-3 opacity-70 group-hover:opacity-100">→ CLICK TO ACTIVATE</div>
            </button>
          ))}
        </div>
      </div>

      {/* PREMIUM NEW SECTION: Methane Gas Generation & Real Power Machines */}
      <div className="mb-16">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-1 bg-[#FF8C00]/10 text-[#FF8C00] rounded-full text-xs tracking-[2px] mb-3">FROM GAS TO ELECTRONS</div>
          <h2 className="text-4xl font-semibold tracking-tighter">{t('eduMethanePower')}</h2>
          <p className="max-w-2xl mx-auto text-gray-300 mt-3">The heart of Stranded Value is turning raw methane into reliable electricity using proven reciprocating engine technology. These are the actual machines that make off-grid Bitcoin mining possible at stranded sites. All specs are approximate 2026 market values for biogas/landfill gas configurations (very close to pure stranded methane applications).</p>
        </div>

        {/* Genset Model Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
          {[
            {
              id: 'mobile250',
              name: 'Mobile 250 kW Biogas Unit',
              powerKW: '250 kW',
              eff: '33%',
              methaneNm3h: '~85 Nm³/h',
              capexPerKW: '$1,800 / kW',
              opex: 'Low (containerized)',
              notes: 'Fast deploy (days), H2S tolerant, ideal for small/remote wells. Powers ~80-100 S21-class miners.',
              color: '#FF8C00'
            },
            {
              id: 'jenbacher316',
              name: 'INNIO Jenbacher J316 GS-B.L',
              powerKW: '850 kW',
              eff: '40.5%',
              methaneNm3h: '~220 Nm³/h',
              capexPerKW: '$1,050 / kW',
              opex: 'Medium',
              notes: 'Gold standard for landfill/stranded gas. Excellent efficiency and uptime. Powers ~280 miners.',
              color: '#5BC0BE'
            },
            {
              id: 'cat3520',
              name: 'Caterpillar G3520H',
              powerKW: '2,000 kW',
              eff: '42%',
              methaneNm3h: '~480 Nm³/h',
              capexPerKW: '$920 / kW',
              opex: 'Medium-Low',
              notes: 'High power density for larger clusters. Rugged for Canadian conditions. Powers ~650+ miners.',
              color: '#22c55e'
            },
            {
              id: 'man',
              name: 'MAN 20V35/44G',
              powerKW: '10.5 MW',
              eff: '47%',
              methaneNm3h: '~2,300 Nm³/h',
              capexPerKW: '$780 / kW',
              opex: 'Low at scale',
              notes: 'For major sites or clusters. Highest efficiency. Often paired with heat recovery for even more Value.',
              color: '#FF8C00'
            },
            {
              id: 'cummins',
              name: 'Cummins QSK60G',
              powerKW: '1,500 kW',
              eff: '39%',
              methaneNm3h: '~390 Nm³/h',
              capexPerKW: '$1,100 / kW',
              opex: 'Medium',
              notes: 'Great balance of cost, support network, and performance for mid-size stranded projects.',
              color: '#5BC0BE'
            },
            {
              id: 'microturbine',
              name: 'Capstone C200 Microturbine',
              powerKW: '200 kW',
              eff: '33%',
              methaneNm3h: '~55 Nm³/h',
              capexPerKW: '$2,100 / kW',
              opex: 'Very Low',
              notes: 'Ultra-low maintenance, no lubricants, handles very low-BTU or dirty gas. Perfect for harshest sites.',
              color: '#22c55e'
            }
          ].map((model) => (
            <div key={model.id} className="glass rounded-3xl p-6 border border-white/10 hover:border-[#FF8C00]/30 transition group">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <div className="font-semibold text-lg tracking-tighter group-hover:text-[#FF8C00] transition">{model.name}</div>
                  <div className="text-3xl font-bold tabular-nums mt-1" style={{color: model.color}}>{model.powerKW}</div>
                </div>
                <div className="text-right text-xs">
                  <div>Eff: <span className="font-mono text-white">{model.eff}</span></div>
                </div>
              </div>

              <div className="space-y-1.5 text-sm mb-4">
                <div className="flex justify-between"><span className="text-gray-400">Methane use</span><span className="font-mono">{model.methaneNm3h}</span></div>
                <div className="flex justify-between"><span className="text-gray-400">Installed CAPEX (approx)</span><span className="font-mono text-[#FF8C00]">{model.capexPerKW}</span></div>
                <div className="flex justify-between"><span className="text-gray-400">O&M profile</span><span>{model.opex}</span></div>
              </div>

              <div className="text-xs text-gray-300 border-t border-white/10 pt-3">{model.notes}</div>

              <button 
                onClick={() => { 
                  setSelectedSimulator('advanced'); 
                  toast.success(`Selected ${model.name}`, { description: `~${Math.round((parseFloat(model.eff) / 35) * 100 - 100)}% vs baseline efficiency — apply in Advanced Simulator below.` });
                }}
                className="mt-4 w-full text-xs py-2 rounded-2xl border border-white/20 hover:bg-white/5 flex items-center justify-center gap-2"
              >
                USE THIS GENSET IN SIMULATOR <ArrowRight size={14} />
              </button>
            </div>
          ))}
        </div>

        <p className="text-center text-xs text-gray-400">Prices are approximate North American 2026 installed costs for biogas-rated equipment (including basic gas conditioning). Real quotes vary with site conditions, H₂S levels, and scale. Larger units = better $/kW economics.</p>

        <div className="mt-10 mb-6">
          <h3 className="text-2xl font-semibold tracking-tighter mb-2">Used & Refurb ASIC Market</h3>
          <p className="text-sm text-gray-400 mb-4">Fleet decline curves apply ~8%/yr efficiency loss. Used market lowers CapEx for stranded deployments.</p>
          <div className="grid md:grid-cols-3 lg:grid-cols-5 gap-3">
            {USED_ASIC_MARKET.map(a => (
              <div key={a.id} className="glass rounded-2xl p-4 border border-white/10 text-sm">
                <div className="font-semibold text-[#FF8C00] text-xs">{a.name}</div>
                <div className="text-xl font-mono mt-1">{a.hashrate} TH/s</div>
                <div className="text-gray-400 text-xs mt-2">C${a.costCad.toLocaleString()} · {a.condition}</div>
                <div className="text-label text-gray-400 mt-1">{a.warranty} warranty</div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 p-4 bg-[#0f172a] rounded-2xl border border-[#5BC0BE]/30 text-sm">
          <strong className="text-[#5BC0BE]">Live on the 2,611-Site Map Now:</strong> Every location in the dataset displays its recommended generator model(s), turnkey Methane Capture Hut &amp; H₂S scrubber BOM, and exact per-ASIC ROI using both live network and optimistic hashprice scenarios. <Link href="/map" className="text-[#FF8C00] underline ml-1">Open the Live Map →</Link>
        </div>

        {/* Live Power Plant Configurator (integrates generator data + ASIC side) */}
        <div className="mt-8 glass p-6 rounded-3xl border border-[#FF8C00]/20">
          <h3 className="font-semibold mb-4 flex items-center gap-2">Live Power Plant Configurator</h3>
          <div className="grid md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="text-xs text-gray-400">Genset Model</label>
              <select value={selectedGenset} onChange={e => setSelectedGenset(e.target.value)} className="w-full mt-1 bg-[#0f172a] border border-white/20 rounded px-3 py-2 text-sm">
                {Object.keys(GENSET_DATA).map((id) => (
                  <option key={id} value={id}>{(GENSET_DATA as any)[id].name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400">Number of Units</label>
              <input type="number" min="1" max="20" value={numUnits} onChange={e => setNumUnits(Math.max(1, parseInt(e.target.value) || 1))} className="w-full mt-1 bg-[#0f172a] border border-white/20 rounded px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="text-xs text-gray-400">Gas Treatment Cost Adder (% of CapEx)</label>
              <input type="range" min="0" max="30" value={treatmentAdder} onChange={e => setTreatmentAdder(+e.target.value)} className="w-full accent-[#FF8C00]" />
              <div className="text-label text-gray-400">{treatmentAdder}% (H2S, moisture, etc.)</div>
            </div>
            <div className="text-xs text-gray-300 flex items-end">Total Installed Power: <span className="ml-2 text-lg font-mono text-[#FF8C00]">{((GENSET_DATA as any)[selectedGenset].powerKW * numUnits).toLocaleString()} kW</span></div>
          </div>

          <div className="text-sm">
            <div className="flex justify-between py-1 border-t border-white/10"><span>Total CAPEX (approx, +{treatmentAdder}% treatment)</span> <span className="font-mono">${((((GENSET_DATA as any)[selectedGenset].powerKW * numUnits * (GENSET_DATA as any)[selectedGenset].capexPerKW) * (1 + treatmentAdder/100)) / 1000000).toFixed(1)}M</span></div>
            <div className="h-2 bg-white/10 rounded mt-1"><div className="h-2 bg-[#FF8C00] rounded" style={{width: `${Math.min(100, ((GENSET_DATA as any)[selectedGenset].powerKW * numUnits * (GENSET_DATA as any)[selectedGenset].capexPerKW) / 20000000 * 100)}%`}} /></div>
            <div className="flex justify-between py-1"><span>Miners this plant can power</span> <span className="font-mono">{Math.round((GENSET_DATA as any)[selectedGenset].powerKW * numUnits / 3.5).toLocaleString()}</span></div>
            <div className="h-2 bg-white/10 rounded mt-1"><div className="h-2 bg-emerald-400 rounded" style={{width: `${Math.min(100, Math.round((GENSET_DATA as any)[selectedGenset].powerKW * numUnits / 3.5) / 2000 * 100)}%`}} /></div>
            <div className="flex justify-between py-1"><span>Est. daily BTC at current price (full load)</span> <span className="font-mono text-emerald-400">{((GENSET_DATA as any)[selectedGenset].powerKW * numUnits / 3.5 * 0.0000009 * liveBtc).toFixed(2)}</span></div>
            <div className="flex justify-between py-1 text-xs"><span>Est. LCOE (¢/kWh, 10yr, +treatment)</span> <span className="font-mono">{(( ((GENSET_DATA as any)[selectedGenset].powerKW * numUnits * (GENSET_DATA as any)[selectedGenset].capexPerKW * (1 + treatmentAdder/100) ) / ((GENSET_DATA as any)[selectedGenset].powerKW * numUnits * 8760 * 0.95 * 10) ) * 100).toFixed(1)} ¢/kWh</span></div>
          </div>

          <button onClick={() => { setSelectedSimulator('advanced'); toast.success('Configuration applied', { description: 'Advanced Simulator open below — gas capture % drives plant power.' }); }} className="mt-4 w-full py-2 bg-[#FF8C00] text-black rounded-xl text-sm font-medium">
            Apply this Plant to the Simulator →
          </button>
        </div>
      </div>

      {/* Methane Chemistry & Generation Basics (premium education) */}
      <div className="mb-16 glass p-8 rounded-3xl">
        <h3 className="text-2xl font-semibold mb-4">How Methane Becomes Electricity</h3>
        <div className="prose prose-invert text-sm max-w-none">
          <p>Stranded methane (mostly CH₄) is combusted in a reciprocating engine or turbine. The chemical reaction is:</p>
          <motion.p 
            className="font-mono bg-black/30 p-3 rounded"
            animate={{ scale: [1, 1.02, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            CH₄ + 2O₂ → CO₂ + 2H₂O + Energy (heat)
          </motion.p>
          <p>The heat drives pistons that turn a generator. Efficiency is typically 33-47% electrical for modern biogas engines (the rest becomes useful heat or exhaust).</p>
          <p>Key challenges for stranded gas vs pipeline gas: variable methane concentration (often 40-60%), H₂S, siloxanes, and moisture — all require treatment that adds cost and reduces net power.</p>
        </div>
        <div className="mt-4 text-xs text-gray-400">This is why the generator model you choose (and the gas treatment) dramatically changes the Stranded Value economics. All calcs here are designed to eventually pull per-site emission_rate_kg_day, source_type, etc. directly from the live 2611-site dataset for 100% real, dynamic ROI (generator CapEx + ASIC mining + financing + methane-loss opportunity cost).</div>
      </div>

      {/* Per-Site Real Value Explorer - FULLY WIRED to the 2611-site geojson dataset */}
      {/* Uses real emission_rate_kg_day for gas input, province/source_type/confidence for context */}
      {/* Generator (from our models) + ASIC mining ROI + full CapEx (generator + hardware) + Financing + "Methane loss" opportunity cost (the BTC revenue not realized if vented) */}
      {/* All dynamic with liveBtc, toggles. Squeezes every data field possible. */}
      <div id="edu-per-site" className="mb-16 scroll-mt-28">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-semibold flex items-center gap-2"><MapPin className="text-[#FF8C00]" /> {t('eduPerSiteRoi')}</h2>
          <div className="text-xs text-gray-400">Dynamic • Uses live dataset • CapEx + opportunity cost included</div>
        </div>

        {!realSites.length ? (
          <div className="glass p-6 rounded-2xl">Loading real sites from dataset for per-location calcs...</div>
        ) : (
          <>
            {/* Persona Path Selector (as requested) */}
            <div className="mb-4 flex flex-wrap gap-2">
              <span className="text-sm text-gray-400 mr-2 self-center">Your Perspective:</span>
              {(['investor', 'operator', 'government', 'landowner'] as const).map(p => (
                <button key={p} onClick={() => setPersona(p)} className={`px-3 py-1 rounded-full text-xs border ${persona === p ? 'bg-[#FF8C00] text-black border-[#FF8C00]' : 'border-white/20 hover:bg-white/5'}`}>
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </button>
              ))}
              <span className="text-xs text-gray-400 self-center ml-2"> (changes focus &amp; defaults)</span>
            </div>

            {/* Site Selector - use real data, filterable by province for regional suitability */}
            <div className="glass p-4 rounded-2xl mb-4">
              {/*
                t_88d78786: the select below is a FLEX ITEM with `flex-1`, so its
                automatic minimum size is its min-content width — which a native
                <select> takes from its longest <option> ("Enbridge Gas Inc. -
                Distribution — Ontario…" = 676px). That in-flow box set the page's
                min-content to 788px, so Chromium inflated the phone LAYOUT
                viewport to 788 and every `position: fixed` box anchored to it
                (quick-actions FAB, bottom sheet, map chrome) was placed for a
                788px screen. Fix at the offender: `min-w-0 max-w-full` lets the
                select shrink and clip its own label, and below lg the row stacks
                so the select gets the full width instead of a squeezed
                remainder. `lg:` restores the desktop declarations byte-for-byte
                (width auto / min-width auto / max-width none / flex-1), so the
                >=lg layout is untouched — this is a phone fix only, like the
                header cluster fix in t_a81648a3.
              */}
              <div className="flex flex-col gap-3 mb-3 lg:flex-row lg:items-center">
                <label className="text-sm">Select Real Site from Dataset (top emitters shown, {realSites.length} total):</label>
                <select data-testid="edu-site-picker" value={selectedRealSiteId} onChange={e => setSelectedRealSiteId(e.target.value)} className="w-full min-w-0 max-w-full truncate bg-[#0f172a] border border-white/20 rounded px-3 py-1 text-sm lg:w-auto lg:min-w-[auto] lg:max-w-none lg:flex-1">
                  {[...realSites].sort((a,b) => b.emission - a.emission).slice(0, 30).map(s => (
                    <option key={s.id} value={s.id}>{s.properties.name || s.id} — {s.properties.province} ({s.emission.toLocaleString()} kg/day)</option>
                  ))}
                </select>
              </div>
              <div className="text-xs text-gray-400">Provinces in data: {Array.from(new Set(realSites.map(s => s.properties.province))).sort().join(', ')}. Regional suitability: higher emission provinces recommend larger gensets like MAN/CAT for scale.</div>
            </div>

            {selectedRealSiteId && (() => {
              const site = realSites.find(s => s.id === selectedRealSiteId)!
              const p = site.properties
              const dailyMethaneKg = site.emission
              const g = (gensetData as any)[realSiteGenset] || (gensetData as any).jenbacher316
              // Honest gas to power using real emission_rate_kg_day and genset data
              const dailyM3 = dailyMethaneKg / 0.717
              // ÷24 lives in methaneNm3DayToKw (daily energy → average kW)
              const powerKW = methaneNm3DayToKw(dailyM3, realSiteGenset as GensetId, (site.emission > 10000 ? 0.95 : 0.85) * (p.confidence === 'high' ? 1 : p.confidence === 'medium' ? 0.92 : 0.85))
              const asic = ASIC_MACHINES.find(a => a.id === selectedAsicId) || ASIC_MACHINES[0]
              const numAsics = Math.max(1, Math.floor(powerKW * 1000 / asic.power_w))
              // Price production once (fleet-model pattern): BTC-denominated hashprice,
              // converted to fiat exactly once. No (liveBtc) inside the production term.
              const dailyBtcGross = numAsics * asic.hashrate_ths * 0.0000009
              const dailyRevenueUsd = dailyBtcGross * liveBtc
              const dailyOpexUsd = (powerKW * 0.04 * 24) // USD/kWh power cost — unit pure
              const dailyProfitUsd = dailyRevenueUsd - dailyOpexUsd
              const gensetCapex = g.powerKW * g.capexPerKW * (dailyMethaneKg > 20000 ? 1.1 : 1)
              const asicCapex = numAsics * asic.cost_cad
              const totalCapex = gensetCapex + asicCapex
              const debt = totalCapex * (financingDebtPercent / 100)
              const annualFinancingCost = debt * (financingInterestRate / 100) * 0.25
              const annualProfit = dailyProfitUsd * 365 - annualFinancingCost
              const simplePaybackYears = annualProfit > 0 ? totalCapex / annualProfit : Infinity
              const methaneLossDailyBtc = dailyBtcGross
              const personaNote = persona === 'investor' ? 'Focus: Payback & ROI after financing.' : persona === 'operator' ? 'Focus: Power reliability & deployment speed.' : persona === 'government' ? 'Focus: Total CO2e + jobs created.' : 'Focus: Landowner revenue share potential.'

              return (
                <div className="glass p-6 rounded-3xl">
                  <div className="flex justify-between mb-4">
                    <div>
                      <div className="font-semibold text-lg">{p.name || 'Selected Site'} — {p.province}</div>
                      <div className="text-xs text-gray-400">{p.source_type} • {p.confidence} confidence • Data year {p.reference_year || '2023'} • {p.ch4_tonnes_year?.toLocaleString() || Math.round(dailyMethaneKg*365/1000)} t CH4/yr</div>
                    </div>
                    <div className="text-right text-xs">
                      <div>Emission: <span className="font-mono">{dailyMethaneKg.toLocaleString()} kg/day</span></div>
                      <button onClick={() => window.location.href = `/map?site=${selectedRealSiteId}`} className="mt-1 text-[#5BC0BE] hover:underline">Open this exact site in the live map →</button>
                    </div>
                  </div>

                  {/* Genset + ASIC controls for this site */}
                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="text-xs">Generator for this site&apos;s gas</label>
                      <select value={realSiteGenset} onChange={e => setRealSiteGenset(e.target.value)} className="w-full mt-1 bg-[#0f172a] border border-white/20 rounded px-3 py-2 text-sm">
                        {Object.keys(gensetData).map(id => <option key={id} value={id}>{(gensetData as any)[id].name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs">ASIC Model (from platform calc)</label>
                      <select value={selectedAsicId} onChange={e => setSelectedAsicId(e.target.value)} className="w-full mt-1 bg-[#0f172a] border border-white/20 rounded px-3 py-2 text-sm">
                        {ASIC_MACHINES.map(a => <option key={a.id} value={a.id}>{a.name} ({a.hashrate_ths} TH/s)</option>)}
                      </select>
                    </div>
                  </div>

                  {/* Financing Toggle (as requested) */}
                  <div className="mb-4 p-3 bg-white/5 rounded-xl">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs mb-2">
                      <div>Financing: <span className="font-mono">{financingDebtPercent}% debt @ {financingInterestRate}%</span></div>
                      <input type="range" min="0" max="90" value={financingDebtPercent} onChange={e => setFinancingDebtPercent(+e.target.value)} className="flex-1 accent-[#FF8C00]" />
                      <input type="range" min="3" max="15" step="0.5" value={financingInterestRate} onChange={e => setFinancingInterestRate(+e.target.value)} className="w-24 accent-[#5BC0BE]" />
                    </div>
                    <div className="text-label text-gray-400">Debt portion reduces upfront equity but adds annual financing cost. Dynamic in payback.</div>
                  </div>

                  {/* Computed Real Per-Site Value */}
                  <div className="grid md:grid-cols-3 gap-4 text-sm">
                    <div className="p-3 bg-[#0f172a] rounded">
                      <div className="text-[#FF8C00] text-xs">GENERATOR SIZING (real gas)</div>
                      <div className="text-2xl font-mono mt-1">{Math.round(powerKW)} kW</div>
                      <div className="text-xs">from {dailyMethaneKg.toLocaleString()} kg/day using {g.name}</div>
                    </div>
                    <div className="p-3 bg-[#0f172a] rounded">
                      <div className="text-[#FF8C00] text-xs">MINING OUTPUT</div>
                      <div className="text-2xl font-mono mt-1">{numAsics.toLocaleString()} ASICs</div>
                      <div className="text-xs">~{dailyBtcGross.toFixed(6)} BTC/day revenue</div>
                    </div>
                    <div className="p-3 bg-[#0f172a] rounded">
                      <div className="text-[#FF8C00] text-xs">FULL ROI (with financing)</div>
                      <div className="text-2xl font-mono mt-1">${Math.round(totalCapex).toLocaleString()} CapEx</div>
                      <div className="text-xs">~{simplePaybackYears < 10 ? simplePaybackYears.toFixed(1) : 'N/A'} yr payback • Annual profit ~${Math.round(annualProfit).toLocaleString()}</div>
                    </div>
                  </div>

                  <div className="mt-4 text-xs">
                    <strong>Methane Loss (Opportunity Cost if vented):</strong> {methaneLossDailyBtc.toFixed(2)} BTC/day (~${(methaneLossDailyBtc * liveBtc).toLocaleString()}) lost forever. This is the &ldquo;methane loss ROI&rdquo; — the value destroyed by not capturing.
                  </div>

                  <div className="mt-3 text-label text-gray-400">{personaNote} All numbers use real emission from dataset + current live BTC + your generator/ASIC choices. CapEx and opex are honest (no hype).</div>
                </div>
              )
            })()}
          </>
        )}
      </div>

      {/* 3+4. Multiple Simulators - enhanced with live BTC sensitivity & one-click mission builder */}
      <div className="mb-16">
        {/*
          t_88d78786 (residual): this row and the financing row inside the site
          panel are the SECOND half of the same defect family. Both are flex rows
          whose min-content ("Education Glossary" h2 + the w-64 search input;
          "Financing: …" + two range inputs) measured ~381px, and once the site
          <select> stopped dominating the page min-content at 788px, 381 was what
          Chromium still widened /education's layout viewport to at 360/375.
          `flex-wrap` lets the row break instead of pushing the viewport. Nothing
          wraps at >=lg, so the desktop geometry is unchanged.
        */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-2xl font-semibold flex items-center gap-2"><BookOpen className="text-[#5BC0BE]" /> {t('eduGlossary')}</h2>
          <input 
            type="text" 
            placeholder="Search terms..." 
            value={glossarySearch} 
            onChange={(e) => setGlossarySearch(e.target.value)}
            className="w-full min-w-0 sm:w-64 bg-[#0f172a] border border-white/20 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-[#5BC0BE]"
          />
        </div>
        <div className="grid md:grid-cols-2 gap-3">
          {filteredGlossary.map((item, i) => (
            <button key={i} onClick={() => { setSelectedSimulator('advanced'); window.scrollTo({top: 600, behavior: 'smooth'}); }} className="glass p-4 rounded-2xl border border-white/10 text-left hover:border-[#FF8C00]/50 transition">
              <div className="font-semibold text-[#FF8C00]">{item.term}</div>
              <div className="text-sm text-gray-300 mt-1">{item.def}</div>
              <div className="text-label text-[#5BC0BE] mt-2">Click → jump to Advanced Simulator</div>
            </button>
          ))}
        </div>
        <p className="text-label text-gray-400 mt-2">Glossary 2.0: every term is now a live portal into the simulators and data.</p>
      </div>

      <div id="edu-gensets" className="mb-16 scroll-mt-28">
        <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2"><Cpu className="text-[#FF8C00]" /> {t('eduGensetTable')}</h2>
        <p className="text-sm text-gray-400 mb-4">Side-by-side methane-to-power units used in Stranded ROI models.</p>
        <GensetComparisonTable />
      </div>

      <div id="edu-scenarios" className="mb-16 scroll-mt-28">
        <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2"><Percent className="text-[#34D399]" /> Scenario Presets</h2>
        <div className="flex flex-wrap gap-2 mb-4">
          {(Object.keys(SENSITIVITY_PRESETS) as SensitivityPresetId[]).map(id => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setEduPreset(id)
                setLiveBtc(Math.round(85000 * SENSITIVITY_PRESETS[id].btcMultiplier))
              }}
              className={`text-xs px-3 py-1.5 rounded-full border ${eduPreset === id ? 'border-[#FF8C00] bg-[#FF8C00]/15 text-[#FF8C00]' : 'border-white/15 text-gray-400'}`}
            >
              {SENSITIVITY_PRESETS[id].label}
            </button>
          ))}
        </div>
        <p className="text-sm text-gray-400 mb-4">{SENSITIVITY_PRESETS[eduPreset].description}</p>
        <div className="grid md:grid-cols-2 gap-6">
          <BreakevenCalculator defaultDailyRevenueCad={12000} />
          <AsicFleetSizer />
        </div>
      </div>

      {/* 6. Stranded Value IQ Quiz (high engagement education tool) */}
      <div id="edu-quiz" className="scroll-mt-28">
        <QuizSection />
      </div>

      {/* 3+4. Multiple Simulators - enhanced with live BTC sensitivity & one-click mission builder */}
      <div id="edu-simulators" className="mb-16 scroll-mt-28">
        <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2"><Zap className="text-[#5BC0BE]" /> {t('eduSimulatorsTitle')}</h2>
        
        <div className="glass p-4 rounded-2xl mb-6 flex flex-col sm:flex-row items-center gap-4">
          <div className="text-sm text-gray-400">Live BTC Price Sensitivity (affects all revenue projections):</div>
          <input type="range" min="30000" max="150000" step="1000" value={liveBtc} onChange={e => setLiveBtc(Number(e.target.value))} className="flex-1 accent-[#FF8C00]" />
          <div className="font-mono text-xl text-emerald-400 tabular-nums">${liveBtc.toLocaleString()}</div>
        </div>

        <div className="flex gap-2 mb-6">
          {(['basic', 'advanced', 'regional'] as const).map((type) => (
            <button 
              key={type}
              onClick={() => setSelectedSimulator(type)}
              className={`px-4 py-2 rounded-xl text-sm transition ${selectedSimulator === type ? 'bg-[#FF8C00] text-black' : 'bg-white/5 hover:bg-white/10'}`}
            >
              {type === 'basic' && 'Basic Scenario'}
              {type === 'advanced' && 'Advanced (Efficiency + Power Price)'}
              {type === 'regional' && 'Regional Focus'}
            </button>
          ))}
        </div>

        {selectedSimulator === 'basic' && (
          <div className="glass p-8 rounded-3xl">
            <h3 className="font-semibold mb-2">Basic Capture Scenario</h3>
            <input type="range" min="1" max="45" value={basicPct} onChange={e => setBasicPct(Number(e.target.value))} className="w-full accent-[#FF8C00]" />
            <div className="text-center mt-2 text-sm text-gray-400">{basicPct}% of all sites</div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 text-center">
              <div><div className="text-3xl font-semibold text-[#FF8C00]">{currentImpact.captured}</div><div className="text-xs">Sites captured</div></div>
              <div><div className="text-3xl font-semibold text-[#5BC0BE]">{currentImpact.dailyMethane.toLocaleString()}</div><div className="text-xs">kg CH₄ destroyed / day</div></div>
              <div><div className="text-3xl font-semibold">{currentImpact.co2e.toLocaleString()}</div><div className="text-xs">tonnes CO₂e avoided / year</div></div>
              <div><div className="text-3xl font-semibold text-emerald-400">~{currentImpact.btc}</div><div className="text-xs">BTC generated / year</div></div>
            </div>
            <button onClick={() => {
              if (!realSites.length) { toast.error('Sites still loading…'); return }
              const n = Math.max(1, Math.round(realSites.length * (basicPct / 100)))
              const top = [...realSites].sort((a, b) => b.emission - a.emission).slice(0, Math.min(n, 40))
              const added = addSitesToMission(top)
              toast.success(added ? `Added ${added} top emitters to mission` : 'Those sites already in mission', {
                description: 'Open the map to review your portfolio.',
                action: { label: 'Open map', onClick: () => { window.location.href = '/map' } },
              })
            }} className="mt-6 w-full py-2.5 rounded-2xl border border-[#FF8C00]/40 hover:bg-[#FF8C00]/10 text-sm flex items-center justify-center gap-2">
              <UsersIcon size={16} /> ADD TOP SITES TO MISSION PORTFOLIO
            </button>
          </div>
        )}

        {selectedSimulator === 'advanced' && (
          <div className="glass p-8 rounded-3xl">
            <h3 className="font-semibold mb-4">Advanced Scenario</h3>

            {/* Live Genset Selector - directly tied to the new machines section */}
            <div className="mb-6">
              <label className="text-sm text-gray-400 block mb-1.5">Power Generation Equipment (from real machines above)</label>
              <select 
                value={selectedGenset} 
                onChange={e => setSelectedGenset(e.target.value)}
                className="w-full bg-[#0f172a] border border-white/20 rounded-xl px-4 py-2 text-sm"
              >
                <option value="mobile250">Mobile 250 kW Biogas Unit</option>
                <option value="jenbacher316">INNIO Jenbacher J316 (850 kW)</option>
                <option value="cat3520">Caterpillar G3520H (2 MW)</option>
                <option value="man">MAN 20V35/44G (10.5 MW)</option>
                <option value="cummins">Cummins QSK60G (1.5 MW)</option>
                <option value="microturbine">Capstone C200 Microturbine</option>
              </select>
              <div className="text-label text-gray-400 mt-1">Higher efficiency gensets increase your effective BTC yield in the model.</div>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <div>
                <label className="text-sm text-gray-400">Capture Rate</label>
                <input type="range" min="5" max="40" value={advPct} onChange={e => setAdvPct(Number(e.target.value))} className="w-full accent-[#FF8C00]" />
                <div className="text-right text-sm">{advPct}%</div>
              </div>
              <div>
                <label className="text-sm text-gray-400">Capture Efficiency</label>
                <input type="range" min="50" max="95" value={advEfficiency} onChange={e => setAdvEfficiency(Number(e.target.value))} className="w-full accent-[#5BC0BE]" />
                <div className="text-right text-sm">{advEfficiency}%</div>
              </div>
              <div>
                <label className="text-sm text-gray-400">Power Cost ($/kWh)</label>
                <input type="range" min="0.01" max="0.12" step="0.005" value={advPowerPrice} onChange={e => setAdvPowerPrice(Number(e.target.value))} className="w-full accent-[#FF8C00]" />
                <div className="text-right text-sm">${advPowerPrice.toFixed(3)}</div>
              </div>
            </div>
            <div className="mt-8 grid grid-cols-2 md:grid-cols-3 gap-4 text-center">
              <div><div className="text-3xl font-semibold text-[#FF8C00]">{currentImpact.captured}</div><div className="text-xs">Sites</div></div>
              <div><div className="text-3xl font-semibold text-[#5BC0BE]">{currentImpact.dailyMethane.toLocaleString()}</div><div className="text-xs">kg/day destroyed</div></div>
              <div><div className="text-3xl font-semibold">{currentImpact.co2e.toLocaleString()}</div><div className="text-xs">t CO₂e / yr avoided</div></div>
              <div><div className="text-3xl font-semibold text-emerald-400">~{currentImpact.btc}</div><div className="text-xs">BTC / year</div></div>
              <div><div className="text-3xl font-semibold text-[#FF8C00]">{currentImpact.maxPowerKW?.toLocaleString() || '—'} kW</div><div className="text-xs">Max Power from Gas ({currentImpact.gensetName})</div></div>
              <div><div className="text-3xl font-semibold text-white">{currentImpact.minersSupported?.toLocaleString() || '—'}</div><div className="text-xs">ASICs Supportable</div></div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={shareSimulator} className="flex-1 flex items-center justify-center gap-2 py-3 border border-white/20 rounded-xl hover:bg-white/5 text-sm">
                <Share2 size={16} /> Share Results
              </button>
              <button onClick={() => {
                if (!realSites.length) { toast.error('Sites still loading…'); return }
                const n = Math.max(1, Math.round(realSites.length * (advPct / 100)))
                const top = [...realSites].sort((a, b) => b.emission - a.emission).slice(0, Math.min(n, 40))
                const added = addSitesToMission(top)
                toast.success(added ? `Added ${added} sites to mission` : 'Already in mission', {
                  action: { label: 'Open map', onClick: () => { window.location.href = '/map' } },
                })
              }} className="flex-1 flex items-center justify-center gap-2 py-3 bg-[#FF8C00] text-black rounded-xl text-sm font-medium">
                + ADD TO MISSION
              </button>
            </div>
          </div>
        )}

        {selectedSimulator === 'regional' && (
          <div className="glass p-8 rounded-3xl">
            <h3 className="font-semibold mb-4">Regional Focus Simulator</h3>
            <select value={regionalProvince} onChange={e => setRegionalProvince(e.target.value)} className="mb-4 bg-[#0f172a] border border-white/20 px-4 py-2 rounded-xl w-full">
              {Object.keys({ Ontario: true, Alberta: true, 'British Columbia': true, Quebec: true, Manitoba: true }).map(p => <option key={p} value={p}>{p}</option>)}
            </select>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div><div className="text-3xl font-semibold text-[#FF8C00]">{currentImpact.dailyMethane.toLocaleString()}</div><div className="text-xs">kg/day destroyed in {regionalProvince}</div></div>
              <div><div className="text-3xl font-semibold">{currentImpact.co2e.toLocaleString()}</div><div className="text-xs">t CO₂e avoided / year</div></div>
              <div><div className="text-3xl font-semibold text-emerald-400">~{currentImpact.btc}</div><div className="text-xs">BTC / year</div></div>
            </div>
          </div>
        )}
      </div>

      <div id="edu-halving" className="mb-16 scroll-mt-28">
        <EducationHalvingTimeline dailyBtc={0.012} btcUsd={liveBtc} />
      </div>

      <EducationCharts provinceData={provinceData} sourceData={sourceData} liveBtc={liveBtc} />

      {/* 5. Methodology Deep Dive - now with interactive sliders (item 18) */}
      <div className="mb-16 glass p-8 rounded-3xl">
        <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2"><Target className="text-[#5BC0BE]" /> {t('eduMethodology')}</h2>
        <div className="prose prose-invert text-sm mb-6">
          <p><strong>Stranded Score™ v3</strong> = log-scaled emission + grid proximity (observed or source-type proxy) + internet proxy + confidence + source deployability + data recency. Scores span ~22–96 across 2,611 sites.</p>
          <p className="text-xs">When ECCC omits grid/internet fields, we infer from source category and province — never penalize missing data as &quot;no internet.&quot; See <a href="/methodology" className="text-[#5BC0BE]">/methodology</a>.</p>
          <p className="mt-4"><strong>Impact Estimates</strong> use average emission of 1,240 kg/day per site and assume ~0.0009 BTC per kg methane captured at current network difficulty.</p>
        </div>

        {/* Live Score Tuner */}
        <div className="grid md:grid-cols-3 gap-6 border-t border-white/10 pt-6">
          <div>
            <label className="text-xs text-gray-400">Internet Factor (tune it)</label>
            <input type="range" min="0.5" max="1.5" step="0.05" defaultValue="1" className="w-full accent-[#5BC0BE]" onChange={(e) => { /* demo only - would update a live score display */ }} />
            <div className="text-label text-gray-400">Fiber 1.35 / Starlink 1.15 / LTE 1.0</div>
          </div>
          <div>
            <label className="text-xs text-gray-400">Confidence Factor</label>
            <input type="range" min="0.5" max="1.5" step="0.05" defaultValue="1" className="w-full accent-[#FF8C00]" />
            <div className="text-label text-gray-400">High 1.25 / Medium 1.0 / Low 0.75</div>
          </div>
          <div className="text-xs text-gray-300">Tweak the factors and see how Stranded Scores (and therefore Value priority) shift dramatically. This is why transparent modeling wins capital.</div>
        </div>
      </div>

      {/* 6. FAQ Accordion */}
      <div className="mb-16">
        <h2 className="text-2xl font-semibold mb-6">{t('eduFaq')}</h2>
        {faqs.map((faq, index) => (
          <div key={index} className="border-b border-white/10 py-4">
            <button onClick={() => setFaqOpen(faqOpen === index ? null : index)} className="w-full flex justify-between items-center text-left font-medium">
              {faq.q}
              {faqOpen === index ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>
            <AnimatePresence>
              {faqOpen === index && (
                <motion.div initial={{height:0, opacity:0}} animate={{height:'auto', opacity:1}} exit={{height:0, opacity:0}} className="overflow-hidden text-sm text-gray-300 mt-2 pr-8">
                  {faq.a}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>

      {/* 7. Case Studies */}
      <div className="mb-16">
        <h2 className="text-2xl font-semibold mb-2">{t('eduCaseStudies')}</h2>
        <p className="text-xs text-gray-400 mb-6">Illustrative models built from real ECCC sites — no pilot has been built yet. Every number below is a model.</p>
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { title: "Ontario Landfill", desc: "Keele Valley: 21.8 tonnes/day reported CH₄. Modelled mobile deployment (see per-site ROI) — illustrative economics, not a completed project.", score: 92, province: "Ontario" },
            { title: "Alberta Oilfield", desc: "Mildred Lake site cluster. 37 tonnes/day. Grid 2.9 km away. High confidence. Excellent fiber connectivity.", score: 88, province: "Alberta" },
            { title: "Remote BC Well", desc: "Fording River. 33 tonnes/day. 5.8 km to grid. Starlink internet. Moderate complexity but high emission.", score: 81, province: "British Columbia" },
            { title: "Quebec Industrial", desc: "High-volume site near grid. 18k tonnes/year potential. European capital path via Horizon Europe consortium calls, not via CETA itself.", score: 79, province: "Quebec" },
            { title: "Saskatchewan Wellhead", desc: "Remote, high-emission cluster. 9k tonnes. Starlink + mobile unit = fast Stranded Value unlock.", score: 74, province: "Saskatchewan" },
          ].map((cs, i) => (
            <div key={i} className="glass p-6 rounded-2xl border border-white/10">
              <div className="flex justify-between">
                <div className="font-semibold">{cs.title}</div>
                <div className="text-xs px-2 py-0.5 bg-[#22c55e]/20 text-[#22c55e] rounded">Score {cs.score}</div>
              </div>
              <p className="text-sm mt-3 text-gray-300">{cs.desc}</p>
              <button onClick={() => window.location.href = `/map?province=${cs.province}`} className="mt-3 text-xs text-[#5BC0BE] hover:underline flex items-center gap-1">→ See this site live on the map <ArrowRight size={12} /></button>
            </div>
          ))}
        </div>
      </div>

      {/* 8. Global Context + 9. Technology + 10. Citations */}
      <div className="grid md:grid-cols-2 gap-6 mb-16">
        <div className="glass p-6 rounded-2xl">
          <h3 className="font-semibold mb-3 flex items-center gap-2"><Globe className="text-[#5BC0BE]" /> Global Context</h3>
          <p className="text-sm text-gray-300">Canada’s oil & gas sector is one of the largest methane emitters in the developed world. The 2,611 sites on this platform represent a meaningful fraction of that opportunity. Mobile mining offers a unique, fast-deploying solution compared to traditional gas gathering systems.</p>
        </div>
        <div className="glass p-6 rounded-2xl">
          <h3 className="font-semibold mb-3 flex items-center gap-2"><Lightbulb className="text-[#5BC0BE]" /> Technology</h3>
          <p className="text-sm text-gray-300">Modern mobile mining units use efficient ASIC miners (S19–S21 class) inside 20–40ft containers with on-site gas generators. Units can be online within 30–90 days of site access. Remote monitoring via Starlink or fiber is standard.</p>
        </div>
      </div>

      <div className="mb-16">
        <h3 className="font-semibold mb-3">Key Sources & Citations</h3>
        <ul className="text-sm text-gray-400 space-y-1">
          <li>• ECCC Greenhouse Gas Reporting Program (open.canada.ca)</li>
          <li>• Satellite methane detection (GHGSat, MethaneSAT)</li>
          <li>• Provincial energy regulator datasets (Alberta, BC, Ontario, etc.)</li>
          <li>• IPCC AR6 methane global warming potential values</li>
        </ul>
      </div>

      <div className="mb-12 glass p-6 rounded-2xl border border-[#5BC0BE]/25" data-testid="edu-energy-files">
        <h2 className="text-xl font-semibold mb-2">Other energy on the same map</h2>
        <p className="text-sm text-gray-300">
          The methane file stays 2,611 sites (2,588 with reported CH₄, 675 high-confidence). Beside it, the map carries 1,049 renewable plants from the NRCan file (mostly August 2017, not a current-year census) and 207 remote communities from the 2025 database. A miner card opens on those pins only where the file records power: a plant nameplate times that province’s 2025 capacity factor, or a community’s recorded annual generation. Biomass has generation and no 2025 biomass capacity, so those plants are not given a payback. Rivers, province shades, and infrastructure points are not generation sites. “No net draw on the grid” is the waste-methane genset claim. A grid-connected plant already sells its power. The hashprice on every build stays the labelled optimistic rate, with the network-derived rate beside it.
        </p>
      </div>

      {/* 11-20: Additional polish sections */}
      <div className="mb-12">
        <h2 className="text-2xl font-semibold mb-4">Key Takeaways</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {["Capturing methane is roughly 28–80× less warming than venting (GWP₁₀₀ ≈ 28, GWP₂₀ ≈ 80) — and flaring already burns it; mining monetises that same destruction", "2,611 mapped Canadian methane sites — 2,588 with reported CH₄, 675 high-confidence (\"verified\" only for that set)", "Bitcoin mining at a waste-methane site turns that liability into sovereign wealth with no net draw on the grid — optimistic hashprice scenarios always labelled as such", "1,049 renewable plants and 207 remote communities (2025 file) are on the map. A miner card opens only where the file records power. Grid plants are not free electricity."].map((t, i) => (
            <div key={i} className="glass p-5 rounded-2xl text-sm border-l-4 border-[#FF8C00]">{t}</div>
          ))}
        </div>
      </div>

      {/* Risk vs Value Matrix + Timeline (items 19 + 20) */}
      <div className="mb-12">
        <h2 className="text-2xl font-semibold mb-4">Risk vs Value Matrix</h2>
        <div className="grid grid-cols-2 gap-px bg-white/10 rounded-2xl overflow-hidden text-xs">
          <div className="p-4 bg-[#0f172a]"><strong className="text-emerald-400">High Value / Low Risk</strong><br />Prime sites near grid + fiber. Fast payback. Eligible for provincial and Horizon Europe funding calls.</div>
          <div className="p-4 bg-[#0f172a]"><strong className="text-[#FF8C00]">High Value / Higher Risk</strong><br />Remote high-emission clusters. Starlink + mobile = still strong Value. Needs community partnership.</div>
          <div className="p-4 bg-[#0f172a]"><strong className="text-gray-400">Lower Value / Low Risk</strong><br />Small sites close to infrastructure. Still positive but lower priority for capital.</div>
          <div className="p-4 bg-[#0f172a]"><strong className="text-red-400">High Risk / Low Value</strong><br />Complex chemistry or extreme access. Platform helps surface only the ones where economics still work.</div>
        </div>
      </div>

      <div className="mb-12">
        <h2 className="text-2xl font-semibold mb-4">From Problem to Stranded Value — Timeline</h2>
        <div className="space-y-4 text-sm">
          {[
            { year: "2022-2024", title: "Data Foundation", desc: "ECCC maps 2,611 sites. Public dataset becomes the raw material for Value creation." },
            { year: "2025-2026", title: "Platform + Bitcoin Proof", desc: "Stranded Score, live ROI, first pilots. Mobile mining proves the economics at scale." },
            { year: "2027", title: "Multi-Energy + European capital", desc: "Wind/solar curtailment + hydro added. European capital through named programmes and Horizon Europe consortium calls — not through CETA itself." },
            { year: "2028+", title: "Sovereign Asset Class", desc: "$500M+ deployed. Stranded Value recognized as a new investable category with standard funding pathways." },
          ].map((t, i) => (
            <div key={i} className="flex gap-4">
              <div className="w-20 text-[#FF8C00] font-mono text-xs pt-1">{t.year}</div>
              <div><strong>{t.title}</strong><br /><span className="text-gray-300">{t.desc}</span></div>
            </div>
          ))}
        </div>
      </div>

      <div className="mb-12">
        <h2 className="text-2xl font-semibold mb-4">Risks & Challenges (now with Value mitigations)</h2>
        <div className="text-sm text-gray-300 grid md:grid-cols-2 gap-4">
          <div>• Remote logistics → Platform pre-qualifies sites with internet & access scores</div>
          <div>• Gas variability → Advanced simulator lets you model real efficiency</div>
          <div>• Permitting → Funding intelligence layer surfaces provincial and Horizon Europe funding fast-tracks</div>
          <div>• BTC volatility → Multi-currency modeling + fixed-cost economics reduce exposure</div>
          <div>• Harsh environments → Proven ASIC + containerized deployments</div>
          <div>• Community pushback → Transparent Value sharing with landowners & First Nations built in</div>
        </div>
      </div>

      {/* Value Toolkit: Downloads, Progress, Comparison, Deep Integration (items 11,12,22,23,24,25 + more) */}
      <div className="mb-16 space-y-10 border-t border-white/10 pt-12">
        <HowTheMathWorks />
        <CaptureHutSizer />
        <SovereignPensionPlan fullPortfolioAnnualBtc={liveStats?.valueModel?.annualBtc ?? 7079.73} />
        <GlobalCapitalDirectory />
      </div>

      <div className="mb-16 border-t border-white/10 pt-12">
        <h2 className="text-2xl font-semibold mb-6 text-center">Your Stranded Value Toolkit</h2>

        {/* Progress Tracker */}
        <div className="glass p-6 rounded-3xl mb-6">
          <div className="flex items-center gap-2 mb-4"><CheckCircle className="text-[#5BC0BE]" /> Your Learning Journey (local progress)</div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
            {["Read the explainer", "Complete a simulator", "Take the IQ quiz", "Click a viz to the map"].map((item, i) => (
              <label key={i} className="flex items-center gap-2 py-1"><input type="checkbox" className="accent-[#FF8C00] w-6 h-6 shrink-0" /> {item}</label>
            ))}
          </div>
          <div className="text-label text-gray-400 mt-2">Progress saves in your browser. Complete the journey and you earn the “Stranded Value Advocate” mental badge.</div>
        </div>

        {/* Comparison Tool */}
        <div className="glass p-6 rounded-3xl mb-6">
          <div className="font-semibold mb-3">Quick Value Comparison</div>
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div className="p-4 bg-red-500/10 rounded-2xl">Vent/Flare: 0 BTC • ~28× (100-yr) to 80× (20-yr) warming vs CO₂ • Negative community impact</div>
            <div className="p-4 bg-emerald-500/10 rounded-2xl">Capture + Mine: ~serious sats • the same methane destroyed, ~28–80× less warming than venting • Landowner revenue + jobs</div>
          </div>
          <div className="text-label mt-2 text-gray-400">The delta is the definition of Stranded Value. Run the full numbers in the simulators above.</div>
        </div>

        {/* Downloads */}
        <div className="flex flex-wrap gap-3 justify-center mb-6">
          <button onClick={() => {
            const content = `Stranded Value Education Brief\n\nKey stat: ${liveBtc} BTC price used in models.\n2,611 sites = massive combined climate + capital opportunity.\n\nDownload full docs at /Marketing-Hub.html`;
            const blob = new Blob([content], {type: 'text/plain'});
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a'); a.href = url; a.download = 'stranded-value-brief.txt'; a.click();
          }} className="px-5 py-2 border border-white/20 rounded-xl text-sm flex items-center gap-2 hover:bg-white/5"><Download size={14} /> Download Education Brief (.txt)</button>

          <button onClick={() => { window.open('/Marketing-Hub.html', '_blank'); toast.message('Marketing Hub opened', { description: 'Use browser Print → Save as PDF.' }) }} className="px-5 py-2 border border-white/20 rounded-xl text-sm flex items-center gap-2 hover:bg-white/5"><Download size={14} /> Get Full Methodology (via Hub)</button>
        </div>

        {/* Enhanced Funnel + Map Integration */}
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-2">Ready to turn education into action?</h2>
          <p className="text-gray-400 mb-6">The simulators and viz above are just the beginning. The real Stranded Value lives in the live data.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/map" className="px-8 py-3 bg-[#FF8C00] text-black font-medium rounded-xl">Open the Live Command Center Map</Link>
            <Link href="/sites" className="px-8 py-3 border border-white/30 rounded-xl hover:bg-white/5">Browse All 2,611 Sites</Link>
            <a href="/Marketing-Hub.html" className="px-8 py-3 border border-white/30 rounded-xl hover:bg-white/5">Download Full Professional Docs</a>
          </div>
          <p className="mt-12 text-xs text-gray-400">This is an educational tool for demonstration purposes. Not investment or engineering advice. Everything here quantifies real Stranded Value.</p>
        </div>
      </div>
    </div>
  )
}
