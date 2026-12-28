'use client'

import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Rocket, Gauge } from 'lucide-react'
import type { LiveStats } from '@/types/live-stats'
import { scoreTierClass } from '@/lib/scoring'
import { formatEmissionCompact, readinessMini, websiteSchemaExtras } from '@/lib/home-metrics'
import HomeKpiStrip from '@/components/HomeKpiStrip'
import MethaneCaptureStory from '@/components/MethaneCaptureStory'
import PilotLadder from '@/components/PilotLadder'
import OnboardingChecklist from '@/components/OnboardingChecklist'
import HowTheMathWorks from '@/components/HowTheMathWorks'
import CaptureHutSizer from '@/components/CaptureHutSizer'
import SovereignPensionPlan from '@/components/SovereignPensionPlan'
import { useBtcUsd } from '@/components/BtcPriceProvider'
import JsonLd from '@/components/JsonLd'
import { useLocale } from '@/lib/useLocale'
import { tf } from '@/lib/i18n'
import { OFFICIAL_PLANT_COUNT, OFFICIAL_REMOTE_COUNT } from '@/lib/energy-build'
import CountUp from '@/components/CountUp'
import SectionDivider from '@/components/SectionDivider'
import { useReducedMotion } from '@/lib/useReducedMotion'

type FeaturedSite = { id?: string; name: string; province: string; emission: number; score: number; link: string }

