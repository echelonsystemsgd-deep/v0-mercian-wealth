"use client"

import Image from "next/image"
import Link from "next/link"
import { motion } from "framer-motion"
import { ArrowUpRight } from "lucide-react"

const REVEAL_EASE = [0.16, 1, 0.3, 1] as const

const DIVISIONS = [
  {
    index: "01",
    name: "Commercial Engine",
    summary: "Bespoke websites, 45-second enquiry triage, WhatsApp & email follow-up loops, and working prototypes.",
  },
  {
    index: "02",
    name: "Financial Engine",
    summary: "Digital proposals, one-click acceptance, deposit collection, invoicing, and live revenue visibility.",
  },
  {
    index: "03",
    name: "Delivery Engine",
    summary: "Private client portals, milestone approvals, structured onboarding, and zero-friction handovers.",
  },
  {
    index: "04",
    name: "Growth Engine",
    summary: "Automated review requests, executive KPI dashboards, and private AI workflows you own outright.",
  },
]

export function CompleteCutSection() {
  return (
    <section
      id="systems"
      data-hud-section
      data-hud-label="The System"
      className="relative bg-[#04060A] border-t border-white/[0.06] py-24 sm:py-32 lg:py-40 overflow-hidden"
    >
      <div className="max-w-[1360px] mx-auto px-5 sm:px-[clamp(24px,4.5vw,88px)] grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Left: Rim-Lit Architectural Studio Plate */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, ease: REVEAL_EASE }}
          className="lg:col-span-6 relative"
        >
          <div className="relative aspect-[4/3] sm:aspect-[16/11] w-full overflow-hidden border border-white/[0.08] bg-[#07090F]">
            <Image
              src="/images/cinema/mayfair-monolith.webp"
              alt="Mercian Wealth bespoke digital architecture studio plate"
              fill
              sizes="(max-width: 1024px) 100vw, 48vw"
              className="object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#04060A] via-transparent to-[#04060A]/30"
            />
            <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 border-t border-white/[0.12] pt-4">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.26em] text-[#D4AF37]">
                  Prototype-First Engagement
                </p>
                <p className="font-serif text-[20px] font-normal text-[#F4F1EA]">
                  See the working system before you commit.
                </p>
              </div>
              <span className="font-mono text-[10px] tracking-[0.2em] text-[#F4F1EA]/50 shrink-0">
                UK &middot; 2026
              </span>
            </div>
          </div>
        </motion.div>

        {/* Right: Calm Editorial Thesis + 4 Operational Divisions */}
        <div className="lg:col-span-6">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55 }}
            className="flex items-center gap-3 mb-5"
          >
            <span className="h-[1px] w-7 bg-[#D4AF37]/70" aria-hidden="true" />
            <span className="font-mono text-[10px] tracking-[0.26em] uppercase text-[#D4AF37]/85">
              04 &middot; The Complete Cut
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.75, ease: REVEAL_EASE }}
            className="font-serif font-normal text-[clamp(2.25rem,4vw,3.75rem)] leading-[1.06] tracking-[-0.015em] text-[#F4F1EA] mb-6"
          >
            Not a brochure.
            <br />
            <span className="italic text-[#D4AF37]">A commercial operating system.</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, delay: 0.08 }}
            className="font-sans text-[15px] leading-[1.78] text-[#F4F1EA]/65 max-w-[48ch] mb-10"
          >
            We build every client around four connected operational divisions so leads never go
            cold, proposals turn into deposits cleanly, and your firm runs from one calm surface.
          </motion.p>

          {/* Hairline-separated divisions — zero boxed card clutter */}
          <div className="divide-y divide-white/[0.08] border-y border-white/[0.08] mb-9">
            {DIVISIONS.map((div) => (
              <div
                key={div.index}
                className="py-4 sm:py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-baseline"
              >
                <div className="sm:col-span-5 flex items-baseline gap-3">
                  <span className="font-mono text-[10px] tracking-[0.22em] text-[#D4AF37]">
                    {div.index}
                  </span>
                  <h3 className="font-serif font-normal text-[21px] text-[#F4F1EA]">
                    {div.name}
                  </h3>
                </div>
                <p className="sm:col-span-7 font-sans text-[13.5px] leading-[1.68] text-[#F4F1EA]/60">
                  {div.summary}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <Link
              href="/services"
              className="inline-flex items-center gap-2.5 min-h-[44px] font-mono text-[11px] uppercase tracking-[0.22em] text-[#D4AF37] hover:text-[#F4F1EA] transition-colors"
            >
              <span>Explore Scopes &amp; Indicative Pricing</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/practices"
              className="inline-flex items-center gap-2 min-h-[44px] font-mono text-[11px] uppercase tracking-[0.22em] text-[#F4F1EA]/60 hover:text-[#F4F1EA] transition-colors"
            >
              <span>UK Accountancy &amp; Wealth Practices</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
