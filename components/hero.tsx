"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { ArrowRight, SlidersHorizontal } from "lucide-react"

export function Hero() {
  return (
    <section
      id="home"
      data-hud-section
      data-stage="crest"
      data-pos="hero"
      data-cam="apertura"
      className="relative min-h-[78vh] sm:min-h-screen flex items-center pt-22 sm:pt-28 pb-14 sm:pb-16 px-5 sm:px-12 lg:px-20 overflow-hidden pointer-events-none"
    >
      <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 items-center">
        {/* Left-Aligned 7-Column Editorial Block (Matching Accountancy OS Prototype Grid) */}
        <div className="lg:col-span-7 relative z-10 text-left pointer-events-auto">
          {/* Monospace Eyebrow Indicator */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-4"
          >
            <span className="font-mono text-[10px] sm:text-xs font-semibold tracking-[0.2em] text-[#d4af37] uppercase drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
              + WEBSITES · AUTOMATION · CUSTOM SOFTWARE
            </span>
          </motion.div>

          {/* Editorial Display H1 — Guaranteed 3 Balanced Lines on Mobile & Desktop */}
          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-serif text-[27px] sm:text-4xl md:text-5xl lg:text-[54px] font-bold uppercase tracking-tight text-white leading-[1.08] mb-5 select-none drop-shadow-[0_4px_16px_rgba(0,0,0,0.95)]"
          >
            <span className="text-[#d4af37]">BESPOKE SOFTWARE.</span>
            <br />
            <span>BUILT TO MOVE YOUR</span>
            <br />
            <span className="text-zinc-200">BUSINESS FORWARD.</span>
          </motion.h1>

          {/* Translucent Obsidian Editorial Narrative Card */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="p-4 sm:p-5 bg-[#0a0614]/80 border border-white/10 backdrop-blur-md max-w-xl mb-7 bracket-card shadow-2xl"
          >
            <p className="font-sans text-xs sm:text-sm md:text-[15px] text-zinc-200 leading-relaxed font-normal">
              We engineer bespoke websites, instant enquiry automation, and custom internal software around your business—eliminating fragmented SaaS tools and turning inbound interest into booked revenue.
            </p>
          </motion.div>

          {/* Primary & Secondary Dual CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 w-full sm:w-auto mb-6"
          >
            <Link
              href="/book"
              className="inline-flex items-center justify-center gap-2.5 px-6 sm:px-7 py-3.5 bg-[#d4af37] hover:bg-[#e5c158] text-black font-mono font-bold text-xs uppercase tracking-wider transition-all chamfered shadow-lg shadow-[#d4af37]/20"
            >
              <span>Book a 7-Stage Audit</span>
              <ArrowRight size={14} />
            </Link>

            <a
              href="#vision"
              className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3.5 bg-[#0a0614]/85 hover:bg-[#130a24] text-zinc-200 hover:text-white border border-[#d4af37]/30 font-mono text-xs uppercase tracking-wider transition-all backdrop-blur-md"
            >
              <SlidersHorizontal size={13} className="text-[#b794f6]" />
              <span>Interactive Simulator</span>
            </a>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.45 }}
            className="font-mono text-[10px] tracking-[0.22em] text-zinc-400 uppercase"
          >
            ↓ Scroll Down to Explore
          </motion.p>
        </div>
      </div>

      {/* Bottom-Right SCROLL Indicator (Desktop) */}
      <div className="absolute bottom-8 right-8 sm:right-12 z-10 pointer-events-none font-mono text-[10px] tracking-[0.25em] text-zinc-400 uppercase select-none hidden sm:flex items-center gap-2">
        <span className="border border-white/10 px-2.5 py-1 rounded bg-[#0a0614]/80 backdrop-blur-sm text-[#d4af37]">
          SCROLL
        </span>
      </div>
    </section>
  )
}