export default function LandingPage() {
  const { locale, t } = useLocale()
  const btc = useBtcUsd()
  const reducedMotion = useReducedMotion()
  const [featured, setFeatured] = useState<FeaturedSite[]>([])
  const [stats, setStats] = useState<LiveStats | null>(null)

  useEffect(() => {
    fetch('/data/live-stats.json')
      .then(r => r.json())
      .then((s: LiveStats) => {
        setStats(s)
        setFeatured(s.topSites.slice(0, 3).map(t => ({
          id: t.id,
          name: t.name,
          province: t.province,
          emission: t.emissionKgDay,
          score: t.score,
          link: `/map?site=${t.id}`,
        })))
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    const hrefs = ['/map', '/data/live-stats.json']
    const links = hrefs.map(href => {
      const link = document.createElement('link')
      link.rel = 'prefetch'
      link.href = href
      document.head.appendChild(link)
      return link
    })
    return () => links.forEach(link => link.remove())
  }, [])

  const siteCount = stats?.siteCount ?? 2611
  const provinceCount = stats?.provinceCount ?? 13
  const avgScore = stats?.totals?.avgStrandedScore
  const highScore = stats?.totals?.highScoreSites

  const readiness = stats ? readinessMini(stats) : null
  const schemaExtras = stats ? websiteSchemaExtras(stats) : null

  const homeJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: 'Stranded Value',
        url: 'https://stranded.giveabit.io',
        description: `${siteCount.toLocaleString()} mapped methane sites, plus ${OFFICIAL_PLANT_COUNT.toLocaleString()} renewable plants and ${OFFICIAL_REMOTE_COUNT.toLocaleString()} remote communities. Waste-methane mining has no grid draw. A miner build on a plant or community is sized only where the file records real power.`,
        publisher: { '@type': 'Organization', name: 'GiveAbit Intelligence', url: 'https://giveabit.io', email: 'hello@giveabit.io' },
        ...(schemaExtras ?? {}),
      },
      {
        '@type': 'Dataset',
        name: 'Stranded Canadian Methane Sites',
        description: 'ECCC open methane reporting enriched with Stranded Score™ and generator recommendations (optimistic scenarios labelled)',
        url: 'https://stranded.giveabit.io/data/stranded-sites.geojson',
        distribution: { '@type': 'DataDownload', contentUrl: 'https://stranded.giveabit.io/data/stranded-sites.geojson', encodingFormat: 'application/geo+json' },
        creator: { '@type': 'Organization', name: 'Environment and Climate Change Canada' },
        numberOfItems: siteCount,
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'How does Stranded Value turn methane emissions into Bitcoin and a Sovereign Wealth Fund?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Stranded Value maps 2,611 ECCC-reported methane sites across Canada. Reciprocating gas generators combust vented or flared methane on-site (reducing warming impact ~28–80× vs. raw venting with 0 kW grid draw) to power modular ASIC Bitcoin Capture Huts. Under the proposed 10% Sovereign Bitcoin Pension Compact, a flat 10% production royalty in sound money flows directly into a Canadian Sovereign Wealth & Pension Reserve.',
            },
          },
          {
            '@type': 'Question',
            name: 'Why is Bitcoin Sound Money the ideal offtaker for stranded energy and environmental abatement?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Unlike pipelines or high-voltage transmission lines that take years and hundreds of millions in CapEx, containerised ASIC Capture Huts deploy in 4–12 weeks anywhere on Earth, operate off-grid via Starlink, and monetise stranded methane today. Curtailed wind/solar and small-modular-reactor baseload are later roadmap phases, not current offerings.',
            },
          },
          {
            '@type': 'Question',
            name: 'What grants and capital programs fund Canadian stranded methane projects?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Through a Two-SPV structure (SPV 1 Clean Abatement Power Plant + SPV 2 Compute Offtaker), projects can stack the 30% Federal Clean Technology ITC, the Low Carbon Economy Fund, Emissions Reduction Alberta (ERA), CleanBC Industry Fund, AIOC Indigenous loan guarantees, and Horizon Europe Cluster 5 (via an EU consortium partner). CETA is a trade agreement, not a grant programme. Every programme is listed with its official link on the Funding page.',
            },
          },
        ],
      },
    ],
  }

  const HeroBadge = reducedMotion ? 'div' : motion.div
  const heroBadgeProps = reducedMotion
    ? { className: 'inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF8C00]/10 text-[#FF8C00] text-xs tracking-widest mb-6 border border-[#FF8C00]/20' }
    : {
        initial: { opacity: 0, y: 20 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.6 },
        className: 'inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF8C00]/10 text-[#FF8C00] text-xs tracking-widest mb-6 border border-[#FF8C00]/20',
      }

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-[var(--bg-dark)] text-white overflow-x-hidden">
      <JsonLd data={homeJsonLd} />
      {/* Hero */}
      <div className="hero-mesh max-w-5xl mx-auto px-6 pt-16 pb-12 text-center flex flex-col justify-center min-h-[calc(100vh-3.5rem)] supports-[height:100svh]:min-h-[calc(100svh-3.5rem)]">
        <HeroBadge {...heroBadgeProps}>
          {t('heroBadge')}
        </HeroBadge>

        {/* Reserved slot for the deploy-readiness badge so mounting after the
            live-stats fetch does NOT push the hero H1 down (CLS killer on mobile).
            Fixed min-height keeps layout stable whether or not data has arrived. */}
        <div className="flex justify-center min-h-[2.5rem] items-center mb-4">
          {readiness ? (
            <Link
              href="/dashboard"
              data-testid="home-readiness-badge"
              className="inline-flex items-center gap-2 rounded-full border border-[#34D399]/30 bg-[#34D399]/10 px-3 py-1 text-xs text-[#34D399] hover:border-[#34D399]/50 transition [@media(pointer:coarse)]:min-h-11"
            >
              <Gauge size={14} aria-hidden />
              <span>Portfolio quality <strong className="tabular-nums">{readiness.score}</strong>/100</span>
              <span className="text-[#34D399]/70">· {readiness.label}</span>
              <span className="text-[#5BC0BE]">Dashboard →</span>
            </Link>
          ) : null}
        </div>

        <h1 className="text-[2.5rem] leading-[1.05] sm:text-6xl md:text-7xl font-bold tracking-tighter mb-6">
          {t('heroTitle1')}<br />
          <span className="text-[#FF8C00]">{t('heroTitle2')}</span>
        </h1>
        <p className="max-w-2xl mx-auto text-lg sm:text-2xl text-gray-300 mb-10">
          {tf(locale, 'heroSubtitle', {
            count: siteCount.toLocaleString(),
            plants: OFFICIAL_PLANT_COUNT.toLocaleString(),
            remote: OFFICIAL_REMOTE_COUNT.toLocaleString(),
          })}
        </p>

        <div className="flex flex-col sm:flex-row flex-wrap gap-4 justify-center">
          <Link
            href="/map"
            prefetch
            className="inline-flex items-center justify-center px-8 py-4 rounded-xl bg-[#FF8C00] hover:bg-[#FF8C00]/90 text-[#1e293b] font-semibold text-lg transition"
          >
            {t('heroExploreMap')}
          </Link>
          <Link href="/pitch" prefetch className="inline-flex items-center justify-center px-8 py-4 rounded-xl border border-[#FF8C00]/50 text-[#FF8C00] hover:bg-[#FF8C00]/10 text-lg transition">
            {t('heroLivePitch')}
          </Link>
          <Link href="/funding" prefetch className="inline-flex items-center justify-center px-8 py-4 rounded-xl border border-[#5BC0BE]/50 text-[#5BC0BE] hover:bg-[#5BC0BE]/10 text-lg transition">
            {t('funding')} →
          </Link>
          <Link href="/sites" className="inline-flex items-center justify-center px-8 py-4 rounded-xl border border-white/30 hover:bg-white/5 text-lg transition">
            {tf(locale, 'heroBrowseSites', { count: siteCount.toLocaleString() })}
          </Link>
        </div>
        <p className="mt-4 text-xs text-gray-400">{t('heroDataNote')}</p>
      </div>

      <HomeKpiStrip stats={stats} />

      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <MethaneCaptureStory />
      </div>

      <PilotLadder />

      {/* Codified 6-Step Math Walkthrough + Capture Huts + Sovereign Pension Plan */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-10">
        <HowTheMathWorks />
        <CaptureHutSizer />
        <SovereignPensionPlan fullPortfolioAnnualBtc={stats?.valueModel?.annualBtc ?? 7079.73} />
      </div>

      <div className="max-w-5xl mx-auto px-6 pt-8">
        <OnboardingChecklist />
      </div>

      {/* Stats — jewel-tone teal data surface with rich hover tooltips (Mimi 2026-08-23) */}
      <div className="border-y border-white/10 bg-black/20">
        <div className="max-w-5xl mx-auto px-6 py-8 grid grid-cols-2 md:grid-cols-5 gap-4 text-center">
          <div className="group rounded-2xl border border-[#5BC0BE]/20 bg-gradient-to-b from-[#5BC0BE]/10 to-transparent px-3 py-5 transition-all hover:border-[#5BC0BE]/50 hover:shadow-[0_0_24px_-4px_rgba(91,192,190,0.35)]"
            data-tip-title="Mapped sites — honest split" data-tip={`${siteCount.toLocaleString()} locations mapped from public ECCC data, of which ${(stats?.withReportedCh4 ?? 2588).toLocaleString()} carry a reported CH₄ figure and ${(stats?.highConfidenceWithEmission ?? 675).toLocaleString()} are flagged high-confidence. High-confidence is a data-quality flag on the ECCC filing record (complete, recent), not a field measurement — we do not call any site verified.`}>
            <div className="text-4xl font-semibold text-[#FF8C00] tabular-nums">
              <CountUp value={siteCount} />
            </div>
            <div className="text-sm text-gray-400 mt-1">{t('statVerifiedSites')}</div>
            <div className="text-label text-[#5BC0BE]/70 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity">hover for detail</div>
          </div>
          <div className="group rounded-2xl border border-[#5BC0BE]/20 bg-gradient-to-b from-[#5BC0BE]/10 to-transparent px-3 py-5 transition-all hover:border-[#5BC0BE]/50 hover:shadow-[0_0_24px_-4px_rgba(91,192,190,0.35)]"
            data-tip-title="Provinces covered" data-tip="Sites span every major oil-and-gas province in Canada — Alberta, BC, Saskatchewan, Manitoba and more. Filter the live map by province to see regional concentration.">
            <div className="text-4xl font-semibold text-[#FF8C00] tabular-nums">
              <CountUp value={provinceCount} />
            </div>
            <div className="text-sm text-gray-400 mt-1">{t('statProvinces')}</div>
            <div className="text-label text-[#5BC0BE]/70 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity">hover for detail</div>
          </div>
          <div className="group rounded-2xl border border-[#5BC0BE]/20 bg-gradient-to-b from-[#5BC0BE]/10 to-transparent px-3 py-5 transition-all hover:border-[#5BC0BE]/50 hover:shadow-[0_0_24px_-4px_rgba(91,192,190,0.35)]"
            data-tip-title="Average Stranded Score" data-tip="A 0–100 score of how attractive each site is: methane intensity, CapEx cost, ROI and financing all factor in. Higher is better. We publish the full scoring method openly.">
            <div className="text-4xl font-semibold text-[#FF8C00] tabular-nums">
              {avgScore != null ? <CountUp value={avgScore} decimals={1} /> : '—'}
            </div>
            <div className="text-sm text-gray-400 mt-1">{t('statAvgScore')}{highScore != null ? ` · ${highScore} ≥80` : ''}</div>
            <div className="text-label text-[#5BC0BE]/70 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity">hover for detail</div>
          </div>
          <div className="group rounded-2xl border border-[#5BC0BE]/20 bg-gradient-to-b from-[#5BC0BE]/10 to-transparent px-3 py-5 transition-all hover:border-[#5BC0BE]/50 hover:shadow-[0_0_24px_-4px_rgba(91,192,190,0.35)]"
            data-tip-title="Grid impact" data-tip="These projects run on stranded gas that is currently vented or flared — they add zero new load to the electrical grid. Bitcoin mining here is a clean offtaker, not a burden.">
            <div className="text-4xl font-semibold text-[#FF8C00] tabular-nums">
              <CountUp value={0} />
            </div>
            <div className="text-sm text-gray-400 mt-1">{t('statGridImpact')}</div>
            <div className="text-label text-[#5BC0BE]/70 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity">hover for detail</div>
          </div>
          <div className="group rounded-2xl border border-[#5BC0BE]/20 bg-gradient-to-b from-[#5BC0BE]/10 to-transparent px-3 py-5 transition-all hover:border-[#5BC0BE]/50 hover:shadow-[0_0_24px_-4px_rgba(91,192,190,0.35)]"
            data-tip-title="Live Bitcoin price" data-tip="Updated in real time. Revenue at each site is modelled on this live price, so your per-site ROI is never stale — it recomputes as the market moves.">
            <div className="text-4xl font-semibold tabular-nums text-emerald-400">
              <CountUp value={btc} prefix="$" />
            </div>
            <div className="text-sm text-gray-400 mt-1">{t('statLiveBtc')}</div>
            <div className="text-label text-[#5BC0BE]/70 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity">hover for detail</div>
          </div>
        </div>
      </div>

      {/* Opportunity */}
      <div className="max-w-5xl mx-auto px-6 py-16">
        <div className="grid md:grid-cols-2 gap-12">
          <div>
            <h2 className="text-2xl font-semibold mb-4 text-[#5BC0BE]">{t('homeProblem')}</h2>
            <p className="text-gray-300 leading-relaxed">
              Stranded methane is natural gas that is uneconomical to capture and transport through pipelines.
              It is routinely vented or flared. Methane&apos;s global warming potential is ~28× CO₂ over 100 years and ~80× over 20 years (IPCC AR5).
            </p>
            <p className="mt-4 text-gray-300 leading-relaxed">
              Capturing landfill gas and burning it in a genset converts CH₄ to CO₂ — so it still emits a greenhouse gas.
              The defensible claim, for an operator who already flares: <strong>flaring already destroys methane but earns nothing; mining monetises the same destruction — roughly 28–80× lower warming impact per molecule than venting, with zero <em>additional</em> load on the electrical grid.</strong>
            </p>
            <p className="mt-4 text-gray-300 leading-relaxed">
              Canada has thousands of these sites. The data is public. The technology exists today.
            </p>
          </div>
          <div>
            <h2 className="text-2xl font-semibold mb-4 text-[#5BC0BE]">{t('homeOpportunity')}</h2>
            <ul className="space-y-3 text-gray-300">
              <li className="flex gap-3"><span className="text-[#FF8C00]">→</span> Reduce methane emissions at source</li>
              <li className="flex gap-3"><span className="text-[#FF8C00]">→</span> Generate Bitcoin using otherwise wasted energy</li>
              <li className="flex gap-3"><span className="text-[#FF8C00]">→</span> Create new revenue for site owners & remediation</li>
              <li className="flex gap-3"><span className="text-[#FF8C00]">→</span> Zero additional load on the electrical grid</li>
            </ul>
            <div className="mt-6">
              <Link href="/education" className="hit-area-inline text-[#5BC0BE] hover:underline">{t('eduLearnMore')}</Link>
            </div>
          </div>
        </div>
        <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 text-sm text-gray-300" data-testid="batten-validation-line">
          <span className="font-semibold text-white">The site class the industry is now moving on:</span>{' '}
          1 Canadian facility reports venting at or above 1.5 t CH₄/hour — and our largest landfill by reported CH₄ (Essex-Windsor, 32,544 kg/day ≈ 1.36 t/hr) sits within ~10% of that 1.5 t/hr class that public reporting (@DSBatten, 2026-09-10) says landed a Bitcoin-mining deal. ECCC publishes no venting/flaring split for landfill gas (it is filed under &quot;Waste&quot;), so we make no claim about how that landfill vents or flares — we rank it purely on reported CH₄. We cite that post as third-party context only — no partnership, endorsement, or use of our data is implied.
        </div>
      </div>

      <SectionDivider label="Featured" />

            {/* Watch the film — subtle mid-page embed, poster as thumbnail */}
            <div className="max-w-4xl mx-auto px-6 py-14">
              <div className="text-center mb-6">
                <div className="text-[#FF8C00] text-xs tracking-[3px]">WATCH THE FILM</div>
                <h2 className="text-3xl font-semibold tracking-tighter mt-1">The richest country on Earth doesn&apos;t know how rich it is.</h2>
              </div>
              <div className="rounded-3xl overflow-hidden border border-white/10 shadow-2xl bg-black">
                <video
                  controls
                  preload="none"
                  poster="/images/stranded-film-poster.jpg"
                  className="w-full h-auto aspect-video"
                  aria-label="Stranded Value explainer film"
                >
                  <source src="/videos/stranded-film.mp4" type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              </div>
              <p className="text-center text-xs text-gray-400 mt-3">1:54 · Stranded Value — capture the value that is already yours.</p>
            </div>

            {/* Featured Opportunities */}
      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="text-2xl font-semibold">{t('homeFeatured')}</h2>
            <p className="text-gray-400 text-sm">{t('homeFeaturedDesc')}</p>
          </div>
          <Link href="/sites" className="text-sm link-animated">{t('homeSeeAll')}</Link>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          {(featured.length ? featured : [{ name: 'Loading top sites…', province: '', emission: 0, score: 0, link: '/map' }]).map((site, i) => (
            <Link key={site.id || i} href={site.link} className="group glass glass-card-lift p-5 rounded-2xl border border-[#5BC0BE]/15 block relative overflow-hidden transition-all hover:border-[#5BC0BE]/50"
              data-tip-title={site.name}
              data-tip={`A live top-ranked site. Stranded Score ${site.score || '—'} · ${site.emission > 0 ? formatEmissionCompact(site.emission) + ' CH₄/day' : 'emission data pending'}. Open the map for real CapEx, generator and ROI models.`}>
              <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#5BC0BE]/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="flex justify-between gap-2">
                <div className="font-semibold truncate">{site.name}</div>
                {site.score > 0 && <div className={`stranded-score text-xs ${scoreTierClass(site.score)}`}>{site.score}</div>}
              </div>
              <div className="text-sm text-gray-400 mt-1">
                {site.province} • {site.emission > 0 ? formatEmissionCompact(site.emission) : '—'} • Live from dataset
              </div>
              <div className="text-xs text-[#5BC0BE] mt-3 group-hover:text-[#7dd3d1] transition-colors">View on map → (real CapEx + ROI with gensets)</div>
            </Link>
          ))}
        </div>
        <p className="text-label text-gray-400 mt-3 text-center">Capturing these alone could avoid thousands of tonnes CO₂e annually while generating significant Bitcoin.</p>
      </div>

      {/* How Stranded Value Works - Clear Business Flow */}
      <div className="max-w-5xl mx-auto px-6 py-12 border-t border-white/10">
        <div className="text-center mb-10">
          <div className="text-[#FF8C00] text-xs tracking-[3px]">{t('homeFlow')}</div>
          <h2 className="text-3xl font-semibold tracking-tighter mt-1">{t('homeFlowTitle')}</h2>
        </div>
        <div className="grid md:grid-cols-4 gap-6">
          {[
            { num: "01", title: "Discover", desc: `Explore ${siteCount.toLocaleString()} methane sites, plus ${OFFICIAL_PLANT_COUNT.toLocaleString()} renewable plants and ${OFFICIAL_REMOTE_COUNT.toLocaleString()} remote communities, on the live map.`, cta: "Open Map", href: "/map" },
            { num: "02", title: "Learn Value", desc: "Dive into the Education Center: simulators, real machines, per-site ROI with CapEx & financing.", cta: "Start Learning", href: "/education" },
            { num: "03", title: "Build Mission", desc: "Select sites, model with real generators + ASICs, simulate portfolio returns and methane value created.", cta: "Build Portfolio", href: "/map" },
            { num: "04", title: "Fund & Deploy", desc: "Download docs from the Marketing Hub, match federal and provincial programmes on the Funding page, or contact us to activate.", cta: "Get the Hub", href: "/Marketing-Hub.html" },
          ].map((step, i) => (
            <div key={i} className="glass p-6 rounded-2xl border border-white/10 flex flex-col">
              <div className="text-4xl font-bold text-[#FF8C00]/80 mb-3">{step.num}</div>
              <div className="font-semibold text-lg mb-2">{step.title}</div>
              <p className="text-sm text-gray-300 flex-1">{step.desc}</p>
              <Link href={step.href} className="btn-secondary mt-4 text-sm">{step.cta} →</Link>
            </div>
          ))}
        </div>
        <p className="text-center text-xs text-gray-400 mt-6">Methane steps use the live {siteCount.toLocaleString()}-site dataset. Plant and remote counts come from the official energy files. A miner build is sized only where those files record power.</p>
      </div>

      {/* Choose Your Path - Persona Driven Business Flow */}
      <div className="max-w-5xl mx-auto px-6 py-12 border-t border-white/10">
        <div className="text-center mb-8">
          <div className="text-[#FF8C00] text-xs tracking-[3px]">{t('homePersonas')}</div>
          <h2 className="text-3xl font-semibold tracking-tighter mt-1">{t('homePersonasTitle')}</h2>
        </div>
        <div className="grid md:grid-cols-4 gap-4">
          {[
            { icon: "⚙️", title: "For Operators & Miners", desc: "On methane sites, model generator + ASIC economics with no grid draw. On a renewable plant or remote community, size miners only from recorded power.", cta: "Explore Sites", href: "/sites" },
            { icon: "💰", title: "For Capital Providers", desc: "Transparent per-site ROI, generator CapEx, financed paybacks, methane value created. De-risked opportunities.", cta: "See the Data", href: "/map" },
            { icon: "🏛️", title: "For Government & Provinces", desc: "Regional impact dashboards, federal and provincial programme alignment, job creation, CO₂e avoided at scale. Policy intelligence.", cta: "View by Province", href: "/map" },
            { icon: "🤝", title: "For Landowners & Communities", desc: "Real revenue potential from your land, remediation funding, First Nations wealth creation.", cta: "Calculate Your Value", href: "/education" },
          ].map((p, i) => (
            <div key={i} className="glass p-5 rounded-2xl border border-white/10 hover:border-[#FF8C00]/30 transition">
              <div className="text-2xl mb-3">{p.icon}</div>
              <div className="font-semibold mb-2">{p.title}</div>
              <p className="text-sm text-gray-300 mb-4">{p.desc}</p>
              <Link href={p.href} className="text-sm text-[#5BC0BE] hover:underline">{p.cta} →</Link>
            </div>
          ))}
        </div>
      </div>

      {/* The Beautiful Flywheel */}
      <div className="bg-[#0f172a] border-y border-white/10 py-14">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <div>
              <div className="text-[#FF8C00] text-xs tracking-[3px]">THE ELEGANT LOOP</div>
              <h3 className="text-4xl font-bold tracking-tighter mt-1">Methane becomes energy.<br />Energy becomes Bitcoin.<br />Bitcoin becomes planetary healing.</h3>
              <p className="mt-4 text-gray-300 max-w-md">The most elegant climate + capital flywheel available today. One offtaker that actually works for stranded resources.</p>
            </div>
            <div className="rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
              <Image src="/images/5.webp" alt="Energy to Bitcoin Flywheel" width={800} height={500} loading="lazy" className="w-full h-auto" />
            </div>
          </div>
        </div>
      </div>

      {/* Mini live impact calculator */}
      <div className="max-w-3xl mx-auto px-6 py-14 text-center border-b border-white/10">
        <div className="text-[#FF8C00] text-xs tracking-[3px] mb-1">FEEL WHAT SMALL NUMBERS CAN DO</div>
        <h3 className="text-3xl font-bold tracking-tighter mb-6">What if we captured just 5%?</h3>
        <input type="range" min="1" max="25" defaultValue="5" aria-label="Number of top sites to compare" className="w-full max-w-md accent-[#FF8C00]" onChange={(e)=>{
          const v = parseInt(e.target.value);
          const n = siteCount;
          const co2e = stats?.impact?.co2eAvoided5PctTonnes
            ? Math.round(stats.impact.co2eAvoided5PctTonnes * (v / 5))
            : Math.round(v * 1240 * 365 * 28 / 1000);
          const el = document.getElementById('quick-impact');
          if (el) el.innerText = `~${Math.round(n * v / 100).toLocaleString()} sites • ~${co2e.toLocaleString()} t CO₂e (${v}% capture scenario, illustrative) • serious sats`;
        }} />
        <div id="quick-impact" className="mt-4 text-2xl font-mono text-[#FF8C00]">
          ~{Math.round(siteCount * 0.05).toLocaleString()} sites • ~{(stats?.impact?.co2eAvoided5PctTonnes ?? 1049340).toLocaleString()} t CO₂e (5% capture scenario, illustrative)
        </div>
        <p className="text-xs text-gray-400 mt-1">Scenario equivalent at the stated capture rate — not a verified avoided-emissions claim. This is only 5%. The full {siteCount.toLocaleString()} is 20× more powerful.</p>
      </div>

      {/* Voices from the Frontier */}
      <div className="max-w-6xl mx-auto px-6 py-16">
        <div className="text-center mb-8">
          <div className="text-[#FF8C00] text-xs tracking-[3px]">THREE PERSPECTIVES THIS PROJECT IS BUILT AROUND</div>
          <h3 className="text-3xl font-bold tracking-tighter mt-1">Voices from the frontier</h3>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { role: "operator", q: "“For the first time the economics actually work without subsidies.”" },
            { role: "climate-tech", q: "“The data was always there. Someone finally made it feel alive and urgent.”" },
            { role: "landholder", q: "“This isn’t theory for our communities. It’s new revenue from something that used to cost us.”" },
          ].map((item, i) => (
            <figure key={i} className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
              <span className="inline-block rounded-full border border-white/10 bg-black/20 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-gray-500">
                Illustrative · {item.role} view
              </span>
              <blockquote className="mt-3 text-sm leading-relaxed text-gray-300">{item.q}</blockquote>
            </figure>
          ))}
        </div>
        <p className="text-center text-xs text-gray-500 mt-4" data-testid="voices-disclosure">
          Illustrative voices — the three perspectives this project is built around, not attributed endorsements. No pilot is running yet and no operator has endorsed this site.
        </p>
      </div>

      {/* The Vision */}
      <div className="max-w-4xl mx-auto px-6 text-center py-14 border-t border-white/10">
        <div className="mx-auto mb-5 w-11 h-11 rounded-full bg-[#FF8C00]/10 flex items-center justify-center"><Rocket className="text-[#FF8C00]" /></div>
        <h2 className="text-5xl font-bold tracking-tighter leading-none mb-4">This is what fixing the world looks like.</h2>
        <p className="text-xl text-gray-300 max-w-lg mx-auto">Not another punitive tax. Not another bureaucratic rule. Just the hardest Sound Money ever invented, quietly eating one of the dirtiest greenhouse gas problems on Earth — building a Canadian Sovereign Wealth &amp; Pension Reserve one profitable site at a time.</p>
      </div>

      {/* SEO & Thesis Pillars: Sound Money · Sovereign Wealth · Environmental Abatement */}
      <section className="max-w-6xl mx-auto px-6 pb-14" aria-label="Core Thesis Pillars">
        <div className="rounded-3xl border border-white/10 bg-white/[0.02] p-6 md:p-8">
          <div className="text-center mb-6">
            <span className="text-[11px] font-semibold uppercase tracking-[2.5px] text-[#5BC0BE]">UNIFIED NATIONAL THESIS</span>
            <h3 className="text-2xl font-bold tracking-tight text-white mt-1">
              Where Sound Money, Sovereign Wealth &amp; Practical Environmental Stewardship Converge
            </h3>
          </div>
          <div className="grid gap-4 md:grid-cols-3 text-xs text-gray-300">
            <div className="rounded-2xl border border-[#FF8C00]/25 bg-black/25 p-4">
              <div className="font-semibold text-[#FF8C00] text-sm mb-1.5">1. Sound Money &amp; Energy Sovereignty</div>
              <p className="leading-relaxed">
                Backed by thermodynamic Proof-of-Work and a fixed 21M supply cap, Bitcoin converts stranded Canadian wellhead and landfill gas into hard, inflation-resistant treasury reserves without adding a single watt of demand to provincial power grids.
              </p>
            </div>
            <div className="rounded-2xl border border-[#5BC0BE]/25 bg-black/25 p-4">
              <div className="font-semibold text-[#5BC0BE] text-sm mb-1.5">2. Canadian Sovereign Wealth &amp; 10% Pension Compact</div>
              <p className="leading-relaxed">
                Inspired by the Alberta Heritage Savings Trust Fund and Norway&apos;s Government Pension Fund Global: a single 10% flat production royalty in native Bitcoin compounds national and provincial pension wealth while leaving 90% to operators, landowners, and First Nations.
              </p>
            </div>
            <div className="rounded-2xl border border-[#34D399]/25 bg-black/25 p-4">
              <div className="font-semibold text-[#34D399] text-sm mb-1.5">3. Market-Driven Methane &amp; GHG Abatement</div>
              <p className="leading-relaxed">
                Methane carries a 28× (GWP₁₀₀) to 80× (GWP₂₀) warming multiplier over CO₂. Private capital deploys reciprocating generators and Arctic Capture Huts in 6–10 weeks — destroying methane at the source and recovering co-gen heat for Canadian greenhouses.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* In-page CTAs (scroll with content). Footer is in-flow at page bottom (not sticky/fixed). */}
      <div className="max-w-6xl mx-auto px-6 pb-16 text-center">
        <div className="text-xs tracking-[3px] text-[#FF8C00] mb-3">THE DATA IS OPEN. THE TOOLS ARE READY.</div>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/map" className="px-9 py-4 rounded-2xl bg-[#FF8C00] text-[#0b111f] font-semibold text-lg hover:bg-[#ff9d33] active:scale-[0.985] touch-manipulation">{t('homeOpenCommand')}</Link>
          <Link href="/education" className="px-8 py-4 rounded-2xl border border-white/30 hover:bg-white/5 text-lg touch-manipulation">{t('homeDiveEducation')}</Link>
        </div>
        <p className="mt-4 text-xs text-gray-400 tracking-widest">{t('homeVerifiable')}</p>
        <p className="mt-6 text-label text-gray-400">
          Full professional marketing suite available in the <a href="/Marketing-Hub.html" className="underline hover:text-[#FF8C00]">Marketing Hub</a> (includes all 5 documents + visuals)
        </p>
      </div>
    </div>
  )
}
