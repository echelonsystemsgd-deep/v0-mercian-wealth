"use client"

import { useState, useRef } from "react"
import Link from "next/link"
import Image from "next/image"
import { motion, useScroll, useMotionValueEvent } from "framer-motion"
import { ArrowRight, ExternalLink, Star } from "lucide-react"
import { ProjectShowcaseModal } from "@/components/ui/project-showcase-modal"
import { ArcPortfolioStage } from "@/components/cinema/arc-portfolio-stage"
import { DepthSceneStage } from "@/components/cinema/depth-scene-stage"
import {
  DEFAULT_HOMEPAGE_CONTENT,
  DEFAULT_REAL_PORTFOLIO_PROJECTS,
  type HomepageContent,
  type PortfolioProject,
  type TestimonialItem,
  type TestimonialsMeta,
} from "@/lib/cms-defaults"

const REVEAL_EASE = [0.16, 1, 0.3, 1] as const

/* ───────────────────────────────────────────────────────────────────────────
 * SEC 02 · APPROACH — COMPOSITION #1: EDITORIAL CONTRAST LEDGER
 * (Stage 0 MW Crest glides right · Off-the-Rack vs Mercian Measure)
 * ─────────────────────────────────────────────────────────────────────────── */
const MEASURE_CONTRAST = [
  {
    idx: "01",
    label: "First Impression",
    legacy: "Slow WordPress templates & broken mobile links.",
    mercian: "Sub-second bespoke storefronts built for authority.",
  },
  {
    idx: "02",
    label: "Enquiry Speed",
    legacy: "Static forms left in an inbox for 24–48 hours.",
    mercian: "45-second qualification, WhatsApp & Day 1/3/7 loop.",
  },
  {
    idx: "03",
    label: "Operations",
    legacy: "Disconnected spreadsheets & 5 SaaS tools.",
    mercian: "One unified client portal, quoting & KPI cockpit.",
  },
  {
    idx: "04",
    label: "Risk & Ownership",
    legacy: "Upfront retainers before seeing a single screen.",
    mercian: "Free working prototype first. 100% code ownership.",
  },
]

export function ApproachSection({
  content = DEFAULT_HOMEPAGE_CONTENT.approach,
}: {
  content?: HomepageContent["approach"]
}) {
  return (
    <section
      id="approach"
      data-hud-section
      data-hud-label="The Measure"
      data-stage="crest"
      data-pos="right"
      data-cam="glide"
      className="relative sm:min-h-[100svh] flex items-center py-20 sm:py-28 px-5 sm:px-[clamp(24px,4.2vw,88px)] pointer-events-none"
    >
      <DepthSceneStage
        mode="scene"
        className="relative z-10 w-full lg:max-w-[min(52vw,660px)] text-left pointer-events-auto"
      >
        <motion.span
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.45 }}
          className="mw-diamond font-mono text-[11px] font-medium tracking-[0.16em] text-[#d4af37] uppercase block mb-4"
        >
          {content.eyebrow}
        </motion.span>
        <motion.h2
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.65, ease: REVEAL_EASE }}
          className="font-serif font-normal text-3xl sm:text-5xl lg:text-[52px] tracking-[-0.01em] text-[#f4f1ea] leading-[1.06] mb-5 drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)]"
        >
          {content.headlineStart}{" "}
          <span className="italic text-[#d4af37]">{content.headlineAccent}</span>
        </motion.h2>
        <p className="font-sans text-[15px] sm:text-base md:text-[17px] text-[#eeede8]/90 leading-[1.68] max-w-[48ch] mb-8">
          {content.paragraph1}
        </p>

        {/* Savile Row Hairline Contrast Ledger — Zero Boxed Card Clutter */}
        <div className="border-t border-white/[0.12] divide-y divide-white/[0.08] bg-[#040308]/65 backdrop-blur-md px-4 sm:px-5">
          {MEASURE_CONTRAST.map((row, idx) => (
            <motion.div
              key={row.idx}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.25 }}
              transition={{ duration: 0.45, delay: idx * 0.07, ease: REVEAL_EASE }}
              className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4"
            >
              <div className="sm:col-span-3 flex items-baseline gap-2">
                <span className="font-mono text-[11px] text-[#d4af37] tracking-[0.18em]">
                  {row.idx}
                </span>
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#f4f1ea]">
                  {row.label}
                </span>
              </div>
              <motion.p
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: false, amount: 0.25 }}
                transition={{ duration: 0.4, delay: idx * 0.07 + 0.08 }}
                className="sm:col-span-4 font-sans text-[13.5px] sm:text-[14px] leading-[1.55] text-zinc-300/75"
              >
                {row.legacy}
              </motion.p>
              <motion.p
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: false, amount: 0.25 }}
                transition={{ duration: 0.4, delay: idx * 0.07 + 0.14 }}
                className="sm:col-span-5 font-sans text-[13.5px] sm:text-[14px] leading-[1.55] text-[#f4f1ea] sm:border-l sm:border-[#d4af37]/30 sm:pl-3.5"
              >
                {row.mercian}
              </motion.p>
            </motion.div>
          ))}
        </div>
      </DepthSceneStage>
    </section>
  )
}

