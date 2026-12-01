"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import Link from "next/link"
import Image from "next/image"
import { ArrowRight, Phone, ShieldCheck, Zap, Clock, Layers, Cpu, Lock } from "lucide-react"

// SECTION 02: THE VISION / APPROACH + LIVE INTERACTIVE 7-STAGE LEAK SIMULATOR
export function ApproachSection() {
  const [monthlyEnquiries, setMonthlyEnquiries] = useState<number>(40)
  const [avgDealValue, setAvgDealValue] = useState<number>(2500)

  // Conservative commercial leakage model (Time, Quality, Cost)
  const recoverablePerMonth = Math.max(1, Math.round(monthlyEnquiries * 0.12))
  const annualLeakedRevenue = recoverablePerMonth * avgDealValue * 12
  const annualHoursSaved = Math.round((5 + monthlyEnquiries * 0.15) * 50)
  const fiveYearSaasSaved = 540 * 60

  return (
    <section
      id="vision"
      data-hud-section
      data-stage="crest"
      data-pos="right"
      data-cam="glide"
      className="relative min-h-[78vh] sm:min-h-screen flex items-center py-16 sm:py-24 sm:pb-32 px-5 sm:px-12 lg:px-20 pointer-events-none"
    >
      <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 items-center">
        <div className="lg:col-span-7 relative z-10 text-left pointer-events-auto">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mb-3"
          >
            <span className="font-mono text-xs sm:text-sm font-semibold tracking-widest text-[#d4af37] uppercase">
              + THE APPROACH · 7-STAGE DIAGNOSIS
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.08 }}
            className="font-serif text-2xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight text-white leading-[1.08] mb-5"
          >
            FIRST THE DIAGNOSIS,{" "}
            <em className="italic font-normal text-[#d4af37]">THEN THE CODE.</em>
          </motion.h2>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.14 }}
            className="p-4 sm:p-5 bg-[#0a0614]/85 border border-white/10 backdrop-blur-md mb-5 max-w-xl"
          >
            <p className="font-sans text-xs sm:text-sm text-zinc-300 leading-relaxed">
              Every enterprise runs on 7 connected stages—from first click and lead capture to quote follow-up, client experience, operations, and owner intelligence. Before writing a single line of code, we isolate the exact leak costing you Time, Quality, and Cost.
            </p>
          </motion.div>

          {/* Live Interactive 7-Stage Leak & SaaS Rent Simulator (Matching Accountancy OS Sec 02) */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="p-5 sm:p-6 bg-[#0a0614]/90 border border-white/12 backdrop-blur-md bracket-card max-w-xl space-y-5 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
              <span className="font-mono text-[10px] sm:text-[11px] font-bold tracking-widest text-[#d4af37] uppercase">
                LIVE 7-STAGE LEAK SIMULATOR
              </span>
              <span className="font-mono text-[9px] text-[#b794f6] uppercase tracking-wider">
                TIME · QUALITY · COST
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between font-mono text-[11px] mb-1.5">
                  <span className="text-zinc-400">Monthly Enquiries</span>
                  <span className="text-[#d4af37] font-bold">{monthlyEnquiries} / mo</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={200}
                  step={5}
                  value={monthlyEnquiries}
                  onChange={(e) => setMonthlyEnquiries(Number(e.target.value))}
                  className="w-full mobile-touch-slider accent-[#d4af37]"
                  aria-label="Monthly Inbound Enquiries"
                />
              </div>

              <div>
                <div className="flex justify-between font-mono text-[11px] mb-1.5">
                  <span className="text-zinc-400">Avg. Client Value</span>
                  <span className="text-[#b794f6] font-bold">£{avgDealValue.toLocaleString("en-GB")}</span>
                </div>
                <input
                  type="range"
                  min={500}
                  max={12000}
                  step={250}
                  value={avgDealValue}
                  onChange={(e) => setAvgDealValue(Number(e.target.value))}
                  className="w-full mobile-touch-slider accent-[#b794f6]"
                  aria-label="Average Client Value"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="p-3 bg-[#030206]/90 border border-[#d4af37]/30">
                <span className="font-mono text-[8px] sm:text-[9px] text-zinc-400 uppercase block mb-1">
                  Annual Leak
                </span>
                <p className="font-mono text-xs sm:text-base font-bold text-[#d4af37]">
                  £{annualLeakedRevenue.toLocaleString("en-GB")}
                </p>
              </div>
              <div className="p-3 bg-[#030206]/90 border border-white/10">
                <span className="font-mono text-[8px] sm:text-[9px] text-zinc-400 uppercase block mb-1">
                  Admin Reclaimed
                </span>
                <p className="font-mono text-xs sm:text-base font-bold text-white">
                  {annualHoursSaved} hrs/yr
                </p>
              </div>
              <div className="p-3 bg-[#030206]/90 border border-[#b794f6]/25">
                <span className="font-mono text-[8px] sm:text-[9px] text-zinc-400 uppercase block mb-1">
                  5-Yr SaaS Rent
                </span>
                <p className="font-mono text-xs sm:text-base font-bold text-[#b794f6]">
                  £{fiveYearSaasSaved.toLocaleString("en-GB")}
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

// SECTION 03: 01 — WEBSITES & LEAD CAPTURE
export function StorefrontsSection() {
  const tags = ["BESPOKE PLATFORMS", "CONVERSION ARCHITECTURE", "QUOTE CALCULATORS", "SEAMLESS INTAKE"]
  return (
    <section
      id="conversion"
      data-hud-section
      data-stage="browser"
      data-pos="right"
      data-cam="riva"
      className="relative min-h-[78vh] sm:min-h-screen flex items-center py-16 sm:py-24 sm:pb-32 px-5 sm:px-12 lg:px-20 pointer-events-none"
    >
      <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 items-center">
        <div className="lg:col-span-7 relative z-10 text-left pointer-events-auto">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mb-3"
          >
            <span className="font-mono text-xs sm:text-sm font-semibold tracking-widest text-[#d4af37] uppercase">
              + 01 — WEBSITES &amp; LEAD CAPTURE
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.08 }}
            className="font-serif text-2xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight text-white leading-[1.08] mb-5"
          >
            TURN VISITORS
            <br />
            <span className="text-[#d4af37]">INTO ENQUIRIES.</span>
          </motion.h2>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.14 }}
            className="p-4 sm:p-5 bg-[#0a0614]/85 border border-white/10 backdrop-blur-md mb-5 max-w-xl"
          >
            <p className="font-sans text-xs sm:text-sm text-zinc-300 leading-relaxed">
              Your website should do far more than sit online like a static brochure. We engineer sub-second custom storefronts, interactive estimators, and mobile-first booking funnels that establish instant authority and qualify serious prospects automatically.
            </p>
          </motion.div>

          {/* 2-Column Mini Feature Cards (Accountancy OS Pattern) */}
          <div className="grid sm:grid-cols-2 gap-3 mb-5 max-w-xl">
            <div className="p-4 bg-[#0a0614]/90 border border-white/10 hover:border-[#d4af37]/40 transition-colors">
              <div className="flex items-center gap-2 mb-1.5">
                <Zap size={14} className="text-[#d4af37]" />
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-white">
                  Sub-400ms Storefronts
                </span>
              </div>
              <p className="text-xs text-zinc-400 leading-snug">
                Custom-coded Next.js platforms built for instant mobile trust and zero template bloat.
              </p>
            </div>
            <div className="p-4 bg-[#0a0614]/90 border border-white/10 hover:border-[#b794f6]/40 transition-colors">
              <div className="flex items-center gap-2 mb-1.5">
                <Layers size={14} className="text-[#b794f6]" />
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-white">
                  Interactive Estimators
                </span>
              </div>
              <p className="text-xs text-zinc-400 leading-snug">
                3-tap scope calculators &amp; booking locks that turn anonymous visitors into qualified leads.
              </p>
            </div>
          </div>

          {/* Balanced 2x2 Mobile Capability Tags */}
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-2 mb-6 max-w-xl">
            {tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-2 sm:py-1.5 bg-[#0a0614]/90 border border-white/15 hover:border-[#d4af37]/50 text-zinc-300 font-mono text-[9px] sm:text-[10px] tracking-wider uppercase backdrop-blur-sm transition-colors text-center flex items-center justify-center"
              >
                [ {tag} ]
              </span>
            ))}
          </div>

          <Link
            href="/services"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#d4af37] hover:text-white transition-colors"
          >
            <span>Explore Custom Architecture</span>
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </section>
  )
}

