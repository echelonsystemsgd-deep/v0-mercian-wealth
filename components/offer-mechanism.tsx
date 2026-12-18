"use client"

import { motion } from "framer-motion"
import { DEFAULT_HOMEPAGE_CONTENT, type HomepageContent } from "@/lib/cms-defaults"

interface OfferMechanismProps {
  content?: HomepageContent["method"]
}

export function OfferMechanism({ content = DEFAULT_HOMEPAGE_CONTENT.method }: OfferMechanismProps) {
  return (
    <section
      id="process"
      data-hud-section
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
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#d4af37] uppercase">
                    {item.phase}
                  </span>
                  <span className="font-mono text-[10px] tracking-[0.16em] text-zinc-500">
                    0{idx + 1}
                  </span>
                </div>
                <h3 className="font-serif text-xl sm:text-2xl font-semibold uppercase text-white tracking-wide">
                  {item.title}
                </h3>
                <p className="font-sans text-xs sm:text-[13px] text-[#eeede8]/75 leading-[1.65]">
                  {item.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