/* ───────────────────────────────────────────────────────────────────────────
 * SEC 03 · 01 — WEBSITES & EXPERIENCES — COMPOSITION #2:
 * OVERSIZED ARCHITECTURAL NUMERAL + HAIRLINE SPEC STRIP (Stage 1 Browser)
 * ─────────────────────────────────────────────────────────────────────────── */
const WEBSITE_SPECS = [
  { metric: "< 1.2s", label: "Mobile LCP Speed" },
  { metric: "100%", label: "Bespoke Architecture" },
  { metric: "390px+", label: "Mobile-First Craft" },
  { metric: "£0", label: "Working Prototype First" },
]

export function StorefrontsSection({
  content = DEFAULT_HOMEPAGE_CONTENT.websites,
}: {
  content?: HomepageContent["websites"]
}) {
  return (
    <section
      id="websites"
      data-hud-section
      data-hud-label="Websites"
      data-stage="browser"
      data-pos="right"
      data-cam="riva"
      className="relative sm:min-h-[100svh] flex items-center py-20 sm:py-28 px-5 sm:px-[clamp(24px,4.2vw,88px)] pointer-events-none"
    >
      <DepthSceneStage
        mode="scene"
        className="relative z-10 w-full lg:max-w-[min(50vw,640px)] text-left pointer-events-auto"
      >
        {/* Oversized Translucent Architectural Numeral */}
        <span
          aria-hidden="true"
          className="pointer-events-none select-none font-serif font-normal text-[110px] sm:text-[150px] leading-none text-[#d4af37]/[0.09] absolute -top-12 -left-4"
        >
          01
        </span>

        <motion.span
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.45 }}
          className="mw-diamond font-mono text-[11px] font-medium tracking-[0.16em] text-[#d4af37] uppercase block mb-4 relative"
        >
          {content.eyebrow}
        </motion.span>
        <motion.h2
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.65, ease: REVEAL_EASE }}
          className="font-serif font-normal text-3xl sm:text-5xl lg:text-[52px] tracking-[-0.01em] text-[#f4f1ea] leading-[1.06] mb-6 drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)] relative"
        >
          {content.headlineStart}{" "}
          <span className="italic text-[#d4af37]">{content.headlineAccent}</span>
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.65, delay: 0.08 }}
          className="font-sans text-[15px] sm:text-base md:text-[17px] text-[#eeede8]/90 leading-[1.7] max-w-[46ch] mb-9"
        >
          {content.body}
        </motion.p>

        {/* Clean 4-Column Architectural Spec Strip (Replaces Generic Tag Boxes) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 border-t border-b border-white/[0.12] py-5 bg-[#040308]/60 backdrop-blur-md px-4">
          {WEBSITE_SPECS.map((item, idx) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.3 }}
              transition={{ duration: 0.45, delay: idx * 0.07, ease: REVEAL_EASE }}
            >
              <p className="font-serif text-[28px] sm:text-[32px] font-normal text-[#d4af37] leading-none mb-2">
                {item.metric}
              </p>
              <motion.p
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: false, amount: 0.3 }}
                transition={{ duration: 0.35, delay: idx * 0.07 + 0.1 }}
                className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#f4f1ea]/82"
              >
                {item.label}
              </motion.p>
            </motion.div>
          ))}
        </div>
      </DepthSceneStage>
    </section>
  )
}

/* ───────────────────────────────────────────────────────────────────────────
 * SEC 04 · 02 — AUTOMATION — COMPOSITION #3:
 * LIVE 4-STEP LUMINOUS PIPELINE TIMELINE (Stage 2 Interlocking Gears)
 * ─────────────────────────────────────────────────────────────────────────── */
const PIPELINE_STEPS = [
  { time: "00:00", title: "Enquiry Captured", desc: "Web form, WhatsApp, or booking request logged straight into your private CRM." },
  { time: "00:45", title: "Instant Qualification & Dispatch", desc: "Prospect receives a tailored WhatsApp + email response inside 45 seconds." },
  { time: "DAY 1 / 3 / 7", title: "Disciplined Follow-Up Loop", desc: "Automated multi-touch check-ins stop warm enquiries from going cold." },
  { time: "BOOKED", title: "Calendar & Deposit Handover", desc: "Qualified calls land directly in your diary with full context ready." },
]

export function AutomationSection({
  content = DEFAULT_HOMEPAGE_CONTENT.automation,
}: {
  content?: HomepageContent["automation"]
}) {
  return (
    <section
      id="automation"
      data-hud-section
      data-hud-label="Automation"
      data-stage="gears"
      data-pos="right"
      data-cam="valle"
      className="relative sm:min-h-[100svh] flex items-center py-20 sm:py-28 px-5 sm:px-[clamp(24px,4.2vw,88px)] pointer-events-none"
    >
      <DepthSceneStage
        mode="scene"
        className="relative z-10 w-full lg:max-w-[min(50vw,640px)] text-left pointer-events-auto"
      >
        <motion.span
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.45 }}
          className="mw-diamond font-mono text-[11px] font-medium tracking-[0.16em] text-[#d4af37] uppercase block mb-4"
        >
          {content.eyebrow}
        </motion.span>
        <motion.h2
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.65, ease: REVEAL_EASE }}
          className="font-serif font-normal text-3xl sm:text-5xl lg:text-[52px] tracking-[-0.01em] text-[#f4f1ea] leading-[1.06] mb-5 drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)]"
        >
          {content.headlineStart}{" "}
          <span className="italic text-[#d4af37]">{content.headlineAccent}</span>
        </motion.h2>
        <p className="font-sans text-[15px] sm:text-base md:text-[17px] text-[#eeede8]/90 leading-[1.68] max-w-[46ch] mb-8">
          {content.body}
        </p>

        {/* Vertical Luminous 45-Second Pipeline Timeline */}
        <div className="relative pl-6 border-l border-[#d4af37]/35 space-y-5">
          {PIPELINE_STEPS.map((step, idx) => (
            <motion.div
              key={step.time}
              initial={{ opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: false, amount: 0.3 }}
              transition={{ duration: 0.45, delay: idx * 0.08, ease: REVEAL_EASE }}
              className="relative"
            >
              <span
                aria-hidden="true"
                className="absolute -left-[29px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#040308] border border-[#d4af37] shadow-[0_0_12px_rgba(212,175,55,0.75)]"
              />
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 mb-1">
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#d4af37]">
                  {step.time}
                </span>
                <h3 className="font-serif text-[21px] sm:text-[22px] font-normal text-[#f4f1ea]">
                  {step.title}
                </h3>
              </div>
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.3 }}
                transition={{ duration: 0.4, delay: idx * 0.08 + 0.08, ease: REVEAL_EASE }}
                className="font-sans text-[14px] sm:text-[15px] leading-[1.6] text-[#eeede8]/85 max-w-[48ch]"
              >
                {step.desc}
              </motion.p>
            </motion.div>
          ))}
        </div>
      </DepthSceneStage>
    </section>
  )
}

