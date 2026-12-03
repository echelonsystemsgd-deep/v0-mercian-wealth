"use client"

import { useState } from "react"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { ArrowRight, ChevronDown, Check, ShieldCheck, Layers, Cpu, Zap } from "lucide-react"
import {
  DEFAULT_FAQS_CONTENT,
  DEFAULT_SCOPES_AND_ESTIMATOR,
  type FaqItem,
  type ScopesAndEstimatorConfig,
} from "@/lib/cms-defaults"

type StackKey = "manual" | "saas" | "agency" | "legacy"

const STACK_PRESETS: Record<StackKey, { label: string; leakageFactor: number; monthlyToolWaste: number }> = {
  manual: { label: "Manual & Spreadsheets", leakageFactor: 0.42, monthlyToolWaste: 280 },
  saas: { label: "Disconnected SaaS Stack", leakageFactor: 0.34, monthlyToolWaste: 640 },
  agency: { label: "Generic Agency Site", leakageFactor: 0.38, monthlyToolWaste: 420 },
  legacy: { label: "Legacy Office Tools", leakageFactor: 0.46, monthlyToolWaste: 510 },
}

const INDUSTRIES = [
  {
    id: "accountancy",
    label: "Accountancy & Tax Firms",
    headline: "Eliminate manual client chasing and capture high-retainer corporate mandates automatically.",
    modules: [
      "Sub-second practice storefront with service qualification & fee-scope routing",
      "45-second enquiry triage separating limited company directors from tyre-kickers",
      "Automated AML/KYC onboarding document chasing & Companies House reminders",
      "Executive partner KPI dashboard tracking enquiry response speed & quote conversion",
    ],
  },
  {
    id: "construction",
    label: "Construction & Fit-Out",
    headline: "Turn inbound project enquiries into booked site surveys with upfront commitment locks.",
    modules: [
      "Interactive 3-tap project scope & budget estimator directly on mobile",
      "Automated WhatsApp & SMS quote follow-up engine (Day 1, Day 3, Day 7)",
      "Live client milestone portal eliminating endless 'what stage are we at?' calls",
      "Automated post-handover Google Review engine & repeat referral prompts",
    ],
  },
  {
    id: "clinics",
    label: "Private Clinics & Aesthetics",
    headline: "Fill practitioner diaries 24/7 while cutting no-shows and reception desk overload.",
    modules: [
      "Frictionless treatment finder & instant diary booking with deposit locks",
      "Sub-60-second out-of-hours enquiry response across web, Instagram & WhatsApp",
      "Automated pre-appointment prep guides, reminders & aftercare check-ins",
      "Live clinic intelligence showing highest-margin treatments & peak hours",
    ],
  },
  {
    id: "services",
    label: "High-Value Local Services",
    headline: "Plug the leaking hourglass so every pound of attention turns into booked revenue.",
    modules: [
      "Luxury authority storefront engineered for instant local trust on mobile",
      "Instant automated lead acknowledgement & automated quote chasing",
      "Double-booking prevention, invoicing sync & team dispatch alerts",
      "Weekly Monday-morning executive briefing delivered straight to the owner",
    ],
  },
]

const FAQS = [
  {
    q: "Do we need to rip out all our existing software on day one?",
    a: "Never. We review your business across all 7 operational stages, pinpoint the single highest-value bottleneck closest to revenue, and build one focused solution first with zero downtime.",
  },
  {
    q: "Do we own the codebase, website, and data once built?",
    a: "100% yes. Unlike SaaS platforms or agencies that lock your website and database behind recurring licence fees, everything deploys cleanly onto your own cloud accounts.",
  },
  {
    q: "Will automated follow-ups make our firm sound robotic?",
    a: "No. Poorly configured tools trade quality for speed. Every message, portal, and triage flow is written in your exact brand voice with clear guardrails so every prospect feels personally looked after.",
  },
  {
    q: "How quickly can the first system go live?",
    a: "Because we build with focused senior engineering rather than bloated agency layers, initial websites, booking systems, and quote follow-up engines go live in weeks—not quarters.",
  },
]

interface ServicesArchitectureProps {
  scopesConfig?: ScopesAndEstimatorConfig
  faqs?: FaqItem[]
}

