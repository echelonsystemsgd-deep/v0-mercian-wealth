"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { ArrowUpRight } from "lucide-react"
import { DEFAULT_HOMEPAGE_CONTENT, type HomepageContent } from "@/lib/cms-defaults"

interface OfferMechanismProps {
  content?: HomepageContent["method"]
}

export function OfferMechanism({ content = DEFAULT_HOMEPAGE_CONTENT.method }: OfferMechanismProps) {
  return (
    <section
      id="process"
      data-hud-section
      data-hud-label="Method"
      data-stage="grid"
      data-pos="low"
      data-cam="alto"
      className="relative sm:min-h-[100svh] flex flex-col justify-center py-20 sm:py-28 px-5 sm:px-[clamp(24px,4.2vw,88px)] pointer-events-none"
    >
      <div className="relative z-10 w-full max-w-7xl mx-auto pointer-events-auto">
        <div className="mb-10 sm:mb-14">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.35 }}
            transition={{ duration: 0.45 }}
            className="mw-diamond font-mono text-[11px] font-medium tracking-[0.16em] text-[#eeede8]/75 uppercase block mb-4"
          >
            {content.eyebrow}
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.35 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="font-serif text-3xl sm:text-5xl lg:text-[54px] font-semibold uppercase tracking-[0.01em] text-[#eeede8] leading-[1.06] drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)]"
          >
            {content.headlineStart}{" "}
            <span className="gold-title-glow">{content.headlineAccent}</span>
          </motion.h2>
        </div>

        {/* 4 Sharp Architectural Glass Phase Cards Rising Out of 3D Floor Plane */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5" style={{ perspective: "1200px" }}>
          {content.phases.map((item, idx) => (
            <motion.div
              key={`${item.phase}-${idx}`}
              initial={{ opacity: 0, y: 36, rotateX: 24, scale: 0.94 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
              viewport={{ once: false, amount: 0.25 }}
              transition={{ duration: 0.7, delay: idx * 0.09, ease: [0.16, 1, 0.3, 1] }}
              style={{ transformOrigin: "bottom center" }}
              className="group relative p-6 sm:p-7 bg-[#080512]/72 backdrop-blur-md border border-white/[0.09] hover:border-[#d4af37]/45 transition-colors duration-300 flex flex-col justify-between gap-6 will-change-transform"
            >
              <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-[#d4af37]/70 via-[#d4af37]/20 to-transparent" />
              <div className="space-y-3">
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: 0.25 }}
                  transition={{ duration: 0.45, delay: idx * 0.09 + 0.06, ease: [0.16, 1, 0.3, 1] }}
                  className="flex items-center justify-between"
                >
                  <span className="font-mono text-[11px] font-semibold tracking-[0.2em] text-[#d4af37] uppercase">
                    {item.phase}
                  </span>
                  <span className="font-mono text-[11px] tracking-[0.16em] text-zinc-400">
                    0{idx + 1}
                  </span>
                </motion.div>
                <motion.h3
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: 0.25 }}
                  transition={{ duration: 0.5, delay: idx * 0.09 + 0.12, ease: [0.16, 1, 0.3, 1] }}
                  className="font-serif text-2xl sm:text-[26px] font-semibold uppercase text-white tracking-wide"
                >
                  {item.title}
                </motion.h3>
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: 0.25 }}
                  transition={{ duration: 0.5, delay: idx * 0.09 + 0.21, ease: [0.16, 1, 0.3, 1] }}
                  className="font-sans text-[14px] sm:text-[15px] text-[#eeede8]/88 leading-[1.65]"
                >
                  {item.desc}
                </motion.p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Clean Indicative Scope Anchor Bar */}
        <div className="mt-8 border border-white/[0.09] bg-[#080512]/72 backdrop-blur-md px-5 sm:px-7 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-[#f4f1ea]/70">
            <span>
              <strong className="text-[#d4af37] font-medium">Scope 01</strong> £500–£1,500
            </span>
            <span className="hidden sm:inline text-white/20">&middot;</span>
            <span>
              <strong className="text-[#d4af37] font-medium">Scope 02</strong> £1,500–£5,000
            </span>
            <span className="hidden sm:inline text-white/20">&middot;</span>
            <span>
              <strong className="text-[#d4af37] font-medium">Scope 03</strong> £5,000+ Business OS
            </span>
          </div>
          <Link
            href="/services#scopes"
            className="inline-flex items-center gap-2 min-h-[44px] font-mono text-[10.5px] uppercase tracking-[0.2em] text-[#d4af37] hover:text-[#f4f1ea] transition-colors shrink-0"
          >
            <span>Compare All Scopes</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </section>
  )
}
