"use client"

import { useState, useEffect } from "react"

interface ViewportHUDProps {
  totalSections?: number
}

export function ViewportHUD({ totalSections }: ViewportHUDProps) {
  const [scrollPercent, setScrollPercent] = useState<number>(0)
  const [currentSection, setCurrentSection] = useState<string>("01")
  const [sectionCount, setSectionCount] = useState<number>(totalSections || 8)
  const [ukTime, setUkTime] = useState<string>("")
  const [fps, setFps] = useState<number>(60)

  // 1. Live UK Time & FPS counter
  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      const timeStr = now.toLocaleTimeString("en-GB", {
        timeZone: "Europe/London",
        hour12: false,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })
      setUkTime(timeStr)
    }

    updateTime()
    const timer = setInterval(updateTime, 1000)

    let frameCount = 0
    let lastTime = performance.now()
    let animId: number

    const measureFps = () => {
      frameCount++
      const now = performance.now()
      if (now - lastTime >= 1000) {
        setFps(Math.min(Math.round((frameCount * 1000) / (now - lastTime)), 60))
        frameCount = 0
        lastTime = now
      }
      animId = requestAnimationFrame(measureFps)
    }
    animId = requestAnimationFrame(measureFps)

    return () => {
      clearInterval(timer)
      cancelAnimationFrame(animId)
    }
  }, [])

  // 2. DOM-anchored scroll percentage & dynamic multi-page section tracking
  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight
      const pct = totalScroll > 0
        ? Math.min(Math.max(Math.round((window.scrollY / totalScroll) * 100), 0), 100)
        : 0
      setScrollPercent(pct)

      const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-hud-section]"))
      if (sections.length > 0) {
        setSectionCount(totalSections || sections.length)
        const viewportMid = window.innerHeight * 0.45
        let activeIdx = 0
        for (let i = 0; i < sections.length; i++) {
          const rect = sections[i].getBoundingClientRect()
          if (rect.top <= viewportMid) {
            activeIdx = i
          }
        }
        setCurrentSection((activeIdx + 1).toString().padStart(2, "0"))
      } else {
        const count = totalSections || 8
        setSectionCount(count)
        const idx = Math.min(count - 1, Math.floor((pct / 100) * count))
        setCurrentSection((idx + 1).toString().padStart(2, "0"))
      }
    }

    window.addEventListener("scroll", handleScroll, { passive: true })
    window.addEventListener("resize", handleScroll, { passive: true })
    handleScroll()
    return () => {
      window.removeEventListener("scroll", handleScroll)
      window.removeEventListener("resize", handleScroll)
    }
  }, [totalSections])

  const formattedPercent = scrollPercent.toString().padStart(3, "0")
  const formattedTotal = sectionCount.toString().padStart(2, "0")

  return (
    <div className="fixed inset-0 pointer-events-none z-30 select-none overflow-hidden" aria-hidden="true">
      {/* 4 Crisp CSS Corner L-Brackets (Cerbo 26x26px Inset 14px in Champagne Gold) */}
      <div className="hidden md:block absolute top-[14px] left-[14px] w-[26px] h-[26px] border-t border-l border-[#d4af37]/55" />
      <div className="hidden md:block absolute top-[14px] right-[14px] w-[26px] h-[26px] border-t border-r border-[#d4af37]/55" />
      <div className="hidden md:block absolute bottom-[14px] left-[14px] w-[26px] h-[26px] border-b border-l border-[#d4af37]/55" />
      <div className="hidden md:block absolute bottom-[14px] right-[14px] w-[26px] h-[26px] border-b border-r border-[#d4af37]/55" />

      {/* 4 Rule-of-Thirds Crisp CSS Crosshair Reticles (Exact Cerbo Intersections) */}
      {[
        "top-[22%] left-[33.3%]",
        "top-[22%] left-[66.6%]",
        "top-[78%] left-[33.3%]",
        "top-[78%] left-[66.6%]",
      ].map((posClass) => (
        <div
          key={posClass}
          data-hud-crosshair
          className={`hidden lg:block absolute ${posClass} -translate-x-1/2 -translate-y-1/2 w-[11px] h-[11px]`}
        >
          <span className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[1px] bg-[#eeede8]/45" />
          <span className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[1px] bg-[#eeede8]/45" />
        </div>
      ))}

      {/* Mobile Sleek Floating HUD Pill (Respects iOS Safe Area, Single Line, No Overlap) */}
      <div className="md:hidden fixed bottom-[max(14px,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-30 pointer-events-none flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0a0614]/90 border border-white/15 backdrop-blur-md font-mono text-[9px] tracking-wider shadow-lg whitespace-nowrap shrink-0">
        <span className="w-1.5 h-1.5 rounded-full bg-[#d4af37] animate-pulse shrink-0" />
        <span className="text-zinc-200 font-semibold whitespace-nowrap">SEC {currentSection}/{formattedTotal}</span>
        <span className="text-zinc-600">·</span>
        <span className="text-zinc-400 whitespace-nowrap">{formattedPercent}%</span>
        <span className="text-zinc-600">·</span>
        <span className="text-[#d4af37] whitespace-nowrap">{fps} FPS</span>
      </div>

      {/* Desktop Bottom-Left Telemetry: ● SEC 01 / 08 · 000 % */}
      <div className="hidden md:flex absolute bottom-[16px] left-[50px] items-center gap-2 font-mono text-[10px] text-zinc-400 tracking-[0.1em]">
        <span className="w-1.5 h-1.5 rounded-full bg-[#d4af37] shadow-[0_0_8px_#d4af37] animate-pulse" />
        <span className="text-[#eeede8] font-semibold">SEC {currentSection} / {formattedTotal}</span>
        <span className="text-zinc-500">·</span>
        <span className="text-zinc-400">{formattedPercent} %</span>
      </div>

      {/* Desktop Bottom-Right Telemetry: UK 15:30:00 · 60 FPS */}
      <div className="hidden md:flex absolute bottom-[16px] right-[50px] items-center gap-2 font-mono text-[10px] text-zinc-400 tracking-[0.1em]">
        <span className="text-zinc-300">UK {ukTime || "12:00:00"}</span>
        <span className="text-zinc-500">·</span>
        <span className="text-[#d4af37]">{fps} FPS</span>
      </div>

      {/* Right Edge Centered 22vh Scroll Progress Rail (Exact Cerbo Proportion) */}
      <div className="hidden md:block absolute right-[18px] top-1/2 -translate-y-1/2 h-[22vh] w-[1px] bg-white/15">
        <div
          className="w-[3px] -ml-[1px] bg-[#d4af37] shadow-[0_0_10px_rgba(212,175,55,0.75)] transition-transform duration-75 origin-top h-full"
          style={{ transform: `scaleY(${Math.max(scrollPercent / 100, 0.02)})` }}
        />
      </div>
    </div>
  )
}
