"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowRight, ExternalLink, Cpu, Clock, ShieldCheck, BarChart3, Maximize2 } from "lucide-react"
import { ProjectShowcaseModal } from "@/components/ui/project-showcase-modal"
import {
  DEFAULT_REAL_PORTFOLIO_PROJECTS,
  type PortfolioCategory,
  type PortfolioProject,
} from "@/lib/cms-defaults"

type FilterKey = "all" | PortfolioCategory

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

interface WorkShowcaseProps {
  projects?: PortfolioProject[]
}

export function WorkShowcase({ projects = DEFAULT_REAL_PORTFOLIO_PROJECTS }: WorkShowcaseProps) {
  const [filter, setFilter] = useState<FilterKey>("all")
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null)

  const list = projects.length > 0 ? projects : DEFAULT_REAL_PORTFOLIO_PROJECTS
  const filtered =
    filter === "all" ? list : list.filter((item) => item.category === filter)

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
            Live UK storefronts, interactive 3D commerce studios, subscription platforms, and bespoke business operating systems engineered by Mercian Wealth. Click any project to inspect it in full detail or open the live site directly.
          </p>
        </div>
      </section>

      {/* SEC 02: 01 · REAL LIVE BUILDS */}
      <section
        data-hud-section
        className="relative py-16 sm:py-24 px-5 sm:px-12 lg:px-20 max-w-7xl mx-auto border-t border-white/[0.06]"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <span className="font-mono text-xs font-semibold tracking-widest text-[#d4af37] uppercase block mb-2">
              + 01 · LIVE BUILDS &amp; PLATFORMS
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold uppercase text-white">
              WEBSITES, 3D STUDIOS &amp; <span className="text-[#d4af37]">CUSTOM SOFTWARE.</span>
            </h2>
          </div>

          {/* Filter Tabs */}
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
            {(
              [
                { key: "all", label: "All Work" },
                { key: "software", label: "Custom Software" },
                { key: "commerce", label: "3D & E-Commerce" },
                { key: "storefront", label: "Luxury Storefronts" },
                { key: "streaming", label: "Streaming & Subs" },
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
          {filtered.map((item, idx) => (
            <div
              key={item.id}
              onClick={() => setSelectedProject(item)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault()
                  setSelectedProject(item)
                }
              }}
              className="group bg-[#0a0614]/90 border border-white/10 hover:border-[#d4af37]/55 transition-all duration-300 flex flex-col justify-between overflow-hidden shadow-2xl cursor-pointer"
            >
              <div>
                <div className="relative aspect-[16/10] w-full bg-[#030206] overflow-hidden border-b border-white/[0.08]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.cover_image}
                    alt={item.project_name}
                    className="w-full h-full object-cover object-top opacity-90 group-hover:opacity-100 group-hover:scale-[1.03] transition-all duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0614] via-transparent to-black/25" />

                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 bg-[#030206]/85 border border-white/15 font-mono text-[9px] text-zinc-200 uppercase tracking-wider">
                      [ {String(idx + 1).padStart(2, "0")} ] · {item.category_label}
                    </span>
                    <span className="px-2.5 py-1 bg-[#0a0614]/90 border border-[#d4af37]/40 font-mono text-[9px] text-[#d4af37] uppercase tracking-wider">
                      {item.embed_mode === "live_iframe" ? "INTERACTIVE 3D" : item.badge_type}
                    </span>
                  </div>

                  <div className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#030206]/90 border border-[#d4af37]/45 font-mono text-[9px] tracking-[0.16em] text-[#d4af37] uppercase group-hover:bg-[#d4af37] group-hover:text-black transition-colors">
                    <Maximize2 size={11} />
                    <span>Inspect Project</span>
                  </div>
                </div>

                <div className="px-5 sm:px-6 pt-5 pb-5">
                  <div className="flex items-baseline justify-between gap-2 mb-2">
                    <h3 className="font-serif text-lg sm:text-xl font-bold text-white uppercase group-hover:text-[#d4af37] transition-colors">
                      {item.project_name}
                    </h3>
                    {item.metric && (
                      <span className="font-mono text-[9px] text-[#b794f6] uppercase tracking-wider shrink-0">
                        {item.metric}
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed mb-4">
                    {item.description}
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

              <div className="px-5 sm:px-6 pb-5 pt-3 border-t border-white/[0.06] flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#d4af37] group-hover:text-white transition-colors">
                  <span>Open Interactive Showcase</span>
                  <ArrowRight size={12} />
                </span>
                {item.website_link && (
                  <a
                    href={item.website_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-400 hover:text-[#d4af37] transition-colors"
                  >
                    <span>Live URL</span>
                    <ExternalLink size={11} />
                  </a>
                )}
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
              href="/services#scopes"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 bg-[#0a0614] hover:bg-[#130a24] text-zinc-200 border border-white/15 font-mono text-xs uppercase tracking-wider"
            >
              <span>View Scopes &amp; Ranges</span>
            </Link>
          </div>
        </div>
      </section>

      <ProjectShowcaseModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  )
}
