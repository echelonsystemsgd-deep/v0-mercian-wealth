"use client"

import { motion } from "framer-motion"

export function OfferMechanism() {
  const stages = [
    {
      number: "01",
      title: "Diagnose",
      tagline: "Auditing your live business across all 7 stages to isolate the exact leak closest to revenue.",
      deliverables: [
        "7-stage commercial audit",
        "Speed-to-lead & quote check",
        "Highest-ROI wedge plan",
      ],
    },
    {
      number: "02",
      title: "Architect",
      tagline: "Designing the conversion experience, custom software schema, and automated workflow map.",
      deliverables: [
        "Bespoke UX & UI architecture",
        "Automation & API blueprint",
        "Zero-downtime rollout spec",
      ],
    },
    {
      number: "03",
      title: "Engineer",
      tagline: "Building sub-400ms websites, instant triage pipelines, client portals, and live KPI dashboards.",
      deliverables: [
        "Sub-second production code",
        "45s enquiry & quote engines",
        "Desktop & mobile QA audit",
      ],
    },
    {
      number: "04",
      title: "Own & Scale",
      tagline: "Deploying directly onto your own cloud infrastructure with 100% ownership and ongoing expansion.",
      deliverables: [
        "100% direct code ownership",
        "Executive team handover",
        "Stage 5–7 expansion path",
      ],
    },
  ]

  return (
    <section
      id="method"
      data-hud-section
      data-stage="grid"
      data-pos="low"
      data-cam="alto"
      className="relative min-h-[78vh] sm:min-h-screen flex items-center justify-center py-16 sm:py-24 sm:pb-32 px-5 sm:px-12 lg:px-20 pointer-events-none"
    >
      <div className="relative z-10 max-w-7xl mx-auto pointer-events-auto w-full">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="max-w-2xl text-left mb-10 sm:mb-14"
        >
          <div className="mb-3">
            <span className="font-mono text-xs sm:text-sm font-semibold tracking-widest text-[#d4af37] uppercase">
              + 05 — OPERATING METHODOLOGY
            </span>
          </div>
          <h2 className="font-serif text-2xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight text-white leading-[1.08] mb-4">
            <span className="text-[#d4af37]">ONE MOVE</span> AT A TIME.
          </h2>
          <p className="font-sans text-xs sm:text-sm md:text-base text-zinc-300 leading-relaxed max-w-xl">
            Four disciplined phases led by one dedicated engineering director—from 7-stage diagnosis to full sovereign deployment.
          </p>
        </motion.div>

        {/* 4-Column Method Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {stages.map((stage, idx) => (
            <motion.div
              key={stage.number}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className="p-5 sm:p-6 bg-[#0a0614]/88 border border-white/10 hover:border-[#d4af37]/45 transition-all duration-300 shadow-xl backdrop-blur-md flex flex-col justify-between bracket-card"
            >
              <div>
                <span className="font-mono text-[10px] sm:text-xs font-bold text-[#d4af37] tracking-widest uppercase block mb-2">
                  PHASE {stage.number}
                </span>
                <h3 className="font-serif text-lg sm:text-xl font-bold text-white uppercase tracking-wide mb-2">
                  {stage.title}
                </h3>
                <p className="font-sans text-xs text-zinc-400 mb-5 leading-relaxed">
                  {stage.tagline}
                </p>
              </div>

              <ul className="space-y-2 pt-4 border-t border-white/[0.08]">
                {stage.deliverables.map((d) => (
                  <li key={d} className="flex items-center gap-2 font-mono text-[10px] sm:text-[11px] text-zinc-300">
                    <span className="w-1 h-1 rounded-full bg-[#b794f6] shrink-0" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
