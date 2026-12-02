"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

export function Hero() {
  return (
    <section
      id="home"
      data-hud-section
      data-stage="crest"
      data-pos="hero"
      data-cam="apertura"
      className="relative min-h-[82vh] sm:min-h-[100svh] flex flex-col justify-end pt-24 pb-16 sm:pb-[74px] px-5 sm:px-[clamp(24px,4.2vw,88px)] overflow-hidden pointer-events-none"
    >
      {/* Pure Floating Lower-Left Editorial Block (Zero Boxes — 60%+ Open Stage for 3D MW Crest) */}
      <div className="relative z-10 max-w-4xl text-left pointer-events-auto">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-4"
        >
          <span className="cerbo-diamond font-mono text-[10px] sm:text-[11px] font-medium tracking-[0.16em] text-[#eeede8]/80 uppercase drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
            WEBSITES · AUTOMATION · CUSTOM SOFTWARE
          </span>
        </motion.div>

        {/* Monumental Display H1 — Guaranteed 3 Balanced Lines on BOTH Mobile (390px) & Desktop (1440px) */}
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.1 }}
          className="font-serif text-[27px] sm:text-4xl md:text-5xl lg:text-[52px] xl:text-[58px] font-semibold uppercase tracking-[0.01em] text-[#eeede8] leading-[1.06] mb-5 select-none drop-shadow-[0_4px_24px_rgba(0,0,0,0.92)]"
        >
          <span className="gold-title-glow lg:whitespace-nowrap block">BESPOKE SOFTWARE.</span>
          <span className="lg:whitespace-nowrap block">BUILT TO MOVE YOUR</span>
          <span className="text-[#eeede8]/90 lg:whitespace-nowrap block">BUSINESS FORWARD.</span>
        </motion.h1>

        {/* Crisp Floating Editorial Copy */}
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.2 }}
          className="font-sans text-xs sm:text-[15px] md:text-base text-[#eeede8]/80 max-w-[38ch] leading-[1.6] font-normal mb-7 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]"
        >
          Custom websites, instant enquiry automation, and owned internal software engineered around your enterprise.
        </motion.p>

        {/* Clean Chamfered Dual Actions */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 w-full sm:w-auto"
        >
          <Link
            href="/book"
            className="inline-flex items-center justify-center gap-2.5 px-6 sm:px-7 py-3.5 bg-[#d4af37] hover:bg-[#e5c158] text-[#050408] font-mono font-bold text-[11px] uppercase tracking-[0.12em] transition-all chamfered shadow-lg shadow-[#d4af37]/20"
          >
            <span>Book a 7-Stage Audit ◆</span>
          </Link>

          <Link
            href="/services"
            className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3.5 bg-[#0a0614]/45 hover:bg-[#130a24]/80 text-[#eeede8] border border-[#d4af37]/45 font-mono text-[11px] uppercase tracking-[0.12em] transition-all backdrop-blur-md chamfered"
          >
            <span>Explore Software</span>
            <ArrowRight size={13} className="text-[#d4af37]" />
          </Link>
        </motion.div>
      </div>

      {/* Cerbo-Matched Animated Falling-Drop Hairline SCROLL Indicator (Desktop Bottom-Right) */}
      <div className="hidden sm:flex absolute bottom-[clamp(36px,8svh,92px)] right-[clamp(24px,4.2vw,88px)] z-10 pointer-events-none items-end gap-3 select-none">
        <div className="relative w-[1px] h-[46px] bg-white/15 overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-[18px] bg-gradient-to-b from-transparent via-[#d4af37] to-[#fff8eb] animate-scroll-drip" />
        </div>
        <span className="font-mono text-[10px] tracking-[0.22em] text-[#a3a29d] uppercase pb-0.5">
          SCROLL
        </span>
      </div>
    </section>
  )
}