// SECTION 04: 02 — AUTOMATION & QUOTE SYSTEMS
export function AutomationSection() {
  const tags = ["45S SPEED-TO-LEAD", "QUOTE FOLLOW-UP", "CALENDAR SYNC", "CRM WEBHOOKS"]
  return (
    <section
      id="automation"
      data-hud-section
      data-stage="gears"
      data-pos="right"
      data-cam="valle"
      className="relative min-h-[78vh] sm:min-h-screen flex items-center py-16 sm:py-24 sm:pb-32 px-5 sm:px-12 lg:px-20 pointer-events-none"
    >
      <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 items-center">
        <div className="lg:col-span-7 relative z-10 text-left pointer-events-auto">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mb-3"
          >
            <span className="font-mono text-xs sm:text-sm font-semibold tracking-widest text-[#d4af37] uppercase">
              + 02 — AUTOMATION &amp; OPERATIONS
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.08 }}
            className="font-serif text-2xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight text-white leading-[1.08] mb-5"
          >
            REPETITIVE WORK.
            <br />
            <span className="text-[#d4af37]">DONE BY</span> THE SYSTEM.
          </motion.h2>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.14 }}
            className="p-4 sm:p-5 bg-[#0a0614]/85 border border-white/10 backdrop-blur-md mb-5 max-w-xl"
          >
            <p className="font-sans text-xs sm:text-sm text-zinc-300 leading-relaxed">
              Plug the leaks where businesses bleed cash after enquiries arrive. We wire instant lead response, automated quote chasing, client progress updates, and back-office invoicing so your team never drops a single opportunity.
            </p>
          </motion.div>

          {/* 2-Column Mini Feature Cards */}
          <div className="grid sm:grid-cols-2 gap-3 mb-5 max-w-xl">
            <div className="p-4 bg-[#0a0614]/90 border border-white/10 hover:border-[#d4af37]/40 transition-colors">
              <div className="flex items-center gap-2 mb-1.5">
                <Clock size={14} className="text-[#d4af37]" />
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-white">
                  Instant Enquiry Dispatch
                </span>
              </div>
              <p className="text-xs text-zinc-400 leading-snug">
                Sub-60-second WhatsApp, SMS &amp; email replies so warm prospects never go cold.
              </p>
            </div>
            <div className="p-4 bg-[#0a0614]/90 border border-white/10 hover:border-[#b794f6]/40 transition-colors">
              <div className="flex items-center gap-2 mb-1.5">
                <Cpu size={14} className="text-[#b794f6]" />
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-white">
                  Quote Follow-Up Engine
                </span>
              </div>
              <p className="text-xs text-zinc-400 leading-snug">
                Structured Day 1, 3 &amp; 7 nudges with one-click digital quote acceptance &amp; invoicing.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-2 mb-6 max-w-xl">
            {tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-2 sm:py-1.5 bg-[#0a0614]/90 border border-white/15 hover:border-[#d4af37]/50 text-zinc-300 font-mono text-[9px] sm:text-[10px] tracking-wider uppercase backdrop-blur-sm transition-colors text-center flex items-center justify-center"
              >
                [ {tag} ]
              </span>
            ))}
          </div>

          <Link
            href="/portfolio"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#d4af37] hover:text-white transition-colors"
          >
            <span>Inspect Production Systems</span>
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </section>
  )
}

