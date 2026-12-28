"use client"

import { useState, useEffect, useCallback } from "react"

interface ChapterItem {
  index: number
  id: string
  label: string
}

interface ViewportHUDProps {
  totalSections?: number
}

function deriveChapterLabel(el: HTMLElement, idx: number): string {
  const explicit = el.getAttribute("data-hud-label")
  if (explicit) return explicit.trim()

  const id = el.id || ""
  if (id === "home") return "Crest"
  if (id === "approach") return "Approach"
  if (id === "websites") return "Websites"
  if (id === "automation") return "Automation"
  if (id === "intelligence") return "Intelligence"
  if (id === "work") return "Builds"
  if (id === "method") return "Method"
  if (id === "roi-calculator" || id === "calculator") return "Simulator"
  if (id === "contact-cta") return "Start"

  const heading = el.querySelector("h1, h2")
  const text = (heading?.textContent || "").trim().replace(/\s+/g, " ")
  if (text) {
    const words = text.split(" ").slice(0, 2).join(" ")
    return words.length > 16 ? `${words.slice(0, 14)}…` : words
  }
  return `Chapter ${String(idx + 1).padStart(2, "0")}`
}

export function ViewportHUD({ totalSections }: ViewportHUDProps) {
  const [scrollPercent, setScrollPercent] = useState<number>(0)
  const [activeIdx, setActiveIdx] = useState<number>(0)
  const [chapters, setChapters] = useState<ChapterItem[]>([])
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)

  const syncSections = useCallback(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-hud-section]"))
    if (nodes.length > 0) {
      setChapters((prev) => {
        const next = nodes.map((el, i) => ({
          index: i,
          id: el.id || `hud-sec-${i + 1}`,
          label: deriveChapterLabel(el, i),
        }))
        if (
          prev.length === next.length &&
          prev.every((p, i) => p.id === next[i].id && p.label === next[i].label)
        ) {
          return prev
        }
        return next
      })
    }
  }, [])

  useEffect(() => {
    syncSections()

    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight
      const pct =
        totalScroll > 0
          ? Math.min(Math.max(Math.round((window.scrollY / totalScroll) * 100), 0), 100)
          : 0
      setScrollPercent(pct)

      const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-hud-section]"))
      if (nodes.length > 0) {
        const viewportMid = window.innerHeight * 0.42
        let current = 0
        for (let i = 0; i < nodes.length; i++) {
          const rect = nodes[i].getBoundingClientRect()
          if (rect.top <= viewportMid) {
            current = i
          }
        }
        setActiveIdx(current)
      } else {
        const count = totalSections || 8
        const idx = Math.min(count - 1, Math.floor((pct / 100) * count))
        setActiveIdx(idx)
      }
    }

    window.addEventListener("scroll", handleScroll, { passive: true })
    window.addEventListener("resize", () => {
      syncSections()
      handleScroll()
    }, { passive: true })
    handleScroll()

    return () => {
      window.removeEventListener("scroll", handleScroll)
    }
  }, [totalSections, syncSections])

  const jumpToChapter = (idx: number) => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-hud-section]"))
    const target = nodes[idx]
    if (!target) return
    target.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  const sectionCount = chapters.length > 0 ? chapters.length : totalSections || 8
  const currentNum = String(Math.min(activeIdx + 1, sectionCount)).padStart(2, "0")
  const totalNum = String(sectionCount).padStart(2, "0")
  const activeLabel = chapters[activeIdx]?.label || "Overview"

  return (
    <div className="fixed inset-0 pointer-events-none z-30 select-none overflow-hidden">
      {/* Interactive Right-Edge 2027 Vertical Chapter Rail (Desktop lg+) */}
      {chapters.length > 1 ? (
        <nav
          aria-label="Page chapters"
          className="hidden lg:flex flex-col items-end gap-2 fixed right-[20px] top-1/2 -translate-y-1/2 z-40 pointer-events-auto py-3 px-1.5"
        >
          {chapters.map((ch) => {
            const isActive = ch.index === activeIdx
            const isHovered = ch.index === hoveredIdx
            const showLabel = isActive || isHovered

            return (
              <button
                key={`${ch.id}-${ch.index}`}
                type="button"
                onClick={() => jumpToChapter(ch.index)}
                onMouseEnter={() => setHoveredIdx(ch.index)}
                onMouseLeave={() => setHoveredIdx(null)}
                aria-label={`Jump to ${ch.label}`}
                aria-current={isActive ? "step" : undefined}
                className="group flex items-center gap-2.5 py-1 pl-2 pr-0.5 cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-[#d4af37]"
              >
                <span
                  className={`font-mono text-[9px] uppercase tracking-[0.16em] px-2 py-0.5 rounded-sm transition-all duration-200 whitespace-nowrap ${
                    showLabel
                      ? isActive
                        ? "opacity-100 translate-x-0 text-[#e5c158] bg-[#0a0714]/85 border border-[#d4af37]/30 backdrop-blur-md"
                        : "opacity-100 translate-x-0 text-zinc-200 bg-[#0a0714]/85 border border-white/15 backdrop-blur-md"
                      : "opacity-0 translate-x-2 pointer-events-none"
                  }`}
                >
                  {String(ch.index + 1).padStart(2, "0")} · {ch.label}
                </span>

                <span className="relative flex items-center justify-center w-3 h-3">
                  <span
                    className={`block transition-all duration-200 rounded-full ${
                      isActive
                        ? "w-1.5 h-5 bg-[#d4af37] shadow-[0_0_10px_rgba(212,175,55,0.85)]"
                        : isHovered
                        ? "w-1.5 h-3 bg-white/80"
                        : "w-1 h-1.5 bg-white/25 group-hover:bg-white/60"
                    }`}
                  />
                </span>
              </button>
            )
          })}
        </nav>
      ) : (
        <div
          className="hidden md:block absolute right-[18px] top-1/2 -translate-y-1/2 h-[22vh] w-[1px] bg-white/15"
          aria-hidden="true"
        >
          <div
            className="w-[3px] -ml-[1px] bg-[#d4af37] shadow-[0_0_10px_rgba(212,175,55,0.75)] transition-transform duration-75 origin-top h-full"
            style={{ transform: `scaleY(${Math.max(scrollPercent / 100, 0.02)})` }}
          />
        </div>
      )}
    </div>
  )
}