/* ───────────────────────────────────────────────────────────────────────────
 * SEC 05 · 03 — BUSINESS OS & INTELLIGENCE — COMPOSITION #4:
 * INTERACTIVE 4-DIVISION COMMAND SWITCHER (Stage 3 Trio of AI Stars)
 * ─────────────────────────────────────────────────────────────────────────── */
const OS_DIVISIONS = [
  {
    code: "01",
    short: "Commercial",
    title: "Commercial Engine",
    summary: "Bespoke storefront, private CRM, 45-second enquiry triage, WhatsApp & email follow-up loops, and prototype-first conversion.",
    deliverables: "Storefront · CRM · Automated Follow-Ups",
  },
  {
    code: "02",
    short: "Financial",
    title: "Financial Engine",
    summary: "One-click digital quotes, automatic invoice generation, deposit tracking, and live revenue visibility without spreadsheet chaos.",
    deliverables: "Digital Quotes · Invoices · Revenue Ledger",
  },
  {
    code: "03",
    short: "Delivery",
    title: "Delivery Engine",
    summary: "Branded client portal with live milestone progress, structured approvals, direct messaging, and clean project handovers.",
    deliverables: "Client Portal · Milestones · Approvals",
  },
  {
    code: "04",
    short: "Growth",
    title: "Growth & Intelligence Engine",
    summary: "Executive KPI command cockpit, automated post-handover review loops, and private AI workflows running on your own infrastructure.",
    deliverables: "Executive KPIs · Private AI · 100% Ownership",
  },
]

