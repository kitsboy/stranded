import Link from 'next/link'
import type { Metadata } from 'next'
import SovereignPensionPlan from '@/components/SovereignPensionPlan'
import GlobalCapitalDirectory from '@/components/GlobalCapitalDirectory'
import HowTheMathWorks from '@/components/HowTheMathWorks'

export const metadata: Metadata = {
  title: 'Investor & Partner Materials | Sound Money & Sovereign Wealth Diligence | Stranded Value',
  description: 'Board deck, diligence pack, codified 6-step math, 10% Sovereign Bitcoin Pension model, and Two-SPV capital directory for Stranded Value — turning stranded methane into sound money and clean abatement.',
  keywords: [
    'bitcoin mining due diligence pack',
    'sovereign wealth fund bitcoin model',
    'sound money energy infrastructure',
    'methane abatement investment memo',
    'Horizon Europe board deck',
    'Canadian stranded gas SPV term sheet',
  ],
  alternates: { canonical: '/investors' },
}

const DILIGENCE = [
  {
    file: '/docs/investor-onepager.md',
    tag: 'INVESTOR',
    tagColor: 'bg-[#FF8C00] text-black',
    title: 'Investor / Partner One-Pager',
    desc: 'One-page full disclosure: problem, solution, stage, honest traction, model, risks, and the ask. For partners, capital, and grants.',
  },
  {
    file: '/docs/ask-sheet.md',
    tag: 'ASK',
    tagColor: 'bg-[#5BC0BE] text-black',
    title: 'Ask Sheet',
    desc: 'What we want help with, what success looks like, what we offer, and what we are explicitly not asking for. Use it in any conversation.',
  },
  {
    file: '/docs/architecture-onepager.md',
    tag: 'TECHNICAL',
    tagColor: 'bg-white/80 text-black',
    title: 'Technical Architecture One-Pager',
    desc: 'Stack, system map, deploy path, data & privacy posture, MVP boundary, and how a technical partner starts in 15 minutes.',
  },
]