// SECTION 05: 03 — INTELLIGENCE & CUSTOM SOFTWARE
export function TriageSection() {
  const tags = ["PRIVATE DATA TRIAGE", "OWNER DASHBOARDS", "CLIENT PORTALS", "24/7 AVAILABILITY"]
  return (
    <section
      id="systems"
      data-hud-section
      data-stage="stars"
      data-pos="right"
      data-cam="cielo"
      className="relative min-h-[78vh] sm:min-h-screen flex items-center py-16 sm:py-24 sm:pb-32 px-5 sm:px-12 lg:px-20 pointer-events-none"
    >
      <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 items-center">
        <div className="lg:col-span-7 relative z-10 text-left pointer-events-auto">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mb-3"
          >
            <span className="font-mono text-xs sm:text-sm font-semibold tracking-widest text-[#d4af37] uppercase">
              + 03 — INTELLIGENCE &amp; CUSTOM SOFTWARE
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.08 }}
            className="font-serif text-2xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight text-white leading-[1.08] mb-5"
          >
            SOFTWARE THAT
            <br />
            <span className="text-[#d4af37]">KNOWS YOUR</span> NUMBERS.
          </motion.h2>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.14 }}
            className="p-4 sm:p-5 bg-[#0a0614]/85 border border-white/10 backdrop-blur-md mb-5 max-w-xl"
          >
            <p className="font-sans text-xs sm:text-sm text-zinc-300 leading-relaxed">
              Replace duct-taped spreadsheets and rented SaaS apps with custom-built client portals, private AI triage assistants, and live executive KPI dashboards—giving directors total operational visibility with 100% direct code ownership.
            </p>
          </motion.div>

          {/* 3-Column Stat/Feature Row (Accountancy OS Sec 05 Pattern) */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 mb-5 max-w-xl">
            <div className="p-3.5 bg-[#0a0614]/90 border border-[#d4af37]/30">
              <p className="font-mono text-sm sm:text-base font-bold text-[#d4af37]">&lt;45s</p>
              <span className="font-mono text-[9px] text-zinc-400 uppercase block mt-0.5">
                Speed-to-Lead
              </span>
            </div>
            <div className="p-3.5 bg-[#0a0614]/90 border border-white/10">
              <p className="font-mono text-sm sm:text-base font-bold text-white">24/7</p>
              <span className="font-mono text-[9px] text-zinc-400 uppercase block mt-0.5">
                Autonomous Triage
              </span>
            </div>
            <div className="p-3.5 bg-[#0a0614]/90 border border-[#b794f6]/30">
              <p className="font-mono text-sm sm:text-base font-bold text-[#b794f6]">100%</p>
              <span className="font-mono text-[9px] text-zinc-400 uppercase block mt-0.5">
                Owned Codebase
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-2 mb-6 max-w-xl">
            {tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-2 sm:py-1.5 bg-[#0a0614]/90 border border-white/15 hover:border-[#d4af37]/50 text-zinc-300 font-mono text-[9px] sm:text-[10px] tracking-wider uppercase backdrop-blur-sm transition-colors text-center flex items-center justify-center"
              >
                [ {tag} ]
              </span>
            ))}
          </div>

          <Link
            href="/services#calculator"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#d4af37] hover:text-white transition-colors"
          >
            <span>Run Full Operational Leak Calculator</span>
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </section>
  )
}