export function TriageSection({
  content = DEFAULT_HOMEPAGE_CONTENT.intelligence,
}: {
  content?: HomepageContent["intelligence"]
}) {
  const [activeDiv, setActiveDiv] = useState(0)
  const current = OS_DIVISIONS[activeDiv]

  return (
    <section
      id="intelligence"
      data-hud-section
      data-hud-label="Business OS"
      data-stage="stars"
      data-pos="right"
      data-cam="cielo"
      className="relative sm:min-h-[100svh] flex items-center py-20 sm:py-28 px-5 sm:px-[clamp(24px,4.2vw,88px)] pointer-events-none"
    >
      <DepthSceneStage
        mode="scene"
        className="relative z-10 w-full lg:max-w-[min(52vw,660px)] text-left pointer-events-auto"
      >
        <motion.span
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.45 }}
          className="mw-diamond font-mono text-[11px] font-medium tracking-[0.16em] text-[#d4af37] uppercase block mb-4"
        >
          {content.eyebrow}
        </motion.span>
        <motion.h2
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.65, ease: REVEAL_EASE }}
          className="font-serif font-normal text-3xl sm:text-5xl lg:text-[52px] tracking-[-0.01em] text-[#f4f1ea] leading-[1.06] mb-5 drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)]"
        >
          {content.headlineStart}{" "}
          <span className="italic text-[#d4af37]">{content.headlineAccent}</span>
        </motion.h2>
        <p className="font-sans text-[15px] sm:text-base md:text-[17px] text-[#eeede8]/90 leading-[1.68] max-w-[46ch] mb-7">
          {content.body}
        </p>

        {/* Interactive 4-Division Command Switcher */}
        <div className="bg-[#080512]/82 backdrop-blur-md border border-white/[0.12]">
          <div className="grid grid-cols-2 sm:grid-cols-4 border-b border-white/[0.08]">
            {OS_DIVISIONS.map((div, idx) => {
              const isSelected = activeDiv === idx
              return (
                <button
                  key={div.code}
                  type="button"
                  onClick={() => setActiveDiv(idx)}
                  onMouseEnter={() => setActiveDiv(idx)}
                  className={`min-h-[46px] px-3 py-2.5 text-left font-mono text-[11px] uppercase tracking-[0.14em] transition-colors border-b-2 ${
                    isSelected
                      ? "border-[#d4af37] bg-[#d4af37]/12 text-[#d4af37]"
                      : "border-transparent text-[#f4f1ea]/70 hover:text-[#f4f1ea]"
                  }`}
                >
                  <span className="opacity-65 mr-1.5">{div.code}</span>
                  {div.short}
                </button>
              )
            })}
          </div>

          <div key={current.code} className="p-5 sm:p-6">
            <motion.h3
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: REVEAL_EASE }}
              className="font-serif text-[26px] font-normal text-[#f4f1ea] mb-2"
            >
              {current.title}
            </motion.h3>
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.07, ease: REVEAL_EASE }}
              className="font-sans text-[14.5px] sm:text-[15.5px] leading-[1.68] text-[#eeede8]/88 mb-4"
            >
              {current.summary}
            </motion.p>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.13 }}
              className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/[0.08]"
            >
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#c4a7ff]">
                {current.deliverables}
              </span>
              <Link
                href="/services"
                className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-[#d4af37] hover:text-[#f4f1ea] transition-colors"
              >
                <span>Inspect Scopes</span>
                <ArrowRight size={12} />
              </Link>
            </motion.div>
          </div>
        </div>
      </DepthSceneStage>
    </section>
  )
}

/* ───────────────────────────────────────────────────────────────────────────
 * SEC 06 · 04 — REAL 4-BUILD SHOWCASE + INTERACTIVE MODAL (Stage 4 Double Ring)
 * ─────────────────────────────────────────────────────────────────────────── */