export default function InvestorsPage() {
  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      {/* Hero */}
      <div className="mb-10">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-sm mb-6">
          <div className="w-2 h-2 bg-[#FF8C00] rounded-full animate-pulse" />
          <span className="font-medium tracking-wider text-[#FF8C00]">INVESTOR &amp; PARTNER MATERIALS</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tighter mb-4">
          Stranded Energy.<br />
          <span className="text-[#FF8C00]">Bitcoin Access.</span>
        </h1>
        <p className="text-gray-400 max-w-2xl text-lg mb-6">
          Everything a board, investor, or partner needs to evaluate Stranded Value — the
          open platform that turns stranded methane into clean electricity and energy-backed
          Bitcoin. Real ECCC data, honest economics, open methodology.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/pitch" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#FF8C00] font-semibold text-[#1e293b] transition hover:bg-[#FF8C00]/90">
            View Live Pitch
          </Link>
          <Link href="/funding" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-[#FF8C00]/50 text-[#FFB347] transition hover:bg-[#FF8C00]/10">
            Global Grants &amp; Capital Stack
          </Link>
          <Link href="/map" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-[#5BC0BE]/50 text-[#5BC0BE] transition hover:bg-[#5BC0BE]/10">
            Explore the Platform
          </Link>
        </div>
      </div>

      {/* Codified 6-Step Math + Sovereign Pension Compact + Global Capital Stack */}
      <div className="mb-12 space-y-10">
        <HowTheMathWorks />
        <SovereignPensionPlan fullPortfolioAnnualBtc={7079.73} />
        <GlobalCapitalDirectory />
      </div>

      {/* Featured: Board Deck */}
      <div className="mb-12 rounded-2xl border border-[#FF8C00]/30 bg-gradient-to-r from-[#FF8C00]/10 via-transparent to-[#5BC0BE]/10 p-7 md:p-9">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 mb-3">
              <span className="px-3 py-1 text-xs font-semibold bg-[#FF8C00] text-black rounded">FUNDING · BOARD</span>
              <span className="text-[11px] text-gray-400 font-mono">stranded-eu-funding-board-deck.pdf</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tighter mb-2">EU Funding Board Deck</h2>
            <p className="text-gray-300 leading-relaxed">
              A 6-sheet, board-grade presentation of the Horizon Europe funding strategy — the
              ask, the funding landscape, the consortium, and the €15M budget model. Ready for a
              funding board or board of directors.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <a
              href="/docs/stranded-eu-funding-board-deck.pdf"
              download
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#FF8C00] hover:bg-[#ff9d33] text-[#0b111f] font-semibold rounded-2xl transition"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M12 4v12m0 0l-4-4m4 4l4-4" /></svg>
              Download PDF
            </a>
            <Link href="/pitch" className="inline-flex items-center justify-center gap-2 px-7 py-3 border border-white/20 hover:bg-white/5 rounded-2xl transition text-sm">
              View Live Pitch →
            </Link>
          </div>
        </div>
      </div>

      {/* Diligence pack */}
      <div className="mb-12">
        <h2 className="text-2xl font-bold tracking-tighter mb-2">Diligence Pack</h2>
        <p className="text-gray-400 mb-6 max-w-2xl">
          The full disclosure set — honest stage, real economics, clear ask. Download any of
          these for your own diligence.
        </p>
        <div className="grid md:grid-cols-3 gap-4">
          {DILIGENCE.map(d => (
            <div key={d.file} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 flex flex-col h-full">
              <div className="flex items-center gap-2 mb-3">
                <span className={`px-2.5 py-0.5 text-[11px] font-semibold rounded ${d.tagColor}`}>{d.tag}</span>
                <span className="text-[11px] text-gray-500 font-mono truncate">{d.file.split('/').pop()}</span>
              </div>
              <h3 className="text-lg font-semibold tracking-tighter mb-2">{d.title}</h3>
              <p className="text-sm text-gray-400 leading-relaxed flex-1 mb-4">{d.desc}</p>
              <a
                href={d.file}
                download
                className="mt-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-white/15 hover:bg-white/5 rounded-xl transition text-sm"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M12 4v12m0 0l-4-4m4 4l4-4" /></svg>
                Download
              </a>
            </div>
          ))}
        </div>
      </div>

      {/* The ask — "not raising yet" with the planning envelope (Nova scope note 2026-12-28) */}
      <div className="mb-12 rounded-2xl border border-[#5BC0BE]/30 bg-[#5BC0BE]/5 p-7" data-testid="investors-ask">
        <h2 className="text-2xl font-bold tracking-tighter mb-3">Where we are on capital</h2>
        <p className="text-gray-300 leading-relaxed max-w-3xl">
          We are not raising capital yet. No pilot exists and nothing on the first site is signed — no host,
          no permit, no generator quote, no landowner agreement. The milestone is closing those four items on
          TransCanada Pipeline (Ontario). At planning prices (card S21 XP C$8,500; generators C$1,050/kW) that
          one site is roughly a C$9.2M capex envelope against about C$3.9M/yr gross at the 4 Nov 2026 network
          rate — none of it quoted or committed. First we build the pilot; then a raise is real.
        </p>
        <p className="mt-4 text-sm text-gray-400 max-w-3xl">
          What is genuinely useful right now is non-capital: a generator vendor quote (500 kW class or a J316)
          on this site, a gas-stream or landowner introduction for the TransCanada vent, or an EU consortium /
          grant co-applicant for feasibility and pre-construction work.
        </p>
      </div>

      {/* Contact CTA */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center">
        <h2 className="text-2xl font-bold tracking-tighter mb-2">Start a conversation</h2>
        <p className="text-gray-400 max-w-md mx-auto mb-6">
          Energy data partners, mining operators, and EU consortium / grant collaborators —
          we would welcome the introduction.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <a href="mailto:hello@giveabit.io" className="inline-flex items-center justify-center gap-2 px-7 py-3 bg-[#FF8C00] text-[#0b111f] font-semibold rounded-2xl hover:bg-[#ff9d33] transition">
            Contact Give A Bit
          </a>
          <a href="https://github.com/kitsboy/stranded" target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 px-7 py-3 border border-white/20 hover:bg-white/5 rounded-2xl transition">
            View Source on GitHub
          </a>
        </div>
        <p className="mt-6 text-[11px] text-gray-600">
          Safe Harbour: educational / informational only. Not financial, legal, or investment advice. Bitcoin involves risk. DYOR.
        </p>
      </div>
    </div>
  )
}
