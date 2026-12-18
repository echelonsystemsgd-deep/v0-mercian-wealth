"use client"

import { useRef, useState } from "react"
import { motion, useScroll, useTransform } from "framer-motion"

interface ArchitectureLayer {
  index: string
  code: string
  shortLabel: string
  title: string
  subtitle: string
  spec: string
  detail: string
}

const LAYERS: ArchitectureLayer[] = [
  {
    index: "01",
    code: "LAYER I · EXPERIENCE",
    shortLabel: "Experience",
    title: "Bespoke Flagship Website",
    subtitle: "Sub-second editorial storefront & mobile-first conversion",
    spec: "Next.js App Router · <1.2s LCP · Zero Templates",
    detail:
      "Every page is cut from scratch around your positioning, services, and client proof so high-value prospects recognise authority in the first three seconds.",
  },
  {
    index: "02",
    code: "LAYER II · COMMERCIAL ENGINE",
    shortLabel: "Commercial",
    title: "45-Second Enquiry & Follow-Up Loop",
    subtitle: "Instant qualification, CRM sync & multi-channel dispatch",
    spec: "WhatsApp · Email Autopilot · Calendar Routing",
    detail:
      "Enquiries are captured, qualified, logged in your private CRM, and met with a tailored response inside 45 seconds, followed by disciplined Day 1, 3, and 7 follow-ups.",
  },
  {
    index: "03",
    code: "LAYER III · FINANCIAL & DELIVERY",
    shortLabel: "Delivery",
    title: "Quotes, Invoices & Client Portal",
    subtitle: "One-click proposals, deposits & live milestone visibility",
    spec: "Digital Quotes · Printable Invoices · Client OS",
    detail:
      "Replace scattered spreadsheets and PDFs with one calm portal where clients approve scope, settle deposits, and track build milestones in real time.",
  },
  {
    index: "04",
    code: "LAYER IV · OWNERSHIP & AI",
    shortLabel: "Ownership",
    title: "Private Business OS & Intelligence",
    subtitle: "Executive telemetry, reviews & full source-code ownership",
    spec: "100% Owned Code · Live KPIs · Zero Agency Lock-In",
    detail:
      "Every workflow, database table, and KPI feeds into one executive command centre that you own outright, built to compound month after month.",
  },
]