export function WorkTeaserSection({
  content = DEFAULT_HOMEPAGE_CONTENT.workTeaser,
  projects = DEFAULT_REAL_PORTFOLIO_PROJECTS,
}: {
  content?: HomepageContent["workTeaser"]
  projects?: PortfolioProject[]
}) {
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null)
  const [scrollSlideIdx, setScrollSlideIdx] = useState<number>(0)
  const trackRef = useRef<HTMLElement>(null)
  const displayProjects = projects.length > 0 ? projects.slice(0, 6) : DEFAULT_REAL_PORTFOLIO_PROJECTS

  // Pinned Scroll-Driven 3D Moving Slides on Desktop (lg+):
  // Scrolling through the 240vh track glides the 3D Arc Stage across all real builds automatically!
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  })

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (typeof window !== "undefined" && window.innerWidth < 1024) return
    const maxIdx = Math.max(0, displayProjects.length - 1)
    const nextIdx = Math.min(maxIdx, Math.max(0, Math.floor(latest * displayProjects.length)))
    if (nextIdx !== scrollSlideIdx) {
      setScrollSlideIdx(nextIdx)
    }
  })

  return (
    <>
      <section
        ref={trackRef}
        id="work"
        data-hud-section
        data-hud-label="Selected Work"
        data-stage="ring"
        data-pos="gallery"
        data-cam="galleria"
        className="relative lg:h-[300vh] pointer-events-none"
      >
        <div className="lg:sticky lg:top-0 lg:min-h-[100svh] flex flex-col justify-center py-20 sm:py-24 lg:py-16 px-4 sm:px-[clamp(24px,4.5vw,88px)] overflow-x-clip">
          <div className="relative z-10 w-full max-w-7xl mx-auto pointer-events-auto">
            <div className="max-w-2xl text-left mb-8 sm:mb-10">
              <motion.span
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.35 }}
                transition={{ duration: 0.45 }}
                className="mw-diamond font-mono text-[11px] font-medium tracking-[0.18em] text-[#D4AF37] uppercase block mb-4"
              >
                {content.eyebrow}
              </motion.span>
              <motion.h2
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.35 }}
                transition={{ duration: 0.75, ease: REVEAL_EASE }}
                className="font-serif font-normal text-[clamp(2.25rem,4.4vw,4rem)] tracking-[-0.015em] text-[#F4F1EA] leading-[1.06] mb-3"
              >
                Real systems{" "}
                <span className="italic text-[#D4AF37]">we&apos;ve built.</span>
              </motion.h2>
              <p className="font-sans text-[15px] sm:text-base md:text-[17px] text-[#F4F1EA]/88 max-w-[50ch] leading-[1.68]">
                {content.body}
              </p>
            </div>

            {/* Pinned Scroll-Driven 3D Perspective Arc Portfolio Stage + Bottom Precision Ruler Dial */}
            <div className="mb-8">
              <ArcPortfolioStage
                projects={displayProjects}
                scrollIndex={scrollSlideIdx}
                onInspect={(project) => setSelectedProject(project)}
              />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-6">
              <Link
                href="/portfolio"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 min-h-[48px] bg-white/[0.03] hover:bg-[#D4AF37] text-[#F4F1EA] hover:text-[#04060A] border border-[#D4AF37]/45 font-mono text-[11px] uppercase tracking-[0.22em] transition-colors"
              >
                <span>{content.ctaText}</span>
              </Link>
              <Link
                href="/services#scopes"
                className="inline-flex items-center gap-2 px-3 py-2 min-h-[44px] font-mono text-[11px] uppercase tracking-[0.2em] text-[#F4F1EA]/65 hover:text-[#D4AF37] transition-colors"
              >
                <span>View Full Capabilities &amp; Scopes</span>
                <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <ProjectShowcaseModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </>
  )
}

/* ───────────────────────────────────────────────────────────────────────────
 * OPTIONAL VERIFIED CLIENT REVIEWS BAND (Strictly hidden if 0 published or OFF)
 * ─────────────────────────────────────────────────────────────────────────── */
