"use client"

import { useState, useRef, useCallback, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Maximize2,
  Monitor,
  Smartphone,
} from "lucide-react"
import type { PortfolioProject } from "@/lib/cms-defaults"

interface ArcPortfolioStageProps {
  projects: PortfolioProject[]
  onInspect: (project: PortfolioProject) => void
  scrollIndex?: number
}

const SPRING_ARC = { type: "spring", stiffness: 210, damping: 26, mass: 0.9 } as const

export function ArcPortfolioStage({ projects, onInspect, scrollIndex }: ArcPortfolioStageProps) {
  const [activeIndex, setActiveIndex] = useState<number>(0)

  useEffect(() => {
    if (typeof scrollIndex === "number" && Number.isFinite(scrollIndex)) {
      setActiveIndex(scrollIndex)
    }
  }, [scrollIndex])
  const [deviceView, setDeviceView] = useState<"desktop" | "mobile">("desktop")
  const [isScrubbing, setIsScrubbing] = useState<boolean>(false)

  const rulerRef = useRef<HTMLDivElement>(null)
  const dragStartX = useRef<number | null>(null)

  const count = projects.length
  const safeIdx = count > 0 ? ((activeIndex % count) + count) % count : 0
  const activeProject = projects[safeIdx]

  const goPrev = useCallback(() => {
    if (count <= 1) return
    setActiveIndex((prev) => (prev - 1 + count) % count)
  }, [count])

  const goNext = useCallback(() => {
    if (count <= 1) return
    setActiveIndex((prev) => (prev + 1) % count)
  }, [count])

  // Shortest signed circular distance from activeIndex (-floor(n/2) .. +floor(n/2))
  const getSignedOffset = (idx: number): number => {
    let diff = idx - safeIdx
    if (diff > count / 2) diff -= count
    if (diff < -count / 2) diff += count
    return diff
  }

  // Ruler dial scrubbing (drag anywhere on the bottom precision ruler to rotate the 3D arc!)
  const scrubFromClientX = useCallback(
    (clientX: number) => {
      const el = rulerRef.current
      if (!el || count <= 1) return
      const rect = el.getBoundingClientRect()
      if (rect.width <= 0) return
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
      const nextIdx = Math.min(count - 1, Math.max(0, Math.round(ratio * (count - 1))))
      if (nextIdx !== safeIdx) setActiveIndex(nextIdx)
    },
    [count, safeIdx]
  )

  const handleRulerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    setIsScrubbing(true)
    scrubFromClientX(e.clientX)
  }
  const handleRulerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isScrubbing) return
    scrubFromClientX(e.clientX)
  }
  const handleRulerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
    setIsScrubbing(false)
  }

  // Touch / Mouse horizontal swipe directly on the 3D arc stage
  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartX.current = e.clientX
  }
  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return
    const delta = e.clientX - dragStartX.current
    dragStartX.current = null
    if (Math.abs(delta) >= 48) {
      if (delta < 0) goNext()
      else goPrev()
    }
  }

  if (!activeProject) return null

  const dialPercent = count > 1 ? (safeIdx / (count - 1)) * 100 : 50
  const totalTicks = 37
  const hasMobileShot = Boolean(activeProject.mobile_image)

  return (
    <div className="relative w-full select-none">
      {/* ── 3D PERSPECTIVE ARC STAGE ── */}
      <div
        onPointerDown={handleStagePointerDown}
        onPointerUp={handleStagePointerUp}
        className="relative w-full h-[320px] sm:h-[430px] lg:h-[470px] flex items-center justify-center overflow-hidden [perspective:1400px]"
      >
        {/* Hairline Luminous Orbital Arc Track (SVG) */}
        <svg
          viewBox="0 0 1200 320"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-2 w-full h-[220px] sm:h-[280px] opacity-60"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="mw-arc-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(212,175,55,0)" />
              <stop offset="25%" stopColor="rgba(212,175,55,0.32)" />
              <stop offset="50%" stopColor="rgba(229,193,88,0.75)" />
              <stop offset="75%" stopColor="rgba(212,175,55,0.32)" />
              <stop offset="100%" stopColor="rgba(212,175,55,0)" />
            </linearGradient>
          </defs>
          <path
            d="M 40 270 Q 600 18 1160 270"
            stroke="url(#mw-arc-grad)"
            strokeWidth="1.25"
            strokeDasharray="4 6"
          />
          <path
            d="M 110 296 Q 600 72 1090 296"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="1"
          />
        </svg>

        {/* Warm Ambient Center Spotlight Floor Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] sm:w-[580px] h-[220px] sm:h-[300px] rounded-full blur-[95px] bg-[#d4af37]/12"
        />

        {/* Floating Builds Along the 3D Orbital Curve */}
        <div className="relative w-full h-full flex items-center justify-center [transform-style:preserve-3d]">
          {projects.map((project, idx) => {
            const offset = getSignedOffset(idx)
            const absOffset = Math.abs(offset)
            const isCenter = offset === 0

            // Sweeping 3D arc coordinates (center elevated, neighbors curved gently downward & angled)
            const xDesktop = offset * 370
            const yArc = absOffset * absOffset * 38
            const scale = isCenter ? 1 : absOffset === 1 ? 0.76 : 0.56
            const rotateY = offset * -20
            const opacity = isCenter ? 1 : absOffset === 1 ? 0.58 : 0.22
            const zIndex = 30 - absOffset * 10
            const imgSrc =
              isCenter && deviceView === "mobile" && project.mobile_image
                ? project.mobile_image
                : project.cover_image

            return (
              <motion.div
                key={project.id}
                animate={{
                  x: xDesktop,
                  y: yArc,
                  scale,
                  rotateY,
                  opacity,
                }}
                transition={SPRING_ARC}
                style={{ zIndex }}
                onClick={() => {
                  if (isCenter) onInspect(project)
                  else setActiveIndex(idx)
                }}
                role="button"
                tabIndex={isCenter ? 0 : -1}
                aria-label={
                  isCenter
                    ? `Inspect ${project.project_name}`
                    : `Focus ${project.project_name} on arc`
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault()
                    if (isCenter) onInspect(project)
                    else setActiveIndex(idx)
                  }
                }}
                className={`absolute w-[84vw] max-w-[330px] sm:max-w-[520px] lg:max-w-[600px] cursor-pointer group transition-shadow duration-300 ${
                  isCenter
                    ? "shadow-[0_32px_90px_rgba(0,0,0,0.9),0_0_50px_rgba(212,175,55,0.16)]"
                    : "shadow-[0_20px_50px_rgba(0,0,0,0.75)] hover:opacity-85"
                }`}
              >
                <div
                  className={`relative overflow-hidden bg-[#07050f] border transition-colors duration-300 ${
                    isCenter
                      ? "border-[#d4af37]/65"
                      : "border-white/15 group-hover:border-[#d4af37]/40"
                  }`}
                >
                  {/* Top Architectural Frame Header */}
                  <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-[#0b0816]/95 border-b border-white/[0.1]">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          isCenter ? "bg-[#d4af37]" : "bg-zinc-500"
                        }`}
                      />
                      <span className="font-mono text-[11px] tracking-[0.14em] text-zinc-100 uppercase truncate">
                        {String(idx + 1).padStart(2, "0")} · {project.category_label}
                      </span>
                    </div>
                    <span className="font-mono text-[10.5px] tracking-[0.12em] text-[#e5c158] uppercase shrink-0">
                      {project.badge_type}
                    </span>
                  </div>

                  {/* Real Live Capture Frame (Supports Desktop & Phone Toggle on Active Build) */}
                  <div
                    className={`relative w-full bg-[#030206] overflow-hidden flex items-center justify-center ${
                      isCenter && deviceView === "mobile" && project.mobile_image
                        ? "aspect-[16/10] py-3 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.12)_0%,#030206_70%)]"
                        : "aspect-[16/10]"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imgSrc}
                      alt={project.project_name}
                      draggable={false}
                      className={
                        isCenter && deviceView === "mobile" && project.mobile_image
                          ? "h-full w-auto max-w-[44%] object-contain rounded-lg border border-white/15 shadow-2xl"
                          : "w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
                      }
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07050f]/80 via-transparent to-transparent" />

                    {/* Center Active Hover Prompt */}
                    {isCenter && (
                      <div className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#05040a]/90 border border-[#d4af37]/50 backdrop-blur-md font-mono text-[9px] tracking-[0.16em] text-[#e5c158] uppercase group-hover:bg-[#d4af37] group-hover:text-black transition-colors">
                        <Maximize2 size={11} />
                        <span>Inspect Build</span>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* Left / Right Spatial Navigation Arrows (Vesper Style) */}
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous build"
          className="absolute left-1 sm:left-3 top-1/2 -translate-y-1/2 z-40 w-11 h-11 rounded-full bg-[#090612]/90 hover:bg-[#d4af37] text-white hover:text-black border border-white/15 hover:border-[#d4af37] backdrop-blur-md flex items-center justify-center transition-all shadow-xl cursor-pointer"
        >
          <ChevronLeft size={18} />
        </button>
        <button
          type="button"
          onClick={goNext}
          aria-label="Next build"
          className="absolute right-1 sm:right-3 top-1/2 -translate-y-1/2 z-40 w-11 h-11 rounded-full bg-[#090612]/90 hover:bg-[#d4af37] text-white hover:text-black border border-white/15 hover:border-[#d4af37] backdrop-blur-md flex items-center justify-center transition-all shadow-xl cursor-pointer"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* ── ACTIVE BUILD DETAILS & DEVICE TOGGLE ── */}
      <div className="max-w-3xl mx-auto mt-4 sm:mt-6 px-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeProject.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="bg-[#070510]/94 backdrop-blur-xl border border-white/[0.15] p-5 sm:p-7 shadow-[0_24px_70px_rgba(0,0,0,0.78)]"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-3.5">
              <div>
                <motion.span
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28 }}
                  className="font-mono text-[11.5px] uppercase tracking-[0.16em] text-[#e5c158] block mb-1.5"
                >
                  {activeProject.metric || activeProject.client_name}
                </motion.span>
                <motion.h3
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.32, delay: 0.04 }}
                  className="font-serif text-2xl sm:text-[32px] font-semibold uppercase text-white leading-tight"
                >
                  {activeProject.project_name}
                </motion.h3>
              </div>

              {/* Desktop / Phone Capture Switcher */}
              {hasMobileShot && (
                <div className="inline-flex items-center p-1 bg-[#040308] border border-white/15 self-start shrink-0">
                  <button
                    type="button"
                    onClick={() => setDeviceView("desktop")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] font-mono text-[11px] uppercase tracking-wider transition-colors cursor-pointer ${
                      deviceView === "desktop"
                        ? "bg-[#d4af37] text-black font-bold"
                        : "text-zinc-300 hover:text-white"
                    }`}
                  >
                    <Monitor size={12} />
                    <span>Desktop</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeviceView("mobile")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] font-mono text-[11px] uppercase tracking-wider transition-colors cursor-pointer ${
                      deviceView === "mobile"
                        ? "bg-[#d4af37] text-black font-bold"
                        : "text-zinc-300 hover:text-white"
                    }`}
                  >
                    <Smartphone size={12} />
                    <span>Mobile</span>
                  </button>
                </div>
              )}
            </div>

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.09 }}
              className="font-sans text-[14.5px] sm:text-[15.5px] text-[#eeede8]/90 leading-[1.68] mb-5"
            >
              {activeProject.description}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, delay: 0.15 }}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-white/[0.1]"
            >
              <div className="flex flex-wrap gap-2">
                {activeProject.tags.slice(0, 4).map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 bg-[#040308] border border-white/15 font-mono text-[10.5px] tracking-[0.1em] text-zinc-200 uppercase"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onInspect(activeProject)}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] bg-[#d4af37] hover:bg-[#e5c158] text-[#050408] font-mono font-bold text-[11px] uppercase tracking-[0.14em] transition-colors chamfered cursor-pointer"
                >
                  <Maximize2 size={12} />
                  <span>Inspect Build</span>
                </button>
                {activeProject.website_link && (
                  <a
                    href={activeProject.website_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] bg-[#040308] hover:bg-[#130a24] text-zinc-100 hover:text-[#d4af37] border border-white/20 hover:border-[#d4af37]/50 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors"
                  >
                    <span>Live Site</span>
                    <ExternalLink size={12} />
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* ── LUKA-STYLE BOTTOM PRECISION ARC RULER DIAL ── */}
      <div className="max-w-2xl mx-auto mt-6 px-1">
        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400 mb-2">
          <span>SCRUB RULER DIAL TO ROTATE BUILDS</span>
          <span className="text-[#e5c158] tabular-nums">
            {String(safeIdx + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </span>
        </div>

        <div
          ref={rulerRef}
          role="slider"
          tabIndex={0}
          aria-label="Scrub portfolio builds on 3D arc"
          aria-valuemin={1}
          aria-valuemax={count}
          aria-valuenow={safeIdx + 1}
          aria-valuetext={activeProject.project_name}
          onPointerDown={handleRulerDown}
          onPointerMove={handleRulerMove}
          onPointerUp={handleRulerUp}
          onPointerCancel={handleRulerUp}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") {
              e.preventDefault()
              goNext()
            } else if (e.key === "ArrowLeft") {
              e.preventDefault()
              goPrev()
            }
          }}
          className={`relative w-full h-12 bg-[#07050f]/95 border transition-colors cursor-ew-resize touch-none flex items-center px-4 overflow-hidden focus:outline-none focus-visible:ring-1 focus-visible:ring-[#d4af37] ${
            isScrubbing ? "border-[#d4af37]/70 bg-[#0d0919]" : "border-white/12 hover:border-white/25"
          }`}
        >
          {/* Active Gold Wash */}
          <div
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#d4af37]/10 via-[#d4af37]/25 to-[#e5c158]/35 pointer-events-none transition-[width] duration-150"
            style={{ width: `${dialPercent}%` }}
          />

          {/* Tick Marks */}
          <div className="relative w-full h-full flex items-end justify-between py-2.5 pointer-events-none">
            {Array.from({ length: totalTicks }, (_, i) => {
              const tickPct = (i / (totalTicks - 1)) * 100
              const isMajor = i % 6 === 0
              const isPassed = tickPct <= dialPercent + 1
              return (
                <span
                  key={i}
                  className={`w-[1px] transition-colors ${
                    isMajor ? "h-4" : "h-2"
                  } ${isPassed ? "bg-[#e5c158]/85" : isMajor ? "bg-white/25" : "bg-white/10"}`}
                />
              )
            })}
          </div>

          {/* Glowing Gold Needle Reticle */}
          <div
            className="absolute top-0 bottom-0 -translate-x-1/2 pointer-events-none flex flex-col items-center justify-between py-1 transition-[left] duration-150"
            style={{ left: `${dialPercent}%` }}
          >
            <span className="w-2.5 h-1.5 rounded-b-sm bg-[#f5d87a] shadow-[0_0_12px_rgba(212,175,55,0.9)]" />
            <span className="w-[2px] flex-1 my-0.5 bg-[#f5d87a] shadow-[0_0_12px_rgba(212,175,55,0.9)]" />
            <span className="w-2.5 h-1.5 rounded-t-sm bg-[#f5d87a] shadow-[0_0_12px_rgba(212,175,55,0.9)]" />
          </div>
        </div>

        {/* Direct Quick-Select Build Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3">
          {projects.map((p, idx) => {
            const isSelected = idx === safeIdx
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`px-3 py-2.5 min-h-[44px] border text-left transition-all cursor-pointer ${
                  isSelected
                    ? "bg-[#d4af37]/15 border-[#d4af37]/60 text-white"
                    : "bg-[#080512]/70 border-white/10 text-zinc-400 hover:text-zinc-200 hover:border-white/25"
                }`}
              >
                <span className="block font-mono text-[9px] uppercase tracking-[0.14em] text-[#d4af37]">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="block font-sans text-[11px] font-medium truncate">
                  {p.project_name}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