export function ServicesArchitecture({
  scopesConfig = DEFAULT_SCOPES_AND_ESTIMATOR,
  faqs = DEFAULT_FAQS_CONTENT.services,
}: ServicesArchitectureProps) {
  const presetsList =
    scopesConfig.estimatorPresets?.length > 0
      ? scopesConfig.estimatorPresets
      : DEFAULT_SCOPES_AND_ESTIMATOR.estimatorPresets

  const [stack, setStack] = useState<StackKey>(presetsList[1]?.key || "saas")
  const [monthlyLeads, setMonthlyLeads] = useState<number>(
    scopesConfig.estimatorDefaults?.monthlyLeads ?? 45
  )
  const [avgClientValue, setAvgClientValue] = useState<number>(
    scopesConfig.estimatorDefaults?.avgClientValue ?? 2500
  )
  const [replyHours, setReplyHours] = useState<number>(
    scopesConfig.estimatorDefaults?.replyHours ?? 18
  )
  const [activeIndustry, setActiveIndustry] = useState<string>("accountancy")
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  const preset =
    presetsList.find((p) => p.key === stack) || STACK_PRESETS[stack] || presetsList[0]
  const delayPenalty = Math.min(0.45, (replyHours / 48) * 0.35)
  const leakedDealsPerMonth = Math.max(1, Math.round(monthlyLeads * 0.25 * (preset.leakageFactor + delayPenalty) * 0.45))
  const annualRevenueLeak = leakedDealsPerMonth * avgClientValue * 12
  const annualToolDrain = preset.monthlyToolWaste * 12
  const weeklyHoursReclaimed = Math.round(4 + monthlyLeads * 0.14 + (replyHours > 12 ? 3 : 1))

  const industry = INDUSTRIES.find((i) => i.id === activeIndustry) || INDUSTRIES[0]
  const faqList = faqs && faqs.length > 0 ? faqs : FAQS

  return (
    <div className="relative z-10">
      {/* SEC 01: HERO */}
      <section
        data-hud-section
        className="relative sm:min-h-[84vh] flex items-center pt-28 sm:pt-32 pb-20 sm:pb-24 px-5 sm:px-12 lg:px-20 max-w-7xl mx-auto"
      >
        <div className="max-w-3xl">
          <span className="font-mono text-[11px] sm:text-xs font-semibold tracking-[0.22em] text-[#d4af37] uppercase block mb-4">
            + 02 — BESPOKE ARCHITECTURE
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-tight text-white leading-[1.06] mb-6">
            STOP LEAKING REVENUE TO{" "}
            <span className="text-[#d4af37]">FRAGMENTED TOOLS</span>
            {" "}&amp; SLOW SYSTEMS.
          </h1>
          <p className="font-sans text-sm sm:text-base text-zinc-300 max-w-2xl leading-relaxed mb-8">
            Most businesses spend heavily to earn attention, then lose warm enquiries through outdated websites, slow replies, unchased quotes, and disconnected admin. We engineer unified, custom-owned conversion and automation infrastructure built around Time, Quality, and Cost.
          </p>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
            <a
              href="#calculator"
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-[#d4af37] hover:bg-[#e5c158] text-black font-mono font-bold text-xs uppercase tracking-wider transition-all chamfered shadow-lg shadow-[#d4af37]/20"
            >
              <span>Run the Numbers</span>
              <ArrowRight size={14} />
            </a>
            <Link
              href="/book"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#0a0614]/90 hover:bg-[#130a24] text-zinc-200 hover:text-white border border-[#d4af37]/30 font-mono text-xs uppercase tracking-wider transition-all"
            >
              <span>Book a 7-Stage Audit</span>
            </Link>
          </div>
        </div>
      </section>

      {/* SEC 02: 01 — THE PROBLEM */}
      <section
        data-hud-section
        className="relative py-16 sm:py-24 px-5 sm:px-12 lg:px-20 max-w-7xl mx-auto border-t border-white/[0.06]"
      >
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5">
            <span className="font-mono text-xs font-semibold tracking-widest text-[#d4af37] uppercase block mb-3">
              + 01 — THE PROBLEM
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold uppercase text-white leading-tight mb-4">
              THE LEAKING HOURGLASS &amp; <span className="text-[#d4af37]">THE UNTOUCHED HALF.</span>
            </h2>
            <p className="font-sans text-sm text-zinc-400 leading-relaxed">
              Every commercial enterprise runs on 7 connected stages. Almost every agency only fights over Stage 1 (Traffic)—leaving Stages 2 through 7 leaking money every single day.
            </p>
          </div>

          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
            <div className="p-6 bg-[#0a0614]/90 border border-white/10 bracket-card">
              <span className="font-mono text-[10px] tracking-widest text-[#d4af37] uppercase block mb-2">
                STAGES 01–04 · THE HOURGLASS
              </span>
              <h3 className="font-serif text-lg font-bold text-white uppercase mb-3">Where Warm Enquiries Die</h3>
              <ul className="space-y-2 text-xs text-zinc-300 font-sans">
                <li className="flex items-start gap-2"><span className="text-[#d4af37]">01</span> Traffic arrives—but bounces on slow mobile sites.</li>
                <li className="flex items-start gap-2"><span className="text-[#d4af37]">02</span> Weak lead capture fails to qualify serious buyers.</li>
                <li className="flex items-start gap-2"><span className="text-[#d4af37]">03</span> Slow replies let ready clients call your competitor.</li>
                <li className="flex items-start gap-2"><span className="text-[#d4af37]">04</span> Quotes are sent once—and nobody chases them.</li>
              </ul>
            </div>

            <div className="p-6 bg-[#0a0614]/90 border border-[#b794f6]/25 bracket-card">
              <span className="font-mono text-[10px] tracking-widest text-[#b794f6] uppercase block mb-2">
                STAGES 05–07 · THE UNTOUCHED HALF
              </span>
              <h3 className="font-serif text-lg font-bold text-white uppercase mb-3">Where Margin Compounds</h3>
              <ul className="space-y-2 text-xs text-zinc-300 font-sans">
                <li className="flex items-start gap-2"><span className="text-[#b794f6]">05</span> Zero proactive client updates or Google review capture.</li>
                <li className="flex items-start gap-2"><span className="text-[#b794f6]">06</span> Manual scheduling, chasing documents &amp; double-bookings.</li>
                <li className="flex items-start gap-2"><span className="text-[#b794f6]">07</span> Owners flying blind with no real-time KPI intelligence.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* SEC 03: 02 — RUN THE NUMBERS (INTERACTIVE LEAK CALCULATOR) */}
      <section
        id="calculator"
        data-hud-section
        className="relative py-16 sm:py-24 px-5 sm:px-12 lg:px-20 max-w-7xl mx-auto border-t border-white/[0.06]"
      >
        <div className="mb-10">
          <span className="font-mono text-xs font-semibold tracking-widest text-[#d4af37] uppercase block mb-3">
            + 02 — RUN THE NUMBERS
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold uppercase text-white leading-tight mb-3">
            ESTIMATE YOUR <span className="text-[#d4af37]">ANNUAL OPERATIONAL LEAK.</span>
          </h2>
          <p className="font-sans text-xs sm:text-sm text-zinc-400 max-w-2xl">
            Model what slow response times, unchased quotes, and fragmented tools silently cost your business every year across Time, Quality, and Cost.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 sm:gap-8 bg-[#0a0614]/90 border border-white/10 p-5 sm:p-8 bracket-card">
          {/* Controls */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-3">
                Current Operating Setup
              </p>
              <div className="grid grid-cols-2 gap-2">
                {presetsList.map((p) => (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => setStack(p.key)}
                    className={`px-3 py-2.5 text-left font-mono text-[10px] sm:text-xs uppercase tracking-wider border transition-all cursor-pointer ${
                      stack === p.key
                        ? "bg-[#d4af37] text-black border-[#d4af37] font-bold"
                        : "bg-[#030206] text-zinc-300 border-white/10 hover:border-[#d4af37]/50"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <div className="flex justify-between font-mono text-xs mb-2">
                  <span className="text-zinc-300 uppercase">Monthly Inbound Enquiries</span>
                  <span className="text-[#d4af37] font-bold">{monthlyLeads} / mo</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={250}
                  step={5}
                  value={monthlyLeads}
                  onChange={(e) => setMonthlyLeads(Number(e.target.value))}
                  className="w-full mobile-touch-slider accent-[#d4af37]"
                  aria-label="Monthly Inbound Enquiries"
                />
              </div>

              <div>
                <div className="flex justify-between font-mono text-xs mb-2">
                  <span className="text-zinc-300 uppercase">Average Client Value</span>
                  <span className="text-[#d4af37] font-bold">£{avgClientValue.toLocaleString("en-GB")}</span>
                </div>
                <input
                  type="range"
                  min={500}
                  max={15000}
                  step={250}
                  value={avgClientValue}
                  onChange={(e) => setAvgClientValue(Number(e.target.value))}
                  className="w-full mobile-touch-slider accent-[#d4af37]"
                  aria-label="Average Client Value"
                />
              </div>

              <div>
                <div className="flex justify-between font-mono text-xs mb-2">
                  <span className="text-zinc-300 uppercase">Typical First-Reply Delay</span>
                  <span className="text-[#b794f6] font-bold">{replyHours} hrs</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={72}
                  step={1}
                  value={replyHours}
                  onChange={(e) => setReplyHours(Number(e.target.value))}
                  className="w-full mobile-touch-slider accent-[#b794f6]"
                  aria-label="Typical First-Reply Delay in Hours"
                />
              </div>
            </div>
          </div>

          {/* Live Outputs */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-4 bg-[#030206]/90 border border-white/10 p-5 sm:p-6">
            <div className="space-y-4">
              <div className="pb-4 border-b border-white/10">
                <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-400 block mb-1">
                  Estimated Annual Leaked Revenue
                </span>
                <p className="font-serif text-3xl sm:text-4xl font-bold text-[#d4af37]">
                  £{annualRevenueLeak.toLocaleString("en-GB")}
                </p>
                <span className="font-mono text-[10px] text-zinc-500">
                  ~{leakedDealsPerMonth} recoverable mandates / month
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-[#0a0614] border border-white/10">
                  <span className="font-mono text-[9px] uppercase tracking-wider text-zinc-400 block mb-1">
                    Time Reclaimed
                  </span>
                  <p className="font-mono text-lg font-bold text-white">{weeklyHoursReclaimed} hrs/wk</p>
                </div>
                <div className="p-3 bg-[#0a0614] border border-white/10">
                  <span className="font-mono text-[9px] uppercase tracking-wider text-zinc-400 block mb-1">
                    SaaS / Admin Drain
                  </span>
                  <p className="font-mono text-lg font-bold text-[#b794f6]">
                    £{annualToolDrain.toLocaleString("en-GB")}/yr
                  </p>
                </div>
              </div>
            </div>

            <Link
              href="/book"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-[#d4af37] hover:bg-[#e5c158] text-black font-mono font-bold text-xs uppercase tracking-wider transition-all chamfered"
            >
              <span>Request Your Exact 7-Stage Audit</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* SEC 03B: FULL CAPABILITIES & INDICATIVE ENGAGEMENT SCOPES (LIVE CMS FROM /admin/pricing) */}
      <section
        id="scopes"
        data-hud-section
        className="relative py-16 sm:py-24 px-5 sm:px-12 lg:px-20 max-w-7xl mx-auto border-t border-white/[0.06]"
      >
        <div className="mb-10 max-w-3xl">
          <span className="font-mono text-xs font-semibold tracking-widest text-[#d4af37] uppercase block mb-3">
            {scopesConfig.sectionEyebrow}
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold uppercase text-white leading-tight mb-3">
            {scopesConfig.sectionHeadlineStart}{" "}
            <span className="text-[#d4af37]">{scopesConfig.sectionHeadlineAccent}</span>
          </h2>
          <p className="font-sans text-xs sm:text-sm text-zinc-300 leading-relaxed">
            {scopesConfig.sectionIntro}
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {scopesConfig.bands.map((band) => (
            <div
              key={band.id}
              className={`relative p-6 sm:p-7 bg-[#0a0614]/92 border flex flex-col justify-between gap-6 transition-all ${
                band.featured
                  ? "border-[#d4af37]/60 shadow-[0_24px_60px_rgba(212,175,55,0.08)]"
                  : "border-white/10 hover:border-[#d4af37]/40"
              }`}
            >
              {band.featured && (
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#d4af37] via-[#fff8eb] to-[#d4af37]" />
              )}

              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-bold tracking-[0.2em] text-[#d4af37] uppercase">
                    {band.index}
                  </span>
                  {band.featured && (
                    <span className="px-2 py-0.5 bg-[#d4af37]/15 border border-[#d4af37]/45 font-mono text-[9px] text-[#d4af37] uppercase tracking-wider">
                      MOST COMMON
                    </span>
                  )}
                </div>

                <div className="pb-4 border-b border-white/10">
                  <h3 className="font-serif text-xl font-bold text-white uppercase leading-snug mb-2">
                    {band.name}
                  </h3>
                  <p className="font-serif text-2xl sm:text-3xl font-bold text-[#d4af37]">
                    {scopesConfig.showIndicativeRanges ? band.priceRange : band.customLabel}
                  </p>
                  <p className="font-mono text-[10px] text-zinc-400 uppercase tracking-wider mt-1">
                    {band.timeline}
                  </p>
                </div>

                <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                  {band.summary}
                </p>

                <div className="p-3 bg-[#030206]/90 border border-white/[0.08]">
                  <span className="font-mono text-[9px] uppercase tracking-widest text-[#b794f6] block mb-1">
                    IDEAL FOR
                  </span>
                  <p className="text-xs text-zinc-300 leading-relaxed">{band.idealFor}</p>
                </div>

                <div className="space-y-2.5 pt-1">
                  <span className="font-mono text-[9px] uppercase tracking-widest text-zinc-500 block">
                    WHAT WE CAN BUILD IN THIS SCOPE
                  </span>
                  <ul className="space-y-2">
                    {band.capabilities.map((cap) => (
                      <li key={cap} className="flex items-start gap-2.5 text-xs text-zinc-200 leading-relaxed">
                        <Check size={13} className="text-[#d4af37] shrink-0 mt-0.5" />
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-white/10">
                {band.exampleProjects.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {band.exampleProjects.map((ex) => (
                      <span
                        key={ex}
                        className="px-2 py-0.5 bg-[#030206] border border-white/10 font-mono text-[9px] text-zinc-400 uppercase"
                      >
                        {ex}
                      </span>
                    ))}
                  </div>
                )}
                <Link
                  href={`/book?scope=${encodeURIComponent(band.id)}`}
                  className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 font-mono font-bold text-xs uppercase tracking-wider transition-all chamfered ${
                    band.featured
                      ? "bg-[#d4af37] hover:bg-[#e5c158] text-black"
                      : "bg-[#030206] hover:bg-[#130a24] text-white border border-[#d4af37]/40"
                  }`}
                >
                  <span>{band.ctaText}</span>
                  <ArrowRight size={13} />
                </Link>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-6 font-mono text-[11px] text-zinc-400 leading-relaxed">
          ◆ {scopesConfig.phasedQuoteNote}
        </p>
      </section>

      {/* SEC 04: 03 — WHAT CAN BE REPLACED */}
      <section
        data-hud-section
        className="relative py-16 sm:py-24 px-5 sm:px-12 lg:px-20 max-w-7xl mx-auto border-t border-white/[0.06]"
      >
        <div className="mb-10">
          <span className="font-mono text-xs font-semibold tracking-widest text-[#d4af37] uppercase block mb-3">
            + 03 — WHAT CAN BE REPLACED
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold uppercase text-white leading-tight">
            PATCHWORK SUBSCRIPTIONS VS. <span className="text-[#d4af37]">TAILOR-MADE SYSTEMS.</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {[
            {
              stage: "STAGES 02–03",
              insteadOf: "Generic brochure websites, slow contact forms & 24-hour inbox delays.",
              tailorMade: "Sub-second bespoke conversion storefronts, interactive estimators & 45-second enquiry triage.",
            },
            {
              stage: "STAGES 04–05",
              insteadOf: "Forgotten PDF quotes, anxious clients calling for updates & stagnant Google reviews.",
              tailorMade: "Automated Quote Follow-Up Systems, one-click acceptance, live milestone portals & review engines.",
            },
            {
              stage: "STAGES 06–07",
              insteadOf: "Disconnected spreadsheets, manual double-booking fixes & gut-feel owner decisions.",
              tailorMade: "Automated calendar/CRM/invoicing workflows & live executive KPI dashboards with weekly briefs.",
            },
          ].map((item) => (
            <div key={item.stage} className="p-6 bg-[#0a0614]/90 border border-white/10 hover:border-[#d4af37]/40 transition-all flex flex-col justify-between gap-6">
              <div>
                <span className="font-mono text-[10px] tracking-widest text-[#d4af37] uppercase block mb-4">
                  {item.stage}
                </span>
                <div className="pb-4 mb-4 border-b border-white/10">
                  <span className="font-mono text-[9px] uppercase tracking-widest text-zinc-500 block mb-1.5">
                    INSTEAD OF
                  </span>
                  <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">{item.insteadOf}</p>
                </div>
                <div>
                  <span className="font-mono text-[9px] uppercase tracking-widest text-[#b794f6] block mb-1.5">
                    MERCIAN TAILOR-MADE
                  </span>
                  <p className="text-xs sm:text-sm text-white leading-relaxed font-medium">{item.tailorMade}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SEC 05: 04 — EXAMPLES BY INDUSTRY */}
      <section
        data-hud-section
        className="relative py-16 sm:py-24 px-5 sm:px-12 lg:px-20 max-w-7xl mx-auto border-t border-white/[0.06]"
      >
        <div className="mb-8">
          <span className="font-mono text-xs font-semibold tracking-widest text-[#d4af37] uppercase block mb-3">
            + 04 — EXAMPLES BY INDUSTRY
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold uppercase text-white leading-tight">
            ENGINEERED AROUND <span className="text-[#d4af37]">YOUR SECTOR.</span>
          </h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 mb-6">
          {INDUSTRIES.map((ind) => (
            <button
              key={ind.id}
              type="button"
              onClick={() => setActiveIndustry(ind.id)}
              className={`px-3 py-3 font-mono text-[10px] sm:text-xs uppercase tracking-wider border transition-all text-center cursor-pointer ${
                activeIndustry === ind.id
                  ? "bg-[#d4af37] text-black border-[#d4af37] font-bold"
                  : "bg-[#0a0614] text-zinc-300 border-white/10 hover:border-[#d4af37]/50"
              }`}
            >
              {ind.label}
            </button>
          ))}
        </div>

        <div className="p-6 sm:p-8 bg-[#0a0614]/90 border border-white/10 bracket-card">
          <h3 className="font-serif text-xl sm:text-2xl font-bold text-white uppercase mb-6 max-w-3xl">
            {industry.headline}
          </h3>
          <div className="grid sm:grid-cols-2 gap-4">
            {industry.modules.map((mod) => (
              <div key={mod} className="flex items-start gap-3 p-4 bg-[#030206]/80 border border-white/10">
                <Check size={15} className="text-[#d4af37] shrink-0 mt-0.5" />
                <span className="text-xs sm:text-sm text-zinc-200 leading-relaxed">{mod}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SEC 06: 05 — THE SWITCH */}
      <section
        data-hud-section
        className="relative py-16 sm:py-24 px-5 sm:px-12 lg:px-20 max-w-7xl mx-auto border-t border-white/[0.06]"
      >
        <div className="mb-10">
          <span className="font-mono text-xs font-semibold tracking-widest text-[#d4af37] uppercase block mb-3">
            + 05 — THE SWITCH
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold uppercase text-white leading-tight">
            UPGRADE WITHOUT <span className="text-[#d4af37]">STOPPING OPERATIONS.</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {[
            {
              step: "STEP 01",
              title: "Diagnose All 7 Stages",
              desc: "We audit your live digital presence, reply speed, quote pipeline, and post-sale experience to isolate the single leak closest to immediate revenue.",
              icon: Layers,
            },
            {
              step: "STEP 02",
              title: "Fix the Biggest Bottleneck First",
              desc: "We ship one focused high-impact build—such as your conversion website or automated quote follow-up engine—running smoothly alongside your team.",
              icon: Zap,
            },
            {
              step: "STEP 03",
              title: "Expand the Untouched Half",
              desc: "Once your enquiry pipeline holds water, we automate client status updates, reviews, operations, and owner KPI reporting at your pace.",
              icon: Cpu,
            },
          ].map((s) => {
            const Icon = s.icon
            return (
              <div key={s.step} className="p-6 bg-[#0a0614]/90 border border-white/10 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-[#d4af37] tracking-widest">{s.step}</span>
                  <Icon size={16} className="text-[#b794f6]" />
                </div>
                <h3 className="font-serif text-lg font-bold text-white uppercase">{s.title}</h3>
                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">{s.desc}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* SEC 07: 06 — TRULY YOURS */}
      <section
        data-hud-section
        className="relative py-16 sm:py-24 px-5 sm:px-12 lg:px-20 max-w-7xl mx-auto border-t border-white/[0.06]"
      >
        <div className="p-6 sm:p-10 bg-gradient-to-br from-[#0a0614] via-[#100820] to-[#030206] border border-[#d4af37]/30 bracket-card flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#d4af37]">
              <ShieldCheck size={14} />
              <span>+ 06 — TRULY YOURS · FULL OWNERSHIP</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold uppercase text-white leading-tight">
              THE KEYS STAY <span className="text-[#d4af37]">WITH YOU.</span>
            </h2>
            <p className="text-xs sm:text-sm sm:text-base text-zinc-300 leading-relaxed">
              Every website, portal, database, and automation we build deploys directly onto your own cloud accounts and domain. Full source ownership, UK GDPR compliance, and zero vendor lock-in.
            </p>
          </div>
          <Link
            href="/book"
            className="w-full lg:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 bg-[#d4af37] hover:bg-[#e5c158] text-black font-mono font-bold text-xs uppercase tracking-wider transition-all chamfered shrink-0"
          >
            <span>Discuss Your Architecture</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      {/* SEC 08: BEFORE YOU SWITCH (FAQ) */}
      <section
        data-hud-section
        className="relative py-16 sm:py-24 px-5 sm:px-12 lg:px-20 max-w-5xl mx-auto border-t border-white/[0.06]"
      >
        <div className="mb-10">
          <span className="font-mono text-xs font-semibold tracking-widest text-[#d4af37] uppercase block mb-3">
            + BEFORE YOU SWITCH
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold uppercase text-white">
            DIRECT <span className="text-[#d4af37]">ANSWERS.</span>
          </h2>
        </div>

        <div className="space-y-3">
          {faqList.map((item, idx) => {
            const isOpen = openFaq === idx
            return (
              <div key={item.q} className="bg-[#0a0614]/90 border border-white/10">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 p-5 text-left cursor-pointer"
                >
                  <span className="font-serif text-sm sm:text-base font-bold text-white uppercase tracking-wide">
                    {item.q}
                  </span>
                  <ChevronDown
                    size={16}
                    className={`text-[#d4af37] shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 pb-5 text-xs sm:text-sm text-zinc-300 leading-relaxed border-t border-white/5 pt-4">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </section>

      {/* SEC 09: CLOSING CTA */}
      <section
        data-hud-section
        className="relative py-20 sm:py-28 px-5 sm:px-12 lg:px-20 text-center border-t border-white/[0.06]"
      >
        <div className="max-w-2xl mx-auto space-y-6">
          <span className="font-mono text-xs font-semibold tracking-widest text-[#d4af37] uppercase block">
            + NEXT STEP
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl font-bold uppercase text-white">
            <span className="text-[#d4af37]">LET&apos;S TALK.</span>
          </h2>
          <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
            Book a confidential 7-stage diagnostic review. We will show you exactly where enquiries are leaking and what to build first.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href="/book"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#d4af37] hover:bg-[#e5c158] text-black font-mono font-bold text-xs uppercase tracking-wider chamfered"
            >
              <span>Start a Conversation</span>
              <ArrowRight size={14} />
            </Link>
            <Link
              href="/portfolio"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 bg-[#0a0614] hover:bg-[#130a24] text-zinc-200 border border-white/15 font-mono text-xs uppercase tracking-wider"
            >
              <span>Inspect Selected Work</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
