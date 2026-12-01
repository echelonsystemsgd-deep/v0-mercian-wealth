"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { ArrowRight, ExternalLink, Cpu, Clock, ShieldCheck, BarChart3 } from "lucide-react"

type FilterKey = "all" | "accountancy" | "construction" | "clinics"

const DEPLOYMENTS = [
  {
    id: "vance",
    index: "01",
    category: "accountancy" as FilterKey,
    categoryLabel: "ACCOUNTANCY & TAX",
    status: "PRODUCTION",
    title: "Vance & Partners Practice Hub",
    desc: "Sub-second institutional storefront with automated corporate mandate triage and Companies House onboarding intake.",
    image: "/mercian-storefront-executive.jpg",
    tags: ["STAGE 02 CAPTURE", "45S TRIAGE", "PORTAL"],
    href: "/book",
    cta: "Request Architecture Brief",
  },
  {
    id: "thornton",
    index: "02",
    category: "construction" as FilterKey,
    categoryLabel: "CONSTRUCTION & FIT-OUT",
    status: "PRODUCTION",
    title: "Thornton Commercial Estimator",
    desc: "Interactive 3-tap commercial project estimator with upfront site-survey commitment locks and automated quote chasing.",
    image: "/vanguard-construction-preview-real.jpg",
    tags: ["3-TAP ESTIMATOR", "QUOTE FOLLOW-UP", "MOBILE FIRST"],
    href: "/preview/demo",
    cta: "Launch Live Sandbox",
  },
  {
    id: "aurelia",
    index: "03",
    category: "clinics" as FilterKey,
    categoryLabel: "AESTHETICS & CLINICS",
    status: "PRODUCTION",
    title: "Aurelia Private Clinic Platform",
    desc: "24/7 treatment booking platform with automated WhatsApp enquiry routing, prep reminders, and review capture.",
    image: "/aurelia-supplement-preview-real.jpg",
    tags: ["DIARY SYNC", "WHATSAPP TRIAGE", "REVIEWS"],
    href: "/book",
    cta: "Request Architecture Brief",
  },
  {
    id: "jewellery",
    index: "04",
    category: "clinics" as FilterKey,
    categoryLabel: "BESPOKE LUXURY RETAIL",
    status: "INTERACTIVE DEMO",
    title: "Mayfair Atelier Bespoke Storefront",
    desc: "Luxury dark-mode jewellery showcase with private viewing appointment locks and instant concierge qualification.",
    image: "/mercian-storefront-executive.jpg",
    tags: ["LUXURY UX", "PRIVATE BOOKING", "SUB-400MS"],
    href: "/preview/jewellery",
    cta: "Launch Live Sandbox",
  },
  {
    id: "raw-accounting",
    index: "05",
    category: "accountancy" as FilterKey,
    categoryLabel: "ACCOUNTANCY & ADVISORY",
    status: "PRODUCTION",
    title: "Multi-Partner Corporate Intake OS",
    desc: "Dedicated partner routing engine separating limited company SPV enquiries from personal tax returns automatically.",
    image: "/vanguard-construction-preview-real.jpg",
    tags: ["PARTNER ROUTING", "MTD READY", "CRM SYNC"],
    href: "/book",
    cta: "Request Architecture Brief",
  },
  {
    id: "goringe",
    index: "06",
    category: "construction" as FilterKey,
    categoryLabel: "PROPERTY & TRADES",
    status: "PRODUCTION",
    title: "Direct Trade Dispatch & Quote Engine",
    desc: "Instant inbound quote builder connected to live engineer calendars with automated double-booking prevention.",
    image: "/aurelia-supplement-preview-real.jpg",
    tags: ["CALENDAR LOCK", "INVOICE SYNC", "DASHBOARD"],
    href: "/book",
    cta: "Request Architecture Brief",
  },
]

const PRODUCTION_SYSTEMS = [
  {
    number: "SYSTEM 01",
    stage: "STAGE 03 · LEAD MANAGEMENT",
    title: "45-Second Enquiry Triage Engine",
    desc: "Intercepts every website, email, and WhatsApp enquiry within 45 seconds, qualifies scope and budget against your rules, and books serious prospects directly onto your calendar.",
    dividend: "TIME: Replies drop from 18h to <45s · QUALITY: 100% of enquiries answered · COST: Zero extra headcount.",
    icon: Clock,
  },
  {
    number: "SYSTEM 02",
    stage: "STAGE 04 · SALES DISCIPLINE",
    title: "Automated Quote Follow-Up Architecture",
    desc: "Eliminates dead quotes sitting untouched in inboxes. Sends bespoke Day 1, Day 3, and Day 7 check-ins with tokenized one-click acceptance and deposit invoicing links.",
    dividend: "TIME: 0 hrs manual chasing · QUALITY: Brand-matched tone · COST: Recovers revenue already earned.",
    icon: Cpu,
  },
  {
    number: "SYSTEM 03",
    stage: "STAGE 05 · THE UNTOUCHED HALF",
    title: "Client Milestone Portal & Review Engine",
    desc: "Sends automatic stage progress notifications so clients never feel left in the dark, then triggers smart Google Review requests at peak satisfaction.",
    dividend: "TIME: Cuts status-check calls · QUALITY: Consistent 5-star experience · COST: £0 repeat acquisition.",
    icon: ShieldCheck,
  },
  {
    number: "SYSTEM 04",
    stage: "STAGES 06–07 · OPERATIONS & INTELLIGENCE",
    title: "Executive Operations & KPI Command Core",
    desc: "Connects bookings, invoicing, and team alerts behind the scenes while delivering a live owner dashboard and automated Monday-morning KPI summary.",
    dividend: "TIME: Real-time owner clarity · QUALITY: Zero double-bookings · COST: Replaces 6+ SaaS tools.",
    icon: BarChart3,
  },
]