// SECTION 06: 04 — PROVEN PRODUCTION ARCHITECTURE (3-COLUMN SHOWCASE)
export function WorkTeaserSection() {
  const projects = [
    {
      title: "VANCE & PARTNERS",
      cat: "ACCOUNTANCY & TAX OS",
      desc: "Sub-second practice platform with 45-second corporate mandate triage and automated onboarding.",
      image: "/mercian-storefront-executive.jpg",
    },
    {
      title: "THORNTON BUILDING",
      cat: "COMMERCIAL FIT-OUT",
      desc: "3-tap bespoke scope estimator with site-survey deposit locks and automated quote follow-up.",
      image: "/vanguard-construction-preview-real.jpg",
    },
    {
      title: "AURELIA CLINIC",
      cat: "AESTHETICS & HEALTH",
      desc: "24/7 booking architecture with automated WhatsApp routing, prep reminders, and review engine.",
      image: "/aurelia-supplement-preview-real.jpg",
    },
  ]

  return (
    <section
      id="work-teaser"
      data-hud-section
      data-stage="ring"
      data-pos="gallery"
      data-cam="galleria"
      className="relative min-h-[78vh] sm:min-h-screen flex flex-col justify-center py-16 sm:py-24 sm:pb-32 px-5 sm:px-12 lg:px-20 pointer-events-none"
    >
      <div className="w-full max-w-7xl mx-auto">
        <div className="relative z-10 max-w-2xl text-left pointer-events-auto mb-10">
          <span className="font-mono text-xs sm:text-sm font-semibold tracking-widest text-[#d4af37] uppercase block mb-3">
            + 04 — PROVEN PRODUCTION ARCHITECTURE
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight text-white leading-[1.08] mb-4">
            SYSTEMS THAT <span className="text-[#d4af37]">ACTUALLY WORK.</span>
          </h2>
          <p className="font-sans text-xs sm:text-sm md:text-base text-zinc-300 max-w-xl leading-relaxed">
            Bespoke storefronts, client portals, and operational engines actively deployed across UK businesses. Confidentiality preserved; engineering verified in production.
          </p>
        </div>

        {/* 3-Column Showcase Cards */}
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 pointer-events-auto mb-9">
          {projects.map((proj, idx) => (
            <motion.div
              key={proj.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
            >
              <Link
                href="/portfolio"
                className="group block bg-[#0a0614]/88 border border-white/10 hover:border-[#d4af37]/50 transition-all duration-300 overflow-hidden shadow-2xl backdrop-blur-md bracket-card"
              >
                <div className="relative h-44 w-full bg-[#030206] overflow-hidden">
                  <Image
                    src={proj.image}
                    alt={proj.title}
                    fill
                    className="object-cover opacity-75 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0614] via-transparent to-transparent" />
                </div>
                <div className="p-5 sm:p-6 text-left">
                  <span className="text-[10px] font-mono font-bold tracking-widest text-[#d4af37] uppercase block mb-2">
                    {proj.cat}
                  </span>
                  <h3 className="font-serif text-base sm:text-lg font-bold text-white uppercase group-hover:text-[#d4af37] transition-colors mb-2">
                    {proj.title}
                  </h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    {proj.desc}
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        <div className="relative z-10 text-left pointer-events-auto">
          <Link
            href="/portfolio"
            className="inline-flex items-center gap-2 px-5 py-3 border border-white/20 hover:border-[#d4af37] text-white hover:text-[#d4af37] font-mono text-xs uppercase tracking-wider transition-all bg-[#0a0614]/85 backdrop-blur-sm"
          >
            <span>Explore All Deployments</span>
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </section>
  )
}

// SECTION 08: 06 — DIRECT CLIENT GATEWAY (CLOSING CTA)
export function ClosingCTASection() {
  return (
    <section
      id="cta"
      data-hud-section
      data-stage="crest"
      data-pos="center"
      data-cam="chiusura"
      className="relative min-h-[75vh] sm:min-h-screen flex items-center justify-center py-16 sm:py-24 sm:pb-32 px-5 sm:px-12 lg:px-20 text-center overflow-hidden"
    >
      <div className="relative z-10 max-w-2xl mx-auto flex flex-col items-center">
        <span className="font-mono text-xs sm:text-sm font-semibold tracking-widest text-[#d4af37] uppercase mb-3">
          + DIRECT GATEWAY
        </span>

        <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl font-bold uppercase tracking-tight text-white leading-tight mb-5">
          LET&apos;S BUILD <span className="text-[#d4af37]">YOUR SYSTEM.</span>
        </h2>

        <p className="font-sans text-xs sm:text-sm md:text-base text-zinc-300 max-w-lg leading-relaxed mb-8">
          Book a focused 7-stage operational review. We will show you where enquiries are leaking, what to build first, and how owned software outperforms fragmented subscriptions.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 mb-6 w-full sm:w-auto">
          <Link
            href="/book"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 sm:px-8 py-3.5 sm:py-4 bg-[#d4af37] hover:bg-[#e5c158] text-black font-mono font-bold text-xs uppercase tracking-wider transition-all chamfered shadow-xl shadow-[#d4af37]/20"
          >
            <span>Book a 7-Stage Audit</span>
            <ArrowRight size={14} />
          </Link>

          <Link
            href="/login"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 sm:py-4 bg-[#0a0614]/90 hover:bg-[#130a24] text-zinc-200 hover:text-white border border-white/15 font-mono text-xs uppercase tracking-wider transition-all backdrop-blur-md"
          >
            <Lock size={13} className="text-[#b794f6]" />
            <span>Client Portal</span>
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <a
            href="tel:+447851055929"
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded bg-[#0a0614]/90 border border-white/10 hover:border-[#d4af37]/40 text-[10px] sm:text-[11px] font-mono text-zinc-300 hover:text-[#d4af37] uppercase tracking-wider backdrop-blur-md transition-colors"
          >
            <Phone size={12} className="text-[#d4af37]" />
            <span>+44 7851 055929</span>
          </a>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded bg-[#0a0614]/90 border border-white/10 text-[10px] sm:text-[11px] font-mono text-zinc-300 uppercase tracking-widest backdrop-blur-md">
            <ShieldCheck size={12} className="text-[#b794f6]" />
            <span>Berkshire &amp; United Kingdom</span>
          </div>
        </div>
      </div>
    </section>
  )
}
