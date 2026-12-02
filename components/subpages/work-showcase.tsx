"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowRight, ExternalLink, Cpu, Clock, ShieldCheck, BarChart3 } from "lucide-react"
import { WorkPreviewFrame, type PreviewVariant } from "@/components/ui/work-preview-frame"

type FilterKey = "all" | "software" | "commerce" | "portals"

interface ExampleBuild {
  id: string
  index: string
  category: Exclude<FilterKey, "all">
  categoryLabel: string
  status: string
  title: string
  desc: string
  variant: PreviewVariant
  tags: string[]
  href: string
  cta: string
}

const EXAMPLE_BUILDS: ExampleBuild[] = [
  {
    id: "practice-os",
    index: "01",
    category: "software",
    categoryLabel: "CUSTOM SOFTWARE",
    status: "EXAMPLE BUILD",
    title: "Accountancy Practice OS",
    desc: "Custom UK practice operating system with automated double-entry ledgers, MTD VAT filing gates, corporate tax modelling, and a unified client onboarding portal.",
    variant: "accountancy",
    tags: ["CUSTOM OS", "CLIENT PORTAL", "AUTOMATED LEDGER"],
    href: "/book",
    cta: "Request Architecture Brief",
  },
  {
    id: "interactive-3d-commerce",
    index: "02",
    category: "commerce",
    categoryLabel: "3D & STOREFRONTS",
    status: "EXAMPLE BUILD",
    title: "Interactive 3D Jewellery Storefront",
    desc: "Real-time 3D product viewer with live material switching, sub-second page transitions, and bespoke checkout tailored for high-value luxury retail.",
    variant: "jewellery3d",
    tags: ["3D PRODUCT STUDIO", "LUXURY UX", "BESPOKE CHECKOUT"],
    href: "/preview/jewellery",
    cta: "Open Interactive Preview",
  },
  {
    id: "subscription-platform",
    index: "03",
    category: "software",
    categoryLabel: "CUSTOM SOFTWARE",
    status: "EXAMPLE BUILD",
    title: "Multi-Device Subscription Platform",
    desc: "End-to-end subscription and streaming platform engineered with instant plan provisioning, automated renewal billing, and direct customer support workflows.",
    variant: "streaming",
    tags: ["SUBSCRIPTIONS", "BILLING SYNC", "MULTI-DEVICE"],
    href: "/book",
    cta: "Request Architecture Brief",
  },
  {
    id: "concierge-booking-site",
    index: "04",
    category: "portals",
    categoryLabel: "BOOKING & PORTALS",
    status: "EXAMPLE BUILD",
    title: "Private Appointment & Storefront Suite",
    desc: "Editorial dark-mode retail storefront paired with private showroom appointment locks, instant mobile enquiry qualification, and direct calendar sync.",
    variant: "atelier",
    tags: ["APPOINTMENT LOCKS", "MOBILE FIRST", "CALENDAR SYNC"],
    href: "/preview/demo",
    cta: "Open Interactive Preview",
  },
]

const PRODUCTION_SYSTEMS = [
  {
    number: "SYSTEM 01",
    stage: "STAGE 03 · LEAD MANAGEMENT",
    title: "45-Second Enquiry Triage",
    desc: "Responds to every website, email, and WhatsApp enquiry within 45 seconds, qualifies scope and timeline against your rules, and books serious prospects onto your calendar.",
    impact: "TIME: Replies drop from 18h to <45s · QUALITY: 100% of enquiries answered · COST: Zero extra headcount.",
    icon: Clock,
  },
  {
    number: "SYSTEM 02",
    stage: "STAGE 04 · SALES FOLLOW-UP",
    title: "Automated Quote Follow-Up",
    desc: "Stops warm quotes sitting untouched in inboxes. Sends brand-matched Day 1, Day 3, and Day 7 check-ins with one-click acceptance and deposit invoicing links.",
    impact: "TIME: Zero hours of manual chasing · QUALITY: Written in your exact tone · COST: Recovers revenue already earned.",
    icon: Cpu,
  },
  {
    number: "SYSTEM 03",
    stage: "STAGE 05 · CLIENT EXPERIENCE",
    title: "Client Milestone Portal & Review Flow",
    desc: "Sends automatic stage progress updates so clients always know where their project stands, then prompts happy customers for a Google Review at the right moment.",
    impact: "TIME: Cuts status-check calls · QUALITY: Consistent client care · COST: Organic repeat referrals.",
    icon: ShieldCheck,
  },
  {
    number: "SYSTEM 04",
    stage: "STAGES 06–07 · OPERATIONS & REPORTING",
    title: "Operations & Owner KPI Dashboard",
    desc: "Connects bookings, invoicing, and team alerts behind the scenes while delivering a clean owner dashboard and an automated Monday-morning summary.",
    impact: "TIME: Clear weekly numbers · QUALITY: Zero double-bookings · COST: Replaces fragmented subscriptions.",
    icon: BarChart3,
  },
]

