"use client"

import { useRef, useState, useEffect, useCallback } from "react"
import { useMotionValue, useSpring } from "framer-motion"
import { Minus, Plus } from "lucide-react"

interface PrecisionRulerDialProps {
  label: string
  value: number
  min: number
  max: number
  step: number
  onChange: (value: number) => void
  formatValue: (value: number) => string
  accent?: "gold" | "violet" | "amber"
  minLabel?: string
  maxLabel?: string
  ticks?: number
}

const ACCENT_STYLES = {
  gold: {
    badge: "text-[#e5c158] border-[#d4af37]/35 bg-[#d4af37]/10",
    fill: "from-[#d4af37]/20 via-[#d4af37]/55 to-[#f5d87a]",
    needle: "bg-[#f5d87a] shadow-[0_0_14px_rgba(212,175,55,0.9)]",
    activeTick: "bg-[#d4af37]/80",
    hoverBtn: "hover:border-[#d4af37]/50 hover:text-[#e5c158]",
  },
  violet: {
    badge: "text-[#c4a5fa] border-[#b794f6]/35 bg-[#b794f6]/10",
    fill: "from-[#b794f6]/20 via-[#b794f6]/55 to-[#d6beff]",
    needle: "bg-[#d6beff] shadow-[0_0_14px_rgba(183,148,246,0.9)]",
    activeTick: "bg-[#b794f6]/80",
    hoverBtn: "hover:border-[#b794f6]/50 hover:text-[#d6beff]",
  },
  amber: {
    badge: "text-amber-300 border-amber-400/35 bg-amber-400/10",
    fill: "from-amber-500/20 via-amber-400/55 to-amber-200",
    needle: "bg-amber-300 shadow-[0_0_14px_rgba(251,191,36,0.9)]",
    activeTick: "bg-amber-400/80",
    hoverBtn: "hover:border-amber-400/50 hover:text-amber-300",
  },
} as const