export function ExplodedCanvasStage() {
  const stageRef = useRef<HTMLDivElement>(null)
  const [activeLayer, setActiveLayer] = useState(0)
  const [loupe, setLoupe] = useState<{ x: number; y: number; visible: boolean }>({
    x: 50,
    y: 50,
    visible: false,
  })

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start start", "end end"],
  })

  // Vertical separation of the 4 isometric architectural plates as the user scrolls
  const layer0Y = useTransform(scrollYProgress, [0.05, 0.85], [-10, -124])
  const layer1Y = useTransform(scrollYProgress, [0.05, 0.85], [10, -42])
  const layer2Y = useTransform(scrollYProgress, [0.05, 0.85], [30, 42])
  const layer3Y = useTransform(scrollYProgress, [0.05, 0.85], [50, 124])

  const layerTransforms = [layer0Y, layer1Y, layer2Y, layer3Y]
  const spineOpacity = useTransform(scrollYProgress, [0.1, 0.45], [0.15, 0.85])
  const coneIntensity = useTransform(scrollYProgress, [0.0, 0.5, 1.0], [0.55, 1, 0.7])

  function handlePointerMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    setLoupe({ x, y, visible: true })
  }

  return (
    <section
      id="architecture"
      data-hud-section
      data-hud-label="Architecture"
      className="relative bg-[#04060A] border-t border-white/[0.06]"
    >
      {/* Desktop: Pinned 220vh scroll-scrubbed exploded studio stage */}
      <div ref={stageRef} className="hidden lg:block relative h-[220vh]">
        <div
          onMouseMove={handlePointerMove}
          onMouseLeave={() => setLoupe((prev) => ({ ...prev, visible: false }))}
          className="sticky top-0 h-[100svh] w-full overflow-hidden flex items-center"
        >
          {/* Overhead sculptural spotlight cone */}
          <motion.div
            style={{ opacity: coneIntensity }}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
          >
            <div
              className="absolute left-1/2 top-0 -translate-x-1/2 w-[900px] h-[720px]"
              style={{
                background:
                  "conic-gradient(from 180deg at 50% 0%, transparent 142deg, rgba(212,175,55,0.12) 172deg, rgba(255,244,214,0.16) 180deg, rgba(212,175,55,0.12) 188deg, transparent 218deg)",
                filter: "blur(24px)",
              }}
            />
          </motion.div>

          {/* Subtle interactive cursor spotlight loupe */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: loupe.visible ? 1 : 0,
              background: `radial-gradient(240px circle at ${loupe.x}% ${loupe.y}%, rgba(212,175,55,0.09), transparent 72%)`,
            }}
          />

          <div className="relative z-10 w-full max-w-[1360px] mx-auto px-[clamp(32px,4.5vw,88px)] grid grid-cols-12 gap-10 items-center">
            {/* Left Editorial Thesis */}
            <div className="col-span-5">
              <div className="flex items-center gap-3 mb-5">
                <span className="h-[1px] w-7 bg-[#D4AF37]/70" aria-hidden="true" />
                <span className="font-mono text-[10px] tracking-[0.26em] uppercase text-[#D4AF37]/85">
                  03 &middot; Built on Full Architecture
                </span>
              </div>

              <h2 className="font-serif font-normal text-[clamp(2.4rem,4.1vw,3.9rem)] leading-[1.06] tracking-[-0.015em] text-[#F4F1EA] mb-6">
                Four connected layers.
                <br />
                <span className="italic text-[#D4AF37]">One silent machine.</span>
              </h2>

              <p className="font-sans text-[15px] leading-[1.78] text-[#F4F1EA]/65 max-w-[42ch] mb-8">
                A website alone is only the outer coat. Beneath it sits the commercial canvas:
                enquiry triage, proposals, client delivery, and executive reporting engineered to
                move as one.
              </p>

              {/* Layer selector / inspector readout */}
              <div className="border-t border-white/[0.08] pt-5 space-y-2.5">
                {LAYERS.map((layer, idx) => {
                  const isActive = activeLayer === idx
                  return (
                    <button
                      key={layer.index}
                      type="button"
                      onClick={() => setActiveLayer(idx)}
                      onMouseEnter={() => setActiveLayer(idx)}
                      className={`w-full text-left py-2.5 px-3 border-l transition-all duration-300 ${
                        isActive
                          ? "border-[#D4AF37] bg-white/[0.03]"
                          : "border-white/10 hover:border-white/30"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-serif text-[19px] font-normal text-[#F4F1EA]">
                          <span className="font-mono text-[10px] text-[#D4AF37] mr-3 tracking-[0.2em]">
                            {layer.index}
                          </span>
                          {layer.title}
                        </span>
                        <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#F4F1EA]/40">
                          {isActive ? "Active" : "Inspect"}
                        </span>
                      </div>
                      {isActive && (
                        <p className="mt-2 pl-7 font-sans text-[13px] leading-[1.65] text-[#F4F1EA]/65">
                          {layer.detail}
                        </p>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Right Pinned Exploded Isometric 4-Plate Architectural Stack */}
            <div className="col-span-7 relative h-[560px] flex items-center justify-center lg:pr-20">
              {/* Vertical gold datum spine */}
              <motion.div
                style={{ opacity: spineOpacity }}
                aria-hidden="true"
                className="absolute left-1/2 top-6 bottom-6 w-[1px] -translate-x-1/2 bg-gradient-to-b from-transparent via-[#D4AF37]/50 to-transparent"
              />

              {/* Subtle circular floor shadow */}
              <div
                aria-hidden="true"
                className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[380px] h-[54px] rounded-full bg-black/90 blur-2xl"
              />

              {/* 4 Stacked Isometric Plates */}
              <div
                className="relative w-full max-w-[540px] h-[420px] flex items-center justify-center"
                style={{ perspective: "1400px" }}
              >
                {LAYERS.map((layer, idx) => {
                  const isActive = activeLayer === idx
                  return (
                    <motion.button
                      key={layer.index}
                      type="button"
                      onClick={() => setActiveLayer(idx)}
                      onMouseEnter={() => setActiveLayer(idx)}
                      style={{
                        y: layerTransforms[idx],
                        zIndex: 40 - idx * 5,
                      }}
                      className="group absolute w-[420px] h-[156px] text-left focus:outline-none"
                      aria-label={`Inspect ${layer.title}`}
                    >
                      <div
                        className={`w-full h-full px-7 py-5 transition-all duration-500 border backdrop-blur-md ${
                          isActive
                            ? "bg-[#0D1017]/95 border-[#D4AF37]/65 shadow-[0_24px_70px_rgba(0,0,0,0.85),0_0_40px_rgba(212,175,55,0.14)]"
                            : "bg-[#080B11]/88 border-white/[0.12] hover:border-[#D4AF37]/40 shadow-[0_20px_50px_rgba(0,0,0,0.75)]"
                        }`}
                        style={{
                          transform: "rotateX(52deg) rotateZ(-28deg)",
                          transformStyle: "preserve-3d",
                        }}
                      >
                        {/* Top gold hairline */}
                        <div
                          className={`absolute inset-x-0 top-0 h-[1px] transition-opacity duration-500 ${
                            isActive
                              ? "bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent opacity-100"
                              : "bg-gradient-to-r from-transparent via-white/30 to-transparent opacity-60"
                          }`}
                        />

                        <div className="flex items-center justify-between mb-3">
                          <span className="font-mono text-[9px] tracking-[0.26em] uppercase text-[#D4AF37]">
                            {layer.code}
                          </span>
                          <span className="font-mono text-[10px] tracking-[0.18em] text-[#F4F1EA]/45">
                            FS {layer.index}
                          </span>
                        </div>

                        <p className="font-serif text-[22px] font-normal text-[#F4F1EA] leading-tight mb-1.5">
                          {layer.title}
                        </p>
                        <p className="font-mono text-[10px] tracking-[0.12em] text-[#F4F1EA]/55 uppercase">
                          {layer.spec}
                        </p>
                      </div>

                      {/* Right-hand callout leader line — tucked inside rail clearance */}
                      <div
                        className={`hidden xl:flex items-center gap-2 absolute -right-[118px] top-1/2 -translate-y-1/2 transition-opacity duration-300 ${
                          isActive ? "opacity-100" : "opacity-35 group-hover:opacity-75"
                        }`}
                      >
                        <span className="h-[1px] w-5 bg-[#D4AF37]/60" />
                        <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#F4F1EA]/80 whitespace-nowrap">
                          {layer.index} &middot; {layer.shortLabel}
                        </span>
                      </div>
                    </motion.button>
                  )
                })}
              </div>

              {/* Quiet scroll cue at bottom of pinned stage */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-3 font-mono text-[9px] uppercase tracking-[0.26em] text-[#F4F1EA]/40">
                <span>Scroll to separate architecture</span>
                <span className="h-[1px] w-8 bg-[#D4AF37]/40" />
                <span>01 &ndash; 04</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet: Clean interactive tap-to-inspect architecture switcher */}
      <div className="lg:hidden py-20 px-5 sm:px-8">
        <div className="max-w-xl mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <span className="h-[1px] w-6 bg-[#D4AF37]/70" aria-hidden="true" />
            <span className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#D4AF37]/85">
              03 &middot; Built on Full Architecture
            </span>
          </div>

          <h2 className="font-serif font-normal text-[36px] sm:text-[44px] leading-[1.08] text-[#F4F1EA] mb-4">
            Four connected layers.{" "}
            <span className="italic text-[#D4AF37]">One silent machine.</span>
          </h2>

          <p className="font-sans text-[14.5px] leading-[1.75] text-[#F4F1EA]/65 mb-8">
            A website alone is only the outer coat. Beneath it sits the commercial canvas:
            enquiry triage, proposals, client delivery, and executive reporting engineered to
            move as one.
          </p>

          {/* 44px+ touch-friendly layer tabs */}
          <div className="grid grid-cols-4 gap-2 mb-6">
            {LAYERS.map((layer, idx) => (
              <button
                key={layer.index}
                type="button"
                onClick={() => setActiveLayer(idx)}
                className={`min-h-[44px] border font-mono text-[11px] tracking-[0.18em] transition-colors ${
                  activeLayer === idx
                    ? "border-[#D4AF37] bg-[#D4AF37]/12 text-[#D4AF37]"
                    : "border-white/10 bg-white/[0.02] text-[#F4F1EA]/55"
                }`}
              >
                {layer.index}
              </button>
            ))}
          </div>

          {/* Active layer architectural plate */}
          <div className="border border-[#D4AF37]/35 bg-[#090C12] p-6 relative">
            <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#D4AF37]/70 to-transparent" />
            <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#D4AF37] block mb-2">
              {LAYERS[activeLayer].code}
            </span>
            <h3 className="font-serif font-normal text-[26px] text-[#F4F1EA] leading-snug mb-2">
              {LAYERS[activeLayer].title}
            </h3>
            <p className="font-sans text-[14px] leading-[1.72] text-[#F4F1EA]/70 mb-4">
              {LAYERS[activeLayer].detail}
            </p>
            <div className="pt-4 border-t border-white/[0.08] font-mono text-[10px] tracking-[0.16em] uppercase text-[#F4F1EA]/45">
              {LAYERS[activeLayer].spec}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
