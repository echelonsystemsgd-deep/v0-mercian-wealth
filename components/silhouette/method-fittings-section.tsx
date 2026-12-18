"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { ArrowUpRight } from "lucide-react"
import { DEFAULT_HOMEPAGE_CONTENT, type HomepageContent } from "@/lib/cms-defaults"

const REVEAL_EASE = [0.16, 1, 0.3, 1] as const

const FITTINGS = [
  {
    number: "01",
    cadence: "Week 01",
    title: "Diagnose & Prototype",
    body: "We audit your live site, mobile conversion path, and enquiry leakage, then build a working interactive prototype tailored to your firm before you commit.",
  },
  {
    number: "02",
    cadence: "Weeks 02–05",
    title: "Engineer the System",
    body: "We cut the production site, wire 45-second enquiry triage, CRM sync, and automated follow-ups, and test every screen on real mobile and desktop hardware.",
  },
  {
    number: "03",
    cadence: "Handover & Beyond",
    title: "Own & Compound",
    body: "Your system launches on your own domain and infrastructure with full source-code ownership, clean documentation, and optional ongoing expansion.",
  },
]

export function MethodFittingsSection({
  content = DEFAULT_HOMEPAGE_CONTENT.method,
}: {
  content?: HomepageContent["method"]
}) {
  return (
    <section
      id="method"
      data-hud-section
      data-hud-label="Method"
      className="relative bg-[#04060A] border-t border-white/[0.06] py-24 sm:py-32 lg:py-40"
    >
      <div className="max-w-[1360px] mx-auto px-5 sm:px-[clamp(24px,4.5vw,88px)]">
        {/* Header */}
        <div className="max-w-2xl mb-16 sm:mb-20">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-3 mb-5"
          >
            <span className="h-[1px] w-7 bg-[#D4AF37]/70" aria-hidden="true" />
            <span className="font-mono text-[10px] tracking-[0.26em] uppercase text-[#D4AF37]/85">
              06 &middot; Three Fittings
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.75, ease: REVEAL_EASE }}
            className="font-serif font-normal text-[clamp(2.25rem,4.2vw,3.9rem)] leading-[1.06] tracking-[-0.015em] text-[#F4F1EA] mb-5"
          >
            Measured, built, and handed over{" "}
            <span className="italic text-[#D4AF37]">without friction.</span>
          </motion.h2>

          <p className="font-sans text-[15px] leading-[1.78] text-[#F4F1EA]/65 max-w-[48ch]">
            Every commission follows three disciplined fittings so you see tangible progress at
            every step and own every line of code at launch.
          </p>
        </div>

        {/* 3-Column Savile Row Hairline Cadence */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12 border-t border-white/[0.08] pt-12">
          {FITTINGS.map((step, idx) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.65, delay: idx * 0.08, ease: REVEAL_EASE }}
              className="flex flex-col"
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-4 mb-6">
                <span className="font-serif text-[34px] font-normal text-[#D4AF37] leading-none">
                  {step.number}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#F4F1EA]/45">
                  {step.cadence}
                </span>
              </div>

              <h3 className="font-serif font-normal text-[26px] text-[#F4F1EA] leading-snug mb-3.5">
                {step.title}
              </h3>

              <p className="font-sans text-[14.5px] leading-[1.78] text-[#F4F1EA]/65">
                {step.body}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Quiet Scope Anchor */}
        <div className="mt-16 pt-8 border-t border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#F4F1EA]/50">
            Engagements from £500 (Focused Website) to £5,000+ (Custom Business OS)
          </p>
          <Link
            href="/services"
            className="inline-flex items-center gap-2 min-h-[44px] font-mono text-[11px] uppercase tracking-[0.22em] text-[#D4AF37] hover:text-[#F4F1EA] transition-colors"
          >
            <span>Compare All Three Scopes</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </section>
  )
}
