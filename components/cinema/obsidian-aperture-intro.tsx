"use client"

import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"

/**
 * Chapter 00 · 1.35s Obsidian Aperture Reveal (First visit per session only).
 * Pure #030206 obsidian shutters part cleanly after a champagne-gold hairline sweep,
 * unveiling <WealthParticleCore />'s blooming MW Crest without ever blocking SSR or repeat visits.
 */
export function ObsidianApertureIntro() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    try {
      const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
      if (reduced || sessionStorage.getItem("mw_aperture_seen")) return
      sessionStorage.setItem("mw_aperture_seen", "1")
      setVisible(true)
      const timer = window.setTimeout(() => setVisible(false), 1350)
      return () => window.clearTimeout(timer)
    } catch {
      return
    }
  }, [])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="mw-aperture"
          aria-hidden="true"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } }}
          className="fixed inset-0 z-[100] pointer-events-none flex flex-col justify-between overflow-hidden"
        >
          {/* Top Obsidian Shutter */}
          <motion.div
            initial={{ y: "0%" }}
            exit={{ y: "-100%", transition: { duration: 0.65, ease: [0.76, 0, 0.24, 1] } }}
            className="h-1/2 w-full bg-[#030206] border-b border-[#D4AF37]/30"
          />

          {/* Bottom Obsidian Shutter */}
          <motion.div
            initial={{ y: "0%" }}
            exit={{ y: "100%", transition: { duration: 0.65, ease: [0.76, 0, 0.24, 1] } }}
            className="h-1/2 w-full bg-[#030206] border-t border-[#D4AF37]/30"
          />

          {/* Center Monogram & Champagne-Gold Hairline Sweep */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.05, transition: { duration: 0.3 } }}
            transition={{ duration: 0.35 }}
            className="absolute inset-0 flex flex-col items-center justify-center px-6"
          >
            <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.38em] text-[#D4AF37] mb-4">
              Mercian Wealth &middot; London
            </p>
            <div className="relative w-48 sm:w-64 h-[1px] bg-white/10 overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
                className="h-full w-full origin-left bg-gradient-to-r from-[#D4AF37]/40 via-[#D4AF37] to-[#fff4d6]"
              />
            </div>
            <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.28em] text-[#F4F1EA]/45">
              Bespoke Digital Architecture
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