export function PrecisionRulerDial({
  label,
  value,
  min,
  max,
  step,
  onChange,
  formatValue,
  accent = "gold",
  minLabel,
  maxLabel,
  ticks = 41,
}: PrecisionRulerDialProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const styles = ACCENT_STYLES[accent]

  const clampedValue = Math.min(max, Math.max(min, value))
  const percent = max > min ? ((clampedValue - min) / (max - min)) * 100 : 0

  const snapValue = useCallback(
    (raw: number) => {
      const clamped = Math.min(max, Math.max(min, raw))
      const stepped = Math.round((clamped - min) / step) * step + min
      // Fix floating point rounding (e.g. step 0.5)
      const decimals = step.toString().includes(".") ? step.toString().split(".")[1].length : 0
      return Number(Math.min(max, Math.max(min, stepped)).toFixed(decimals))
    },
    [min, max, step]
  )

  const updateFromClientX = useCallback(
    (clientX: number) => {
      const el = trackRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      if (rect.width <= 0) return
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
      const next = snapValue(min + ratio * (max - min))
      if (next !== value) onChange(next)
    },
    [min, max, value, onChange, snapValue]
  )

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    setIsDragging(true)
    updateFromClientX(e.clientX)
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return
    updateFromClientX(e.clientX)
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
    setIsDragging(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    let next: number | null = null
    if (e.key === "ArrowRight" || e.key === "ArrowUp") next = snapValue(value + step)
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = snapValue(value - step)
    else if (e.key === "Home") next = min
    else if (e.key === "End") next = max
    if (next !== null) {
      e.preventDefault()
      onChange(next)
    }
  }

  const tickIndices = Array.from({ length: ticks }, (_, i) => i)

  return (
    <div className="space-y-2.5 select-none">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-300">
          {label}
        </span>
        <span
          className={`font-mono font-bold text-xs sm:text-sm tabular-nums whitespace-nowrap shrink-0 px-2.5 py-1 border ${styles.badge} transition-colors`}
        >
          {formatValue(clampedValue)}
        </span>
      </div>

      {/* Tactile Precision Ruler Rail + Step Controls */}
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => onChange(snapValue(value - step))}
          aria-label={`Decrease ${label}`}
          className={`w-11 h-11 shrink-0 bg-[#0d0c14] border border-white/10 text-zinc-300 ${styles.hoverBtn} flex items-center justify-center transition-colors cursor-pointer`}
        >
          <Minus size={14} />
        </button>

        <div
          ref={trackRef}
          role="slider"
          tabIndex={0}
          aria-label={label}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={clampedValue}
          aria-valuetext={formatValue(clampedValue)}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onKeyDown={handleKeyDown}
          className={`relative flex-1 h-11 bg-[#07060c] border transition-colors cursor-ew-resize touch-none overflow-hidden flex items-center px-3 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#d4af37] ${
            isDragging ? "border-[#d4af37]/60 bg-[#0d0a16]" : "border-white/10 hover:border-white/20"
          }`}
        >
          {/* Active Glow Progress Wash */}
          <div
            className={`absolute inset-y-0 left-0 bg-gradient-to-r ${styles.fill} opacity-20 pointer-events-none transition-[width] duration-75`}
            style={{ width: `${percent}%` }}
          />

          {/* Precision Tick Marks */}
          <div className="relative w-full h-full flex items-end justify-between py-2 pointer-events-none">
            {tickIndices.map((idx) => {
              const tickPct = (idx / (ticks - 1)) * 100
              const isMajor = idx % 5 === 0
              const isPassed = tickPct <= percent + 0.5
              return (
                <span
                  key={idx}
                  className={`w-[1px] transition-colors duration-75 ${
                    isMajor ? "h-4" : "h-2"
                  } ${isPassed ? styles.activeTick : isMajor ? "bg-white/25" : "bg-white/10"}`}
                />
              )
            })}
          </div>

          {/* Center Precision Needle Reticle */}
          <div
            className="absolute top-0 bottom-0 pointer-events-none -translate-x-1/2 flex flex-col items-center justify-between py-1 transition-[left] duration-75"
            style={{ left: `${percent}%` }}
          >
            <span className={`w-2 h-1.5 rounded-b-sm ${styles.needle}`} />
            <span className={`w-[2px] flex-1 my-0.5 ${styles.needle}`} />
            <span className={`w-2 h-1.5 rounded-t-sm ${styles.needle}`} />
          </div>
        </div>

        <button
          type="button"
          onClick={() => onChange(snapValue(value + step))}
          aria-label={`Increase ${label}`}
          className={`w-11 h-11 shrink-0 bg-[#0d0c14] border border-white/10 text-zinc-300 ${styles.hoverBtn} flex items-center justify-center transition-colors cursor-pointer`}
        >
          <Plus size={14} />
        </button>
      </div>

      {/* Min / Max Scale Labels */}
      {(minLabel || maxLabel) && (
        <div className="flex items-center justify-between px-12 font-mono text-[10px] text-zinc-500 tracking-wider uppercase">
          <span>{minLabel || formatValue(min)}</span>
          <span className="text-zinc-600 hidden sm:inline">DRAG RULER TO ADJUST</span>
          <span>{maxLabel || formatValue(max)}</span>
        </div>
      )}
    </div>
  )
}

export function AnimatedCurrencyTicker({
  value,
  className = "",
  suffix = "",
}: {
  value: number
  className?: string
  suffix?: string
}) {
  const motionVal = useMotionValue(value)
  const springVal = useSpring(motionVal, { stiffness: 120, damping: 22, mass: 0.6 })
  const [display, setDisplay] = useState<number>(Math.round(value))

  useEffect(() => {
    motionVal.set(value)
  }, [value, motionVal])

  useEffect(() => {
    const unsub = springVal.on("change", (latest) => {
      setDisplay(Math.round(latest))
    })
    return () => unsub()
  }, [springVal])

  const formatted = new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    maximumFractionDigits: 0,
  }).format(display)

  return (
    <span className={`tabular-nums ${className}`}>
      {formatted}
      {suffix}
    </span>
  )
}
