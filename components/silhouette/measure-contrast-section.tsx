"use client"

import { motion } from "framer-motion"
import type { HomepageContent } from "@/lib/cms-defaults"

const EASE = [0.16, 1, 0.3, 1] as const

const MEASURE_ROWS = [
  {
    spec: "01 · FIRST IMPRESSION",
    offTheRack: "Slow 7-second WordPress templates, broken phone links, and generic stock photos.",
    bespoke: "Sub-second editorial storefronts engineered for immediate trust on mobile and desktop.",
  },
  {
    spec: "02 · ENQUIRY RESPONSE",
    offTheRack: "Static contact forms dumped into an inbox and answered hours or days later.",
    bespoke: "45-second automated qualification, instant WhatsApp handoff, and Day 1/3/7 follow-ups.",
  },
  {
    spec: "03 · INTERNAL OPERATIONS",
    offTheRack: "Five disconnected SaaS subscriptions stitched together with manual spreadsheets.",
    bespoke: "One unified client portal, proposal engine, invoicing ledger, and owner KPI cockpit.",
  },
  {
    spec: "04 · OWNERSHIP & RISK",
    offTheRack: "Locked into agency retainers or paying upfront before seeing a single screen.",
    bespoke: "Free working prototype tailored to your firm first. Full codebase ownership on your accounts.",
  },
]

export function MeasureContrastSection({
  content,
}: {
  content?: HomepageContent["approach"]
}) {
  return (
    <section
      id="approach"
      data-hud-section
      data-hud-label="The Measure"
      className="relative py-24 sm:py-32 px-5 sm:px-[clamp(28px,5vw,96px)] bg-[#04060A] border-t border-white/[0.06]"
    >
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        {/* Left Editorial Thesis */}
        <div className="lg:col-span-5 lg:sticky lg:top-32">
          <div className="flex items-center gap-3 mb-5">
            <span className="font-mono text-[10px] tracking-[0.22em] text-[#d4af37] uppercase">
              02
            </span>
            <span className="w-6 h-[1px] bg-[#d4af37]/50" />
            <span className="font-mono text-[10px] tracking-[0.2em] text-zinc-400 uppercase">
              THE MEASURE
            </span>
          </div>

          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.75, ease: EASE }}
            className="font-serif text-3xl sm:text-5xl font-normal text-[#f5f3ee] leading-[1.08] mb-6"
          >
            Off-the-rack software never fits{" "}
            <span className="italic text-[#e5c158]">how you operate.</span>
          </motion.h2>

          <div className="w-24 h-[1px] bg-[#d4af37]/45 mb-6" />

          <p className="font-sans text-sm sm:text-[15px] text-zinc-400 leading-[1.75] max-w-[42ch] mb-4">
            {content?.paragraph1 ||
              "Most UK firms outgrow generic website templates and patchwork tools long before they replace them — silently leaking high-value enquiries every week."}
          </p>
          <p className="font-sans text-sm sm:text-[15px] text-zinc-500 leading-[1.75] max-w-[42ch]">
            {content?.paragraph2 ||
              "We cut every website, workflow, and operating system to the exact proportions of your commercial pipeline."}
          </p>
        </div>

        {/* Right Hairline Architectural Spec Ledger (Zero Boxy Clutter) */}
        <div className="lg:col-span-7 divide-y divide-white/[0.08] border-t border-b border-white/[0.08]">
          {MEASURE_ROWS.map((row, idx) => (
            <motion.div
              key={row.spec}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6, delay: idx * 0.06, ease: EASE }}
              className="py-7 sm:py-8 grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6 items-start"
            >
              <div className="sm:col-span-12">
                <span className="font-mono text-[10px] tracking-[0.18em] text-[#d4af37] uppercase">
                  {row.spec}
                </span>
              </div>
              <div className="sm:col-span-6 pr-2">
                <span className="block font-mono text-[9px] tracking-[0.16em] text-zinc-500 uppercase mb-1.5">
                  OFF-THE-RACK
                </span>
                <p className="font-sans text-xs sm:text-[13px] text-zinc-500 leading-relaxed">
                  {row.offTheRack}
                </p>
              </div>
              <div className="sm:col-span-6 sm:border-l sm:border-white/[0.07] sm:pl-6">
                <span className="block font-mono text-[9px] tracking-[0.16em] text-[#e5c158] uppercase mb-1.5">
                  MERCIAN MEASURE
                </span>
                <p className="font-sans text-xs sm:text-[13px] text-[#f5f3ee]/90 leading-relaxed">
                  {row.bespoke}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
