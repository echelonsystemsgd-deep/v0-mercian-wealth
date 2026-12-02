"use client"

import { motion } from "framer-motion"

export function OfferMechanism() {
  const stages = [
    {
      number: "01",
      title: "Listen",
      tagline: "Understanding your business, where enquiries slow down, and what needs fixing first.",
      deliverables: [
        "Current workflow review",
        "Bottleneck audit",
        "Clear scope & timeline",
      ],
    },
    {
      number: "02",
      title: "Plan",
      tagline: "Mapping the interface, user journey, automation triggers, and database architecture.",
      deliverables: [
        "Visual & UX structure",
        "Integration blueprint",
        "Zero-downtime rollout plan",
      ],
    },
    {
      number: "03",
      title: "Build",
      tagline: "Engineering fast websites, automated follow-ups, client portals, and clean dashboards.",
      deliverables: [
        "Custom production code",
        "Automated workflows",
        "Desktop & mobile testing",
      ],
    },
    {
      number: "04",
      title: "After Launch",
      tagline: "Deploying directly onto your own cloud with full code ownership and ongoing support.",
      deliverables: [
        "100% direct code ownership",
        "Team handover",
        "Ongoing improvements",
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
      className="relative min-h-[82vh] sm:min-h-[120svh] flex flex-col justify-end pb-20 sm:pb-28 pt-24 px-5 sm:px-[clamp(24px,4.2vw,88px)] pointer-events-none"
    >
      <div className="relative z-10 max-w-[1360px] mx-auto pointer-events-auto w-full">
        {/* Left-Aligned Floating Editorial Header */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.5 }}
          className="max-w-2xl text-left mb-10 sm:mb-14"
        >
          <div className="mb-4">
            <span className="cerbo-diamond font-mono text-[11px] font-medium tracking-[0.14em] text-[#eeede8]/80 uppercase">
              05 — METHOD
            </span>
          </div>
          <h2 className="font-serif text-2xl sm:text-4xl md:text-5xl lg:text-[54px] font-semibold uppercase tracking-[0.01em] text-[#eeede8] leading-[1.04] mb-4">
            <span className="gold-title-glow">ONE MOVE</span> AT A TIME.
          </h2>
          <p className="font-sans text-xs sm:text-[15px] md:text-[17px] text-[#eeede8]/80 leading-[1.6] max-w-[38ch]">
            Four clear phases and one dedicated point of contact, from first conversation to live launch.
          </p>
        </motion.div>

        {/* 4-Column Sharp Frosted Glass Step Cards (Top Gold Hairline + Corner Brackets) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {stages.map((stage, idx) => (
            <motion.div
              key={stage.number}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className="relative p-6 border border-[#eeede8]/15 hover:border-[#d4af37]/50 transition-all duration-300 shadow-[0_20px_50px_rgba(0,0,0,0.6)] backdrop-blur-[14px] flex flex-col justify-between bracket-card overflow-hidden"
              style={{
                background: "linear-gradient(160deg, rgba(22, 13, 38, 0.72), rgba(7, 5, 14, 0.62))",
              }}
            >
              <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#d4af37]/65 to-transparent pointer-events-none" />

              <div>
                <span className="font-mono text-[10px] sm:text-[11px] font-bold text-[#d4af37] tracking-[0.16em] uppercase block mb-2.5">
                  PHASE {stage.number}
                </span>
                <h3 className="font-serif text-lg sm:text-xl font-bold text-white uppercase tracking-wide mb-2.5">
                  {stage.title}
                </h3>
                <p className="font-sans text-xs text-zinc-300/85 mb-5 leading-relaxed">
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