export function VerifiedReviewsBand({
  meta,
  items,
  googleProfileUrl,
}: {
  meta: TestimonialsMeta
  items: TestimonialItem[]
  googleProfileUrl?: string
}) {
  if (!meta.show_on_homepage || items.length === 0) return null

  return (
    <section className="relative py-16 sm:py-24 px-5 sm:px-[clamp(24px,4.2vw,88px)] pointer-events-auto border-t border-white/[0.06]">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="mw-diamond font-mono text-[11px] font-medium tracking-[0.16em] text-[#eeede8]/75 uppercase block mb-3">
              {meta.section_eyebrow}
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold uppercase text-white">
              {meta.section_headline}
            </h2>
          </div>
          {googleProfileUrl && (
            <a
              href={googleProfileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#d4af37] hover:text-white transition-colors"
            >
              <span>Verified Google Business Profile</span>
              <ExternalLink size={12} />
            </a>
          )}
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.slice(0, 6).map((item) => (
            <div
              key={item.id}
              className="p-6 bg-[#080512]/80 backdrop-blur-md border border-white/10 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1 text-[#d4af37]">
                    {Array.from({ length: item.rating || 5 }).map((_, i) => (
                      <Star key={i} size={12} className="fill-[#d4af37]" />
                    ))}
                  </div>
                  <span className="font-mono text-[9px] uppercase tracking-widest text-zinc-400">
                    {item.source || "Direct Client"}
                  </span>
                </div>
                <p className="font-sans text-xs sm:text-sm text-zinc-200 leading-relaxed">
                  &ldquo;{item.testimonial}&rdquo;
                </p>
              </div>

              <div className="pt-4 border-t border-white/[0.07] flex items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-xs font-semibold text-white">{item.client_name}</p>
                  {item.company && (
                    <p className="font-mono text-[10px] text-zinc-400">{item.company}</p>
                  )}
                </div>
                {item.review_url && (
                  <a
                    href={item.review_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-zinc-400 hover:text-[#d4af37]"
                    aria-label="Read verified review"
                  >
                    <ExternalLink size={13} />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ───────────────────────────────────────────────────────────────────────────
 * SEC 08 · 06 — LET'S TALK (Stage 0 MW Crest centered above mirror floor)
 * ─────────────────────────────────────────────────────────────────────────── */
export function ClosingCTASection({
  content = DEFAULT_HOMEPAGE_CONTENT.closingCta,
}: {
  content?: HomepageContent["closingCta"]
}) {
  return (
    <section
      id="contact-cta"
      data-hud-section
      data-hud-label="Start"
      data-stage="crest"
      data-pos="center"
      data-cam="chiusura"
      className="relative sm:min-h-[92svh] flex items-center justify-center py-24 sm:py-32 px-5 sm:px-[clamp(24px,4.2vw,88px)] pointer-events-none overflow-hidden"
    >
      {/* Bespoke Rim-Lit City of London Twilight Obsidian Backdrop */}
      <div className="absolute inset-0 pointer-events-none select-none" aria-hidden="true">
        <Image
          src="/images/cinema/london-obsidian.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-right-bottom opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#030206] via-[#030206]/45 to-[#030206]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(3,2,6,0.28)_0%,rgba(3,2,6,0.86)_75%)]" />
      </div>

      <DepthSceneStage mode="finale" className="relative z-10 max-w-2xl mx-auto text-center pointer-events-auto">
        <motion.span
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.45 }}
          className="mw-diamond font-mono text-[11px] font-medium tracking-[0.16em] text-[#eeede8]/75 uppercase inline-flex items-center mb-5"
        >
          {content.eyebrow}
        </motion.span>
        <motion.h2
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.7, ease: REVEAL_EASE }}
          className="font-serif text-4xl sm:text-6xl lg:text-[72px] font-semibold uppercase tracking-[0.02em] text-[#eeede8] leading-[1.02] mb-6 drop-shadow-[0_6px_30px_rgba(0,0,0,0.92)]"
        >
          <span className="gold-title-glow">{content.headline}</span>
        </motion.h2>
        <p className="font-sans text-[15px] sm:text-[17px] text-[#eeede8]/90 max-w-[44ch] mx-auto leading-[1.65] mb-9">
          {content.body}
        </p>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4">
          <Link
            href={content.primaryCtaHref || "/book"}
            className="inline-flex items-center justify-center gap-2.5 px-8 py-4 bg-[#d4af37] hover:bg-[#e5c158] text-[#050408] font-mono font-bold text-xs uppercase tracking-[0.14em] transition-all chamfered shadow-xl shadow-[#d4af37]/25"
          >
            <span>{content.primaryCtaText}</span>
          </Link>
          <Link
            href={content.secondaryCtaHref || "/contact"}
            className="inline-flex items-center justify-center gap-2 px-7 py-4 bg-[#0a0614]/60 hover:bg-[#130a24]/90 text-[#eeede8] border border-white/15 font-mono text-xs uppercase tracking-[0.14em] transition-all backdrop-blur-md chamfered"
          >
            <span>{content.secondaryCtaText}</span>
            <ArrowRight size={13} className="text-[#d4af37]" />
          </Link>
        </div>
      </DepthSceneStage>
    </section>
  )
}