export function WorkShowcase() {
  const [filter, setFilter] = useState<FilterKey>("all")

  const filtered = filter === "all"
    ? EXAMPLE_BUILDS
    : EXAMPLE_BUILDS.filter((item) => item.category === filter)

  return (
    <div className="relative z-10">
      {/* SEC 01: HERO */}
      <section
        data-hud-section
        className="relative pt-28 sm:pt-36 pb-16 sm:pb-24 px-5 sm:px-12 lg:px-20 max-w-7xl mx-auto"
      >
        <div className="max-w-3xl">
          <span className="font-mono text-[11px] sm:text-xs font-semibold tracking-[0.22em] text-[#d4af37] uppercase block mb-4">
            + 03 — SELECTED WORK
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-tight text-white leading-[1.06] mb-6">
            WORK AND <span className="text-[#d4af37]">SYSTEMS.</span>
          </h1>
          <p className="font-sans text-sm sm:text-base text-zinc-300 max-w-2xl leading-relaxed">
            Illustrative example builds, interactive previews, and internal automation systems engineered for UK businesses. Client details stay confidential; every architecture below reflects production patterns we design and ship.
          </p>
        </div>
      </section>

      {/* SEC 02: 01 · EXAMPLE BUILDS */}
      <section
        data-hud-section
        className="relative py-16 sm:py-24 px-5 sm:px-12 lg:px-20 max-w-7xl mx-auto border-t border-white/[0.06]"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <span className="font-mono text-xs font-semibold tracking-widest text-[#d4af37] uppercase block mb-2">
              + 01 · EXAMPLE BUILDS
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold uppercase text-white">
              WEBSITES, PLATFORMS &amp; <span className="text-[#d4af37]">PORTALS.</span>
            </h2>
          </div>

          {/* Filter Tabs */}
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
            {(
              [
                { key: "all", label: "All Builds" },
                { key: "software", label: "Custom Software" },
                { key: "commerce", label: "3D & Storefronts" },
                { key: "portals", label: "Booking & Portals" },
              ] as { key: FilterKey; label: string }[]
            ).map((btn) => (
              <button
                key={btn.key}
                type="button"
                onClick={() => setFilter(btn.key)}
                className={`px-3.5 py-2 font-mono text-[10px] sm:text-xs uppercase tracking-wider border transition-all cursor-pointer ${
                  filter === btn.key
                    ? "bg-[#d4af37] text-black border-[#d4af37] font-bold"
                    : "bg-[#0a0614] text-zinc-300 border-white/10 hover:border-[#d4af37]/50"
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="group bg-[#0a0614]/90 border border-white/10 hover:border-[#d4af37]/50 transition-all duration-300 flex flex-col justify-between overflow-hidden shadow-2xl"
            >
              <div>
                <div className="relative">
                  <WorkPreviewFrame variant={item.variant} />
                  <div className="flex items-center justify-between px-5 sm:px-6 pt-4">
                    <span className="font-mono text-[10px] text-zinc-400 uppercase tracking-widest">
                      {item.index} · {item.categoryLabel}
                    </span>
                    <span className="px-2 py-0.5 bg-[#030206] border border-[#d4af37]/35 font-mono text-[9px] text-[#d4af37] uppercase tracking-wider">
                      {item.status}
                    </span>
                  </div>
                </div>

                <div className="px-5 sm:px-6 pt-3 pb-5">
                  <h3 className="font-serif text-lg sm:text-xl font-bold text-white uppercase group-hover:text-[#d4af37] transition-colors mb-2">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed mb-4">
                    {item.desc}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {item.tags.map((t) => (
                      <span
                        key={t}
                        className="px-2 py-1 bg-[#030206] border border-white/10 font-mono text-[9px] text-zinc-300 uppercase"
                      >
                        [ {t} ]
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="px-5 sm:px-6 pb-5 pt-3 border-t border-white/[0.06]">
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#d4af37] hover:text-white transition-colors"
                >
                  <span>{item.cta}</span>
                  <ExternalLink size={12} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SEC 03: 02 · CORE AUTOMATION SYSTEMS */}
      <section
        data-hud-section
        className="relative py-16 sm:py-24 px-5 sm:px-12 lg:px-20 max-w-7xl mx-auto border-t border-white/[0.06]"
      >
        <div className="mb-10">
          <span className="font-mono text-xs font-semibold tracking-widest text-[#d4af37] uppercase block mb-2">
            + 02 · CORE SYSTEMS
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold uppercase text-white mb-3">
            AUTOMATION &amp; <span className="text-[#d4af37]">INTERNAL TOOLS.</span>
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl">
            Modular internal software built to plug operational leaks across Stages 3–7—delivering clear gains in Time, Quality, and Cost.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-5 sm:gap-6">
          {PRODUCTION_SYSTEMS.map((sys) => {
            const Icon = sys.icon
            return (
              <div
                key={sys.number}
                className="p-6 sm:p-7 bg-[#0a0614]/90 border border-white/10 hover:border-[#d4af37]/45 transition-all bracket-card flex flex-col justify-between gap-6"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[#d4af37] tracking-widest uppercase">
                      {sys.number}
                    </span>
                    <Icon size={16} className="text-[#b794f6]" />
                  </div>
                  <span className="font-mono text-[10px] tracking-widest text-zinc-400 uppercase block">
                    {sys.stage}
                  </span>
                  <h3 className="font-serif text-xl font-bold text-white uppercase">
                    {sys.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                    {sys.desc}
                  </p>
                </div>

                <div className="p-3.5 bg-[#030206]/90 border border-[#b794f6]/25">
                  <span className="font-mono text-[9px] uppercase tracking-widest text-[#b794f6] block mb-1">
                    MEASURED IMPACT
                  </span>
                  <p className="font-mono text-[11px] text-zinc-200 leading-relaxed">
                    {sys.impact}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* SEC 04: NEXT UP */}
      <section
        data-hud-section
        className="relative py-20 sm:py-28 px-5 sm:px-12 lg:px-20 text-center border-t border-white/[0.06]"
      >
        <div className="max-w-2xl mx-auto space-y-6">
          <span className="font-mono text-xs font-semibold tracking-widest text-[#d4af37] uppercase block">
            + NEXT UP
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl font-bold uppercase text-white">
            YOUR <span className="text-[#d4af37]">SYSTEM?</span>
          </h2>
          <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
            Tell us where your current website, lead response, or internal operations feel stretched. We will walk through your 7 stages and map out what to build first.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href="/book"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#d4af37] hover:bg-[#e5c158] text-black font-mono font-bold text-xs uppercase tracking-wider chamfered"
            >
              <span>Book a 7-Stage Audit</span>
              <ArrowRight size={14} />
            </Link>
            <Link
              href="/services"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 bg-[#0a0614] hover:bg-[#130a24] text-zinc-200 border border-white/15 font-mono text-xs uppercase tracking-wider"
            >
              <span>Run the Numbers</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
