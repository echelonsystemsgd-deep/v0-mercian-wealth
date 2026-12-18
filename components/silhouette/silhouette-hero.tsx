"use client"

import { useRef } from "react"
import Link from "next/link"
import Image from "next/image"
import { motion, useScroll, useTransform } from "framer-motion"
import { ArrowRight } from "lucide-react"
import { DEFAULT_HOMEPAGE_CONTENT, type HomepageContent } from "@/lib/cms-defaults"

const SILHOUETTE_EASE = [0.16, 1, 0.3, 1] as const

interface SilhouetteHeroProps {
  content?: HomepageContent["hero"]
}

export function SilhouetteHero({ content = DEFAULT_HOMEPAGE_CONTENT.hero }: SilhouetteHeroProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  })

  // Subtle GPU-composited film-frame zoom & calm fade on scroll exit
  const imageScale = useTransform(scrollYProgress, [0, 1], [1, 1.09])
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "8%"])
  const textOpacity = useTransform(scrollYProgress, [0, 0.65], [1, 0.15])
  const textY = useTransform(scrollYProgress, [0, 0.65], [0, -28])

  return (
    <section
      ref={sectionRef}
      id="home"
      data-hud-section
      data-hud-label="The House"
      className="relative min-h-[100svh] flex flex-col justify-end lg:justify-center pt-28 pb-20 sm:pb-24 lg:py-28 px-5 sm:px-[clamp(28px,5vw,96px)] bg-[#04060A] overflow-hidden"
    >
      {/* Full-Bleed Overhead-Spotlight Obsidian Architectural Monolith */}
      <motion.div
        style={{ scale: imageScale, y: imageY }}
        className="absolute inset-0 pointer-events-none select-none will-change-transform"
        aria-hidden="true"
      >
        <Image
          src="/images/cinema/hero-silhouette-monolith.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[72%_center] sm:object-right opacity-90"
        />
        {/* Left Negative-Space Obsidian Fade + Seamless Bottom Floor Fade */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#04060A] via-[#04060A]/78 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#04060A] via-transparent to-[#04060A]/55" />
      </motion.div>

      {/* Subtle Overhead Spotlight Cone Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-[18%] w-[520px] h-[520px] rounded-full blur-[140px] bg-[#d4af37]/[0.07]"
      />

      {/* Editorial Left Negative-Space Block (Savile Row Typography Grammar) */}
      <motion.div
        style={{ opacity: textOpacity, y: textY }}
        className="relative z-10 w-full max-w-[580px] text-left"
      >
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: SILHOUETTE_EASE }}
          className="flex items-center gap-3 mb-5"
        >
          <span className="font-mono text-[10px] tracking-[0.22em] text-[#d4af37] uppercase">
            01
          </span>
          <span className="w-6 h-[1px] bg-[#d4af37]/50" />
          <span className="font-mono text-[10px] tracking-[0.2em] text-[#eeede8]/70 uppercase">
            MERCIAN WEALTH · LONDON
          </span>
        </motion.div>

        {/* Calm, High-Contrast Title-Case Editorial Serif (Regular Weight — Savile Row Craft) */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.08, ease: SILHOUETTE_EASE }}
          className="font-serif text-[40px] sm:text-[56px] lg:text-[66px] font-normal tracking-[-0.01em] text-[#f5f3ee] leading-[1.04] mb-6"
        >
          Bespoke Digital{" "}
          <span className="italic text-[#e5c158]">Architecture</span>
          <span className="block text-[#f5f3ee]/92">Built to Measure.</span>
        </motion.h1>

        {/* Hairline Architectural Divider */}
        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.75, delay: 0.16, ease: SILHOUETTE_EASE }}
          className="origin-left w-full max-w-[420px] h-[1px] bg-gradient-to-r from-[#d4af37]/55 via-white/15 to-transparent mb-5"
        />

        {/* Single-Line Technical Specification */}
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2, ease: SILHOUETTE_EASE }}
          className="font-mono text-[10px] sm:text-[11px] tracking-[0.18em] text-zinc-400 uppercase mb-5"
        >
          WEBSITES · AUTOMATION · BESPOKE OPERATING SYSTEMS
        </motion.p>

        {/* Restrained Commercial Clarity */}
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.24, ease: SILHOUETTE_EASE }}
          className="font-sans text-sm sm:text-[15px] text-zinc-300/85 max-w-[44ch] leading-[1.7] mb-9"
        >
          We engineer bespoke websites, 45-second enquiry pipelines, and custom business operating systems around how your firm actually operates. See a tailored working prototype before you commit.
        </motion.p>

        {/* Razor-Clean Architectural CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.3, ease: SILHOUETTE_EASE }}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5"
        >
          <Link
            href={content.primaryCtaHref || "/book"}
            className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 min-h-[48px] bg-[#d4af37] hover:bg-[#e5c158] text-[#04060A] font-mono font-bold text-[11px] uppercase tracking-[0.16em] transition-all shadow-lg shadow-[#d4af37]/15"
          >
            <span>{content.primaryCtaText || "Book a Call"}</span>
            <ArrowRight size={14} />
          </Link>

          <a
            href="#architecture"
            className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 min-h-[48px] bg-[#0a0c12]/65 hover:bg-[#121520] text-[#f5f3ee] border border-white/15 hover:border-[#d4af37]/50 font-mono text-[11px] uppercase tracking-[0.16em] transition-all backdrop-blur-md"
          >
            <span>Explore Full Canvas</span>
          </a>
        </motion.div>
      </motion.div>

      {/* Delicate Scroll Cue Bottom-Right */}
      <div
        aria-hidden="true"
        className="hidden sm:flex absolute bottom-10 right-14 z-10 pointer-events-none items-end gap-3 select-none"
      >
        <div className="relative w-[1px] h-12 bg-white/15 overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-5 bg-gradient-to-b from-transparent via-[#d4af37] to-[#fff8eb] animate-scroll-drip" />
        </div>
        <span className="font-mono text-[9px] tracking-[0.22em] text-zinc-500 uppercase pb-0.5">
          SCROLL TO INSPECT
        </span>
      </div>
    </section>
  )
}
