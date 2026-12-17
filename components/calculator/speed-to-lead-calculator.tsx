"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import Image from "next/image"
import dynamic from "next/dynamic"
import { ArrowUpRight, Check, ShieldCheck } from "lucide-react"
import {
  PrecisionRulerDial,
  AnimatedCurrencyTicker,
} from "@/components/cinema/precision-ruler-dial"

const ParticleBarChart = dynamic(
  () => import("./particle-bar-chart").then((mod) => mod.ParticleBarChart),
  {
    ssr: false,
    loading: () => (
      <div className="h-[260px] flex items-center justify-center text-xs font-mono text-[#E2B857]/50">
        Loading visual projection...
      </div>
    ),
  }
)

export function SpeedToLeadCalculator() {
  const [enquiries, setEnquiries] = useState<number>(65)
  const [ticketValue, setTicketValue] = useState<number>(3200)
  const [responseTimeHours, setResponseTimeHours] = useState<number>(4)
  const [periodYears, setPeriodYears] = useState<number>(3)

  const [vectors, setVectors] = useState<{
    afterHours: boolean
    depositLag: boolean
    unansweredChannels: boolean
  }>({
    afterHours: true,
    depositLag: true,
    unansweredChannels: false,
  })

  const { annualLeak, recapturedCapital } = useMemo(() => {
    let baseDropOff = 0.18
    if (responseTimeHours <= 0.5) baseDropOff = 0.08
    else if (responseTimeHours <= 1) baseDropOff = 0.14
    else if (responseTimeHours <= 3) baseDropOff = 0.22
    else if (responseTimeHours <= 6) baseDropOff = 0.32
    else baseDropOff = 0.44

    if (vectors.afterHours) baseDropOff += 0.1
    if (vectors.depositLag) baseDropOff += 0.08
    if (vectors.unansweredChannels) baseDropOff += 0.09

    baseDropOff = Math.min(baseDropOff, 0.65)

    const monthlyEnquiriesLost = enquiries * baseDropOff
    const monthlyLost = monthlyEnquiriesLost * ticketValue
    const yearlyLost = monthlyLost * 12
    const totalPeriodLost = yearlyLost * periodYears
    const recaptured = totalPeriodLost * 0.82

    return {
      annualLeak: yearlyLost,
      recapturedCapital: recaptured,
    }
  }, [enquiries, ticketValue, responseTimeHours, periodYears, vectors])

  return (
    <section
      id="roi-calculator"
      data-hud-section
      data-hud-label="Simulator"
      data-stage="crest"
      data-pos="center"
      className="relative py-20 sm:py-28 bg-[#05040a]/92 overflow-hidden border-y border-white/[0.06] pointer-events-auto"
    >
      {/* Bespoke Rim-Lit Mayfair Obsidian Architectural Backdrop */}
      <div className="absolute inset-0 pointer-events-none select-none" aria-hidden="true">
        <Image
          src="/images/cinema/mayfair-monolith.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-center opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#030206] via-[#05040a]/65 to-[#030206]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(212,175,55,0.08)_0%,rgba(3,2,6,0.9)_75%)]" />
      </div>

      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 relative z-10">
        {/* Clean Editorial Section Header */}
        <div className="flex flex-col items-center text-center mb-12 sm:mb-14">
          <span className="mw-diamond font-mono text-[11px] font-medium tracking-[0.18em] text-[#d4af37] uppercase inline-flex items-center mb-4">
            REVENUE RETRIEVAL SIMULATOR
          </span>

          <h2 className="font-serif text-3xl sm:text-5xl font-semibold uppercase text-[#eeede8] tracking-[0.01em] max-w-3xl leading-[1.06]">
            Calculate Your{" "}
            <span className="gold-title-glow">Enquiry Leakage</span>
          </h2>
          <p className="font-sans text-xs sm:text-sm md:text-base text-zinc-400 max-w-2xl mt-3.5 leading-relaxed">
            Drag the precision dials below to model what slow replies, missed after-hours enquiries, and unchased quotes cost your firm before Mercian automated triage steps in.
          </p>
        </div>

        {/* 2-Panel Obsidian Architectural Console */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 bg-[#080610]/85 backdrop-blur-xl rounded-xl p-5 sm:p-8 lg:p-10 border border-white/10 shadow-[0_24px_80px_rgba(0,0,0,0.75)] relative">
          {/* Left Panel: Tactile Precision Ruler Dials */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6 sm:space-y-7 lg:pr-4">
            <PrecisionRulerDial
              label="Monthly Inbound Enquiries"
              value={enquiries}
              min={15}
              max={400}
              step={5}
              onChange={setEnquiries}
              formatValue={(v) => `${v} leads/mo`}
              minLabel="15/mo"
              maxLabel="400/mo"
              accent="gold"
            />

            <PrecisionRulerDial
              label="Average Client / Mandate Value"
              value={ticketValue}
              min={500}
              max={15000}
              step={250}
              onChange={setTicketValue}
              formatValue={(v) => `£${v.toLocaleString("en-GB")}`}
              minLabel="£500"
              maxLabel="£15,000"
              accent="gold"
            />

            <PrecisionRulerDial
              label="Typical First-Response Delay"
              value={responseTimeHours}
              min={0.5}
              max={18}
              step={0.5}
              onChange={setResponseTimeHours}
              formatValue={(v) => `${v} ${v === 1 ? "Hour" : "Hours"}`}
              minLabel="30 min"
              maxLabel="18 hrs"
              accent="amber"
            />

            {/* Leakage Vectors Checklist */}
            <div className="pt-3 border-t border-white/[0.08] space-y-3">
              <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-zinc-400 block">
                ACTIVE LEAKAGE CHANNELS
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <button
                  type="button"
                  onClick={() => setVectors((v) => ({ ...v, afterHours: !v.afterHours }))}
                  className={`flex items-center gap-2.5 px-3.5 py-3 min-h-[44px] border text-left transition-all cursor-pointer ${
                    vectors.afterHours
                      ? "border-[#d4af37]/45 bg-[#d4af37]/10 text-white"
                      : "border-white/10 bg-[#0d0b16] text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <div
                    className={`w-4 h-4 shrink-0 flex items-center justify-center border ${
                      vectors.afterHours
                        ? "border-[#d4af37] bg-[#d4af37] text-black"
                        : "border-zinc-600"
                    }`}
                  >
                    {vectors.afterHours && <Check size={12} strokeWidth={3} />}
                  </div>
                  <span>After-Hours Drop (5pm–9am)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setVectors((v) => ({ ...v, depositLag: !v.depositLag }))}
                  className={`flex items-center gap-2.5 px-3.5 py-3 min-h-[44px] border text-left transition-all cursor-pointer ${
                    vectors.depositLag
                      ? "border-[#d4af37]/45 bg-[#d4af37]/10 text-white"
                      : "border-white/10 bg-[#0d0b16] text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <div
                    className={`w-4 h-4 shrink-0 flex items-center justify-center border ${
                      vectors.depositLag
                        ? "border-[#d4af37] bg-[#d4af37] text-black"
                        : "border-zinc-600"
                    }`}
                  >
                    {vectors.depositLag && <Check size={12} strokeWidth={3} />}
                  </div>
                  <span>Unchased Proposals &amp; Quotes</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setVectors((v) => ({ ...v, unansweredChannels: !v.unansweredChannels }))
                  }
                  className={`flex items-center gap-2.5 px-3.5 py-3 min-h-[44px] border text-left transition-all sm:col-span-2 cursor-pointer ${
                    vectors.unansweredChannels
                      ? "border-[#d4af37]/45 bg-[#d4af37]/10 text-white"
                      : "border-white/10 bg-[#0d0b16] text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <div
                    className={`w-4 h-4 shrink-0 flex items-center justify-center border ${
                      vectors.unansweredChannels
                        ? "border-[#d4af37] bg-[#d4af37] text-black"
                        : "border-zinc-600"
                    }`}
                  >
                    {vectors.unansweredChannels && <Check size={12} strokeWidth={3} />}
                  </div>
                  <span>Missed Direct WhatsApp &amp; Mobile Enquiries</span>
                </button>
              </div>
            </div>

            {/* Projection Horizon Selector */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-1">
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-[0.16em] sm:mr-2">
                HORIZON:
              </span>
              <div className="grid grid-cols-3 gap-2 w-full sm:w-auto sm:inline-flex">
                {[
                  { label: "1 YEAR", val: 1 },
                  { label: "3 YEARS", val: 3 },
                  { label: "5 YEARS", val: 5 },
                ].map((p) => (
                  <button
                    key={p.val}
                    type="button"
                    onClick={() => setPeriodYears(p.val)}
                    className={`px-3 sm:px-4 py-2.5 min-h-[44px] text-[11px] sm:text-xs font-mono uppercase tracking-wider whitespace-nowrap transition-colors flex items-center justify-center cursor-pointer ${
                      periodYears === p.val
                        ? "bg-[#d4af37] text-black font-bold shadow-md shadow-[#d4af37]/20"
                        : "bg-[#0d0b16] text-zinc-400 hover:text-white border border-white/10"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Panel: Live Animated Readout & 3D Particle Chart */}
          <div className="lg:col-span-5 flex flex-col justify-between bg-[#06050c]/95 rounded-lg p-5 sm:p-6 border border-white/10 relative overflow-hidden">
            <div className="space-y-1 mb-2">
              <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#d4af37]">
                ESTIMATED REVENUE LEAKAGE ({periodYears} {periodYears === 1 ? "YEAR" : "YEARS"})
              </span>
              <div className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-white tracking-tight">
                <AnimatedCurrencyTicker value={annualLeak * periodYears} />
              </div>
              <span className="text-xs font-sans text-zinc-400 block">
                Illustrative loss from response lag and manual follow-up gaps
              </span>
            </div>

            <div className="my-1">
              <ParticleBarChart
                leakedRevenue={annualLeak}
                recapturedRevenue={recapturedCapital}
                periodYears={periodYears}
              />
            </div>

            <div className="p-4 bg-[#d4af37]/10 border border-[#d4af37]/30 space-y-1 mb-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono font-semibold text-[#e5c158] uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck size={14} />
                  RECOVERABLE WITH MERCIAN OS
                </span>
                <span className="text-[11px] font-mono text-emerald-400 font-bold">
                  UP TO 82%
                </span>
              </div>
              <div className="font-serif text-2xl sm:text-3xl font-semibold text-white">
                <AnimatedCurrencyTicker value={recapturedCapital} />
              </div>
            </div>

            <Link
              href="/book"
              className="w-full py-3.5 px-6 min-h-[48px] bg-[#d4af37] hover:bg-[#e5c158] text-[#050408] font-bold font-mono text-xs uppercase tracking-[0.14em] flex items-center justify-center gap-2 transition-all chamfered shadow-lg shadow-[#d4af37]/20"
            >
              <span>BOOK YOUR SYSTEM BLUEPRINT</span>
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
