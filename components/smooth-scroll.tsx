"use client"

import { useEffect } from "react"
import Lenis from "lenis"

export function SmoothScroll() {
  useEffect(() => {
    // Preserve native inertia on touch devices and respect reduced-motion preferences
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches
    if (prefersReduced || isCoarsePointer) return

    const lenis = new Lenis({
      lerp: 0.068,
      duration: 1.55,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.68,
      touchMultiplier: 1.35,
    })

    document.documentElement.classList.add("lenis")

    let rafId = 0
    const raf = (time: number) => {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }
    rafId = requestAnimationFrame(raf)

    // Handle hash anchor clicks smoothly through Lenis
    const handleAnchorClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      const anchor = target?.closest('a[href^="#"]') as HTMLAnchorElement | null
      if (!anchor) return
      const href = anchor.getAttribute("href")
      if (!href || href === "#") return
      const dest = document.querySelector(href)
      if (dest) {
        e.preventDefault()
        lenis.scrollTo(dest as HTMLElement, { offset: 0, duration: 1.6 })
      }
    }

    document.addEventListener("click", handleAnchorClick)

    return () => {
      document.removeEventListener("click", handleAnchorClick)
      cancelAnimationFrame(rafId)
      lenis.destroy()
      document.documentElement.classList.remove("lenis")
    }
  }, [])

  return null
}