export function WorkShowcase() {
  const [filter, setFilter] = useState<FilterKey>("all")

  const filtered = filter === "all"
    ? DEPLOYMENTS
    : DEPLOYMENTS.filter((item) => item.category === filter)

  return (
    <div className="relative z-10">
      {/* SEC 01: HERO */}
      <section
        data-hud-section
        className="relative pt-28 sm:pt-36 pb-16 sm:pb-24 px-5 sm:px-12 lg:px-20 max-w-7xl mx-auto"
      >
        <div className="max-w-3xl">
          <span className="font-mono text-[11px] sm:text-xs font-semibold tracking-[0.22em] text-[#d4af37] uppercase block mb-4">
            + 03 — PORTFOLIO &amp; WORK
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-tight text-white leading-[1.06] mb-6">
            WORK AND <span className="text-[#d4af37]">SYSTEMS.</span>
          </h1>
          <p className="font-sans text-sm sm:text-base text-zinc-300 max-w-2xl leading-relaxed">
            Live digital storefronts, interactive qualification sandboxes, and production automation engines engineered for UK enterprises. Client confidentiality strictly preserved; architecture verified in production.
          </p>
        </div>
      </section>

      {/* SEC 02: 01 · CLIENT EXPERIENCES */}
      <section
        data-hud-section
        className="relative py-16 sm:py-24 px-5 sm:px-12 lg:px-20 max-w-7xl mx-auto border-t border-white/[0.06]"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <span className="font-mono text-xs font-semibold tracking-widest text-[#d4af37] uppercase block mb-2">
              + 01 · CLIENT EXPERIENCES
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold uppercase text-white">
              STOREFRONTS &amp; <span className="text-[#d4af37]">PORTALS.</span>
            </h2>
          </div>

          {/* Filter Pills */}
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
            {(
              [
                { key: "all", label: "All Works" },
                { key: "accountancy", label: "Accountancy" },
                { key: "construction", label: "Construction" },
                { key: "clinics", label: "Clinics & Luxury" },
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

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="group bg-[#0a0614]/90 border border-white/10 hover:border-[#d4af37]/50 transition-all duration-300 flex flex-col justify-between overflow-hidden shadow-2xl"
            >
              <div>
                <div className="relative h-44 w-full bg-[#030206] overflow-hidden">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    className="object-cover opacity-75 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0614] via-transparent to-transparent" />
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                    <span className="px-2 py-0.5 bg-black/80 border border-white/15 font-mono text-[9px] text-zinc-300 uppercase">
                      {item.index} · {item.categoryLabel}
                    </span>
                    <span className="px-2 py-0.5 bg-[#0a0614]/90 border border-[#d4af37]/40 font-mono text-[9px] text-[#d4af37] uppercase">
                      {item.status}
                    </span>
                  </div>
                </div>

                <div className="p-5 sm:p-6">
                  <h3 className="font-serif text-lg font-bold text-white uppercase group-hover:text-[#d4af37] transition-colors mb-2">
                    {item.title}
                  </h3>
                  <p className="text-xs text-zinc-400 leading-relaxed mb-4">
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

      {/* SEC 03: 02 · PRODUCTION SYSTEMS */}
      <section
        data-hud-section
        className="relative py-16 sm:py-24 px-5 sm:px-12 lg:px-20 max-w-7xl mx-auto border-t border-white/[0.06]"
      >
        <div className="mb-10">
          <span className="font-mono text-xs font-semibold tracking-widest text-[#d4af37] uppercase block mb-2">
            + 02 · PRODUCTION SYSTEMS
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold uppercase text-white mb-3">
            AUTOMATION &amp; <span className="text-[#d4af37]">INTELLIGENCE ENGINES.</span>
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl">
            Modular internal systems engineered to plug leaks across Stages 3–7—delivering measurable improvements in Time, Quality, and Cost.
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
                    OPERATIONAL DIVIDEND
                  </span>
                  <p className="font-mono text-[11px] text-zinc-200 leading-relaxed">
                    {sys.dividend}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* SEC 04: NEXT UP / YOUR SYSTEM? */}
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
            Tell us where your current website, lead response, or internal operations feel stretched. We will diagnose your 7 stages and map out your highest-leverage build.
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
              <span>Estimate Your Leak</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
