"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { DEFAULT_HOMEPAGE_CONTENT, type HomepageContent } from "@/lib/cms-defaults"
import { DepthSceneStage } from "@/components/cinema/depth-scene-stage"

interface HeroProps {
  content?: HomepageContent["hero"]
}

export function Hero({ content = DEFAULT_HOMEPAGE_CONTENT.hero }: HeroProps) {
  return (
    <section
      id="home"
      data-hud-section
      data-stage="crest"
      data-pos="hero"
      data-cam="apertura"
      className="relative min-h-[100svh] flex flex-col justify-end pt-[42svh] sm:pt-24 pb-20 sm:pb-[74px] px-5 sm:px-[clamp(24px,4.2vw,88px)] overflow-hidden pointer-events-none"
    >
      {/* Tight Lower-Left Editorial Block — Z-Depth Fly-Through Exit into Approach */}
      <DepthSceneStage mode="hero" className="relative z-10 w-full lg:max-w-[50%] text-left pointer-events-auto">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-3.5 sm:mb-4"
        >
          <span className="mw-diamond font-mono text-[10px] sm:text-[11px] font-medium tracking-[0.16em] text-[#eeede8]/80 uppercase">
            {content.eyebrow}
          </span>
        </motion.div>

        {/* Monumental Display H1 — Locked to Exact 3 Clean Lines on Mobile (390px) & Desktop (1440px) */}
        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.08 }}
          className="font-serif text-[26px] sm:text-4xl md:text-[38px] lg:text-[38px] xl:text-[43px] font-semibold uppercase tracking-[0.01em] text-[#eeede8] leading-[1.06] mb-4 sm:mb-5 select-none drop-shadow-[0_4px_24px_rgba(0,0,0,0.92)]"
        >
          <span className="mw-reveal-line pr-2">
            <span className="mw-reveal-line__in gold-title-glow lg:whitespace-nowrap">{content.line1}</span>
          </span>
          <span className="mw-reveal-line pr-2">
            <span className="mw-reveal-line__in lg:whitespace-nowrap">{content.line2}</span>
          </span>
          <span className="mw-reveal-line pr-2">
            <span className="mw-reveal-line__in text-[#eeede8]/90 lg:whitespace-nowrap">{content.line3}</span>
          </span>
        </motion.h1>

        {/* Calm, Restrained Editorial Copy */}
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.18 }}
          className="font-sans text-xs sm:text-[15px] md:text-base text-[#eeede8]/80 max-w-[36ch] leading-[1.6] font-normal mb-7"
        >
          {content.subtitle}
        </motion.p>

        {/* Sharp Architectural CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.28 }}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 w-full sm:w-auto"
        >
          <Link
            href={content.primaryCtaHref || "/book"}
            className="inline-flex items-center justify-center gap-2.5 px-6 sm:px-7 py-3.5 bg-[#d4af37] hover:bg-[#e5c158] text-[#050408] font-mono font-bold text-[11px] uppercase tracking-[0.12em] transition-all chamfered shadow-lg shadow-[#d4af37]/20"
          >
            <span>{content.primaryCtaText}</span>
          </Link>

          <Link
            href={content.secondaryCtaHref || "/services"}
            className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3.5 bg-[#0a0614]/45 hover:bg-[#130a24]/80 text-[#eeede8] border border-[#d4af37]/45 font-mono text-[11px] uppercase tracking-[0.12em] transition-all backdrop-blur-md chamfered"
          >
            <span>{content.secondaryCtaText}</span>
            <ArrowRight size={13} className="text-[#d4af37]" />
          </Link>
        </motion.div>
      </DepthSceneStage>

      {/* Animated Falling-Drop Hairline SCROLL Indicator */}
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
